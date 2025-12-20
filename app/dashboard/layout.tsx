import type React from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function DashboardLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<div className='flex h-screen'>
			<SidebarProvider>
				<DashboardSidebar />
				<div className='flex-1 relative'>
					<div className='absolute inset-0 overflow-auto'>{children}</div>
				</div>
			</SidebarProvider>
		</div>
	);
}
