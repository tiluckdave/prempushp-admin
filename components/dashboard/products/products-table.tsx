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
import {
	Pencil,
	Trash2,
	Check,
	X,
	Package,
	ArrowDown,
	ArrowUp,
} from "lucide-react";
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
import { db } from "@/lib/firebase";
import {
	doc,
	deleteDoc,
	collection,
	getDocs,
	query,
	orderBy,
} from "firebase/firestore";
import type { Product } from "@/types/product";
import Image from "next/image";

interface ProductsTableProps {
	products: Product[];
	loading: boolean;
	onEdit: (product: Product) => void;
	onProductUpdate: (products: Product[]) => void;
	sortField: string;
	sortDirection: "asc" | "desc";
	onSort: (field: string) => void;
}

export function ProductsTable({
	products,
	loading,
	onEdit,
	onProductUpdate,
	sortField,
	sortDirection,
	onSort,
}: ProductsTableProps) {
	const [deleteProductId, setDeleteProductId] = useState<string | null>(null);
	const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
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
								className='cursor-pointer hover:bg-muted/50'
								onClick={() => onSort("name")}
							>
								Name <SortIcon field='name' />
							</TableHead>
							<TableHead
								className='cursor-pointer hover:bg-muted/50'
								onClick={() => onSort("category")}
							>
								Category <SortIcon field='category' />
							</TableHead>
							<TableHead>Description</TableHead>
							<TableHead
								className='cursor-pointer hover:bg-muted/50'
								onClick={() => onSort("featured")}
							>
								Featured <SortIcon field='featured' />
							</TableHead>
							<TableHead className='w-[100px] text-right'>Actions</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{loading ? (
							<TableRow>
								<TableCell colSpan={5} className='h-24 text-center'>
									<div className='flex justify-center'>
										<div className='h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent'></div>
									</div>
								</TableCell>
							</TableRow>
						) : products.length === 0 ? (
							<TableRow>
								<TableCell colSpan={5} className='h-24 text-center'>
									No products found
								</TableCell>
							</TableRow>
						) : (
							products.map((product) => (
								<TableRow
									key={product.id}
									className='hover:bg-muted/30 transition-colors'
								>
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
										<span className='inline-flex items-center rounded-full bg-muted px-2 py-1 text-xs'>
											{product.category?.name || "Uncategorized"}
										</span>
									</TableCell>
									<TableCell className='max-w-xs truncate'>
										{product.shortDescription}
									</TableCell>
									<TableCell>
										{product.featured ? (
											<span className='inline-flex items-center rounded-full bg-green-100 text-green-700 px-2 py-1 text-xs'>
												<Check className='h-3 w-3 mr-1' />
												Featured
											</span>
										) : (
											<span className='inline-flex items-center rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground'>
												<X className='h-3 w-3 mr-1' />
												Not Featured
											</span>
										)}
									</TableCell>
									<TableCell className='text-right'>
										<div className='flex justify-end gap-2'>
											<Button
												variant='ghost'
												size='icon'
												onClick={() => onEdit(product)}
											>
												<Pencil className='h-4 w-4' />
												<span className='sr-only'>Edit</span>
											</Button>
											<Button
												variant='ghost'
												size='icon'
												onClick={() => handleDeleteClick(product.id)}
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
