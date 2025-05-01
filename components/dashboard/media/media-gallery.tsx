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
	onMediaUpdate: (media: MediaItem[]) => void;
}

export function MediaGallery({
	media,
	loading,
	onMediaUpdate,
}: MediaGalleryProps) {
	const [editingMedia, setEditingMedia] = useState<MediaItem | null>(null);
	const [newName, setNewName] = useState("");
	const [detailsMedia, setDetailsMedia] = useState<MediaItem | null>(null);
	const [deleteMedia, setDeleteMedia] = useState<MediaItem | null>(null);
	const [isDeleting, setIsDeleting] = useState(false);
	const { toast } = useToast();

	const handleEdit = (item: MediaItem) => {
		setEditingMedia(item);
		setNewName(item.name);
	};

	const handleShowDetails = (item: MediaItem) => {
		setDetailsMedia(item);
	};

	const handleUpdateName = async () => {
		if (!editingMedia || !newName.trim()) return;

		try {
			const mediaRef = doc(db, "media", editingMedia.id);
			await updateDoc(mediaRef, {
				name: newName.trim(),
			});

			// Update local state
			const updatedMedia = media.map((item) =>
				item.id === editingMedia.id ? { ...item, name: newName.trim() } : item
			);

			onMediaUpdate(updatedMedia);
			setEditingMedia(null);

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
				body: JSON.stringify({ publicId: deleteMedia.publicId }),
			});

			if (!response.ok) {
				throw new Error("Failed to delete from Cloudinary");
			}

			// Delete from Firestore
			await deleteDoc(doc(db, "media", deleteMedia.id));

			// Update local state
			const updatedMedia = media.filter((i) => i.id !== deleteMedia.id);
			onMediaUpdate(updatedMedia);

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
		<>
			<div className='grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'>
				{media.map((item) => (
					<Card
						key={item.id}
						className='overflow-hidden group hover:shadow-md transition-all'
					>
						<div className='relative aspect-square'>
							<Image
								src={item.url || "/placeholder.svg"}
								alt={item.name}
								fill
								className='object-cover'
							/>
							<div className='absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100'>
								<div className='flex gap-2'>
									<Button
										variant='secondary'
										size='sm'
										onClick={() => handleEdit(item)}
									>
										<Edit className='h-4 w-4 mr-1' />
										Edit
									</Button>
									<Button
										variant='destructive'
										size='sm'
										onClick={() => handleDeleteClick(item)}
									>
										<Trash2 className='h-4 w-4 mr-1' />
										Delete
									</Button>
								</div>
							</div>
						</div>
						<CardContent className='p-4'>
							<div className='flex flex-col gap-2'>
								<p className='truncate font-medium'>{item.name}</p>
								<div className='flex justify-between items-center'>
									<p className='text-xs text-muted-foreground'>
										{item.aspectRatio} • {item.width}x{item.height}
									</p>
									<Button
										variant='ghost'
										size='icon'
										onClick={() => handleShowDetails(item)}
									>
										<Info className='h-4 w-4' />
										<span className='sr-only'>Details</span>
									</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			{/* Edit Dialog */}
			<Dialog
				open={!!editingMedia}
				onOpenChange={(open) => !open && setEditingMedia(null)}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Edit Image</DialogTitle>
					</DialogHeader>
					<div className='grid gap-4 py-4'>
						<div className='grid gap-2'>
							<Label htmlFor='edit-name'>Image Name</Label>
							<Input
								id='edit-name'
								value={newName}
								onChange={(e) => setNewName(e.target.value)}
								placeholder='Enter image name'
							/>
						</div>
					</div>
					<DialogFooter>
						<DialogClose asChild>
							<Button variant='outline'>Cancel</Button>
						</DialogClose>
						<Button onClick={handleUpdateName}>Update Name</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Details Dialog */}
			<Dialog
				open={!!detailsMedia}
				onOpenChange={(open) => !open && setDetailsMedia(null)}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Image Details</DialogTitle>
					</DialogHeader>
					{detailsMedia && (
						<div className='grid gap-4 py-4'>
							<div className='relative aspect-video overflow-hidden rounded-md'>
								<Image
									src={detailsMedia.url || "/placeholder.svg"}
									alt={detailsMedia.name}
									fill
									className='object-cover'
								/>
							</div>
							<div className='grid gap-2'>
								<div className='flex justify-between'>
									<span className='font-medium'>Name:</span>
									<span>{detailsMedia.name}</span>
								</div>
								<div className='flex justify-between'>
									<span className='font-medium'>Dimensions:</span>
									<span>
										{detailsMedia.width}x{detailsMedia.height}
									</span>
								</div>
								<div className='flex justify-between'>
									<span className='font-medium'>Aspect Ratio:</span>
									<span>{detailsMedia.aspectRatio}</span>
								</div>
								<div className='flex justify-between'>
									<span className='font-medium'>Format:</span>
									<span>{detailsMedia.format}</span>
								</div>
								<div className='flex justify-between'>
									<span className='font-medium'>Size:</span>
									<span>{(detailsMedia.size / 1024 / 1024).toFixed(2)} MB</span>
								</div>
								<div className='flex justify-between'>
									<span className='font-medium'>URL:</span>
									<Button
										variant='link'
										className='h-auto p-0 text-right'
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
					<DialogFooter>
						<DialogClose asChild>
							<Button>Close</Button>
						</DialogClose>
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
		</>
	);
}
