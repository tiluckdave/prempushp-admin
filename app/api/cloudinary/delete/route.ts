import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
	cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
	api_key: process.env.CLOUDINARY_API_KEY,
	api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: Request) {
	try {
		const { publicIds } = await request.json();

		if (!publicIds || !Array.isArray(publicIds) || publicIds.length === 0) {
			return NextResponse.json(
				{ error: "An array of public IDs is required" },
				{ status: 400 }
			);
		}

		// For single deletion, uploader.destroy is fine
		if (publicIds.length === 1) {
			const result = await cloudinary.uploader.destroy(publicIds[0], {
				invalidate: true,
				resource_type: "image",
			});
			if (result.result !== "ok") {
				return NextResponse.json(
					{ error: "Failed to delete image from Cloudinary" },
					{ status: 500 }
				);
			}
			return NextResponse.json({ success: true, result });
		}

		// For bulk deletion
		const result = await cloudinary.api.delete_resources(publicIds, {
			invalidate: true,
			resource_type: "image",
		});

		// Check if all deletions were successful
		const allOk = Object.values(result.deleted).every(
			(status) => status === "deleted"
		);

		if (!allOk) {
			// You might want to log more details about which ones failed
			console.error("Some images failed to delete from Cloudinary:", result);
			return NextResponse.json(
				{
					error: "Some images failed to delete from Cloudinary",
					details: result.deleted,
				},
				{ status: 500 }
			);
		}

		return NextResponse.json({ success: true, result });
	} catch (error) {
		console.error("Error deleting image from Cloudinary:", error);
		return NextResponse.json(
			{ error: "Internal server error" },
			{ status: 500 }
		);
	}
}
