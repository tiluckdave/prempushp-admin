import React from "react";
import Image from "next/image";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
	onRemove: (index: number) => void;
}

function SortableImage({ image, index, onRemove }: SortableImageProps) {
	const { attributes, listeners, setNodeRef, transform, transition } =
		useSortable({
			id: image.id,
		});

	const style = {
		transform: CSS.Transform.toString(transform),
		transition,
	};

	return (
		<div
			ref={setNodeRef}
			style={style}
			{...attributes}
			{...listeners}
			className='relative group cursor-move'
		>
			<div className='relative aspect-[3/4] overflow-hidden rounded-md border'>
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
				className='absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity'
				onClick={() => onRemove(index)}
			>
				<Trash2 className='h-3 w-3' />
				<span className='sr-only'>Remove</span>
			</Button>
			<p className='mt-1 text-xs truncate'>{image.name}</p>
		</div>
	);
}

interface SortableImageGalleryProps {
	images: ProductImage[];
	onImagesReorder: (images: ProductImage[]) => void;
	onImageRemove: (index: number) => void;
}

export function SortableImageGallery({
	images,
	onImagesReorder,
	onImageRemove,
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

			onImagesReorder(arrayMove(images, oldIndex, newIndex));
		}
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
				<div className='grid grid-cols-2 md:grid-cols-3 gap-4'>
					{images.map((image, index) => (
						<SortableImage
							key={image.id}
							image={image}
							index={index}
							onRemove={onImageRemove}
						/>
					))}
				</div>
			</SortableContext>
		</DndContext>
	);
}
