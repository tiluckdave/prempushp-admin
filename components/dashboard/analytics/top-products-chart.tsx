"use client";

import {
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

interface ProductEntry {
	name: string;
	slug: string;
	category: string;
	views: number;
	unique_views: number;
	enqueries: number;
}

interface TopProductsChartProps {
	data: ProductEntry[];
	limit?: number;
}

export function TopProductsChart({ data, limit = 5 }: TopProductsChartProps) {
	const topProducts = [...data]
		.sort((a, b) => b.views - a.views)
		.slice(0, limit);

	const config = {
		views: { label: "Views", color: "hsl(221 83% 53%)" },
		enqueries: { label: "Enquiries", color: "hsl(40 90% 55%)" },
	} as const;

	return (
		<div className='w-full'>
			<ChartContainer className='w-full' config={config}>
				<BarChart
					data={topProducts}
					layout='vertical'
					margin={{ top: 10, right: 20, left: 30, bottom: 5 }}
				>
					<CartesianGrid strokeDasharray='3 3' />
					<XAxis type='number' fontSize={12} />
					<YAxis
						dataKey='name'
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
						dataKey='enqueries'
						fill='var(--color-enqueries)'
						barSize={12}
						radius={[4, 4, 4, 4]}
					/>
				</BarChart>
			</ChartContainer>
		</div>
	);
}
