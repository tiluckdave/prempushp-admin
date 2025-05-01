"use client";

import type React from "react";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
	DialogFooter,
} from "@/components/ui/dialog";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ImageIcon, Edit } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { db } from "@/lib/firebase";
import {
	collection,
	getDocs,
	doc,
	getDoc,
	setDoc,
	query,
	where,
} from "firebase/firestore";
import Image from "next/image";
import type { MediaItem } from "@/types/media";

interface HeroSettings {
	imageId: string;
	title: string;
	description: string;
	buttonText: string;
	buttonLink: string;
	updatedAt: any;
}

export function HeroImageSection() {
	const [heroImage, setHeroImage] = useState<MediaItem | null>(null);
	const [heroSettings, setHeroSettings] = useState<HeroSettings>({
		imageId: "",
		title: "Welcome to Our Store",
		description: "Discover our premium products",
		buttonText: "Shop Now",
		buttonLink: "/products",
		updatedAt: null,
	});
	const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
	const [selectedImageId, setSelectedImageId] = useState<string>("");
	const [loading, setLoading] = useState(true);
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const { toast } = useToast();

	useEffect(() => {
		fetchHeroSettings();
		fetchMediaItems();
	}, []);

	const fetchHeroSettings = async () => {
		try {
			const heroDoc = await getDoc(doc(db, "settings", "heroImage"));

			if (heroDoc.exists()) {
				const data = heroDoc.data() as HeroSettings;
				setHeroSettings({
					imageId: data.imageId || "",
					title: data.title || "Welcome to Our Store",
					description: data.description || "Discover our premium products",
					buttonText: data.buttonText || "Shop Now",
					buttonLink: data.buttonLink || "/products",
					updatedAt: data.updatedAt,
				});

				if (data.imageId) {
					const imageDoc = await getDoc(doc(db, "media", data.imageId));
					if (imageDoc.exists()) {
						setHeroImage({
							id: imageDoc.id,
							...imageDoc.data(),
						} as MediaItem);
					}
				}
			}

			setLoading(false);
		} catch (error) {
			console.error("Error fetching hero settings:", error);
			setLoading(false);
		}
	};

	const fetchMediaItems = async () => {
		try {
			// Only fetch images with 16:9 aspect ratio
			const mediaQuery = query(
				collection(db, "media"),
				where("aspectRatio", "==", "16:9")
			);
			const snapshot = await getDocs(mediaQuery);

			const items = snapshot.docs.map((doc) => ({
				id: doc.id,
				...doc.data(),
			})) as MediaItem[];

			setMediaItems(items);
		} catch (error) {
			console.error("Error fetching media items:", error);
		}
	};

	const handleUpdateHeroSettings = async () => {
		const imageId = selectedImageId || heroSettings.imageId;

		if (!imageId) {
			toast({
				title: "Error",
				description: "Please select an image",
				variant: "destructive",
			});
			return;
		}

		try {
			await setDoc(doc(db, "settings", "heroImage"), {
				...heroSettings,
				imageId: imageId,
				updatedAt: new Date(),
			});

			if (selectedImageId) {
				const selectedImage = mediaItems.find(
					(item) => item.id === selectedImageId
				);
				if (selectedImage) {
					setHeroImage(selectedImage);
				}
				setSelectedImageId("");
			}

			setIsDialogOpen(false);

			toast({
				title: "Success",
				description: "Hero settings updated successfully",
			});
		} catch (error) {
			console.error("Error updating hero settings:", error);
			toast({
				title: "Error",
				description: "Failed to update hero settings",
				variant: "destructive",
			});
		}
	};

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setHeroSettings((prev) => ({
			...prev,
			[name]: value,
		}));
	};

	return (
		<Card>
			<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
				<CardTitle>Hero Section</CardTitle>
				<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
					<DialogTrigger asChild>
						<Button size='sm'>
							<Edit className='mr-2 h-4 w-4' />
							Edit Hero
						</Button>
					</DialogTrigger>
					<DialogContent className='max-w-md'>
						<DialogHeader>
							<DialogTitle>Update Hero Section</DialogTitle>
						</DialogHeader>
						<div className='grid gap-4 py-4'>
							<div className='grid gap-2'>
								<Label htmlFor='hero-image'>
									Select Image (16:9 aspect ratio only)
								</Label>
								<Select
									value={selectedImageId || heroSettings.imageId}
									onValueChange={setSelectedImageId}
								>
									<SelectTrigger>
										<SelectValue placeholder='Select an image' />
									</SelectTrigger>
									<SelectContent>
										{mediaItems.length === 0 ? (
											<SelectItem value='no-images' disabled>
												No 16:9 images available
											</SelectItem>
										) : (
											mediaItems.map((item) => (
												<SelectItem key={item.id} value={item.id}>
													{item.name}
												</SelectItem>
											))
										)}
									</SelectContent>
								</Select>
							</div>

							<div className='grid gap-2'>
								<Label htmlFor='title'>Hero Title</Label>
								<Input
									id='title'
									name='title'
									value={heroSettings.title}
									onChange={handleInputChange}
									placeholder='Enter hero title'
								/>
							</div>

							<div className='grid gap-2'>
								<Label htmlFor='description'>Hero Description</Label>
								<Input
									id='description'
									name='description'
									value={heroSettings.description}
									onChange={handleInputChange}
									placeholder='Enter hero description'
								/>
							</div>

							<div className='grid gap-2'>
								<Label htmlFor='buttonText'>Button Text</Label>
								<Input
									id='buttonText'
									name='buttonText'
									value={heroSettings.buttonText}
									onChange={handleInputChange}
									placeholder='Enter button text'
								/>
							</div>

							<div className='grid gap-2'>
								<Label htmlFor='buttonLink'>Button Link</Label>
								<Input
									id='buttonLink'
									name='buttonLink'
									value={heroSettings.buttonLink}
									onChange={handleInputChange}
									placeholder='Enter button link'
								/>
							</div>
						</div>
						<DialogFooter>
							<Button variant='outline' onClick={() => setIsDialogOpen(false)}>
								Cancel
							</Button>
							<Button onClick={handleUpdateHeroSettings}>Update Hero</Button>
						</DialogFooter>
					</DialogContent>
				</Dialog>
			</CardHeader>
			<CardContent>
				{loading ? (
					<div className='flex justify-center p-4'>
						<div className='h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent'></div>
					</div>
				) : heroImage ? (
					<div className='space-y-4'>
						<div className='relative aspect-video overflow-hidden rounded-md border'>
							<Image
								src={heroImage.url || "/placeholder.svg"}
								alt={heroImage.name}
								fill
								className='object-cover'
							/>
						</div>
						<div className='space-y-2'>
							<div className='flex justify-between items-center'>
								<h3 className='font-medium'>Title:</h3>
								<p>{heroSettings.title}</p>
							</div>
							<div className='flex justify-between items-center'>
								<h3 className='font-medium'>Description:</h3>
								<p className='text-sm text-muted-foreground'>
									{heroSettings.description}
								</p>
							</div>
							<div className='flex justify-between items-center'>
								<h3 className='font-medium'>Button:</h3>
								<div className='flex items-center gap-2'>
									<span className='text-sm'>{heroSettings.buttonText}</span>
									<span className='text-xs text-muted-foreground'>→</span>
									<span className='text-xs text-muted-foreground'>
										{heroSettings.buttonLink}
									</span>
								</div>
							</div>
						</div>
					</div>
				) : (
					<div className='flex aspect-video flex-col items-center justify-center rounded-md border border-dashed p-4'>
						<ImageIcon className='h-10 w-10 text-muted-foreground' />
						<p className='mt-2 text-sm text-muted-foreground'>
							No hero image set
						</p>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
