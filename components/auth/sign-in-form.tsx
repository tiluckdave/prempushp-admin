"use client";

import type React from "react";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import {
	signInWithEmailAndPassword,
	sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "@/lib/firebase";

export function SignInForm() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [isResetMode, setIsResetMode] = useState(false);
	const [resetSent, setResetSent] = useState(false);
	const { setUser } = useAuth();
	const router = useRouter();
	const { toast } = useToast();

	const handleSignIn = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		setError("");

		try {
			const userCredential = await signInWithEmailAndPassword(
				auth,
				email,
				password
			);
			setUser(userCredential.user);
			router.push("/dashboard");
		} catch (error: any) {
			// Prevent Next.js error overlay by not logging the error in development
			if (process.env.NODE_ENV !== "development") {
				console.error("Error signing in:", error);
			}

			// Set specific error messages for common cases
			if (
				error.code === "auth/user-not-found" ||
				error.code === "auth/wrong-password" ||
				error.code === "auth/invalid-credential"
			) {
				setError(
					"Invalid email or password. Please check your credentials and try again."
				);
			} else if (error.code === "auth/user-disabled") {
				setError("This account has been disabled. Please contact support.");
			} else if (error.code === "auth/too-many-requests") {
				setError("Too many failed attempts. Please try again later.");
			} else {
				setError("Sign in failed. Please try again.");
			}

			// Prevent error from bubbling up to Next.js error boundary
			return;
		} finally {
			setLoading(false);
		}
	};

	const handlePasswordReset = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		setError("");

		if (!email) {
			setError("Please enter your email address.");
			setLoading(false);
			return;
		}

		try {
			await sendPasswordResetEmail(auth, email);
			setResetSent(true);
			toast({
				title: "Password reset email sent",
				description:
					"Check your email for instructions to reset your password.",
			});
		} catch (error: any) {
			// Prevent Next.js error overlay by not logging the error in development
			if (process.env.NODE_ENV !== "development") {
				console.error("Error sending password reset:", error);
			}

			if (error.code === "auth/user-not-found") {
				setError("No account found with this email address.");
			} else if (error.code === "auth/invalid-email") {
				setError("Please enter a valid email address.");
			} else {
				setError("Failed to send password reset email. Please try again.");
			}

			// Prevent error from bubbling up to Next.js error boundary
			return;
		} finally {
			setLoading(false);
		}
	};

	const resetForm = () => {
		setEmail("");
		setPassword("");
		setError("");
		setResetSent(false);
		setIsResetMode(false);
	};

	if (isResetMode) {
		return (
			<div className='space-y-4'>
				<div className='text-center'>
					<h2 className='text-xl font-semibold'>Reset Password</h2>
					<p className='text-sm text-muted-foreground mt-1'>
						Enter your email to receive a password reset link
					</p>
				</div>

				{resetSent ? (
					<div className='text-center space-y-4'>
						<div className='p-4 bg-green-50 border border-green-200 rounded-md'>
							<p className='text-green-800'>
								Password reset email sent! Check your inbox and follow the
								instructions to reset your password.
							</p>
						</div>
						<Button onClick={resetForm} variant='outline' className='w-full'>
							Back to Sign In
						</Button>
					</div>
				) : (
					<form onSubmit={handlePasswordReset} className='space-y-4'>
						<div className='space-y-2'>
							<Label htmlFor='reset-email'>Email</Label>
							<Input
								id='reset-email'
								type='email'
								placeholder='admin@example.com'
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								required
							/>
						</div>

						{error && (
							<div className='text-red-600 text-sm font-medium'>{error}</div>
						)}

						<Button type='submit' className='w-full' disabled={loading}>
							{loading ? (
								<>
									<span className='mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent'></span>
									Sending...
								</>
							) : (
								"Send Reset Email"
							)}
						</Button>

						<Button
							type='button'
							onClick={() => setIsResetMode(false)}
							variant='ghost'
							className='w-full'
						>
							Back to Sign In
						</Button>
					</form>
				)}
			</div>
		);
	}

	return (
		<form onSubmit={handleSignIn} className='space-y-4'>
			<div className='space-y-2'>
				<Label htmlFor='email'>Email</Label>
				<Input
					id='email'
					type='email'
					placeholder='admin@example.com'
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					required
				/>
			</div>
			<div className='space-y-2'>
				<Label htmlFor='password'>Password</Label>
				<Input
					id='password'
					type='password'
					value={password}
					onChange={(e) => setPassword(e.target.value)}
					required
				/>
			</div>

			{error && <div className='text-red-600 text-sm font-medium'>{error}</div>}

			<Button type='submit' className='w-full' disabled={loading}>
				{loading ? (
					<>
						<span className='mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent'></span>
						Signing in...
					</>
				) : (
					"Sign In"
				)}
			</Button>

			<div className='text-center'>
				<button
					type='button'
					onClick={() => setIsResetMode(true)}
					className='text-sm text-primary hover:text-primary/80 underline'
				>
					Forgot your password?
				</button>
			</div>
		</form>
	);
}
