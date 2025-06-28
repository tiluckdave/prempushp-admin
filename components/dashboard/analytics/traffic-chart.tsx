"use client";

import {
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
} from "@/components/ui/chart";
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts";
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
import {
	addDays,
	format,
	subDays,
	subMonths,
	subQuarters,
	subWeeks,
	subYears,
} from "date-fns";
import { useState } from "react";
import { TrafficFilters } from "@/components/dashboard/analytics/traffic-filters";

interface TrafficEntry {
	date: string;
	views: number;
	product_views: number;
	enqueries: number;
}

interface TrafficChartProps {
	data: TrafficEntry[];
	groupBy: GroupBy;
	dateRange: DateRange;
	customRange?: { from: Date; to: Date };
}

type GroupBy = "day" | "week" | "month" | "quarter";
type DateRange = "week" | "month" | "quarter" | "year" | "lifetime" | "custom";

const formatDate = (dateStr: string) => {
	const date = new Date(dateStr);
	return date.toLocaleDateString("en-GB", {
		day: "numeric",
		month: "long",
	});
};

const CustomTooltip = ({ active, payload, label }: any) => {
	if (!active || !payload?.length) return null;

	return (
		<div className='rounded-lg border bg-background p-3 shadow-sm'>
			<p className='mb-2 font-medium text-sm border-b pb-2'>
				{formatDate(label)}
			</p>
			<div className='space-y-1.5'>
				{payload.map((entry: any, index: number) => (
					<div key={index} className='flex items-center justify-between gap-4'>
						<span className='text-sm text-muted-foreground'>{entry.name}:</span>
						<span className='font-mono font-medium tabular-nums'>
							{entry.value.toLocaleString()}
						</span>
					</div>
				))}
			</div>
		</div>
	);
};

const groupData = (data: TrafficEntry[], groupBy: GroupBy) => {
	const grouped = new Map<string, TrafficEntry>();

	data.forEach((entry) => {
		const date = new Date(entry.date);
		let key = "";

		switch (groupBy) {
			case "day":
				key = format(date, "yyyy-MM-dd");
				break;
			case "week":
				key = `Week ${format(date, "w, yyyy")}`;
				break;
			case "month":
				key = format(date, "MMMM yyyy");
				break;
			case "quarter":
				const quarter = Math.floor(date.getMonth() / 3) + 1;
				key = `Q${quarter} ${date.getFullYear()}`;
				break;
		}

		if (!grouped.has(key)) {
			grouped.set(key, {
				date: key,
				views: 0,
				product_views: 0,
				enqueries: 0,
			});
		}

		const current = grouped.get(key)!;
		current.views += entry.views;
		current.product_views += entry.product_views;
		current.enqueries += entry.enqueries;
	});

	return Array.from(grouped.values());
};

const filterDataByRange = (
	data: TrafficEntry[],
	range: DateRange,
	customRange?: { from: Date; to: Date }
) => {
	const today = new Date();
	let startDate: Date;

	switch (range) {
		case "week":
			startDate = subWeeks(today, 1);
			break;
		case "month":
			startDate = subMonths(today, 1);
			break;
		case "quarter":
			startDate = subQuarters(today, 1);
			break;
		case "year":
			startDate = subYears(today, 1);
			break;
		case "custom":
			if (customRange?.from && customRange?.to) {
				return data.filter((entry) => {
					const date = new Date(entry.date);
					return date >= customRange.from && date <= customRange.to;
				});
			}
			return data;
		default: // lifetime
			return data;
	}

	return data.filter((entry) => new Date(entry.date) >= startDate);
};

export function TrafficChart({
	data,
	groupBy,
	dateRange,
	customRange,
}: TrafficChartProps) {
	// Filter and group data based on selections
	const filteredData = filterDataByRange(data, dateRange, customRange);
	const processedData = groupData(filteredData, groupBy);

	const maxValue = Math.max(
		...processedData.flatMap((entry) => [
			entry.views,
			entry.product_views,
			entry.enqueries,
		])
	);
	const yAxisMax = Math.ceil(maxValue * 1.2);

	const config = {
		views: { label: "Total Views", color: "hsl(221 83% 53%)" },
		product_views: { label: "Product Views", color: "hsl(158 70% 53%)" },
		enqueries: { label: "Enquiries", color: "hsl(40 90% 55%)" },
	} as const;

	return (
		<div className='w-full'>
			<ChartContainer className='w-full h-[480px]' config={config}>
				<LineChart
					data={processedData}
					margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
				>
					<CartesianGrid strokeDasharray='3 3' />
					<XAxis
						dataKey='date'
						fontSize={11}
						tickMargin={5}
						tickFormatter={(value) =>
							groupBy === "day" ? formatDate(value) : value
						}
						interval='preserveStartEnd'
					/>
					<YAxis
						fontSize={11}
						tickMargin={5}
						domain={[0, yAxisMax]}
						allowDataOverflow={false}
					/>
					<ChartTooltip
						content={<CustomTooltip />}
						cursor={{
							stroke: "var(--border)",
							strokeWidth: 1,
							strokeDasharray: "4 4",
						}}
					/>
					<ChartLegend content={<ChartLegendContent />} />
					<Line
						type='monotone'
						dataKey='views'
						stroke='var(--color-views)'
						strokeWidth={2}
						dot={false}
					/>
					<Line
						type='monotone'
						dataKey='product_views'
						stroke='var(--color-product_views)'
						strokeWidth={2}
						dot={false}
					/>
					<Line
						type='monotone'
						dataKey='enqueries'
						stroke='var(--color-enqueries)'
						strokeWidth={2}
						dot={false}
					/>
				</LineChart>
			</ChartContainer>
		</div>
	);
}
