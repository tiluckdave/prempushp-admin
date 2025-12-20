"use client";

import { useState } from "react";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogFooter,
	DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Edit, Trash2, Info } from "lucide-react";
import { db } from "@/lib/firebase";
import { doc, updateDoc, deleteDoc } from "firebase/firestore";
import type { MediaItem } from "@/types/media";
import { Checkbox } from "@/components/ui/checkbox";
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

interface MediaGalleryProps {
	media: MediaItem[];
	loading: boolean;
	onRefresh: () => void;
	selectedMediaItems: string[];
	onSelectImage: (id: string) => void;
}

export function MediaGallery({
	media,
	loading,
	onRefresh,
	selectedMediaItems,
	onSelectImage,
}: MediaGalleryProps) {
	const [newName, setNewName] = useState("");
	const [detailsMedia, setDetailsMedia] = useState<MediaItem | null>(null);
	const [deleteMedia, setDeleteMedia] = useState<MediaItem | null>(null);
	const [isDeleting, setIsDeleting] = useState(false);
	const [isEditingName, setIsEditingName] = useState(false);
	const { toast } = useToast();

	const handleShowDetails = (item: MediaItem) => {
		setDetailsMedia(item);
		setNewName(item.name);
		setIsEditingName(false);
	};

	const handleUpdateName = async () => {
		if (!detailsMedia || !newName.trim()) return;

		try {
			const mediaRef = doc(db, "media", detailsMedia.id);
			await updateDoc(mediaRef, {
				name: newName.trim(),
			});

			const updatedDetails = { ...detailsMedia, name: newName.trim() };
			setDetailsMedia(updatedDetails);

			onRefresh();
			setIsEditingName(false);

			toast({
				title: "Success",
				description: "Image name updated successfully",
			});
		} catch (error) {
			console.error("Error updating image name:", error);
			toast({
				title: "Error",
				description: "Failed to update image name",
				variant: "destructive",
			});
		}
	};

	const handleDeleteClick = (item: MediaItem) => {
		setDeleteMedia(item);
	};

	const handleDeleteConfirm = async () => {
		if (!deleteMedia) return;

		setIsDeleting(true);

		try {
			// Delete from Cloudinary
			const response = await fetch("/api/cloudinary/delete", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ publicIds: [deleteMedia.publicId] }),
			});

			if (!response.ok) {
				throw new Error("Failed to delete from Cloudinary");
			}

			// Delete from Firestore
			await deleteDoc(doc(db, "media", deleteMedia.id));

			onRefresh();

			toast({
				title: "Success",
				description: "Image deleted successfully",
			});
		} catch (error) {
			console.error("Error deleting image:", error);
			toast({
				title: "Error",
				description: "Failed to delete image",
				variant: "destructive",
			});
		} finally {
			setIsDeleting(false);
			setDeleteMedia(null);
		}
	};

	if (loading) {
		return (
			<div className='flex justify-center p-8'>
				<div className='h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent'></div>
			</div>
		);
	}

	if (media.length === 0) {
		return (
			<div className='flex flex-col items-center justify-center rounded-lg border border-dashed p-8'>
				<p className='text-muted-foreground'>No images found</p>
			</div>
		);
	}

	return (
		<div>
			<div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-8'>
				{media.map((item) => (
					<Card
						key={item.id}
						className={`overflow-hidden group hover:shadow-md transition-all relative ${
							selectedMediaItems.includes(item.id) ? "ring-2 ring-primary" : ""
						}`}
						onClick={() => onSelectImage(item.id)}
					>
						<div className='relative aspect-[3/4]'>
							<Image
								src={item.url || "/placeholder.svg"}
								alt={item.name}
								fill
								className='object-cover'
							/>
						</div>
						<CardContent className='px-4 py-2'>
							<div className='flex justify-between items-center gap-2'>
								<Checkbox
									checked={selectedMediaItems.includes(item.id)}
									className='h-4 w-4'
									onClick={(e) => {
										e.stopPropagation();
										onSelectImage(item.id);
									}}
								/>
								<p className='truncate font-medium flex-1'>{item.name}</p>
								<Button
									variant='ghost'
									size='icon'
									className='h-8 w-8'
									onClick={(e) => {
										e.stopPropagation();
										handleShowDetails(item);
									}}
								>
									<Info className='h-4 w-4' />
									<span className='sr-only'>Details</span>
								</Button>
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			{/* Details Dialog */}
			<Dialog
				open={!!detailsMedia}
				onOpenChange={(open) => !open && setDetailsMedia(null)}
			>
				<DialogContent className='sm:max-w-3xl'>
					<DialogHeader>
						<DialogTitle>
							{isEditingName ? "Edit Image Name" : "Image Details"}
						</DialogTitle>
					</DialogHeader>
					{detailsMedia && (
						<div className='grid grid-cols-1 md:grid-cols-2 gap-8 py-4'>
							<div className='relative aspect-[3/4] overflow-hidden rounded-md'>
								<Image
									src={detailsMedia.url || "/placeholder.svg"}
									alt={detailsMedia.name}
									fill
									className='object-cover'
								/>
							</div>
							<div className='grid grid-cols-[auto,1fr] gap-x-4 gap-y-2 self-start'>
								<span className='font-medium text-muted-foreground'>Name:</span>
								{isEditingName ? (
									<Input
										value={newName}
										onChange={(e) => setNewName(e.target.value)}
										className='text-right'
									/>
								) : (
									<span className='text-right'>{detailsMedia.name}</span>
								)}

								<span className='font-medium text-muted-foreground'>
									Dimensions:
								</span>
								<span className='text-right'>
									{detailsMedia.width}x{detailsMedia.height}
								</span>

								<span className='font-medium text-muted-foreground'>
									Aspect Ratio:
								</span>
								<span className='text-right'>{detailsMedia.aspectRatio}</span>

								<span className='font-medium text-muted-foreground'>
									Format:
								</span>
								<span className='text-right'>{detailsMedia.format}</span>

								<span className='font-medium text-muted-foreground'>Size:</span>
								<span className='text-right'>
									{(detailsMedia.size / 1024 / 1024).toFixed(2)} MB
								</span>

								<span className='font-medium text-muted-foreground'>URL:</span>
								<div className='text-right'>
									<Button
										variant='link'
										className='h-auto p-0'
										onClick={() => {
											navigator.clipboard.writeText(detailsMedia.url);
											toast({
												title: "URL copied to clipboard",
											});
										}}
									>
										Copy URL
									</Button>
								</div>
							</div>
						</div>
					)}
					<DialogFooter className='sm:justify-between'>
						<Button
							variant='destructive'
							onClick={() => {
								if (detailsMedia) {
									handleDeleteClick(detailsMedia);
								}
								setDetailsMedia(null);
							}}
						>
							<Trash2 className='h-4 w-4 mr-2' />
							Delete
						</Button>
						<div className='flex gap-2'>
							{isEditingName ? (
								<>
									<Button
										variant='outline'
										onClick={() => setIsEditingName(false)}
									>
										Cancel
									</Button>
									<Button onClick={handleUpdateName}>Save</Button>
								</>
							) : (
								<>
									<Button
										variant='secondary'
										onClick={() => setIsEditingName(true)}
									>
										<Edit className='h-4 w-4 mr-2' />
										Edit
									</Button>
									<DialogClose asChild>
										<Button>Close</Button>
									</DialogClose>
								</>
							)}
						</div>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Delete Confirmation Dialog */}
			<AlertDialog
				open={!!deleteMedia}
				onOpenChange={(open) => !open && setDeleteMedia(null)}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Are you sure?</AlertDialogTitle>
						<AlertDialogDescription>
							This action cannot be undone. This will permanently delete the
							image from both Cloudinary and your database.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={handleDeleteConfirm}
							disabled={isDeleting}
						>
							{isDeleting ? (
								<>
									<span className='mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent'></span>
									Deleting...
								</>
							) : (
								"Delete"
							)}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
