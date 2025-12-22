"use client";

import { useState } from "react";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2, Package, ArrowDown, ArrowUp } from "lucide-react";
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
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import {
	doc,
	deleteDoc,
	collection,
	getDocs,
	query,
	orderBy,
	updateDoc,
} from "firebase/firestore";
import type { Product } from "@/types/product";
import Image from "next/image";
import { Checkbox } from "@/components/ui/checkbox";
import { Edit } from "lucide-react";
import Link from "next/link";

interface ProductsTableProps {
	products: Product[];
	loading: boolean;
	onProductUpdate: (products: Product[]) => void;
	sortField: string;
	sortDirection: "asc" | "desc";
	onSort: (field: string) => void;
}

export function ProductsTable({
	products,
	loading,
	onProductUpdate,
	sortField,
	sortDirection,
	onSort,
}: ProductsTableProps) {
	const [deleteProductId, setDeleteProductId] = useState<string | null>(null);
	const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
	const [isUpdating, setIsUpdating] = useState(false);
	const { toast } = useToast();

	const handleDeleteClick = (productId: string) => {
		setDeleteProductId(productId);
		setIsDeleteDialogOpen(true);
	};

	const handleDeleteConfirm = async () => {
		if (!deleteProductId) return;

		setIsDeleting(true);

		try {
			await deleteDoc(doc(db, "products", deleteProductId));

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

			toast({
				title: "Success",
				description: "Product deleted successfully",
			});
		} catch (error) {
			console.error("Error deleting product:", error);
			toast({
				title: "Error",
				description: "Failed to delete product",
				variant: "destructive",
			});
		} finally {
			setIsDeleting(false);
			setIsDeleteDialogOpen(false);
			setDeleteProductId(null);
		}
	};

	const handlePublishToggle = async (product: Product) => {
		setIsUpdating(true);
		try {
			const productRef = doc(db, "products", product.id);
			await updateDoc(productRef, {
				published: !product.published,
				updatedAt: new Date(),
			});

			// Update local state
			const updatedProducts = products.map((p) =>
				p.id === product.id
					? { ...p, published: !p.published, updatedAt: new Date() }
					: p
			);
			onProductUpdate(updatedProducts);

			toast({
				title: "Success",
				description: `${product.name} has been ${
					product.published ? "unpublished" : "published"
				} successfully`,
			});
		} catch (error) {
			console.error("Error updating product:", error);
			toast({
				title: "Error",
				description: `Failed to ${
					product.published ? "unpublish" : "publish"
				} "${product.name}"`,
				variant: "destructive",
			});
		} finally {
			setIsUpdating(false);
		}
	};

	const handleFeaturedToggle = async (product: Product) => {
		setIsUpdating(true);
		try {
			const productRef = doc(db, "products", product.id);
			await updateDoc(productRef, {
				featured: !product.featured,
				updatedAt: new Date(),
			});

			// Update local state
			const updatedProducts = products.map((p) =>
				p.id === product.id
					? { ...p, featured: !p.featured, updatedAt: new Date() }
					: p
			);
			onProductUpdate(updatedProducts);

			toast({
				title: "Success",
				description: `${product.name} has been ${
					product.featured ? "removed from" : "marked as"
				} featured`,
			});
		} catch (error) {
			console.error("Error updating product:", error);
			toast({
				title: "Error",
				description: `Failed to update featured status for "${product.name}"`,
				variant: "destructive",
			});
		} finally {
			setIsUpdating(false);
		}
	};

	const handleNewToggle = async (product: Product) => {
		setIsUpdating(true);
		try {
			const productRef = doc(db, "products", product.id);
			await updateDoc(productRef, {
				isNew: !product.isNew,
				updatedAt: new Date(),
			});

			// Update local state
			const updatedProducts = products.map((p) =>
				p.id === product.id
					? { ...p, isNew: !p.isNew, updatedAt: new Date() }
					: p
			);
			onProductUpdate(updatedProducts);

			toast({
				title: "Success",
				description: `${product.name} has been ${
					product.isNew ? "removed from" : "marked as"
				} new products`,
			});
		} catch (error) {
			console.error("Error updating product:", error);
			toast({
				title: "Error",
				description: `Failed to update new status for "${product.name}"`,
				variant: "destructive",
			});
		} finally {
			setIsUpdating(false);
		}
	};

	const SortIcon = ({ field }: { field: string }) => {
		if (sortField !== field) return null;
		return sortDirection === "asc" ? (
			<ArrowUp className='ml-1 h-4 w-4 inline' />
		) : (
			<ArrowDown className='ml-1 h-4 w-4 inline' />
		);
	};

	return (
		<>
			<div className='rounded-md border'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead
								className='cursor-pointer w-[25%]'
								onClick={() => onSort?.("name")}
							>
								Name{" "}
								{sortField === "name" && (sortDirection === "asc" ? "↑" : "↓")}
							</TableHead>
							<TableHead className='w-[15%]'>Category</TableHead>
							<TableHead className='w-[35%]'>Description</TableHead>
							<TableHead className='w-[40px] text-center'>New</TableHead>
							<TableHead className='w-[40px] text-center'>Feat</TableHead>
							<TableHead className='w-[40px] text-center'>Pubs</TableHead>
							<TableHead className='w-[100px] text-right'>Actions</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{loading ? (
							<TableRow>
								<TableCell
									colSpan={7}
									className='text-center text-muted-foreground'
								>
									Loading...
								</TableCell>
							</TableRow>
						) : products.length === 0 ? (
							<TableRow>
								<TableCell
									colSpan={7}
									className='text-center text-muted-foreground'
								>
									No products found.
								</TableCell>
							</TableRow>
						) : (
							products.map((product) => (
								<TableRow key={product.id}>
									<TableCell className='font-medium'>
										<div className='flex items-center gap-3'>
											{product.coverImage ? (
												<div className='relative h-10 w-10 rounded-md overflow-hidden'>
													<Image
														src={product.coverImage.url || "/placeholder.svg"}
														alt={product.name}
														fill
														className='object-cover'
													/>
												</div>
											) : (
												<div className='h-10 w-10 rounded-md bg-muted flex items-center justify-center'>
													<Package className='h-5 w-5 text-muted-foreground' />
												</div>
											)}
											<span className='truncate max-w-[200px]'>
												{product.name}
											</span>
										</div>
									</TableCell>
									<TableCell>
										<span className='inline-flex items-center rounded-full bg-muted px-2 py-1 text-xs font-medium'>
											{product.category.name}
										</span>
									</TableCell>
									<TableCell className='max-w-[300px] truncate'>
										{product.shortDescription}
									</TableCell>
									<TableCell className='text-center'>
										<div className='flex justify-center'>
											<Checkbox
												checked={product.isNew}
												onCheckedChange={() => handleNewToggle(product)}
												disabled={isUpdating}
											/>
										</div>
									</TableCell>
									<TableCell className='text-center'>
										<div className='flex justify-center'>
											<Checkbox
												checked={product.featured}
												onCheckedChange={() => handleFeaturedToggle(product)}
												disabled={isUpdating}
											/>
										</div>
									</TableCell>
									<TableCell className='text-center'>
										<div className='flex justify-center'>
											<Checkbox
												checked={product.published}
												onCheckedChange={() => handlePublishToggle(product)}
												disabled={isUpdating}
											/>
										</div>
									</TableCell>
									<TableCell className='text-right'>
										<div className='flex justify-end gap-2'>
											<Button variant='ghost' size='icon' asChild>
												<Link href={`/dashboard/products/edit/${product.id}`}>
													<Edit className='h-4 w-4' />
													<span className='sr-only'>Edit</span>
												</Link>
											</Button>
											<Button
												variant='ghost'
												size='icon'
												onClick={() => handleDeleteClick(product.id)}
												className='text-red-500 hover:text-red-600'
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
			</div>

			<AlertDialog
				open={isDeleteDialogOpen}
				onOpenChange={setIsDeleteDialogOpen}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Are you sure?</AlertDialogTitle>
						<AlertDialogDescription>
							This action cannot be undone. This will permanently delete the
							product.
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
