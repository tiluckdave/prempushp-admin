"use client";

import { useState, useEffect } from "react";
import { DashboardHeader } from "@/components/dashboard/header";
import { MediaGallery } from "@/components/dashboard/media/media-gallery";
import { MediaUpload } from "@/components/dashboard/media/media-upload";
import { MediaSearch } from "@/components/dashboard/media/media-search";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import type { MediaItem } from "@/types/media";

export default function MediaPage() {
	const [media, setMedia] = useState<MediaItem[]>([]);
	const [filteredMedia, setFilteredMedia] = useState<MediaItem[]>([]);
	const [loading, setLoading] = useState(true);

	const fetchMedia = async () => {
		try {
			setLoading(true);
			const mediaQuery = query(
				collection(db, "media"),
				orderBy("createdAt", "desc")
			);
			const snapshot = await getDocs(mediaQuery);

			const mediaItems = snapshot.docs.map((doc) => ({
				id: doc.id,
				...doc.data(),
			})) as MediaItem[];

			setMedia(mediaItems);
			setFilteredMedia(mediaItems);
		} catch (error) {
			console.error("Error fetching media:", error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchMedia();
	}, []);

	const handleSearch = (searchTerm: string) => {
		if (!searchTerm.trim()) {
			setFilteredMedia(media);
			return;
		}

		const filtered = media.filter((item) =>
			item.name.toLowerCase().includes(searchTerm.toLowerCase())
		);
		setFilteredMedia(filtered);
	};

	return (
		<div className='flex flex-col min-h-screen'>
			<DashboardHeader title='Media Library' />
			<main className='flex-1 p-6 space-y-6'>
				<div className='flex flex-col md:flex-row gap-4 justify-between'>
					<MediaSearch onSearch={handleSearch} />
					<MediaUpload onRefresh={fetchMedia} />
				</div>
				<MediaGallery
					media={filteredMedia}
					loading={loading}
					onRefresh={fetchMedia}
				/>
			</main>
		</div>
	);
}
