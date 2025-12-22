import React from "react";
import Image from "next/image";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
	DndContext,
	closestCenter,
	KeyboardSensor,
	PointerSensor,
	useSensor,
	useSensors,
	DragEndEvent,
} from "@dnd-kit/core";
import {
	arrayMove,
	SortableContext,
	sortableKeyboardCoordinates,
	useSortable,
	rectSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { ProductImage } from "@/types/product";

interface SortableImageProps {
	image: ProductImage;
	index: number;
	isCover: boolean;
	isFirstPosition: boolean;
	onRemove: (index: number) => void;
	onSetCover: (index: number) => void;
}

function SortableImage({
	image,
	index,
	isCover,
	isFirstPosition,
	onRemove,
	onSetCover,
}: SortableImageProps) {
	const { attributes, listeners, setNodeRef, transform, transition } =
		useSortable({
			id: image.id,
			disabled: isFirstPosition, // Disable dragging for the cover image (first position)
		});

	const style = {
		transform: CSS.Transform.toString(transform),
		transition,
	};

	return (
		<div ref={setNodeRef} style={style} className='relative group'>
			<div
				{...attributes}
				{...listeners}
				className={`relative aspect-[3/4] overflow-hidden rounded-md border ${
					isFirstPosition ? "cursor-default" : "cursor-move"
				}`}
			>
				<Image
					src={image.url || "/placeholder.svg"}
					alt={image.name}
					fill
					className='object-cover'
				/>
			</div>
			<Button
				variant='destructive'
				size='icon'
				className='absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity z-10'
				onClick={(e) => {
					e.stopPropagation();
					onRemove(index);
				}}
			>
				<Trash2 className='h-3 w-3' />
				<span className='sr-only'>Remove</span>
			</Button>
			<div className='absolute top-2 left-2 bg-white/90 rounded px-2 py-1 flex items-center gap-1 z-10'>
				<Checkbox
					checked={isCover}
					onCheckedChange={() => onSetCover(index)}
					id={`cover-${image.id}`}
				/>
				<Label
					htmlFor={`cover-${image.id}`}
					className='text-xs cursor-pointer font-medium'
				>
					Cover
				</Label>
			</div>
		</div>
	);
}

interface SortableImageGalleryProps {
	images: ProductImage[];
	coverImageId?: string;
	onImagesReorder: (images: ProductImage[]) => void;
	onImageRemove: (index: number) => void;
	onSetCoverImage: (index: number) => void;
}

export function SortableImageGallery({
	images,
	coverImageId,
	onImagesReorder,
	onImageRemove,
	onSetCoverImage,
}: SortableImageGalleryProps) {
	const sensors = useSensors(
		useSensor(PointerSensor),
		useSensor(KeyboardSensor, {
			coordinateGetter: sortableKeyboardCoordinates,
		})
	);

	function handleDragEnd(event: DragEndEvent) {
		const { active, over } = event;

		if (over && active.id !== over.id) {
			const oldIndex = images.findIndex((item) => item.id === active.id);
			const newIndex = images.findIndex((item) => item.id === over.id);

			// Don't allow moving items to the first position (cover position)
			if (newIndex === 0) return;
			// Don't allow moving the first item (cover)
			if (oldIndex === 0) return;

			onImagesReorder(arrayMove(images, oldIndex, newIndex));
		}
	}

	if (images.length === 0) {
		return (
			<div className='text-center py-8 text-muted-foreground'>
				No images added yet. Select images from the dropdown above.
			</div>
		);
	}

	return (
		<DndContext
			sensors={sensors}
			collisionDetection={closestCenter}
			onDragEnd={handleDragEnd}
		>
			<SortableContext
				items={images.map((img) => img.id)}
				strategy={rectSortingStrategy}
			>
				<div className='grid grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-4'>
					{images.map((image, index) => (
						<SortableImage
							key={image.id}
							image={image}
							index={index}
							isCover={image.id === coverImageId}
							isFirstPosition={index === 0}
							onRemove={onImageRemove}
							onSetCover={onSetCoverImage}
						/>
					))}
				</div>
			</SortableContext>
		</DndContext>
	);
}
