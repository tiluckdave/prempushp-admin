"use client";

import type React from "react";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface MediaSearchProps {
	onSearch: (searchTerm: string) => void;
}

export function MediaSearch({ onSearch }: MediaSearchProps) {
	const [searchTerm, setSearchTerm] = useState("");

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value;
		setSearchTerm(value);
		onSearch(value);
	};

	return (
		<div className='relative w-full md:w-[300px]'>
			<Search className='absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground' />
			<Input
				type='search'
				placeholder='Search images...'
				className='pl-8'
				value={searchTerm}
				onChange={handleSearch}
			/>
		</div>
	);
}
