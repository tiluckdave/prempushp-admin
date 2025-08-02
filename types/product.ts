export interface ProductSize {
	size: string;
	mrp: string;
}

export interface ProductNutritionInfo {
	servingSize: string;
	calories: string;
	protein: string;
	carbs: string;
	fat: string;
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

export interface Product {
	id: string;
	name: string;
	category: Category;
	shortDescription: string;
	longDescription: string;
	sizes: ProductSize[];
	ingredients: string[];
	nutritionInfo: ProductNutritionInfo;
	storageInstructions: string;
	dietaryPreferences: string[];
	featured: boolean;
	published: boolean;
	isNew: boolean;
	images: ProductImage[];
	coverImage: ProductImage | null;
	createdAt: any;
	updatedAt: any;
}
