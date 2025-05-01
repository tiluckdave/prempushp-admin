import { SidebarTrigger } from "@/components/ui/sidebar";

interface DashboardHeaderProps {
	title: string;
}

export function DashboardHeader({ title }: DashboardHeaderProps) {
	return (
		<header className='sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-6'>
			<SidebarTrigger className='md:hidden' />
			<h1 className='text-xl font-semibold'>{title}</h1>
		</header>
	);
}
