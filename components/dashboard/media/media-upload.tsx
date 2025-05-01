"use client";

import React from "react";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
	DialogFooter,
	DialogClose,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { Upload } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import type { MediaItem } from "@/types/media";

interface MediaUploadProps {
	onMediaUpdate: (media: MediaItem[]) => void;
	media: MediaItem[]; // Add this line
}

export function MediaUpload({ onMediaUpdate, media }: MediaUploadProps) {
	const [file, setFile] = useState<File | null>(null);
	const [name, setName] = useState("");
	const [uploading, setUploading] = useState(false);
	const { toast } = useToast();

	const dialogCloseRef = React.useRef<HTMLButtonElement>(null);

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files && e.target.files[0]) {
			setFile(e.target.files[0]);

			// Set default name from filename without extension
			const fileName = e.target.files[0].name.split(".").slice(0, -1).join(".");
			setName(fileName);
		}
	};

	const handleUpload = async () => {
		if (!file || !name.trim()) {
			toast({
				title: "Error",
				description: "Please select a file and provide a name",
				variant: "destructive",
			});
			return;
		}

		setUploading(true);

		try {
			// Upload to Cloudinary
			const formData = new FormData();
			formData.append("file", file);
			formData.append("upload_preset", "admin_dashboard"); // This is an unsigned upload preset you need to create in Cloudinary
			formData.append(
				"cloud_name",
				process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || ""
			);

			const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`;

			const response = await fetch(cloudinaryUrl, {
				method: "POST",
				body: formData,
			});

			if (!response.ok) {
				throw new Error(
					`Failed to upload to Cloudinary: ${response.statusText}`
				);
			}

			const data = await response.json();

			// Calculate aspect ratio
			const img = new Image();

			await new Promise((resolve, reject) => {
				img.onload = resolve;
				img.onerror = reject;
				img.src = URL.createObjectURL(file);
			});

			const aspectRatio = getAspectRatio(img.width, img.height);

			// Save to Firestore
			const mediaDoc = await addDoc(collection(db, "media"), {
				name: name.trim(),
				url: data.secure_url,
				publicId: data.public_id,
				width: data.width,
				height: data.height,
				aspectRatio,
				format: data.format,
				size: file.size,
				createdAt: serverTimestamp(),
			});

			// Fetch the updated media list
			const newMedia: MediaItem = {
				id: mediaDoc.id,
				name: name.trim(),
				url: data.secure_url,
				publicId: data.public_id,
				width: data.width,
				height: data.height,
				aspectRatio,
				format: data.format,
				size: file.size,
				createdAt: new Date(),
			};

			// Update the parent component with all media plus the new one
			onMediaUpdate([...media, newMedia]);

			// Reset form
			setFile(null);
			setName("");

			toast({
				title: "Success",
				description: "Image uploaded successfully",
			});

			dialogCloseRef.current?.click();
		} catch (error) {
			console.error("Error uploading image:", error);
			toast({
				title: "Error",
				description:
					error instanceof Error ? error.message : "Failed to upload image",
				variant: "destructive",
			});
		} finally {
			setUploading(false);
		}
	};

	// Helper function to calculate aspect ratio as a string (e.g., "16:9")
	const getAspectRatio = (width: number, height: number): string => {
		const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
		const divisor = gcd(width, height);
		const w = width / divisor;
		const h = height / divisor;

		// Check if it's close to common aspect ratios
		if (Math.abs(w / h - 16 / 9) < 0.01) return "16:9";
		if (Math.abs(w / h - 4 / 3) < 0.01) return "4:3";
		if (Math.abs(w / h - 1) < 0.01) return "1:1";
		if (Math.abs(w / h - 3 / 2) < 0.01) return "3:2";

		return `${w}:${h}`;
	};

	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button>
					<Upload className='mr-2 h-4 w-4' />
					Upload Image
				</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Upload New Image</DialogTitle>
				</DialogHeader>
				<div className='grid gap-4 py-4'>
					<div className='grid gap-2'>
						<Label htmlFor='image-file'>Select Image</Label>
						<Input
							id='image-file'
							type='file'
							accept='image/*'
							onChange={handleFileChange}
						/>
					</div>
					<div className='grid gap-2'>
						<Label htmlFor='image-name'>Image Name</Label>
						<Input
							id='image-name'
							value={name}
							onChange={(e) => setName(e.target.value)}
							placeholder='Enter image name'
						/>
					</div>
					{file && (
						<div className='mt-2'>
							<p className='text-sm text-muted-foreground'>
								File: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
							</p>
						</div>
					)}
				</div>
				<DialogFooter>
					<DialogClose ref={dialogCloseRef} asChild>
						<Button variant='outline'>Cancel</Button>
					</DialogClose>
					<Button onClick={handleUpload} disabled={uploading || !file}>
						{uploading ? (
							<>
								<span className='mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent'></span>
								Uploading...
							</>
						) : (
							"Upload"
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
