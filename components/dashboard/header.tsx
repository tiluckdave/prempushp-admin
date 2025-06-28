import { SidebarTrigger } from "@/components/ui/sidebar";

interface DashboardHeaderProps {
	title: string;
	children?: React.ReactNode;
}

export function DashboardHeader({ title, children }: DashboardHeaderProps) {
	return (
		<header className='sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-6'>
			<SidebarTrigger className='md:hidden' />
			<div className='flex items-center justify-between w-full'>
				<h1 className='text-xl font-semibold'>{title}</h1>
				{children}
			</div>
		</header>
	);
}
