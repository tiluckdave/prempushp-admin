"use client";

import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
	DialogFooter,
	DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Upload, X } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import Image from "next/image";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";

interface MediaUploadProps {
	onRefresh: () => void;
}

interface UploadableFile {
	file: File;
	id: string;
	name: string;
	preview: string;
}

export function BulkMediaUpload({ onRefresh }: MediaUploadProps) {
	const [files, setFiles] = useState<UploadableFile[]>([]);
	const [uploading, setUploading] = useState(false);
	const { toast } = useToast();
	const dialogCloseRef = useRef<HTMLButtonElement>(null);

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files) {
			const newFiles = Array.from(e.target.files);

			if (files.length + newFiles.length > 4) {
				toast({
					title: "Error",
					description: "You can upload a maximum of 4 images at a time.",
					variant: "destructive",
				});
				return;
			}

			const uploadableFiles: UploadableFile[] = newFiles.map((file) => ({
				file,
				id: crypto.randomUUID(),
				name: file.name.split(".").slice(0, -1).join("."),
				preview: URL.createObjectURL(file),
			}));

			setFiles((prev) => [...prev, ...uploadableFiles]);
			// Reset file input so user can add more files after initial selection
			e.target.value = "";
		}
	};

	const handleNameChange = (id: string, newName: string) => {
		setFiles((prev) =>
			prev.map((file) => (file.id === id ? { ...file, name: newName } : file))
		);
	};

	const handleRemoveFile = (id: string) => {
		setFiles((prev) => prev.filter((file) => file.id !== id));
	};

	const getAspectRatio = (width: number, height: number): string => {
		const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
		const divisor = gcd(width, height);
		return `${width / divisor}:${height / divisor}`;
	};

	const handleUpload = async () => {
		if (files.length === 0) {
			toast({
				title: "No files selected",
				description: "Please select files to upload.",
				variant: "destructive",
			});
			return;
		}

		if (files.some((f) => !f.name.trim())) {
			toast({
				title: "Missing names",
				description: "Please provide a name for each image.",
				variant: "destructive",
			});
			return;
		}

		setUploading(true);

		try {
			const uploadPromises = files.map(async (uploadableFile) => {
				const { file, name } = uploadableFile;

				// Upload to Cloudinary
				const formData = new FormData();
				formData.append("file", file);
				formData.append("upload_preset", "admin_dashboard");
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
						`Failed to upload ${name} to Cloudinary: ${response.statusText}`
					);
				}
				const data = await response.json();

				// Get image dimensions for aspect ratio
				const img = document.createElement("img");
				const aspectRatio = await new Promise<string>((resolve, reject) => {
					img.onload = () =>
						resolve(getAspectRatio(img.naturalWidth, img.naturalHeight));
					img.onerror = reject;
					img.src = uploadableFile.preview;
				});

				const urlParts = data.secure_url.split("/upload/");
				const transformedUrl = `${urlParts[0]}/upload/q_auto,f_auto/${urlParts[1]}`;

				// Save to Firestore
				return addDoc(collection(db, "media"), {
					name: name.trim(),
					url: transformedUrl,
					publicId: data.public_id,
					width: data.width,
					height: data.height,
					aspectRatio,
					format: data.format,
					size: file.size,
					createdAt: serverTimestamp(),
				});
			});

			await Promise.all(uploadPromises);

			toast({
				title: "Success",
				description: `${files.length} image(s) uploaded successfully.`,
			});

			setFiles([]);
			onRefresh();
			dialogCloseRef.current?.click();
		} catch (error) {
			console.error("Error uploading images:", error);
			toast({
				title: "Error",
				description:
					error instanceof Error ? error.message : "Failed to upload images.",
				variant: "destructive",
			});
		} finally {
			setUploading(false);
		}
	};

	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button variant='outline'>
					<Upload className='mr-2 h-4 w-4' />
					Bulk Upload
				</Button>
			</DialogTrigger>
			<DialogContent className='max-w-4xl'>
				<DialogHeader>
					<DialogTitle>Bulk Upload Images</DialogTitle>
				</DialogHeader>
				<div className='grid gap-4 py-4'>
					{files.length < 4 && (
						<div className='grid gap-2'>
							<Label htmlFor='image-files'>
								Select Images ({files.length}/4)
							</Label>
							<Input
								id='image-files'
								type='file'
								accept='image/*'
								multiple
								onChange={handleFileChange}
								disabled={files.length >= 4}
							/>
						</div>
					)}

					{files.length > 0 && (
						<ScrollArea className='h-96'>
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead className='w-[100px]'>Preview</TableHead>
										<TableHead>Name</TableHead>
										<TableHead className='w-[100px] text-right'>
											Actions
										</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{files.map((file) => (
										<TableRow key={file.id}>
											<TableCell>
												<div className='relative w-16 h-16 rounded-md overflow-hidden'>
													<Image
														src={file.preview}
														alt={file.name}
														fill
														className='object-cover'
													/>
												</div>
											</TableCell>
											<TableCell>
												<Input
													value={file.name}
													onChange={(e) =>
														handleNameChange(file.id, e.target.value)
													}
													placeholder='Enter image name'
												/>
											</TableCell>
											<TableCell className='text-right'>
												<Button
													variant='ghost'
													size='icon'
													onClick={() => handleRemoveFile(file.id)}
												>
													<X className='h-4 w-4' />
												</Button>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</ScrollArea>
					)}
				</div>
				<DialogFooter>
					<DialogClose ref={dialogCloseRef} asChild>
						<Button variant='outline'>Cancel</Button>
					</DialogClose>
					<Button onClick={handleUpload} disabled={uploading || files.length === 0}>
						{uploading
							? `Uploading ${files.length} image(s)...`
							: `Upload ${files.length} image(s)`}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

