"use client";

import { useState, useEffect } from "react";
import { DashboardHeader } from "@/components/dashboard/header";
import { EnquiriesTable } from "@/components/dashboard/enquiries/enquiries-table";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import type { Enquiry } from "@/types/enquiry";

export default function EnquiriesPage() {
	const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const fetchEnquiries = async () => {
			try {
				const enquiriesQuery = query(
					collection(db, "enquiries"),
					orderBy("createdAt", "desc")
				);
				const snapshot = await getDocs(enquiriesQuery);

				const enquiryItems = snapshot.docs.map((doc) => ({
					id: doc.id,
					...doc.data(),
				})) as Enquiry[];

				setEnquiries(enquiryItems);
				setLoading(false);
			} catch (error) {
				console.error("Error fetching enquiries:", error);
				setLoading(false);
			}
		};

		fetchEnquiries();
	}, []);

	return (
		<div className='flex flex-col min-h-screen'>
			<DashboardHeader title='Enquiries' />
			<main className='flex-1 p-6 space-y-6'>
				<h2 className='text-xl font-semibold'>Customer Enquiries</h2>
				<EnquiriesTable enquiries={enquiries} loading={loading} />
			</main>
		</div>
	);
}
