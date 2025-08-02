import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function formatDate(date: Date | { seconds: number; nanoseconds: number } | any): string {
	if (!date) return "N/A";

	// Handle Firestore Timestamp
	if (date && typeof date === "object" && "seconds" in date) {
		date = new Date(date.seconds * 1000);
	}

	// Handle string dates
	if (typeof date === "string") {
		date = new Date(date);
	}

	// Return formatted date
	return new Intl.DateTimeFormat("en-US", {
		year: "numeric",
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	}).format(date);
}
