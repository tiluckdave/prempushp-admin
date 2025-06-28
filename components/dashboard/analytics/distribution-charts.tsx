"use client";

import {
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";
import { PieChart, Pie, Cell } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMemo } from "react";

interface ProductEntry {
	name: string;
	slug: string;
	category: string;
	views: number;
	unique_views: number;
	enqueries: number;
}

interface DistributionChartsProps {
	data: ProductEntry[];
}

const COLORS = [
	"hsl(221 83% 53%)", // blue
	"hsl(142 76% 36%)", // green
	"hsl(217 91% 60%)", // lighter blue
	"hsl(316 70% 50%)", // pink
	"hsl(245 58% 51%)", // purple
	"hsl(187 72% 42%)", // cyan
];

export default function DistributionCharts({ data }: DistributionChartsProps) {
	// Category-wise product views
	const categoryData = useMemo(() => {
		const categories = data.reduce((acc, product) => {
			const category = product.category || "Uncategorized";
			if (!acc[category]) {
				acc[category] = { views: 0, enqueries: 0, products: 0 };
			}
			acc[category].views += product.views;
			acc[category].enqueries += product.enqueries;
			acc[category].products += 1;
			return acc;
		}, {} as Record<string, { views: number; enqueries: number; products: number }>);

		return Object.entries(categories).map(([name, stats]) => ({
			name,
			value: stats.views,
			products: stats.products,
		}));
	}, [data]);

	// Product views distribution (top 5)
	const productViewsData = useMemo(() => {
		return [...data]
			.sort((a, b) => b.views - a.views)
			.slice(0, 5)
			.map((product) => ({
				name: product.name,
				value: product.views,
			}));
	}, [data]);

	// Product enquiries distribution (top 5)
	const productEnqueriesData = useMemo(() => {
		return [...data]
			.sort((a, b) => b.enqueries - a.enqueries)
			.slice(0, 5)
			.map((product) => ({
				name: product.name,
				value: product.enqueries,
			}));
	}, [data]);

	const renderPieChart = (
		data: any[],
		title: string,
		config: Record<string, { label: string; color: string }>
	) => (
		<Card className='hover:shadow-md transition-all'>
			<CardHeader className='pb-2 px-4'>
				<CardTitle className='text-sm font-bold'>{title}</CardTitle>
			</CardHeader>
			<CardContent className='p-4'>
				<ChartContainer className='w-full h-[300px]' config={config}>
					<PieChart>
						<Pie
							data={data}
							cx='50%'
							cy='50%'
							innerRadius={60}
							outerRadius={90}
							paddingAngle={2}
							dataKey='value'
						>
							{data.map((_, index) => (
								<Cell
									key={`cell-${index}`}
									fill={COLORS[index % COLORS.length]}
								/>
							))}
						</Pie>
						<ChartTooltip content={<ChartTooltipContent />} />
						<ChartLegend content={<ChartLegendContent />} />
					</PieChart>
				</ChartContainer>
			</CardContent>
		</Card>
	);

	const categoryConfig = Object.fromEntries(
		categoryData.map((item, i) => [
			item.name,
			{
				label: `${item.name} (${item.products} products)`,
				color: COLORS[i % COLORS.length],
			},
		])
	);

	const productViewsConfig = Object.fromEntries(
		productViewsData.map((item, i) => [
			item.name,
			{
				label: item.name,
				color: COLORS[i % COLORS.length],
			},
		])
	);

	const productEnqueriesConfig = Object.fromEntries(
		productEnqueriesData.map((item, i) => [
			item.name,
			{
				label: item.name,
				color: COLORS[i % COLORS.length],
			},
		])
	);

	return (
		<div className='grid grid-cols-3 gap-6'>
			{renderPieChart(categoryData, "Category-wise Views", categoryConfig)}
			{renderPieChart(
				productViewsData,
				"Top Product Views",
				productViewsConfig
			)}
			{renderPieChart(
				productEnqueriesData,
				"Top Product Enquiries",
				productEnqueriesConfig
			)}
		</div>
	);
}
