export interface ProductSize {
	size: string;
	unit: string;
	mrp: string;
}

export interface ProductImage {
	id: string;
	name: string;
	url: string;
}

export interface Category {
	id: string;
	name: string;
	createdAt?: any;
	updatedAt?: any;
}

export interface OnlineStoreLink {
	storeId: string;
	storeName: string;
	link: string;
}

export interface Product {
	id: string;
	name: string;
	category: Category;
	shortDescription: string;
	longDescription: string;
	sizes: ProductSize[];
	ingredients: string[];
	storageInstructions: string;
	dietaryPreferences: string[];
	featured: boolean;
	published: boolean;
	isNew: boolean;
	images: ProductImage[];
	coverImage: ProductImage | null;
	onlineStores?: OnlineStoreLink[];
	createdAt: any;
	updatedAt: any;
}
