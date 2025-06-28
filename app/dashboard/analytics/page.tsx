"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { DashboardHeader } from "@/components/dashboard/header";
import { OverviewCards } from "@/components/dashboard/analytics/overview-cards";
import { TrafficChart } from "@/components/dashboard/analytics/traffic-chart";
import { RealtimeBadge } from "@/components/dashboard/analytics/realtime-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrafficFilters } from "@/components/dashboard/analytics/traffic-filters";
import PagesTable from "@/components/dashboard/analytics/pages-table";
import ProductsTable from "@/components/dashboard/analytics/products-table";
import DistributionCharts from "@/components/dashboard/analytics/distribution-charts";

type GroupBy = "day" | "week" | "month" | "quarter";
type DateRange = "week" | "month" | "quarter" | "year" | "lifetime" | "custom";

interface ViewsDoc {
	realtime_views: number;
	views: number;
	unique_views: number;
}

interface PageEntry {
	title: string;
	slug: string;
	views: number;
	unique_views: number;
	last_viewed: string;
}

interface ProductEntry {
	name: string;
	slug: string;
	category: string;
	views: number;
	unique_views: number;
	enqueries: number;
	last_viewed: string;
}

interface TrafficEntry {
	date: string;
	views: number;
	product_views: number;
	enqueries: number;
}

export default function AnalyticsPage() {
	const [viewsData, setViewsData] = useState<ViewsDoc | null>(null);
	const [pagesData, setPagesData] = useState<PageEntry[]>([]);
	const [productsData, setProductsData] = useState<ProductEntry[]>([]);
	const [trafficData, setTrafficData] = useState<TrafficEntry[]>([]);
	const [groupBy, setGroupBy] = useState<GroupBy>("day");
	const [dateRange, setDateRange] = useState<DateRange>("month");
	const [customRange, setCustomRange] = useState<
		{ from: Date; to: Date } | undefined
	>();
	const [pagesSearchTerm, setPagesSearchTerm] = useState("");
	const [productsSearchTerm, setProductsSearchTerm] = useState("");

	// derived computed values
	const productSummary = {
		totalViews: productsData.reduce((sum, p) => sum + (p.views || 0), 0),
		totalUniqueViews: productsData.reduce(
			(sum, p) => sum + (p.unique_views || 0),
			0
		),
	};

	const topProducts = [...productsData]
		.sort((a, b) => b.views - a.views)
		.slice(0, 3)
		.map((p) => ({ name: p.name, id: p.slug, views: p.views }));

	const topPages = [...pagesData]
		.sort((a, b) => b.views - a.views)
		.slice(0, 3)
		.map((p) => ({ title: p.title, slug: p.slug, views: p.views }));

	useEffect(() => {
		let unsubscribeViews: (() => void) | undefined;

		const fetchAnalytics = async () => {
			try {
				// Real-time listener for views document for live updates
				const viewsRef = doc(db, "analytics", "views");
				unsubscribeViews = onSnapshot(viewsRef, (snapshot) => {
					if (snapshot.exists()) setViewsData(snapshot.data() as ViewsDoc);
				});

				const pagesSnap = await getDoc(doc(db, "analytics", "pages"));
				const productsSnap = await getDoc(doc(db, "analytics", "products"));
				const trafficSnap = await getDoc(doc(db, "analytics", "traffic"));

				if (pagesSnap.exists()) {
					const data = pagesSnap.data() as { pages: PageEntry[] };
					setPagesData(data.pages ?? []);
				}

				if (productsSnap.exists()) {
					const data = productsSnap.data() as { products: ProductEntry[] };
					setProductsData(data.products ?? []);
				}

				if (trafficSnap.exists()) {
					const data = trafficSnap.data() as { traffic: TrafficEntry[] };
					// Sort traffic by date ascending for chart readability
					const sorted = [...(data.traffic ?? [])].sort(
						(a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
					);
					setTrafficData(sorted);
				}
			} catch (err) {
				console.error("Failed to fetch analytics", err);
			}
		};

		fetchAnalytics();

		return () => {
			if (unsubscribeViews) unsubscribeViews();
		};
	}, []);

	return (
		<div className='flex flex-col min-h-screen'>
			<DashboardHeader title='Analytics'>
				{viewsData?.realtime_views !== undefined && (
					<RealtimeBadge count={viewsData.realtime_views} />
				)}
			</DashboardHeader>
			<main className='flex-1 p-6 space-y-6'>
				{viewsData && (
					<OverviewCards
						views={viewsData}
						productSummary={productSummary}
						topProducts={topProducts}
						topPages={topPages}
					/>
				)}
				<Card className='hover:shadow-md transition-all'>
					<CardHeader className='pb-2 px-4 flex flex-row items-center justify-between'>
						<CardTitle>Site Traffic</CardTitle>
						<TrafficFilters
							groupBy={groupBy}
							dateRange={dateRange}
							customRange={customRange}
							onGroupByChange={setGroupBy}
							onDateRangeChange={setDateRange}
							onCustomRangeChange={setCustomRange}
						/>
					</CardHeader>
					<CardContent className='p-4'>
						<TrafficChart
							data={trafficData}
							groupBy={groupBy}
							dateRange={dateRange}
							customRange={customRange}
						/>
					</CardContent>
				</Card>
				<DistributionCharts data={productsData} />
				<div className='space-y-6'>
					<Card className='hover:shadow-md transition-all w-full'>
						<CardHeader className='pb-2 px-4 flex flex-row items-center justify-between'>
							<CardTitle>Pages</CardTitle>
							<PagesTable.SearchInput onSearch={setPagesSearchTerm} />
						</CardHeader>
						<CardContent className='p-4'>
							<PagesTable data={pagesData} searchTerm={pagesSearchTerm} />
						</CardContent>
					</Card>
					<Card className='hover:shadow-md transition-all w-full'>
						<CardHeader className='pb-2 px-4 flex flex-row items-center justify-between'>
							<CardTitle>Products</CardTitle>
							<ProductsTable.SearchInput onSearch={setProductsSearchTerm} />
						</CardHeader>
						<CardContent className='p-4'>
							<ProductsTable
								data={productsData}
								searchTerm={productsSearchTerm}
							/>
						</CardContent>
					</Card>
				</div>
			</main>
		</div>
	);
}
