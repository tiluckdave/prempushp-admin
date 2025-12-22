"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import {
	collection,
	onSnapshot,
	addDoc,
	updateDoc,
	deleteDoc,
	doc,
	serverTimestamp,
} from "firebase/firestore";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash, Edit, PlusCircle } from "lucide-react";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
	DialogFooter,
	DialogClose,
} from "@/components/ui/dialog";

interface Portal {
	id: string;
	name: string;
	link: string;
	createdAt: any;
}

export function OnlinePortals() {
	const [portals, setPortals] = useState<Portal[]>([]);
	const [newPortalName, setNewPortalName] = useState("");
	const [newPortalLink, setNewPortalLink] = useState("");
	const [editingPortal, setEditingPortal] = useState<Portal | null>(null);
	const [isDialogOpen, setIsDialogOpen] = useState(false);

	useEffect(() => {
		const unsubscribe = onSnapshot(
			collection(db, "onlinePortals"),
			(snapshot) => {
				const portalsData = snapshot.docs.map(
					(doc) =>
						({
							id: doc.id,
							...doc.data(),
						} as Portal)
				);
				// Sort portals by creation date, newest first
				portalsData.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds);
				setPortals(portalsData);
			}
		);

		return () => unsubscribe();
	}, []);

	const handleAddOrUpdatePortal = async () => {
		if (editingPortal) {
			// Update existing portal
			const portalDoc = doc(db, "onlinePortals", editingPortal.id);
			await updateDoc(portalDoc, {
				name: newPortalName,
				link: newPortalLink,
			});
		} else {
			// Add new portal
			await addDoc(collection(db, "onlinePortals"), {
				name: newPortalName,
				link: newPortalLink,
				createdAt: serverTimestamp(),
			});
		}
		resetForm();
		setIsDialogOpen(false);
	};

	const handleDeletePortal = async (id: string) => {
		if (window.confirm("Are you sure you want to delete this portal?")) {
			const portalDoc = doc(db, "onlinePortals", id);
			await deleteDoc(portalDoc);
		}
	};

	const openEditDialog = (portal: Portal) => {
		setEditingPortal(portal);
		setNewPortalName(portal.name);
		setNewPortalLink(portal.link);
		setIsDialogOpen(true);
	};

	const openAddDialog = () => {
		resetForm();
		setIsDialogOpen(true);
	};

	const resetForm = () => {
		setEditingPortal(null);
		setNewPortalName("");
		setNewPortalLink("");
	};

	return (
		<Card>
			<CardHeader className='flex flex-row items-center justify-between'>
				<div>
					<CardTitle>Online Portals</CardTitle>
					<CardDescription>
						Manage links to your online stores and portals.
					</CardDescription>
				</div>
				<Dialog
					open={isDialogOpen}
					onOpenChange={(open) => {
						setIsDialogOpen(open);
						if (!open) resetForm();
					}}
				>
					<DialogTrigger asChild>
						<Button onClick={openAddDialog}>
							<PlusCircle className='mr-2 h-4 w-4' />
							Add New
						</Button>
					</DialogTrigger>
					<DialogContent>
						<DialogHeader>
							<DialogTitle>
								{editingPortal ? "Edit Portal" : "Add New Portal"}
							</DialogTitle>
						</DialogHeader>
						<div className='grid gap-4 py-4'>
							<Input
								placeholder='Portal Name (e.g. Amazon)'
								value={newPortalName}
								onChange={(e) => setNewPortalName(e.target.value)}
							/>
							<Input
								placeholder='Store Link (e.g. https://amazon.com/store)'
								value={newPortalLink}
								onChange={(e) => setNewPortalLink(e.target.value)}
							/>
						</div>
						<DialogFooter>
							<DialogClose asChild>
								<Button variant='outline'>Cancel</Button>
							</DialogClose>
							<Button onClick={handleAddOrUpdatePortal}>
								{editingPortal ? "Save Changes" : "Add Portal"}
							</Button>
						</DialogFooter>
					</DialogContent>
				</Dialog>
			</CardHeader>
			<CardContent>
				<div className='space-y-4'>
					{portals.map((portal) => (
						<div
							key={portal.id}
							className='flex items-center justify-between p-3 bg-muted rounded-lg'
						>
							<div>
								<p className='font-semibold'>{portal.name}</p>
								<a
									href={portal.link}
									target='_blank'
									rel='noopener noreferrer'
									className='text-sm text-primary hover:underline'
								>
									{portal.link}
								</a>
							</div>
							<div className='flex items-center gap-2'>
								<Button
									variant='ghost'
									size='icon'
									onClick={() => openEditDialog(portal)}
								>
									<Edit className='h-4 w-4' />
								</Button>
								<Button
									variant='ghost'
									size='icon'
									onClick={() => handleDeletePortal(portal.id)}
									className='text-red-500 hover:text-red-600'
								>
									<Trash className='h-4 w-4' />
								</Button>
							</div>
						</div>
					))}
					{portals.length === 0 && (
						<p className='text-center text-muted-foreground py-4'>
							No online portals added yet.
						</p>
					)}
				</div>
			</CardContent>
		</Card>
	);
}
