"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
	DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { PlusCircle, Pencil, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { db } from "@/lib/firebase";
import {
	collection,
	addDoc,
	getDocs,
	doc,
	updateDoc,
	deleteDoc,
	serverTimestamp,
	query,
	orderBy,
} from "firebase/firestore";

interface Category {
	id: string;
	name: string;
	createdAt: any;
	updatedAt: any;
}

export function CategoryTable() {
	const [categories, setCategories] = useState<Category[]>([]);
	const [loading, setLoading] = useState(true);
	const [newCategory, setNewCategory] = useState("");
	const [editCategory, setEditCategory] = useState<Category | null>(null);
	const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
	const { toast } = useToast();
	const [searchTerm, setSearchTerm] = useState("");

	useEffect(() => {
		fetchCategories();
	}, []);

	const fetchCategories = async () => {
		try {
			const categoriesQuery = query(
				collection(db, "categories"),
				orderBy("createdAt", "desc")
			);
			const snapshot = await getDocs(categoriesQuery);

			const categoryList = snapshot.docs.map((doc) => ({
				id: doc.id,
				...doc.data(),
			})) as Category[];

			setCategories(categoryList);
			setLoading(false);
		} catch (error) {
			console.error("Error fetching categories:", error);
			toast({
				title: "Error",
				description: "Failed to load categories",
				variant: "destructive",
			});
			setLoading(false);
		}
	};

	const handleAddCategory = async () => {
		if (!newCategory.trim()) {
			toast({
				title: "Error",
				description: "Category name cannot be empty",
				variant: "destructive",
			});
			return;
		}

		try {
			await addDoc(collection(db, "categories"), {
				name: newCategory.trim(),
				createdAt: serverTimestamp(),
				updatedAt: serverTimestamp(),
			});

			setNewCategory("");
			setIsAddDialogOpen(false);
			fetchCategories();

			toast({
				title: "Success",
				description: "Category added successfully",
			});
		} catch (error) {
			console.error("Error adding category:", error);
			toast({
				title: "Error",
				description: "Failed to add category",
				variant: "destructive",
			});
		}
	};

	const handleUpdateCategory = async () => {
		if (!editCategory || !editCategory.name.trim()) {
			toast({
				title: "Error",
				description: "Category name cannot be empty",
				variant: "destructive",
			});
			return;
		}

		try {
			const categoryRef = doc(db, "categories", editCategory.id);
			await updateDoc(categoryRef, {
				name: editCategory.name.trim(),
				updatedAt: serverTimestamp(),
			});

			setEditCategory(null);
			setIsEditDialogOpen(false);
			fetchCategories();

			toast({
				title: "Success",
				description: "Category updated successfully",
			});
		} catch (error) {
			console.error("Error updating category:", error);
			toast({
				title: "Error",
				description: "Failed to update category",
				variant: "destructive",
			});
		}
	};

	const handleDeleteCategory = async (id: string) => {
		if (!confirm("Are you sure you want to delete this category?")) return;

		try {
			await deleteDoc(doc(db, "categories", id));
			fetchCategories();

			toast({
				title: "Success",
				description: "Category deleted successfully",
			});
		} catch (error) {
			console.error("Error deleting category:", error);
			toast({
				title: "Error",
				description: "Failed to delete category",
				variant: "destructive",
			});
		}
	};

	const openEditDialog = (category: Category) => {
		setEditCategory(category);
		setIsEditDialogOpen(true);
	};

	const filteredCategories = categories.filter((category) =>
		category.name.toLowerCase().includes(searchTerm.toLowerCase())
	);

	return (
		<Card>
			<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
				<CardTitle>Product Categories</CardTitle>
				<Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
					<DialogTrigger asChild>
						<Button size='sm'>
							<PlusCircle className='mr-2 h-4 w-4' />
							Add Category
						</Button>
					</DialogTrigger>
					<DialogContent>
						<DialogHeader>
							<DialogTitle>Add New Category</DialogTitle>
						</DialogHeader>
						<div className='grid gap-4 py-4'>
							<div className='grid gap-2'>
								<Label htmlFor='name'>Category Name</Label>
								<Input
									id='name'
									value={newCategory}
									onChange={(e) => setNewCategory(e.target.value)}
									placeholder='Enter category name'
								/>
							</div>
						</div>
						<DialogFooter>
							<Button
								variant='outline'
								onClick={() => setIsAddDialogOpen(false)}
							>
								Cancel
							</Button>
							<Button onClick={handleAddCategory}>Add Category</Button>
						</DialogFooter>
					</DialogContent>
				</Dialog>
			</CardHeader>
			<CardContent>
				<div className='mb-4'>
					<Input
						placeholder='Search categories...'
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						className='max-w-xs'
					/>
				</div>
				{loading ? (
					<div className='flex justify-center p-4'>
						<div className='h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent'></div>
					</div>
				) : (
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>ID</TableHead>
								<TableHead>Name</TableHead>
								<TableHead className='w-[100px] text-right'>Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{filteredCategories.length === 0 ? (
								<TableRow>
									<TableCell colSpan={3} className='text-center'>
										No categories found
									</TableCell>
								</TableRow>
							) : (
								filteredCategories.map((category) => (
									<TableRow key={category.id}>
										<TableCell className='font-mono text-xs'>
											{category.id}
										</TableCell>
										<TableCell>{category.name}</TableCell>
										<TableCell className='text-right'>
											<div className='flex justify-end gap-2'>
												<Button
													variant='ghost'
													size='icon'
													onClick={() => openEditDialog(category)}
												>
													<Pencil className='h-4 w-4' />
													<span className='sr-only'>Edit</span>
												</Button>
												<Button
													variant='ghost'
													size='icon'
													onClick={() => handleDeleteCategory(category.id)}
												>
													<Trash2 className='h-4 w-4' />
													<span className='sr-only'>Delete</span>
												</Button>
											</div>
										</TableCell>
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				)}
			</CardContent>

			{/* Separate Edit Dialog */}
			<Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Edit Category</DialogTitle>
					</DialogHeader>
					<div className='grid gap-4 py-4'>
						<div className='grid gap-2'>
							<Label htmlFor='edit-name'>Category Name</Label>
							<Input
								id='edit-name'
								value={editCategory?.name || ""}
								onChange={(e) =>
									setEditCategory((prev) =>
										prev ? { ...prev, name: e.target.value } : null
									)
								}
								placeholder='Enter category name'
							/>
						</div>
					</div>
					<DialogFooter>
						<Button
							variant='outline'
							onClick={() => setIsEditDialogOpen(false)}
						>
							Cancel
						</Button>
						<Button onClick={handleUpdateCategory}>Update Category</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</Card>
	);
}
