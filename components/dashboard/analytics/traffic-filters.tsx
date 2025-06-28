"use client";

import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";

type GroupBy = "day" | "week" | "month" | "quarter";
type DateRange = "week" | "month" | "quarter" | "year" | "lifetime" | "custom";

interface TrafficFiltersProps {
	onGroupByChange: (value: GroupBy) => void;
	onDateRangeChange: (value: DateRange) => void;
	onCustomRangeChange: (range: { from: Date; to: Date } | undefined) => void;
	groupBy: GroupBy;
	dateRange: DateRange;
	customRange?: { from: Date; to: Date };
}

export function TrafficFilters({
	onGroupByChange,
	onDateRangeChange,
	onCustomRangeChange,
	groupBy,
	dateRange,
	customRange,
}: TrafficFiltersProps) {
	return (
		<div className='flex items-center gap-2'>
			<Select value={groupBy} onValueChange={onGroupByChange}>
				<SelectTrigger className='w-[130px] h-8'>
					<SelectValue placeholder='Group by' />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value='day'>By Day</SelectItem>
					<SelectItem value='week'>By Week</SelectItem>
					<SelectItem value='month'>By Month</SelectItem>
					<SelectItem value='quarter'>By Quarter</SelectItem>
				</SelectContent>
			</Select>

			<Select value={dateRange} onValueChange={onDateRangeChange}>
				<SelectTrigger className='w-[160px] h-8'>
					<SelectValue placeholder='Date range' />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value='week'>Last Week</SelectItem>
					<SelectItem value='month'>Last Month</SelectItem>
					<SelectItem value='quarter'>Last Quarter</SelectItem>
					<SelectItem value='year'>Last Year</SelectItem>
					<SelectItem value='lifetime'>Lifetime</SelectItem>
					<SelectItem value='custom'>Custom Range</SelectItem>
				</SelectContent>
			</Select>

			{dateRange === "custom" && (
				<Popover>
					<PopoverTrigger asChild>
						<Button
							variant='outline'
							className='h-8 px-3 min-w-[200px] justify-start text-left font-normal'
						>
							<CalendarIcon className='mr-2 h-4 w-4' />
							{customRange?.from ? (
								customRange.to ? (
									<>
										{format(customRange.from, "LLL dd, y")} -{" "}
										{format(customRange.to, "LLL dd, y")}
									</>
								) : (
									format(customRange.from, "LLL dd, y")
								)
							) : (
								<span>Select date range</span>
							)}
						</Button>
					</PopoverTrigger>
					<PopoverContent className='w-auto p-0 mt-1.5' align='end'>
						<Calendar
							initialFocus
							mode='range'
							defaultMonth={customRange?.from}
							selected={{
								from: customRange?.from || new Date(),
								to: customRange?.to || new Date(),
							}}
							onSelect={(range) =>
								onCustomRangeChange(
									range?.from && range?.to
										? { from: range.from, to: range.to }
										: undefined
								)
							}
							numberOfMonths={2}
						/>
					</PopoverContent>
				</Popover>
			)}
		</div>
	);
}
