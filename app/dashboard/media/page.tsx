"use client";

import { useState, useEffect } from "react";
import { DashboardHeader } from "@/components/dashboard/header";
import { MediaGallery } from "@/components/dashboard/media/media-gallery";
import { MediaUpload } from "@/components/dashboard/media/media-upload";
import { MediaSearch } from "@/components/dashboard/media/media-search";
import { BulkMediaUpload } from "@/components/dashboard/media/bulk-media-upload";
import { db } from "@/lib/firebase";
import {
	collection,
	getDocs,
	query,
	orderBy,
	doc,
	deleteDoc,
	writeBatch,
} from "firebase/firestore";
import type { MediaItem } from "@/types/media";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/components/ui/use-toast";

export default function MediaPage() {
	const [media, setMedia] = useState<MediaItem[]>([]);
	const [filteredMedia, setFilteredMedia] = useState<MediaItem[]>([]);
	const [loading, setLoading] = useState(true);
	const [selectedMediaItems, setSelectedMediaItems] = useState<string[]>([]);
	const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
	const { toast } = useToast();

	const fetchMedia = async () => {
		try {
			setLoading(true);
			const mediaQuery = query(
				collection(db, "media"),
				orderBy("createdAt", "desc")
			);
			const snapshot = await getDocs(mediaQuery);

			const mediaItems = snapshot.docs.map((doc) => ({
				id: doc.id,
				...doc.data(),
			})) as MediaItem[];

			setMedia(mediaItems);
			setFilteredMedia(mediaItems);
			setSelectedMediaItems([]);
		} catch (error) {
			console.error("Error fetching media:", error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchMedia();
	}, []);

	const handleSearch = (searchTerm: string) => {
		if (!searchTerm.trim()) {
			setFilteredMedia(media);
			return;
		}

		const filtered = media.filter((item) =>
			item.name.toLowerCase().includes(searchTerm.toLowerCase())
		);
		setFilteredMedia(filtered);
	};

	const handleSelectImage = (id: string) => {
		setSelectedMediaItems((prev) =>
			prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
		);
	};

	const handleBulkDeleteClick = () => {
		if (selectedMediaItems.length > 0) {
			setShowBulkDeleteConfirm(true);
		}
	};

	const handleBulkDeleteConfirm = async () => {
		setIsDeleting(true);

		const itemsToDelete = media.filter((item) =>
			selectedMediaItems.includes(item.id)
		);
		const publicIds = itemsToDelete.map((item) => item.publicId);

		try {
			// Delete from Cloudinary
			const response = await fetch("/api/cloudinary/delete", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ publicIds }),
			});

			if (!response.ok) {
				throw new Error("Failed to delete from Cloudinary");
			}

			// Batch delete from Firestore
			const batch = writeBatch(db);
			itemsToDelete.forEach((item) => {
				const docRef = doc(db, "media", item.id);
				batch.delete(docRef);
			});
			await batch.commit();

			toast({
				title: "Success",
				description: `${itemsToDelete.length} image(s) deleted successfully`,
			});

			// Refetch media
			await fetchMedia();
		} catch (error) {
			console.error("Error deleting images:", error);
			toast({
				title: "Error",
				description: "Failed to delete images",
				variant: "destructive",
			});
		} finally {
			setIsDeleting(false);
			setShowBulkDeleteConfirm(false);
		}
	};

	return (
		<div className='flex flex-col min-h-screen'>
			<DashboardHeader title='Media Library' />
			<main className='flex-1 p-6 space-y-6'>
				<div className='flex flex-col md:flex-row gap-4 justify-between'>
					<MediaSearch onSearch={handleSearch} />
					<div className='flex items-center gap-2'>
						{selectedMediaItems.length > 0 ? (
							<>
								<span className='text-sm text-muted-foreground'>
									{selectedMediaItems.length} selected
								</span>
								<Button
									variant='destructive'
									onClick={handleBulkDeleteClick}
									disabled={isDeleting}
								>
									<Trash2 className='mr-2 h-4 w-4' />
									Delete
								</Button>
							</>
						) : (
							<>
								<MediaUpload onRefresh={fetchMedia} />
								<BulkMediaUpload onRefresh={fetchMedia} />
							</>
						)}
					</div>
				</div>
				<MediaGallery
					media={filteredMedia}
					loading={loading}
					onRefresh={fetchMedia}
					selectedMediaItems={selectedMediaItems}
					onSelectImage={handleSelectImage}
				/>
			</main>

			{/* Bulk Delete Confirmation Dialog */}
			<AlertDialog
				open={showBulkDeleteConfirm}
				onOpenChange={setShowBulkDeleteConfirm}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
						<AlertDialogDescription>
							This action cannot be undone. This will permanently delete the
							{` ${selectedMediaItems.length} selected image(s) `}
							from Cloudinary and your database.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={handleBulkDeleteConfirm}
							disabled={isDeleting}
							className='bg-red-600 hover:bg-red-700'
						>
							{isDeleting ? "Deleting..." : "Delete"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
