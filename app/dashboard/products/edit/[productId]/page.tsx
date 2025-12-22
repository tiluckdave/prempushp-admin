"use client";

import { ProductForm } from "@/components/dashboard/products/product-form";
import { useParams } from "next/navigation";

export default function EditProductPage() {
	const params = useParams();
	const productId = params.productId as string;

	return (
		<div className='flex-1 space-y-4 p-8 pt-6'>
			<ProductForm productId={productId} />
		</div>
	);
}
