import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(request: Request) {
	try {
		const { publicId } = await request.json();

		if (!publicId) {
			return NextResponse.json(
				{ error: "Public ID is required" },
				{ status: 400 }
			);
		}

		const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
		const apiKey = process.env.CLOUDINARY_API_KEY;
		const apiSecret = process.env.CLOUDINARY_API_SECRET;

		if (!cloudName || !apiKey || !apiSecret) {
			return NextResponse.json(
				{ error: "Cloudinary credentials not configured" },
				{ status: 500 }
			);
		}

		// Generate timestamp and signature for Cloudinary API
		const timestamp = Math.round(new Date().getTime() / 1000);
		const signature = crypto
			.createHash("sha1")
			.update(`public_id=${publicId}&timestamp=${timestamp}${apiSecret}`)
			.digest("hex");

		// Make request to Cloudinary API to delete the image
		const formData = new FormData();
		formData.append("public_id", publicId);
		formData.append("timestamp", timestamp.toString());
		formData.append("api_key", apiKey);
		formData.append("signature", signature);

		const response = await fetch(
			`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`,
			{
				method: "POST",
				body: formData,
			}
		);

		const data = await response.json();

		if (data.result !== "ok") {
			return NextResponse.json(
				{ error: "Failed to delete image from Cloudinary" },
				{ status: 500 }
			);
		}

		return NextResponse.json({ success: true });
	} catch (error) {
		console.error("Error deleting image from Cloudinary:", error);
		return NextResponse.json(
			{ error: "Internal server error" },
			{ status: 500 }
		);
	}
}
