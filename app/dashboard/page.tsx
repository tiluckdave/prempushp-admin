"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { DashboardHeader } from "@/components/dashboard/header";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { CategoryTable } from "@/components/dashboard/category-table";
import { HeroImageSection } from "@/components/dashboard/hero-image-section";

export default function DashboardPage() {
	const [stats, setStats] = useState({
		products: 0,
		enquiries: 0,
		distributorResponses: 0,
		contactResponses: 0,
	});

	useEffect(() => {
		const fetchStats = async () => {
			try {
				const productsSnapshot = await getDocs(collection(db, "products"));
				const enquiriesSnapshot = await getDocs(collection(db, "enquiries"));
				const distributorSnapshot = await getDocs(
					collection(db, "distributorResponses")
				);
				const contactSnapshot = await getDocs(
					collection(db, "contactResponses")
				);

				setStats({
					products: productsSnapshot.size,
					enquiries: enquiriesSnapshot.size,
					distributorResponses: distributorSnapshot.size,
					contactResponses: contactSnapshot.size,
				});
			} catch (error) {
				console.error("Error fetching stats:", error);
			}
		};

		fetchStats();
	}, []);

	return (
		<div className='flex flex-col min-h-screen'>
			<DashboardHeader title='Dashboard' />
			<main className='flex-1 p-6 space-y-8'>
				<StatsCards stats={stats} />
				<div className='grid gap-8 md:grid-cols-2'>
					<CategoryTable />
					<HeroImageSection />
				</div>
			</main>
		</div>
	);
}
