"use client";

import { format } from "date-fns";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, Search } from "lucide-react";
import { useState, useMemo } from "react";

interface ProductEntry {
	name: string;
	slug: string;
	category: string;
	views: number;
	unique_views: number;
	enqueries: number;
	last_viewed: string;
}

interface ProductsTableProps {
	data: ProductEntry[];
	searchTerm: string;
}

interface SearchProps {
	onSearch: (value: string) => void;
}

const formatDate = (
	dateStr: string | { seconds: number; nanoseconds: number }
) => {
	try {
		// Handle Firestore Timestamp
		if (typeof dateStr === "object" && "seconds" in dateStr) {
			const date = new Date(dateStr.seconds * 1000);
			return format(date, "MMM d, yyyy");
		}

		// Handle string date
		const date = new Date(dateStr);
		if (isNaN(date.getTime())) {
			return "Never";
		}
		return format(date, "MMM d, yyyy");
	} catch (error) {
		console.error("Date parsing error:", error, "Value:", dateStr);
		return "Never";
	}
};

function SearchInput({ onSearch }: SearchProps) {
	return (
		<div className='relative w-64'>
			<Search className='absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground' />
			<Input
				placeholder='Search products...'
				className='pl-8 h-9'
				onChange={(e) => onSearch(e.target.value)}
			/>
		</div>
	);
}

function ProductsTable({ data, searchTerm }: ProductsTableProps) {
	const [sortConfig, setSortConfig] = useState<{
		key: keyof ProductEntry;
		direction: "asc" | "desc";
	}>({ key: "views", direction: "desc" });

	const sortedAndFilteredData = useMemo(() => {
		let processedData = [...data];

		// Filter
		if (searchTerm) {
			const searchLower = searchTerm.toLowerCase();
			processedData = processedData.filter(
				(product) =>
					product.name.toLowerCase().includes(searchLower) ||
					product.category.toLowerCase().includes(searchLower) ||
					product.slug.toLowerCase().includes(searchLower)
			);
		}

		// Sort
		processedData.sort((a, b) => {
			const aValue = a[sortConfig.key];
			const bValue = b[sortConfig.key];

			if (typeof aValue === "number" && typeof bValue === "number") {
				return sortConfig.direction === "asc"
					? aValue - bValue
					: bValue - aValue;
			}

			if (typeof aValue === "string" && typeof bValue === "string") {
				return sortConfig.direction === "asc"
					? aValue.localeCompare(bValue)
					: bValue.localeCompare(aValue);
			}

			return 0;
		});

		return processedData;
	}, [data, searchTerm, sortConfig]);

	const toggleSort = (key: keyof ProductEntry) => {
		setSortConfig((current) => ({
			key,
			direction:
				current.key === key && current.direction === "asc" ? "desc" : "asc",
		}));
	};

	return (
		<div className='space-y-4'>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>
							<Button
								variant='ghost'
								className='p-0 h-8 font-semibold'
								onClick={() => toggleSort("name")}
							>
								Product
								<ArrowUpDown className='ml-2 h-4 w-4' />
							</Button>
						</TableHead>
						<TableHead>
							<Button
								variant='ghost'
								className='p-0 h-8 font-semibold'
								onClick={() => toggleSort("category")}
							>
								Category
								<ArrowUpDown className='ml-2 h-4 w-4' />
							</Button>
						</TableHead>
						<TableHead>
							<Button
								variant='ghost'
								className='p-0 h-8 font-semibold'
								onClick={() => toggleSort("slug")}
							>
								Path
								<ArrowUpDown className='ml-2 h-4 w-4' />
							</Button>
						</TableHead>
						<TableHead className='text-right'>
							<Button
								variant='ghost'
								className='p-0 h-8 font-semibold'
								onClick={() => toggleSort("views")}
							>
								Views
								<ArrowUpDown className='ml-2 h-4 w-4' />
							</Button>
						</TableHead>
						<TableHead className='text-right'>
							<Button
								variant='ghost'
								className='p-0 h-8 font-semibold'
								onClick={() => toggleSort("unique_views")}
							>
								Unique Views
								<ArrowUpDown className='ml-2 h-4 w-4' />
							</Button>
						</TableHead>
						<TableHead className='text-right'>
							<Button
								variant='ghost'
								className='p-0 h-8 font-semibold'
								onClick={() => toggleSort("enqueries")}
							>
								Enquiries
								<ArrowUpDown className='ml-2 h-4 w-4' />
							</Button>
						</TableHead>
						<TableHead className='text-right'>
							<Button
								variant='ghost'
								className='p-0 h-8 font-semibold'
								onClick={() => toggleSort("last_viewed")}
							>
								Last Viewed
								<ArrowUpDown className='ml-2 h-4 w-4' />
							</Button>
						</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{sortedAndFilteredData.map((product) => (
						<TableRow key={product.slug}>
							<TableCell className='font-medium'>{product.name}</TableCell>
							<TableCell className='text-muted-foreground'>
								{product.category}
							</TableCell>
							<TableCell className='font-mono text-sm text-muted-foreground'>
								/products/{product.slug}
							</TableCell>
							<TableCell className='text-right tabular-nums'>
								{product.views.toLocaleString()}
							</TableCell>
							<TableCell className='text-right tabular-nums'>
								{product.unique_views.toLocaleString()}
							</TableCell>
							<TableCell className='text-right tabular-nums'>
								{product.enqueries.toLocaleString()}
							</TableCell>
							<TableCell className='text-right'>
								{formatDate(product.last_viewed)}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
}

ProductsTable.SearchInput = SearchInput;
export default ProductsTable;
