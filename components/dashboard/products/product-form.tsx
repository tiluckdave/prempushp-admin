"use client";

import type React from "react";

import { useState, useEffect } from "react";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogFooter,
} from "@/components/ui/dialog";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { PlusCircle, Trash2 } from "lucide-react";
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
} from "firebase/firestore";
import type { Product, ProductSize, Category } from "@/types/product";
import type { MediaItem } from "@/types/media";
import Image from "next/image";

interface ProductFormProps {
	product: Product | null;
	onClose: () => void;
	onProductUpdate: (products: Product[]) => void;
}

export function ProductForm({
	product,
	onClose,
	onProductUpdate,
}: ProductFormProps) {
	const [formData, setFormData] = useState<Partial<Product>>({
		name: "",
		category: {
			id: "",
			name: "",
		},
		shortDescription: "",
		longDescription: "",
		sizes: [],
		ingredients: [],
		nutritionInfo: {
			servingSize: "",
			calories: "",
			protein: "",
			carbs: "",
			fat: "",
		},
		storageInstructions: "",
		dietaryPreferences: [],
		featured: false,
		images: [],
		coverImage: null,
	});

	const [categories, setCategories] = useState<Category[]>([]);
	const [media, setMedia] = useState<MediaItem[]>([]);
	const [filteredCoverImages, setFilteredCoverImages] = useState<MediaItem[]>(
		[]
	);
	const [filteredProductImages, setFilteredProductImages] = useState<
		MediaItem[]
	>([]);
	const [newSize, setNewSize] = useState<ProductSize>({ size: "", mrp: "" });
	const [newIngredient, setNewIngredient] = useState("");
	const [newDietaryPreference, setNewDietaryPreference] = useState("");
	const [loading, setLoading] = useState(false);
	const [activeTab, setActiveTab] = useState("basic");
	const [selectedImageIds, setSelectedImageIds] = useState<string[]>([]);
	const [validationErrors, setValidationErrors] = useState<{
		name?: string;
		category?: string;
		shortDescription?: string;
	}>({});

	const { toast } = useToast();

	useEffect(() => {
		fetchCategories();
		fetchMedia();

		if (product) {
			setFormData({
				...product,
			});

			// Set selected image IDs for the dropdown
			if (product.images && product.images.length > 0) {
				setSelectedImageIds(product.images.map((img) => img.id));
			}
		}
	}, [product]);

	useEffect(() => {
		// Filter media to only show images with approximately 4:3 aspect ratio for cover images and product images
		if (media.length > 0) {
			const aspectRatioImages = media.filter((item) => {
				if (!item.width || !item.height) return false;
				const ratio = item.width / item.height;
				// Allow some flexibility in the ratio (1.3 to 1.4 is approximately 4:3)
				return ratio >= 1.3 && ratio <= 1.4;
			});
			setFilteredCoverImages(aspectRatioImages);
			setFilteredProductImages(aspectRatioImages);
		}
	}, [media]);

	const fetchCategories = async () => {
		try {
			const categoriesQuery = query(
				collection(db, "categories"),
				orderBy("name")
			);
			const snapshot = await getDocs(categoriesQuery);

			const categoryList = snapshot.docs.map((doc) => ({
				id: doc.id,
				name: doc.data().name,
				createdAt: doc.data().createdAt,
				updatedAt: doc.data().updatedAt,
			})) as Category[];

			setCategories(categoryList);
		} catch (error) {
			console.error("Error fetching categories:", error);
		}
	};

	const fetchMedia = async () => {
		try {
			const mediaQuery = query(collection(db, "media"), orderBy("name"));
			const snapshot = await getDocs(mediaQuery);

			const mediaItems = snapshot.docs.map((doc) => ({
				id: doc.id,
				...doc.data(),
			})) as MediaItem[];

			setMedia(mediaItems);
		} catch (error) {
			console.error("Error fetching media:", error);
		}
	};

	const handleInputChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));

		// Clear validation error when field is filled
		if (validationErrors[name as keyof typeof validationErrors]) {
			setValidationErrors((prev) => ({ ...prev, [name]: undefined }));
		}
	};

	const handleNutritionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => ({
			...prev,
			nutritionInfo: {
				...prev.nutritionInfo!,
				[name]: value,
			},
		}));
	};

	const handleCheckboxChange = (checked: boolean) => {
		setFormData((prev) => ({ ...prev, featured: checked }));
	};

	const handleAddSize = () => {
		if (!newSize.size.trim() || !newSize.mrp.trim()) return;

		setFormData((prev) => ({
			...prev,
			sizes: [...(prev.sizes || []), { ...newSize }],
		}));

		setNewSize({ size: "", mrp: "" });
	};

	const handleRemoveSize = (index: number) => {
		setFormData((prev) => ({
			...prev,
			sizes: prev.sizes?.filter((_, i) => i !== index),
		}));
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

	const handleImagesChange = (selectedIds: string[]) => {
		setSelectedImageIds(selectedIds);

		const selectedImages = media
			.filter((item) => selectedIds.includes(item.id))
			.map((item) => ({
				id: item.id,
				name: item.name,
				url: item.url,
			}));

		setFormData((prev) => ({
			...prev,
			images: selectedImages,
		}));
	};

	const handleCoverImageChange = (selectedId: string) => {
		const selectedImage = media.find((item) => item.id === selectedId);

		if (selectedImage) {
			setFormData((prev) => ({
				...prev,
				coverImage: {
					id: selectedImage.id,
					name: selectedImage.name,
					url: selectedImage.url,
				},
			}));
		}
	};

	const handleCategoryChange = (categoryId: string) => {
		const selectedCategory = categories.find((cat) => cat.id === categoryId);

		if (selectedCategory) {
			setFormData((prev) => ({
				...prev,
				category: {
					id: selectedCategory.id,
					name: selectedCategory.name,
				},
			}));

			// Clear category validation error
			if (validationErrors.category) {
				setValidationErrors((prev) => ({ ...prev, category: undefined }));
			}
		}
	};

	const validateForm = () => {
		const errors: {
			name?: string;
			category?: string;
			shortDescription?: string;
		} = {};

		if (!formData.name?.trim()) {
			errors.name = "Product name is required";
		}

		if (!formData.category?.id) {
			errors.category = "Category is required";
		}

		if (!formData.shortDescription?.trim()) {
			errors.shortDescription = "Short description is required";
		}

		setValidationErrors(errors);
		return Object.keys(errors).length === 0;
	};

	const handleSubmit = async () => {
		// Validate required fields
		if (!validateForm()) {
			toast({
				title: "Validation Error",
				description: "Please fill in all required fields",
				variant: "destructive",
			});
			return;
		}

		setLoading(true);

		try {
			if (product) {
				// Update existing product
				const productRef = doc(db, "products", product.id);
				await updateDoc(productRef, {
					...formData,
					updatedAt: serverTimestamp(),
				});

				toast({
					title: "Success",
					description: "Product updated successfully",
				});
			} else {
				// Add new product
				await addDoc(collection(db, "products"), {
					...formData,
					createdAt: serverTimestamp(),
					updatedAt: serverTimestamp(),
				});

				toast({
					title: "Success",
					description: "Product added successfully",
				});
			}

			// Fetch updated products
			const productsQuery = query(
				collection(db, "products"),
				orderBy("createdAt", "desc")
			);
			const snapshot = await getDocs(productsQuery);

			const productItems = snapshot.docs.map((doc) => ({
				id: doc.id,
				...doc.data(),
			})) as Product[];

			onProductUpdate(productItems);
			onClose();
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

	const handleAddImage = (imageId: string) => {
		if (imageId === "image-selector" || selectedImageIds.includes(imageId))
			return;

		const newSelectedIds = [...selectedImageIds, imageId];
		handleImagesChange(newSelectedIds);
	};

	const handleRemoveImage = (index: number) => {
		const updatedImages = formData.images?.filter((_, i) => i !== index) || [];
		const updatedImageIds = updatedImages.map((img) => img.id);

		setSelectedImageIds(updatedImageIds);
		setFormData((prev) => ({
			...prev,
			images: updatedImages,
		}));
	};

	return (
		<Dialog open onOpenChange={onClose}>
			<DialogContent className='max-w-4xl max-h-[90vh] overflow-y-auto'>
				<DialogHeader>
					<DialogTitle>
						{product ? "Edit Product" : "Add New Product"}
					</DialogTitle>
				</DialogHeader>

				<Tabs value={activeTab} onValueChange={setActiveTab}>
					<TabsList className='grid grid-cols-4 mb-4'>
						<TabsTrigger value='basic'>Basic Info</TabsTrigger>
						<TabsTrigger value='details'>Details</TabsTrigger>
						<TabsTrigger value='nutrition'>Nutrition & Diet</TabsTrigger>
						<TabsTrigger value='images'>Images</TabsTrigger>
					</TabsList>

					<TabsContent value='basic' className='space-y-4'>
						<div className='grid grid-cols-2 gap-4'>
							<div className='space-y-2'>
								<Label htmlFor='name' className='flex items-center'>
									Product Name <span className='text-red-500 ml-1'>*</span>
								</Label>
								<Input
									id='name'
									name='name'
									value={formData.name}
									onChange={handleInputChange}
									placeholder='Enter product name'
									required
									className={validationErrors.name ? "border-red-500" : ""}
								/>
								{validationErrors.name && (
									<p className='text-sm text-red-500'>
										{validationErrors.name}
									</p>
								)}
							</div>

							<div className='space-y-2'>
								<Label htmlFor='category' className='flex items-center'>
									Category <span className='text-red-500 ml-1'>*</span>
								</Label>
								<Select
									value={formData.category?.id}
									onValueChange={handleCategoryChange}
								>
									<SelectTrigger
										className={
											validationErrors.category ? "border-red-500" : ""
										}
									>
										<SelectValue placeholder='Select category' />
									</SelectTrigger>
									<SelectContent>
										{categories.length === 0 ? (
											<SelectItem value='no-categories'>
												No categories available
											</SelectItem>
										) : (
											categories.map((category) => (
												<SelectItem key={category.id} value={category.id}>
													{category.name}
												</SelectItem>
											))
										)}
									</SelectContent>
								</Select>
								{validationErrors.category && (
									<p className='text-sm text-red-500'>
										{validationErrors.category}
									</p>
								)}
							</div>
						</div>

						<div className='space-y-2'>
							<Label htmlFor='shortDescription' className='flex items-center'>
								Short Description <span className='text-red-500 ml-1'>*</span>
							</Label>
							<Textarea
								id='shortDescription'
								name='shortDescription'
								value={formData.shortDescription}
								onChange={handleInputChange}
								placeholder='Enter a brief description'
								rows={2}
								required
								className={
									validationErrors.shortDescription ? "border-red-500" : ""
								}
							/>
							{validationErrors.shortDescription && (
								<p className='text-sm text-red-500'>
									{validationErrors.shortDescription}
								</p>
							)}
						</div>

						<div className='space-y-2'>
							<Label htmlFor='longDescription'>Long Description</Label>
							<Textarea
								id='longDescription'
								name='longDescription'
								value={formData.longDescription}
								onChange={handleInputChange}
								placeholder='Enter detailed description'
								rows={5}
							/>
						</div>

						<div className='flex items-center space-x-2'>
							<Checkbox
								id='featured'
								checked={formData.featured}
								onCheckedChange={handleCheckboxChange}
							/>
							<Label htmlFor='featured'>Featured Product</Label>
						</div>
					</TabsContent>

					<TabsContent value='details' className='space-y-6'>
						<div className='space-y-4'>
							<div className='flex items-center justify-between'>
								<Label>Available Sizes & Prices</Label>
								<div className='flex gap-2'>
									<Input
										placeholder='Size (e.g., 250g)'
										value={newSize.size}
										onChange={(e) =>
											setNewSize((prev) => ({ ...prev, size: e.target.value }))
										}
										className='w-[150px]'
									/>
									<Input
										placeholder='MRP'
										value={newSize.mrp}
										onChange={(e) =>
											setNewSize((prev) => ({ ...prev, mrp: e.target.value }))
										}
										className='w-[150px]'
									/>
									<Button type='button' onClick={handleAddSize} size='sm'>
										<PlusCircle className='h-4 w-4 mr-2' />
										Add
									</Button>
								</div>
							</div>

							{formData.sizes && formData.sizes.length > 0 ? (
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Size</TableHead>
											<TableHead>MRP</TableHead>
											<TableHead className='w-[100px]'>Actions</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{formData.sizes.map((size, index) => (
											<TableRow key={index}>
												<TableCell>{size.size}</TableCell>
												<TableCell>{size.mrp}</TableCell>
												<TableCell>
													<Button
														variant='ghost'
														size='icon'
														onClick={() => handleRemoveSize(index)}
													>
														<Trash2 className='h-4 w-4' />
														<span className='sr-only'>Remove</span>
													</Button>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							) : (
								<p className='text-sm text-muted-foreground'>
									No sizes added yet
								</p>
							)}
						</div>

						<div className='space-y-4'>
							<div className='flex items-center justify-between'>
								<Label>Ingredients</Label>
								<div className='flex gap-2'>
									<Input
										placeholder='Enter ingredient'
										value={newIngredient}
										onChange={(e) => setNewIngredient(e.target.value)}
										className='w-[300px]'
									/>
									<Button type='button' onClick={handleAddIngredient} size='sm'>
										<PlusCircle className='h-4 w-4 mr-2' />
										Add
									</Button>
								</div>
							</div>

							{formData.ingredients && formData.ingredients.length > 0 ? (
								<div className='flex flex-wrap gap-2'>
									{formData.ingredients.map((ingredient, index) => (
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
												<span className='sr-only'>Remove</span>
											</Button>
										</div>
									))}
								</div>
							) : (
								<p className='text-sm text-muted-foreground'>
									No ingredients added yet
								</p>
							)}
						</div>

						<div className='space-y-2'>
							<Label htmlFor='storageInstructions'>Storage Instructions</Label>
							<Textarea
								id='storageInstructions'
								name='storageInstructions'
								value={formData.storageInstructions}
								onChange={handleInputChange}
								placeholder='Enter storage instructions'
								rows={2}
							/>
						</div>
					</TabsContent>

					<TabsContent value='nutrition' className='space-y-6'>
						<div className='space-y-4'>
							<h3 className='text-lg font-medium'>Nutrition Information</h3>
							<div className='grid grid-cols-2 gap-4'>
								<div className='space-y-2'>
									<Label htmlFor='servingSize'>Serving Size</Label>
									<Input
										id='servingSize'
										name='servingSize'
										value={formData.nutritionInfo?.servingSize || ""}
										onChange={handleNutritionChange}
										placeholder='e.g., 100g'
									/>
								</div>
								<div className='space-y-2'>
									<Label htmlFor='calories'>Calories</Label>
									<Input
										id='calories'
										name='calories'
										value={formData.nutritionInfo?.calories || ""}
										onChange={handleNutritionChange}
										placeholder='e.g., 200 kcal'
									/>
								</div>
								<div className='space-y-2'>
									<Label htmlFor='protein'>Protein</Label>
									<Input
										id='protein'
										name='protein'
										value={formData.nutritionInfo?.protein || ""}
										onChange={handleNutritionChange}
										placeholder='e.g., 5g'
									/>
								</div>
								<div className='space-y-2'>
									<Label htmlFor='carbs'>Carbohydrates</Label>
									<Input
										id='carbs'
										name='carbs'
										value={formData.nutritionInfo?.carbs || ""}
										onChange={handleNutritionChange}
										placeholder='e.g., 30g'
									/>
								</div>
								<div className='space-y-2'>
									<Label htmlFor='fat'>Fat</Label>
									<Input
										id='fat'
										name='fat'
										value={formData.nutritionInfo?.fat || ""}
										onChange={handleNutritionChange}
										placeholder='e.g., 10g'
									/>
								</div>
							</div>
						</div>

						<div className='space-y-4'>
							<div className='flex items-center justify-between'>
								<Label>Dietary Preferences</Label>
								<div className='flex gap-2'>
									<Input
										placeholder='e.g., Vegan, Gluten-Free'
										value={newDietaryPreference}
										onChange={(e) => setNewDietaryPreference(e.target.value)}
										className='w-[300px]'
									/>
									<Button
										type='button'
										onClick={handleAddDietaryPreference}
										size='sm'
									>
										<PlusCircle className='h-4 w-4 mr-2' />
										Add
									</Button>
								</div>
							</div>

							{formData.dietaryPreferences &&
							formData.dietaryPreferences.length > 0 ? (
								<div className='flex flex-wrap gap-2'>
									{formData.dietaryPreferences.map((preference, index) => (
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
												<span className='sr-only'>Remove</span>
											</Button>
										</div>
									))}
								</div>
							) : (
								<p className='text-sm text-muted-foreground'>
									No dietary preferences added yet
								</p>
							)}
						</div>
					</TabsContent>

					<TabsContent value='images' className='space-y-6'>
						<div className='space-y-4'>
							<div className='flex items-center justify-between'>
								<Label>Cover Image (4:3 ratio images only)</Label>
								<Select
									value={formData.coverImage?.id || ""}
									onValueChange={handleCoverImageChange}
								>
									<SelectTrigger className='w-[300px]'>
										<SelectValue placeholder='Select cover image' />
									</SelectTrigger>
									<SelectContent>
										{filteredCoverImages.length === 0 ? (
											<SelectItem value='no-images'>
												No 4:3 ratio images available
											</SelectItem>
										) : (
											filteredCoverImages.map((item) => (
												<SelectItem key={item.id} value={item.id}>
													{item.name} ({item.width}x{item.height})
												</SelectItem>
											))
										)}
									</SelectContent>
								</Select>
							</div>

							{formData.coverImage ? (
								<div className='relative aspect-[4/3] w-full max-w-md overflow-hidden rounded-md border'>
									<Image
										src={formData.coverImage.url || "/placeholder.svg"}
										alt={formData.coverImage.name}
										fill
										className='object-cover'
									/>
								</div>
							) : (
								<div className='flex aspect-[4/3] w-full max-w-md flex-col items-center justify-center rounded-md border border-dashed p-4'>
									<p className='text-sm text-muted-foreground'>
										No cover image selected
									</p>
									<p className='text-xs text-muted-foreground mt-2'>
										Please select a 4:3 ratio image
									</p>
								</div>
							)}
						</div>

						<div className='space-y-4'>
							<div className='flex items-center justify-between'>
								<Label>Product Images (4:3 ratio images only)</Label>
								<Select value='image-selector' onValueChange={handleAddImage}>
									<SelectTrigger className='w-[300px]'>
										<SelectValue placeholder='Add product images' />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value='image-selector'>
											Select an image
										</SelectItem>
										{filteredProductImages.length === 0 ? (
											<SelectItem value='no-images' disabled>
												No 4:3 ratio images available
											</SelectItem>
										) : (
											filteredProductImages.map((item) => (
												<SelectItem key={item.id} value={item.id}>
													{item.name} ({item.width}x{item.height})
												</SelectItem>
											))
										)}
									</SelectContent>
								</Select>
							</div>

							{formData.images && formData.images.length > 0 ? (
								<div className='grid grid-cols-2 md:grid-cols-3 gap-4'>
									{formData.images.map((image, index) => (
										<div key={index} className='relative group'>
											<div className='relative aspect-[4/3] overflow-hidden rounded-md border'>
												<Image
													src={image.url || "/placeholder.svg"}
													alt={image.name}
													fill
													className='object-cover'
												/>
											</div>
											<Button
												variant='destructive'
												size='icon'
												className='absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity'
												onClick={() => handleRemoveImage(index)}
											>
												<Trash2 className='h-3 w-3' />
												<span className='sr-only'>Remove</span>
											</Button>
											<p className='mt-1 text-xs truncate'>{image.name}</p>
										</div>
									))}
								</div>
							) : (
								<p className='text-sm text-muted-foreground'>
									No product images added yet
								</p>
							)}
						</div>
					</TabsContent>
				</Tabs>

				<DialogFooter>
					<Button variant='outline' onClick={onClose}>
						Cancel
					</Button>
					<Button onClick={handleSubmit} disabled={loading}>
						{loading ? (
							<>
								<span className='mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent'></span>
								Saving...
							</>
						) : product ? (
							"Update Product"
						) : (
							"Add Product"
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
