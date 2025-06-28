"use client";

import {
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

interface PageEntry {
	title: string;
	slug: string;
	views: number;
	unique_views: number;
}

interface TopPagesChartProps {
	data: PageEntry[];
	limit?: number;
}

export function TopPagesChart({ data, limit = 5 }: TopPagesChartProps) {
	const topPages = [...data].sort((a, b) => b.views - a.views).slice(0, limit);

	const config = {
		views: { label: "Views", color: "hsl(221 83% 53%)" },
		unique_views: { label: "Unique", color: "hsl(292 70% 50%)" },
	} as const;

	return (
		<div className='w-full'>
			<ChartContainer className='w-full' config={config}>
				<BarChart
					data={topPages}
					layout='vertical'
					margin={{ top: 10, right: 20, left: 30, bottom: 5 }}
				>
					<CartesianGrid strokeDasharray='3 3' />
					<XAxis type='number' fontSize={12} />
					<YAxis
						dataKey='title'
						type='category'
						width={120}
						fontSize={12}
						tick={{ wordBreak: "break-all" } as any}
					/>
					<ChartTooltip content={<ChartTooltipContent />} />
					<ChartLegend content={<ChartLegendContent />} />
					<Bar
						dataKey='views'
						fill='var(--color-views)'
						barSize={12}
						radius={[4, 4, 4, 4]}
					/>
					<Bar
						dataKey='unique_views'
						fill='var(--color-unique_views)'
						barSize={12}
						radius={[4, 4, 4, 4]}
					/>
				</BarChart>
			</ChartContainer>
		</div>
	);
}
