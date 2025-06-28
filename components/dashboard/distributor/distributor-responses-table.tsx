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
import { DistributorResponse } from "@/types/distributor";

interface DistributorResponsesTableProps {
	responses: DistributorResponse[];
	loading: boolean;
}

export function DistributorResponsesTable({
	responses,
	loading,
}: DistributorResponsesTableProps) {
	const [searchTerm, setSearchTerm] = useState("");
	const [sortBy, setSortBy] = useState("createdAt");
	const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
	const [selectedResponse, setSelectedResponse] =
		useState<DistributorResponse | null>(null);
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [displayResponses, setDisplayResponses] = useState<
		DistributorResponse[]
	>([]);

	// Initialize displayResponses with the provided responses
	useEffect(() => {
		if (responses && responses.length > 0) {
			console.log("Distributor responses received:", responses);
			setDisplayResponses(responses);
		} else {
			console.log("No distributor responses or empty array received");
			setDisplayResponses([]);
		}
	}, [responses]);

	// Filter and sort responses
	useEffect(() => {
		if (!responses) return;

		const filtered = responses.filter((response) => {
			if (!response) return false;

			const searchLower = searchTerm.toLowerCase();
			return (
				response.name?.toLowerCase().includes(searchLower) ||
				response.firmName?.toLowerCase().includes(searchLower) ||
				response.email?.toLowerCase().includes(searchLower) ||
				response.phone?.toLowerCase().includes(searchLower) ||
				response.city?.toLowerCase().includes(searchLower) ||
				response.state?.toLowerCase().includes(searchLower) ||
				response.capital?.toLowerCase().includes(searchLower) ||
				response.address?.toLowerCase().includes(searchLower) ||
				response.message?.toLowerCase().includes(searchLower)
			);
		});

		const sorted = [...filtered].sort((a, b) => {
			let comparison = 0;

			if (sortBy === "name") {
				comparison = (a.name || "").localeCompare(b.name || "");
			} else if (sortBy === "firmName") {
				comparison = (a.firmName || "").localeCompare(b.firmName || "");
			} else if (sortBy === "city") {
				comparison = (a.city || "").localeCompare(b.city || "");
			} else if (sortBy === "createdAt") {
				const aTime = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
				const bTime = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
				comparison = aTime - bTime;
			}

			return sortOrder === "asc" ? comparison : -comparison;
		});

		setDisplayResponses(sorted);
	}, [responses, searchTerm, sortBy, sortOrder]);

	const toggleSortOrder = () => {
		setSortOrder(sortOrder === "asc" ? "desc" : "asc");
	};

	const handleViewDetails = (response: DistributorResponse) => {
		setSelectedResponse(response);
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
						placeholder='Search distributor enquiries...'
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
							<SelectItem value='name'>Name</SelectItem>
							<SelectItem value='firmName'>Firm Name</SelectItem>
							<SelectItem value='city'>City</SelectItem>
							<SelectItem value='createdAt'>Date</SelectItem>
						</SelectContent>
					</Select>
					<Button variant='outline' size='icon' onClick={toggleSortOrder}>
						{sortOrder === "asc" ? "↑" : "↓"}
					</Button>
				</div>
			</div>

			{displayResponses.length === 0 ? (
				<div className='flex flex-col items-center justify-center rounded-lg border border-dashed p-8'>
					<p className='text-muted-foreground'>
						No distributor enquiries found
					</p>
				</div>
			) : (
				<div className='rounded-md border'>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Name</TableHead>
								<TableHead>Firm Name</TableHead>
								<TableHead>Contact</TableHead>
								<TableHead>City</TableHead>
								<TableHead>State</TableHead>
								<TableHead className='hidden md:table-cell'>Address</TableHead>
								<TableHead className='text-right'>Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{displayResponses.map((response) => (
								<TableRow key={response.id}>
									<TableCell className='font-medium'>{response.name}</TableCell>
									<TableCell className='font-medium'>
										{response.firmName}
									</TableCell>
									<TableCell>
										<div className='flex flex-col'>
											<span>{response.email}</span>
											<span className='text-muted-foreground'>
												{response.phone}
											</span>
										</div>
									</TableCell>
									<TableCell>{response.city}</TableCell>
									<TableCell>{response.state}</TableCell>
									<TableCell className='hidden md:table-cell max-w-[200px] truncate'>
										{response.address}
									</TableCell>
									<TableCell className='text-right'>
										<Button
											variant='ghost'
											size='icon'
											onClick={() => handleViewDetails(response)}
										>
											<Eye className='h-4 w-4' />
											<span className='sr-only'>View Details</span>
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
						<DialogTitle>Distributor Enquiry Details</DialogTitle>
					</DialogHeader>
					{selectedResponse && (
						<div className='grid gap-4 py-4'>
							<div className='grid grid-cols-2 gap-4'>
								<div>
									<h3 className='font-medium'>Name</h3>
									<p>{selectedResponse.name}</p>
								</div>
								<div>
									<h3 className='font-medium'>Firm Name</h3>
									<p>{selectedResponse.firmName}</p>
								</div>
								<div>
									<h3 className='font-medium'>Email</h3>
									<p>{selectedResponse.email}</p>
								</div>
								<div>
									<h3 className='font-medium'>Phone</h3>
									<p>{selectedResponse.phone}</p>
								</div>
								<div>
									<h3 className='font-medium'>City</h3>
									<p>{selectedResponse.city}</p>
								</div>
								<div>
									<h3 className='font-medium'>State</h3>
									<p>{selectedResponse.state}</p>
								</div>
								<div>
									<h3 className='font-medium'>Capital</h3>
									<p>{selectedResponse.capital}</p>
								</div>
								<div>
									<h3 className='font-medium'>Date</h3>
									<p>
										{selectedResponse.createdAt?.toDate
											? selectedResponse.createdAt.toDate().toLocaleDateString()
											: "N/A"}
									</p>
								</div>
							</div>
							<div>
								<h3 className='font-medium'>Address</h3>
								<p>{selectedResponse.address}</p>
							</div>
							<div>
								<h3 className='font-medium'>Message</h3>
								<p className='whitespace-pre-wrap'>
									{selectedResponse.message}
								</p>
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
