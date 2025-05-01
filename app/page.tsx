import { SignInForm } from "@/components/auth/sign-in-form";

export default function Home() {
	return (
		<main className='flex min-h-screen flex-col items-center justify-center p-4'>
			<div className='w-full max-w-md space-y-8'>
				<div className='text-center'>
					<h1 className='text-3xl font-bold'>Prem Pushp Admin</h1>
					<p className='text-muted-foreground mt-2'>
						Sign in to access the dashboard
					</p>
				</div>
				<SignInForm />
			</div>
		</main>
	);
}
