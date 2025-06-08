"use client";

import { useState, useEffect } from "react";
import { DashboardHeader } from "@/components/dashboard/header";
import { DistributorResponsesTable } from "@/components/dashboard/distributor/distributor-responses-table";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";

interface DistributorResponse {
	id: string;
	name: string;
	email: string;
	phone: string;
	capital: string;
	city: string;
	state: string;
	address: string;
	message: string;
	createdAt: any;
}

export default function DistributorResponsesPage() {
	const [responses, setResponses] = useState<DistributorResponse[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const fetchResponses = async () => {
			try {
				const responsesQuery = query(
					collection(db, "distributorResponses"),
					orderBy("createdAt", "desc")
				);
				const snapshot = await getDocs(responsesQuery);

				const responseItems = snapshot.docs.map((doc) => ({
					id: doc.id,
					...doc.data(),
				})) as DistributorResponse[];

				setResponses(responseItems);
				setLoading(false);
			} catch (error) {
				console.error("Error fetching distributor responses:", error);
				setLoading(false);
			}
		};

		fetchResponses();
	}, []);

	return (
		<div className='flex flex-col min-h-screen'>
			<DashboardHeader title='Distributor Responses' />
			<main className='flex-1 p-6 space-y-6'>
				<h2 className='text-xl font-semibold'>Distributor Enquiries</h2>
				<DistributorResponsesTable responses={responses} loading={loading} />
			</main>
		</div>
	);
}
