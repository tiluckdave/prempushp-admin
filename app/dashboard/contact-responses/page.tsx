"use client";

import { useState, useEffect } from "react";
import { DashboardHeader } from "@/components/dashboard/header";
import { ContactResponsesTable } from "@/components/dashboard/contact/contact-responses-table";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import type { ContactResponse } from "@/types/contact";

export default function ContactResponsesPage() {
	const [responses, setResponses] = useState<ContactResponse[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const fetchResponses = async () => {
			try {
				const responsesQuery = query(
					collection(db, "contactResponses"),
					orderBy("createdAt", "desc")
				);
				const snapshot = await getDocs(responsesQuery);

				const responseItems = snapshot.docs.map((doc) => ({
					id: doc.id,
					...doc.data(),
				})) as ContactResponse[];

				setResponses(responseItems);
				setLoading(false);
			} catch (error) {
				console.error("Error fetching contact responses:", error);
				setLoading(false);
			}
		};

		fetchResponses();
	}, []);

	return (
		<div className='flex flex-col min-h-screen'>
			<DashboardHeader title='Contact Responses' />
			<main className='flex-1 p-6 space-y-6'>
				<h2 className='text-xl font-semibold'>Contact Form Submissions</h2>
				<ContactResponsesTable responses={responses} loading={loading} />
			</main>
		</div>
	);
}
