"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-provider";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import {
	LayoutDashboard,
	ImageIcon,
	Package,
	Users,
	Mail,
	LogOut,
	BarChart2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

export function DashboardSidebar() {
	const pathname = usePathname();
	const { setUser } = useAuth();
	const { toast } = useToast();

	const handleSignOut = async () => {
		try {
			await signOut(auth);
			setUser(null);
			toast({
				title: "Signed out successfully",
			});
			window.location.href = "/"; // Add this line to redirect to the login page
		} catch (error) {
			console.error("Error signing out:", error);
		}
	};

	const navItems = [
		{
			title: "Dashboard",
			href: "/dashboard",
			icon: LayoutDashboard,
		},
		{
			title: "Analytics",
			href: "/dashboard/analytics",
			icon: BarChart2,
		},
		{
			title: "Media",
			href: "/dashboard/media",
			icon: ImageIcon,
		},
		{
			title: "Products",
			href: "/dashboard/products",
			icon: Package,
		},
		{
			title: "Distributor Responses",
			href: "/dashboard/distributor-responses",
			icon: Users,
		},
		{
			title: "Contact Responses",
			href: "/dashboard/contact-responses",
			icon: Mail,
		},
	];

	return (
		<div className='h-screen w-64 border-r bg-sidebar overflow-none'>
			<div className='flex h-16 items-center border-b px-4'>
				<h1 className='text-xl font-bold text-primary'>Prem Pushp Admin</h1>
			</div>
			<div className='flex flex-col space-y-1 p-4'>
				{navItems.map((item) => (
					<Button
						key={item.href}
						variant={pathname === item.href ? "default" : "ghost"}
						className='w-full justify-start'
						asChild
					>
						<Link href={item.href}>
							<item.icon className='mr-2 h-4 w-4' />
							{item.title}
						</Link>
					</Button>
				))}
			</div>
			<div className='absolute bottom-0 w-64 border-t p-4'>
				<Button
					variant='outline'
					className='w-full justify-start'
					onClick={handleSignOut}
				>
					<LogOut className='mr-2 h-4 w-4' />
					Sign Out
				</Button>
			</div>
		</div>
	);
}
