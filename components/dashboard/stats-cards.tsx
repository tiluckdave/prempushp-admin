import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, MessageSquare, Users, Mail } from "lucide-react";

interface StatsCardsProps {
	stats: {
		products: number;
		enquiries: number;
		distributorResponses: number;
		contactResponses: number;
	};
}

export function StatsCards({ stats }: StatsCardsProps) {
	return (
		<div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
			<Card className='hover:shadow-md transition-all'>
				<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
					<CardTitle className='text-sm font-medium'>Total Products</CardTitle>
					<div className='h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center'>
						<Package className='h-4 w-4 text-primary' />
					</div>
				</CardHeader>
				<CardContent>
					<div className='text-2xl font-bold'>{stats.products}</div>
					<p className='text-xs text-muted-foreground mt-1'>
						Products in database
					</p>
				</CardContent>
			</Card>
			<Card className='hover:shadow-md transition-all'>
				<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
					<CardTitle className='text-sm font-medium'>Enquiries</CardTitle>
					<div className='h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center'>
						<MessageSquare className='h-4 w-4 text-primary' />
					</div>
				</CardHeader>
				<CardContent>
					<div className='text-2xl font-bold'>{stats.enquiries}</div>
					<p className='text-xs text-muted-foreground mt-1'>
						Customer enquiries
					</p>
				</CardContent>
			</Card>
			<Card className='hover:shadow-md transition-all'>
				<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
					<CardTitle className='text-sm font-medium'>
						Distributor Responses
					</CardTitle>
					<div className='h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center'>
						<Users className='h-4 w-4 text-primary' />
					</div>
				</CardHeader>
				<CardContent>
					<div className='text-2xl font-bold'>{stats.distributorResponses}</div>
					<p className='text-xs text-muted-foreground mt-1'>
						Distributor enquiries
					</p>
				</CardContent>
			</Card>
			<Card className='hover:shadow-md transition-all'>
				<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
					<CardTitle className='text-sm font-medium'>
						Contact Responses
					</CardTitle>
					<div className='h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center'>
						<Mail className='h-4 w-4 text-primary' />
					</div>
				</CardHeader>
				<CardContent>
					<div className='text-2xl font-bold'>{stats.contactResponses}</div>
					<p className='text-xs text-muted-foreground mt-1'>
						Contact form submissions
					</p>
				</CardContent>
			</Card>
		</div>
	);
}
