"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Trash2, ArrowLeft, Edit, Check } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { db } from "@/lib/firebase";
import {
	collection,
	getDocs,
	doc,
	addDoc,
	updateDoc,
	serverTimestamp,
	query,
	orderBy,
	getDoc,
} from "firebase/firestore";
import type {
	Product,
	ProductSize,
	Category,
	OnlineStoreLink,
	ProductImage,
} from "@/types/product";
import type { MediaItem } from "@/types/media";
import { SortableImageGallery } from "./sortable-image-gallery";
import { MediaSearch } from "@/components/dashboard/media/media-search";
import dynamic from "next/dynamic";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false });

interface Store {
	id: string;
	name: string;
	link: string;
}

interface ProductFormProps {
	productId?: string;
}

const EMPTY_SIZE: ProductSize = { size: "", unit: "", mrp: "" };
const EMPTY_STORE_LINK: OnlineStoreLink = {
	storeId: "",
	storeName: "",
	link: "",
};

export function ProductForm({ productId }: ProductFormProps) {
	const router = useRouter();
	const [formData, setFormData] = useState<Partial<Product>>({
		name: "",
		category: { id: "", name: "" },
		shortDescription: "",
		longDescription: "",
		sizes: [],
		ingredients: [],
		storageInstructions: "",
		dietaryPreferences: [],
		featured: false,
		published: false,
		isNew: false,
		images: [],
		coverImage: null,
		onlineStores: [],
	});

	const [categories, setCategories] = useState<Category[]>([]);
	const [media, setMedia] = useState<MediaItem[]>([]);
	const [stores, setStores] = useState<Store[]>([]);
	const [newSize, setNewSize] = useState<ProductSize>(EMPTY_SIZE);
	const [editingSizeIndex, setEditingSizeIndex] = useState<number | null>(null);
	const [newIngredient, setNewIngredient] = useState("");
	const [newDietaryPreference, setNewDietaryPreference] = useState("");
	const [newStoreLink, setNewStoreLink] = useState(EMPTY_STORE_LINK);
	const [editingStoreIndex, setEditingStoreIndex] = useState<number | null>(
		null
	);
	const [loading, setLoading] = useState(false);
	const [isFetching, setIsFetching] = useState(true);
	const [imageSearchTerm, setImageSearchTerm] = useState("");

	const { toast } = useToast();

	useEffect(() => {
		fetchInitialData();
	}, [productId]);

	const fetchInitialData = async () => {
		setIsFetching(true);
		try {
			await Promise.all([fetchCategories(), fetchMedia(), fetchStores()]);
			if (productId) {
				const productDoc = await getDoc(doc(db, "products", productId));
				if (productDoc.exists()) {
					const productData = productDoc.data() as Product;
					setFormData({ ...productData });
				} else {
					toast({
						title: "Error",
						description: "Product not found.",
						variant: "destructive",
					});
					router.push("/dashboard/products");
				}
			}
		} catch (error) {
			console.error("Error fetching initial data:", error);
			toast({
				title: "Error",
				description: "Failed to load data.",
				variant: "destructive",
			});
		} finally {
			setIsFetching(false);
		}
	};

	const fetchCategories = async () => {
		const q = query(collection(db, "categories"), orderBy("name"));
		const snapshot = await getDocs(q);
		setCategories(
			snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Category))
		);
	};

	const fetchMedia = async () => {
		const q = query(collection(db, "media"), orderBy("createdAt", "desc"));
		const snapshot = await getDocs(q);
		setMedia(
			snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as MediaItem))
		);
	};

	const fetchStores = async () => {
		const q = query(collection(db, "onlinePortals"), orderBy("name"));
		const snapshot = await getDocs(q);
		setStores(
			snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Store))
		);
	};

	const handleInputChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleAddOrUpdateSize = () => {
		if (!newSize.size.trim() || !newSize.unit.trim() || !newSize.mrp.trim())
			return;
		const updatedSizes = [...(formData.sizes || [])];
		if (editingSizeIndex !== null) {
			updatedSizes[editingSizeIndex] = newSize;
		} else {
			updatedSizes.push(newSize);
		}
		setFormData((prev) => ({ ...prev, sizes: updatedSizes }));
		setNewSize(EMPTY_SIZE);
		setEditingSizeIndex(null);
	};

	const handleEditSize = (index: number) => {
		setEditingSizeIndex(index);
		setNewSize(formData.sizes![index]);
	};

	const handleCancelEditSize = () => {
		setEditingSizeIndex(null);
		setNewSize(EMPTY_SIZE);
	};

	const handleRemoveSize = (index: number) => {
		setFormData((prev) => ({
			...prev,
			sizes: prev.sizes?.filter((_, i) => i !== index),
		}));
		if (editingSizeIndex === index) handleCancelEditSize();
	};

	const handleAddOrUpdateStore = () => {
		if (!newStoreLink.storeId || !newStoreLink.link.trim()) return;
		const store = stores.find((s) => s.id === newStoreLink.storeId);
		if (!store) return;
		const linkToSave = { ...newStoreLink, storeName: store.name };
		const updatedStores = [...(formData.onlineStores || [])];
		if (editingStoreIndex !== null) {
			updatedStores[editingStoreIndex] = linkToSave;
		} else {
			updatedStores.push(linkToSave);
		}
		setFormData((prev) => ({ ...prev, onlineStores: updatedStores }));
		setNewStoreLink(EMPTY_STORE_LINK);
		setEditingStoreIndex(null);
	};

	const handleEditStore = (index: number) => {
		setEditingStoreIndex(index);
		setNewStoreLink(formData.onlineStores![index]);
	};

	const handleCancelEditStore = () => {
		setEditingStoreIndex(null);
		setNewStoreLink(EMPTY_STORE_LINK);
	};

	const handleRemoveStore = (index: number) => {
		setFormData((prev) => ({
			...prev,
			onlineStores: prev.onlineStores?.filter((_, i) => i !== index),
		}));
		if (editingStoreIndex === index) handleCancelEditStore();
	};

	const handleAddIngredient = () => {
		if (!newIngredient.trim()) return;
		setFormData((prev) => ({
			...prev,
			ingredients: [...(prev.ingredients || []), newIngredient.trim()],
		}));
		setNewIngredient("");
	};

	const handleRemoveIngredient = (index: number) => {
		setFormData((prev) => ({
			...prev,
			ingredients: prev.ingredients?.filter((_, i) => i !== index),
		}));
	};

	const handleAddDietaryPreference = () => {
		if (!newDietaryPreference.trim()) return;
		setFormData((prev) => ({
			...prev,
			dietaryPreferences: [
				...(prev.dietaryPreferences || []),
				newDietaryPreference.trim(),
			],
		}));
		setNewDietaryPreference("");
	};

	const handleRemoveDietaryPreference = (index: number) => {
		setFormData((prev) => ({
			...prev,
			dietaryPreferences: prev.dietaryPreferences?.filter(
				(_, i) => i !== index
			),
		}));
	};

	const handleAddImage = (mediaId: string) => {
		const allImages = [formData.coverImage, ...(formData.images || [])].filter(
			Boolean
		);
		const imageExists = allImages.some((img) => img?.id === mediaId);
		if (imageExists) return;

		const imageToAdd = media.find((item) => item.id === mediaId);
		if (imageToAdd) {
			const newImage: ProductImage = {
				id: imageToAdd.id,
				name: imageToAdd.name,
				url: imageToAdd.url,
			};

			// If this is the first image, make it the cover automatically
			if (
				!formData.coverImage &&
				(!formData.images || formData.images.length === 0)
			) {
				setFormData((prev) => ({
					...prev,
					coverImage: newImage,
				}));
			} else {
				// Otherwise add to images array
				setFormData((prev) => ({
					...prev,
					images: [...(prev.images || []), newImage],
				}));
			}
		}
	};

	const handleRemoveImage = (index: number) => {
		// Get combined array for display
		const allImages = [formData.coverImage, ...(formData.images || [])].filter(
			Boolean
		) as ProductImage[];
		const imageToRemove = allImages[index];

		if (imageToRemove.id === formData.coverImage?.id) {
			// Removing the cover image - promote the first image from images array to cover
			const remainingImages = formData.images || [];
			if (remainingImages.length > 0) {
				const newCover = remainingImages[0];
				const newImages = remainingImages.slice(1);
				setFormData((prev) => ({
					...prev,
					coverImage: newCover,
					images: newImages,
				}));
			} else {
				// No more images, just remove the cover
				setFormData((prev) => ({ ...prev, coverImage: null }));
			}
		} else {
			// Removing from images array
			setFormData((prev) => ({
				...prev,
				images: prev.images?.filter((img) => img.id !== imageToRemove.id),
			}));
		}
	};

	const handleSetCoverImage = (index: number) => {
		// Get combined array for display
		const allImages = [formData.coverImage, ...(formData.images || [])].filter(
			Boolean
		) as ProductImage[];
		const newCoverImage = allImages[index];

		if (!newCoverImage || newCoverImage.id === formData.coverImage?.id) {
			return; // Already the cover or invalid
		}

		// Swap: old cover goes to images array, new cover comes out of images array
		const updatedImages = [...(formData.images || [])];

		// If there was an old cover image, add it to the images array
		if (formData.coverImage) {
			updatedImages.push(formData.coverImage);
		}

		// Remove the new cover image from the images array
		const finalImages = updatedImages.filter(
			(img) => img.id !== newCoverImage.id
		);

		setFormData((prev) => ({
			...prev,
			coverImage: newCoverImage,
			images: finalImages,
		}));
	};

	const handleCategoryChange = (categoryId: string) => {
		const selectedCategory = categories.find((cat) => cat.id === categoryId);
		if (selectedCategory) {
			setFormData((prev) => ({
				...prev,
				category: { id: selectedCategory.id, name: selectedCategory.name },
			}));
		}
	};

	const handleSubmit = async () => {
		if (!formData.name || !formData.category?.id) {
			toast({
				title: "Validation Error",
				description: "Please fill in all required fields.",
				variant: "destructive",
			});
			return;
		}

		setLoading(true);
		try {
			const dataToSave = { ...formData, updatedAt: serverTimestamp() };
			if (productId) {
				await updateDoc(doc(db, "products", productId), dataToSave);
				toast({
					title: "Success",
					description: "Product updated successfully",
				});
			} else {
				await addDoc(collection(db, "products"), {
					...dataToSave,
					createdAt: serverTimestamp(),
				});
				toast({ title: "Success", description: "Product added successfully" });
			}
			router.push("/dashboard/products");
		} catch (error) {
			console.error("Error saving product:", error);
			toast({
				title: "Error",
				description: "Failed to save product",
				variant: "destructive",
			});
		} finally {
			setLoading(false);
		}
	};

	const filteredMedia = media.filter((item) =>
		item.name.toLowerCase().includes(imageSearchTerm.toLowerCase())
	);

	if (isFetching) {
		return (
			<div className='flex items-center justify-center h-screen'>
				Loading...
			</div>
		);
	}

	return (
		<div className='container mx-auto p-4'>
			<div className='flex items-center justify-between mb-6'>
				<div className='flex items-center gap-4'>
					<Button variant='outline' size='icon' onClick={() => router.back()}>
						<ArrowLeft className='h-4 w-4' />
					</Button>
					<h1 className='text-2xl font-bold'>
						{productId ? "Edit Product" : "Create New Product"}
					</h1>
				</div>
				<Button onClick={handleSubmit} disabled={loading}>
					{loading
						? "Saving..."
						: productId
						? "Update Product"
						: "Save Product"}
				</Button>
			</div>

			<Card className='mb-8'>
				<CardHeader className='flex flex-row items-center justify-between space-y-0'>
					<CardTitle>Images</CardTitle>
					<div className='flex gap-2'>
						<MediaSearch onSearch={setImageSearchTerm} />
						<Select onValueChange={handleAddImage} value=''>
							<SelectTrigger className='w-[250px]'>
								<SelectValue placeholder='Select an image to add' />
							</SelectTrigger>
							<SelectContent>
								{filteredMedia.map((item) => (
									<SelectItem key={item.id} value={item.id}>
										{item.name}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardHeader>
				<CardContent>
					<SortableImageGallery
						images={
							[formData.coverImage, ...(formData.images || [])].filter(
								Boolean
							) as ProductImage[]
						}
						coverImageId={formData.coverImage?.id}
						onImagesReorder={(reorderedImages) => {
							// After reordering, separate cover from other images
							const newCover = reorderedImages.find(
								(img) => img.id === formData.coverImage?.id
							);
							const newImages = reorderedImages.filter(
								(img) => img.id !== formData.coverImage?.id
							);
							setFormData((prev) => ({
								...prev,
								coverImage: newCover || prev.coverImage,
								images: newImages,
							}));
						}}
						onImageRemove={handleRemoveImage}
						onSetCoverImage={handleSetCoverImage}
					/>
				</CardContent>
			</Card>

			<div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
				<div className='lg:col-span-2 space-y-6'>
					<Card>
						<CardHeader>
							<CardTitle>Basic Information</CardTitle>
						</CardHeader>
						<CardContent className='space-y-4'>
							<div className='grid gap-2'>
								<Label htmlFor='name'>Name</Label>
								<Input
									id='name'
									name='name'
									value={formData.name}
									onChange={handleInputChange}
									placeholder='Enter product name'
								/>
							</div>
							<div className='grid gap-2'>
								<Label htmlFor='category'>Category</Label>
								<Select
									value={formData.category?.id || ""}
									onValueChange={handleCategoryChange}
								>
									<SelectTrigger>
										<SelectValue placeholder='Select category' />
									</SelectTrigger>
									<SelectContent>
										{categories.map((c) => (
											<SelectItem key={c.id} value={c.id}>
												{c.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div className='grid gap-2'>
								<Label htmlFor='shortDescription'>Short Description</Label>
								<Textarea
									id='shortDescription'
									name='shortDescription'
									value={formData.shortDescription}
									onChange={handleInputChange}
									placeholder='Enter short description'
								/>
							</div>
							<div className='grid gap-2'>
								<Label htmlFor='longDescription'>Long Description</Label>
								<div data-color-mode='light'>
									<MDEditor
										value={formData.longDescription}
										onChange={(value) =>
											setFormData((prev) => ({
												...prev,
												longDescription: value || "",
											}))
										}
										preview='edit'
										height={300}
									/>
								</div>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Pricing & Sizes</CardTitle>
						</CardHeader>
						<CardContent>
							<div className='flex gap-2 mb-4 items-center'>
								<Input
									placeholder='Size'
									value={newSize.size}
									onChange={(e) =>
										setNewSize({ ...newSize, size: e.target.value })
									}
									className='flex-1'
								/>
								<Select
									value={newSize.unit}
									onValueChange={(value) =>
										setNewSize({ ...newSize, unit: value })
									}
								>
									<SelectTrigger className='flex-1'>
										<SelectValue placeholder='Unit' />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value='gm'>gram</SelectItem>
										<SelectItem value='Kg'>Kilogram</SelectItem>
									</SelectContent>
								</Select>
								<Input
									placeholder='MRP'
									value={newSize.mrp}
									onChange={(e) =>
										setNewSize({ ...newSize, mrp: e.target.value })
									}
									className='flex-1'
								/>
								<Button
									type='button'
									onClick={handleAddOrUpdateSize}
									size='icon'
									className='flex-shrink-0'
								>
									{editingSizeIndex !== null ? (
										<Check className='h-4 w-4' />
									) : (
										<PlusCircle className='h-4 w-4' />
									)}
								</Button>
								{editingSizeIndex !== null && (
									<Button
										type='button'
										onClick={handleCancelEditSize}
										size='icon'
										variant='outline'
										className='flex-shrink-0'
									>
										X
									</Button>
								)}
							</div>
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead className='h-10'>Size</TableHead>
										<TableHead className='h-10'>Unit</TableHead>
										<TableHead className='h-10'>MRP</TableHead>
										<TableHead className='h-10 text-right'>Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{formData.sizes?.map((size, index) => (
										<TableRow key={index}>
											<TableCell className='py-2'>{size.size}</TableCell>
											<TableCell className='py-2'>{size.unit}</TableCell>
											<TableCell className='py-2'>{size.mrp}</TableCell>
											<TableCell className='py-2 text-right'>
												<Button
													variant='ghost'
													size='icon'
													onClick={() => handleEditSize(index)}
												>
													<Edit className='h-4 w-4' />
												</Button>
												<Button
													variant='ghost'
													size='icon'
													onClick={() => handleRemoveSize(index)}
												>
													<Trash2 className='h-4 w-4' />
												</Button>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Online Stores</CardTitle>
						</CardHeader>
						<CardContent>
							<div className='flex gap-2 mb-4 items-center'>
								<Select
									value={newStoreLink.storeId}
									onValueChange={(value) =>
										setNewStoreLink((prev) => ({ ...prev, storeId: value }))
									}
								>
									<SelectTrigger>
										<SelectValue placeholder='Select a store' />
									</SelectTrigger>
									<SelectContent>
										{stores.map((store) => (
											<SelectItem key={store.id} value={store.id}>
												{store.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
								<Input
									placeholder='Product link'
									value={newStoreLink.link}
									onChange={(e) =>
										setNewStoreLink((prev) => ({
											...prev,
											link: e.target.value,
										}))
									}
								/>
								<Button
									type='button'
									onClick={handleAddOrUpdateStore}
									size='icon'
									className='flex-shrink-0'
								>
									{editingStoreIndex !== null ? (
										<Check className='h-4 w-4' />
									) : (
										<PlusCircle className='h-4 w-4' />
									)}
								</Button>
								{editingStoreIndex !== null && (
									<Button
										type='button'
										onClick={handleCancelEditStore}
										size='icon'
										variant='outline'
										className='flex-shrink-0'
									>
										X
									</Button>
								)}
							</div>
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead className='h-10'>Store</TableHead>
										<TableHead className='h-10'>Link</TableHead>
										<TableHead className='h-10 text-right'>Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{formData.onlineStores?.map((storeLink, index) => (
										<TableRow key={index}>
											<TableCell className='py-2'>
												{storeLink.storeName}
											</TableCell>
											<TableCell className='py-2'>
												<a
													href={storeLink.link}
													target='_blank'
													rel='noopener noreferrer'
													className='text-primary hover:underline'
												>
													{storeLink.link}
												</a>
											</TableCell>
											<TableCell className='py-2 text-right'>
												<Button
													variant='ghost'
													size='icon'
													onClick={() => handleEditStore(index)}
												>
													<Edit className='h-4 w-4' />
												</Button>
												<Button
													variant='ghost'
													size='icon'
													onClick={() => handleRemoveStore(index)}
												>
													<Trash2 className='h-4 w-4' />
												</Button>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</CardContent>
					</Card>
				</div>

				{/* Sidebar */}
				<div className='space-y-6'>
					<Card>
						<CardHeader>
							<CardTitle>Status & Visibility</CardTitle>
						</CardHeader>
						<CardContent className='space-y-4'>
							<div className='flex items-center justify-between'>
								<Label htmlFor='published'>Published</Label>
								<Checkbox
									id='published'
									checked={formData.published}
									onCheckedChange={(checked) =>
										setFormData((prev) => ({ ...prev, published: !!checked }))
									}
								/>
							</div>
							<div className='flex items-center justify-between'>
								<Label htmlFor='featured'>Featured</Label>
								<Checkbox
									id='featured'
									checked={formData.featured}
									onCheckedChange={(checked) =>
										setFormData((prev) => ({ ...prev, featured: !!checked }))
									}
								/>
							</div>
							<div className='flex items-center justify-between'>
								<Label htmlFor='isNew'>Mark as New</Label>
								<Checkbox
									id='isNew'
									checked={formData.isNew}
									onCheckedChange={(checked) =>
										setFormData((prev) => ({ ...prev, isNew: !!checked }))
									}
								/>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Details</CardTitle>
						</CardHeader>
						<CardContent className='space-y-6'>
							<div>
								<Label className='mb-2 block'>Ingredients</Label>
								<div className='flex gap-2 items-center'>
									<Input
										placeholder='Enter ingredient'
										value={newIngredient}
										onChange={(e) => setNewIngredient(e.target.value)}
									/>
									<Button
										type='button'
										onClick={handleAddIngredient}
										size='icon'
										className='flex-shrink-0'
									>
										<PlusCircle className='h-4 w-4' />
									</Button>
								</div>
								<div className='flex flex-wrap gap-2 mt-2'>
									{formData.ingredients?.map((ingredient, index) => (
										<div
											key={index}
											className='flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm'
										>
											{ingredient}
											<Button
												variant='ghost'
												size='icon'
												className='h-4 w-4 rounded-full'
												onClick={() => handleRemoveIngredient(index)}
											>
												<Trash2 className='h-3 w-3' />
											</Button>
										</div>
									))}
								</div>
							</div>
							<div>
								<Label htmlFor='storageInstructions'>
									Storage Instructions
								</Label>
								<Input
									id='storageInstructions'
									name='storageInstructions'
									value={formData.storageInstructions}
									onChange={handleInputChange}
									placeholder='Enter storage instructions'
								/>
							</div>
							<div>
								<Label className='mb-2 block'>Dietary Preferences</Label>
								<div className='flex gap-2 items-center'>
									<Input
										placeholder='e.g., Vegan, Gluten-Free'
										value={newDietaryPreference}
										onChange={(e) => setNewDietaryPreference(e.target.value)}
									/>
									<Button
										type='button'
										onClick={handleAddDietaryPreference}
										size='icon'
										className='flex-shrink-0'
									>
										<PlusCircle className='h-4 w-4' />
									</Button>
								</div>
								<div className='flex flex-wrap gap-2 mt-2'>
									{formData.dietaryPreferences?.map((preference, index) => (
										<div
											key={index}
											className='flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm'
										>
											{preference}
											<Button
												variant='ghost'
												size='icon'
												className='h-4 w-4 rounded-full'
												onClick={() => handleRemoveDietaryPreference(index)}
											>
												<Trash2 className='h-3 w-3' />
											</Button>
										</div>
									))}
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
