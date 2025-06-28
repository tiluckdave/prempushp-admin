"use client";

import { Users } from "lucide-react";

interface RealtimeBadgeProps {
	count: number;
}

export function RealtimeBadge({ count }: RealtimeBadgeProps) {
	return (
		<div className='flex items-center gap-2 bg-green-50 dark:bg-green-950/30 px-3 py-1.5 rounded-full'>
			<div className='flex items-center gap-1.5'>
				<Users className='h-4 w-4 text-green-600 dark:text-green-400' />
				<span className='text-sm font-medium text-green-600 dark:text-green-400'>
					{count.toLocaleString()} online
				</span>
			</div>
			<span className='flex h-2 w-2'>
				<span className='animate-ping absolute inline-flex h-2 w-2 rounded-full bg-green-400 opacity-75' />
				<span className='relative inline-flex rounded-full h-2 w-2 bg-green-500' />
			</span>
		</div>
	);
}
