"use client";

import { useState, useEffect } from "react";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, Eye } from "lucide-react";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogFooter,
	DialogClose,
} from "@/components/ui/dialog";
import type { Enquiry } from "@/types/enquiry";

interface EnquiriesTableProps {
	enquiries: Enquiry[];
	loading: boolean;
}

export function EnquiriesTable({ enquiries, loading }: EnquiriesTableProps) {
	const [searchTerm, setSearchTerm] = useState("");
	const [sortBy, setSortBy] = useState("createdAt");
	const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
	const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [displayEnquiries, setDisplayEnquiries] = useState<Enquiry[]>([]);

	// Initialize displayEnquiries with the provided enquiries
	useEffect(() => {
		if (enquiries && enquiries.length > 0) {
			console.log("Enquiries received:", enquiries);
			setDisplayEnquiries(enquiries);
		} else {
			console.log("No enquiries or empty array received");
			setDisplayEnquiries([]);
		}
	}, [enquiries]);

	// Filter and sort enquiries
	useEffect(() => {
		if (!enquiries) return;

		const filtered = enquiries.filter((enquiry) => {
			if (!enquiry) return false;

			const searchLower = searchTerm.toLowerCase();
			return (
				enquiry.customerName?.toLowerCase().includes(searchLower) ||
				enquiry.email?.toLowerCase().includes(searchLower) ||
				enquiry.phone?.toLowerCase().includes(searchLower) ||
				enquiry.productName?.toLowerCase().includes(searchLower) ||
				enquiry.address?.toLowerCase().includes(searchLower)
			);
		});

		const sorted = [...filtered].sort((a, b) => {
			let comparison = 0;

			if (sortBy === "customerName") {
				comparison = (a.customerName || "").localeCompare(b.customerName || "");
			} else if (sortBy === "productName") {
				comparison = (a.productName || "").localeCompare(b.productName || "");
			} else if (sortBy === "createdAt") {
				const aTime = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
				const bTime = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
				comparison = aTime - bTime;
			}

			return sortOrder === "asc" ? comparison : -comparison;
		});

		setDisplayEnquiries(sorted);
	}, [enquiries, searchTerm, sortBy, sortOrder]);

	const toggleSortOrder = () => {
		setSortOrder(sortOrder === "asc" ? "desc" : "asc");
	};

	const handleViewDetails = (enquiry: Enquiry) => {
		setSelectedEnquiry(enquiry);
		setIsDialogOpen(true);
	};

	if (loading) {
		return (
			<div className='flex justify-center p-8'>
				<div className='h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent'></div>
			</div>
		);
	}

	return (
		<div className='space-y-4'>
			<div className='flex flex-col gap-4 md:flex-row'>
				<div className='relative flex-1'>
					<Search className='absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground' />
					<Input
						type='search'
						placeholder='Search enquiries...'
						className='pl-8'
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
					/>
				</div>
				<div className='flex gap-2'>
					<Select value={sortBy} onValueChange={setSortBy}>
						<SelectTrigger className='w-[180px]'>
							<SelectValue placeholder='Sort by' />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value='customerName'>Customer Name</SelectItem>
							<SelectItem value='productName'>Product Name</SelectItem>
							<SelectItem value='createdAt'>Date</SelectItem>
						</SelectContent>
					</Select>
					<Button variant='outline' size='icon' onClick={toggleSortOrder}>
						{sortOrder === "asc" ? "↑" : "↓"}
					</Button>
				</div>
			</div>

			{displayEnquiries.length === 0 ? (
				<div className='flex flex-col items-center justify-center rounded-lg border border-dashed p-8'>
					<p className='text-muted-foreground'>No enquiries found</p>
				</div>
			) : (
				<div className='rounded-md border'>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Customer</TableHead>
								<TableHead>Contact</TableHead>
								<TableHead>Product</TableHead>
								<TableHead>Size</TableHead>
								<TableHead className='hidden md:table-cell'>Address</TableHead>
								<TableHead className='text-right'>Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{displayEnquiries.map((enquiry) => (
								<TableRow
									key={enquiry.id}
									className='hover:bg-muted/30 transition-colors'
								>
									<TableCell className='font-medium'>
										<div className='flex items-center gap-2'>
											<div className='h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary'>
												{enquiry.customerName?.charAt(0).toUpperCase() || "?"}
											</div>
											<span>{enquiry.customerName}</span>
										</div>
									</TableCell>
									<TableCell>
										<div className='flex flex-col'>
											<span className='text-sm'>{enquiry.email}</span>
											<span className='text-xs text-muted-foreground'>
												{enquiry.phone}
											</span>
										</div>
									</TableCell>
									<TableCell>
										<span className='inline-flex items-center rounded-full bg-muted px-2 py-1 text-xs'>
											{enquiry.productName}
										</span>
									</TableCell>
									<TableCell>{enquiry.size}</TableCell>
									<TableCell className='hidden md:table-cell max-w-[200px] truncate'>
										{enquiry.address}
									</TableCell>
									<TableCell className='text-right'>
										<Button
											variant='outline'
											size='sm'
											onClick={() => handleViewDetails(enquiry)}
										>
											<Eye className='h-4 w-4 mr-2' />
											View
										</Button>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
			)}

			<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Enquiry Details</DialogTitle>
					</DialogHeader>
					{selectedEnquiry && (
						<div className='grid gap-4 py-4'>
							<div className='grid grid-cols-2 gap-4'>
								<div>
									<h3 className='font-medium'>Customer Name</h3>
									<p>{selectedEnquiry.customerName}</p>
								</div>
								<div>
									<h3 className='font-medium'>Email</h3>
									<p>{selectedEnquiry.email}</p>
								</div>
								<div>
									<h3 className='font-medium'>Phone</h3>
									<p>{selectedEnquiry.phone}</p>
								</div>
								<div>
									<h3 className='font-medium'>Product</h3>
									<p>{selectedEnquiry.productName}</p>
								</div>
								<div>
									<h3 className='font-medium'>Size</h3>
									<p>{selectedEnquiry.size}</p>
								</div>
								<div>
									<h3 className='font-medium'>Date</h3>
									<p>
										{selectedEnquiry.createdAt?.toDate
											? selectedEnquiry.createdAt.toDate().toLocaleDateString()
											: "N/A"}
									</p>
								</div>
							</div>
							<div>
								<h3 className='font-medium'>Address</h3>
								<p>{selectedEnquiry.address}</p>
							</div>
						</div>
					)}
					<DialogFooter>
						<DialogClose asChild>
							<Button variant='outline'>Close</Button>
						</DialogClose>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
