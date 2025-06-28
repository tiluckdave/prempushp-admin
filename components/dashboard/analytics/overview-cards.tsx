"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, Package, FileText } from "lucide-react";

interface ViewsData {
	realtime_views: number;
	views: number;
	unique_views: number;
}

interface ProductSummary {
	totalViews: number;
	totalUniqueViews: number;
}

interface ProductItem {
	name: string;
	id: string;
	views: number;
}

interface PageItem {
	title: string;
	slug: string;
	views: number;
}

interface OverviewCardsProps {
	views: ViewsData;
	productSummary: ProductSummary;
	topProducts: ProductItem[];
	topPages: PageItem[];
}

const formatPageTitle = (title: string) => {
	return title
		.split("-")
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(" ");
};

const formatPagePath = (slug: string) => {
	return slug === "home" ? "/" : `/${slug}`;
};

export function OverviewCards({
	views,
	productSummary,
	topProducts = [],
	topPages = [],
}: OverviewCardsProps) {
	return (
		<div className='grid gap-6 grid-cols-8'>
			{/* Views - 2 columns */}
			<Card className='col-span-2 hover:shadow-md transition-all flex flex-col'>
				<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2 px-4'>
					<CardTitle className='text-sm font-bold'>Views</CardTitle>
					<Eye className='h-5 w-5 text-primary' />
				</CardHeader>
				<CardContent className='flex-1 flex flex-col gap-6 p-4'>
					{/* Site Views Section */}
					<div>
						<p className='text-sm font-medium text-muted-foreground mb-2'>
							Site Views
						</p>
						<div className='flex items-baseline gap-3'>
							<div className='text-4xl font-extrabold tracking-tight'>
								{views.views?.toLocaleString() ?? 0}
							</div>
							<div className='text-base text-muted-foreground'>
								<span className='font-medium text-primary'>
									{views.unique_views?.toLocaleString() ?? 0}
								</span>{" "}
								unique
							</div>
						</div>
					</div>

					{/* Product Views Section */}
					<div>
						<p className='text-sm font-medium text-muted-foreground mb-2'>
							Product Views
						</p>
						<div className='flex items-baseline gap-3'>
							<div className='text-4xl font-extrabold tracking-tight'>
								{productSummary.totalViews.toLocaleString()}
							</div>
							<div className='text-base text-muted-foreground'>
								<span className='font-medium text-primary'>
									{productSummary.totalUniqueViews.toLocaleString()}
								</span>{" "}
								unique
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Top Pages - 3 columns */}
			<Card className='col-span-3 hover:shadow-md transition-all'>
				<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2 px-4'>
					<CardTitle className='text-sm font-bold'>Top Pages</CardTitle>
					<FileText className='h-4 w-4 text-primary' />
				</CardHeader>
				<CardContent className='p-4'>
					{topPages?.length === 0 ? (
						<p className='text-sm text-muted-foreground'>No data</p>
					) : (
						<ul className='space-y-2'>
							{topPages.map((p) => (
								<li
									key={p.slug}
									className='bg-muted/40 hover:bg-muted/60 dark:bg-muted/20 dark:hover:bg-muted/30 rounded-md px-3 py-2 flex justify-between transition-colors'
								>
									<div>
										<p
											className='text-sm font-medium truncate max-w-[15rem]'
											title={p.title}
										>
											{formatPageTitle(p.title)}
										</p>
										<p className='text-xs text-muted-foreground truncate max-w-[15rem]'>
											{formatPagePath(p.slug)}
										</p>
									</div>
									<div className='text-right'>
										<p className='font-mono text-base font-semibold tabular-nums'>
											{p.views.toLocaleString()}
										</p>
										<p className='text-xs text-muted-foreground'>views</p>
									</div>
								</li>
							))}
						</ul>
					)}
				</CardContent>
			</Card>

			{/* Top Products - 3 columns */}
			<Card className='col-span-3 hover:shadow-md transition-all'>
				<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2 px-4'>
					<CardTitle className='text-sm font-bold'>Top Products</CardTitle>
					<Package className='h-4 w-4 text-primary' />
				</CardHeader>
				<CardContent className='p-4'>
					{topProducts?.length === 0 ? (
						<p className='text-sm text-muted-foreground'>No data</p>
					) : (
						<ul className='space-y-2'>
							{topProducts.map((p) => (
								<li
									key={p.id}
									className='bg-muted/40 hover:bg-muted/60 dark:bg-muted/20 dark:hover:bg-muted/30 rounded-md px-3 py-2 flex justify-between transition-colors'
								>
									<div>
										<p
											className='text-sm font-medium truncate max-w-[15rem]'
											title={p.name}
										>
											{p.name}
										</p>
										<p className='text-xs text-muted-foreground truncate max-w-[15rem]'>
											/products/{p.id}
										</p>
									</div>
									<div className='text-right'>
										<p className='font-mono text-base font-semibold tabular-nums'>
											{p.views.toLocaleString()}
										</p>
										<p className='text-xs text-muted-foreground'>views</p>
									</div>
								</li>
							))}
						</ul>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
