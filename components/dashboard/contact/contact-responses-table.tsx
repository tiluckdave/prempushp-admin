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
import type { ContactResponse } from "@/types/contact";

interface ContactResponsesTableProps {
	responses: ContactResponse[];
	loading: boolean;
}

export function ContactResponsesTable({
	responses,
	loading,
}: ContactResponsesTableProps) {
	const [searchTerm, setSearchTerm] = useState("");
	const [sortBy, setSortBy] = useState("createdAt");
	const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
	const [selectedResponse, setSelectedResponse] =
		useState<ContactResponse | null>(null);
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [displayResponses, setDisplayResponses] = useState<ContactResponse[]>(
		[]
	);

	// Initialize displayResponses with the provided responses
	useEffect(() => {
		if (responses && responses.length > 0) {
			console.log("Contact responses received:", responses);
			setDisplayResponses(responses);
		} else {
			console.log("No contact responses or empty array received");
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
				response.email?.toLowerCase().includes(searchLower) ||
				response.phone?.toLowerCase().includes(searchLower) ||
				response.message?.toLowerCase().includes(searchLower)
			);
		});

		const sorted = [...filtered].sort((a, b) => {
			let comparison = 0;

			if (sortBy === "name") {
				comparison = (a.name || "").localeCompare(b.name || "");
			} else if (sortBy === "email") {
				comparison = (a.email || "").localeCompare(b.email || "");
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

	const handleViewDetails = (response: ContactResponse) => {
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
						placeholder='Search contact messages...'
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
							<SelectItem value='email'>Email</SelectItem>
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
					<p className='text-muted-foreground'>No contact messages found</p>
				</div>
			) : (
				<div className='rounded-md border'>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Name</TableHead>
								<TableHead>Contact</TableHead>
								<TableHead className='hidden md:table-cell'>Message</TableHead>
								<TableHead className='text-right'>Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{displayResponses.map((response) => (
								<TableRow
									key={response.id}
									className='hover:bg-muted/30 transition-colors'
								>
									<TableCell className='font-medium'>
										<div className='flex items-center gap-2'>
											<div className='h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary'>
												{response.name?.charAt(0).toUpperCase() || "?"}
											</div>
											<span>{response.name}</span>
										</div>
									</TableCell>
									<TableCell>
										<div className='flex flex-col'>
											<span className='text-sm'>{response.email}</span>
											<span className='text-xs text-muted-foreground'>
												{response.phone}
											</span>
										</div>
									</TableCell>
									<TableCell className='hidden md:table-cell max-w-[300px]'>
										<p className='truncate text-sm text-muted-foreground'>
											{response.message}
										</p>
									</TableCell>
									<TableCell className='text-right'>
										<Button
											variant='outline'
											size='sm'
											onClick={() => handleViewDetails(response)}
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
						<DialogTitle>Contact Message Details</DialogTitle>
					</DialogHeader>
					{selectedResponse && (
						<div className='grid gap-4 py-4'>
							<div className='grid grid-cols-2 gap-4'>
								<div>
									<h3 className='font-medium'>Name</h3>
									<p>{selectedResponse.name}</p>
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
									<h3 className='font-medium'>Date</h3>
									<p>
										{selectedResponse.createdAt?.toDate
											? selectedResponse.createdAt.toDate().toLocaleDateString()
											: "N/A"}
									</p>
								</div>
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
