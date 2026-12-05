export type JSONContent = {
	type?: string;
	attrs?: Record<string, unknown>;
	content?: JSONContent[];
	text?: string;
	marks?: Array<{ type: string; attrs?: Record<string, unknown> }>;
};

export type APICartCreateBody = {
	cartId?: string;
	variantId?: string;
	quantity?: number;
	mode?: "add" | "set";
	subscriptionPlanId?: string | null;
	locale?: string;
	properties?: Array<{ key: string; label?: string; type: "text"; value: string }>;
};

export type VariantCombination = {
	variantValue: {
		id: string;
		value: string;
		position: number | null;
		colorValue: string | null;
		variantType: { id: string; label: string; type: "string" | "color" };
	};
};

export type SubscriptionPlan = {
	id: string;
	name: string;
	discountPercent: number;
	active: boolean;
	position: number;
	benefits: string | null;
};

export type MockProductVariant = {
	id: string;
	sku: string | null;
	price: string;
	priceGross?: string;
	originalPrice: string;
	originalPriceGross?: string | null;
	calculatedPrice?: string;
	calculatedPriceGross?: string;
	prePromotionPrice?: string;
	prePromotionPriceGross?: string;
	omnibusPrice: string | null;
	omnibusPriceGross?: string | null;
	stock: number;
	images: string[];
	combinations: VariantCombination[];
};

export type MockBundleVariant = MockProductVariant & {
	productSlug: string;
	productName: string;
	productImages: string[];
	options?: Array<{ label: string; value: string; colorValue?: string | null; image?: string | null }>;
};

export type MockBundleGroupItem = {
	id: string;
	variantId: string;
	quantity: number;
	forced: boolean;
	fixedQuantity: number;
	defaultSelected: boolean;
	maxQuantity?: number | null;
	variant: MockBundleVariant;
	product: {
		id: string;
		name: string;
		slug: string;
		images: string[];
		variants: MockProductVariant[];
	};
};

export type MockBundleGroup = {
	id: string;
	name: string;
	description?: string | null;
	minItems: number;
	maxItems: number;
	minQuantity: number;
	maxQuantity: number | null;
	allowDuplicates: boolean;
	items: MockBundleGroupItem[];
};

export type MockProduct = {
	id: string;
	name: string;
	slug: string;
	active: boolean;
	status?: string;
	type: "regular" | "bundle";
	isGiftCard?: boolean;
	subscriptionMode?: "optional" | "only" | "rolling";
	subscriptionPlanProducts: Array<{ subscriptionPlan: SubscriptionPlan }>;
	summary?: string | null;
	content?: JSONContent | null;
	images: string[];
	variants: MockProductVariant[];
	categoryId?: string | null;
	category?: { id: string; name: string; slug: string } | null;
	brandId?: string | null;
	brand?: { id: string; name: string; slug: string; active: boolean } | null;
	volumePricingTiers?: Array<{
		id: string;
		minQuantity: number;
		maxQuantity: number | null;
		productVariantId: string;
		price: string;
		priceGross?: string;
	}>;
	bundle?: { discountPercentage: number | null; groups: MockBundleGroup[] } | null;
	bundlePriceMode: "fixed" | "percent" | "amount";
	bundleFixedPriceAmount: string | null;
	bundleFixedPriceAmountGross: string | null;
	bundleAmountOffAmount: string | null;
	bundleAmountOffAmountGross: string | null;
	bundleDiscountPercentage?: number | null;
	seo?: {
		title?: string | null;
		description?: string | null;
		canonical?: string | null;
		hiddenFromSearch?: boolean;
	} | null;
	hiddenFromSearch?: boolean;
	createdAt: string;
	updatedAt: string;
	scheduledPriceChangeAt?: string | null;
	customFields?: Record<string, string | string[]> | null;
	collectionSlugs?: string[];
	related?: MockProduct[];
};

export type SearchFallback = {
	categories: Array<{ id: string; name: string; slug: string }>;
	brands: Array<{ id: string; name: string; slug: string }>;
	topics: Array<{ id: string; name: string; query: string }>;
	products: MockProduct[];
};

export type SearchMatch =
	| { type: "product"; id: string; slug: string; variantId: string; name?: string }
	| { type: "brand" | "category"; id: string; slug: string; name: string; variantId: string };

export type APIProductsBrowseResult = {
	data: MockProduct[];
	meta: {
		count: number;
		resolution?: unknown;
		topic?: { name: string; showHeading?: boolean } | null;
		redirect?: APISearchResult["redirect"] | null;
		match?: SearchMatch | null;
		correctedQuery?: string | null;
		relaxedQuery?: string | null;
	};
	fallback?: SearchFallback | null;
	exactMatch?: { slug: string; id: string; variantId: string } | null;
	redirect?: APISearchResult["redirect"];
};

export type APIProductGetByIdResult = MockProduct;

export type APICollectionGetByIdResult = {
	id: string;
	name: string;
	slug: string;
	active: boolean;
	image?: string | null;
	description?: string | JSONContent | null;
	seo?: {
		title?: string | null;
		description?: string | null;
		canonical?: string | null;
		hiddenFromSearch?: boolean;
	} | null;
	hiddenFromSearch?: boolean;
	updatedAt: string;
	productCollections: Array<{ product: MockProduct }>;
};

export type APIProductReviewsBrowseResult = {
	summary: { averageRating: number; reviewCount: number };
	data: Array<{
		id: string;
		rating: number;
		author: string;
		content: string;
		verified: boolean;
		createdAt: string;
		helpfulCount?: number;
		unhelpfulCount?: number;
		photos?: string[];
		reply?: { author: string; content: string } | null;
		variant?: { options: Array<{ value: string }> } | null;
	}>;
};

export type APIReviewTokenResult =
	| { status: "ok"; token: string }
	| { status: "sign_in"; canSignIn?: boolean }
	| { status: "not_bought" | "already_reviewed" | "failed" };

export type APIProductFiltersResult = {
	priceBounds: { min: number; max: number };
	variantTypes: Array<{
		id: string;
		label: string;
		type?: string | null;
		values: string[];
		options: Array<{ id: string; value: string; label: string; colorValue?: string | null; count: number }>;
	}>;
	categories: Array<{ id: string; name: string; slug: string; count: number }>;
	collections: Array<{ id: string; name: string; slug: string; count: number }>;
	brands: Array<{ id: string; name: string; slug: string; count: number }>;
	metafields?: Array<{
		field: string;
		name: string;
		label: string;
		options: Array<{ key: string; value: string; label: string; count: number }>;
	}>;
};

export type APISearchResult = {
	products: MockProduct[];
	exactMatch?: { slug: string; id: string; variantId: string } | null;
	redirect?:
		| { type: "product"; slug: string }
		| { type: "category"; slug: string }
		| { type: "collection"; slug: string }
		| { type: "brand"; slug: string }
		| { type: "post"; slug: string }
		| { type: "path"; path: string }
		| null;
};

export type APIOrderGetByIdResult = {
	id: string;
	lookup: string;
	createdAt: string;
	courses?: Array<{ id: string; title: string; url: string }>;
	orderData: {
		currency: string;
		taxBehavior?: "inclusive" | "exclusive";
		subtotalNet: number;
		subtotalGross: number;
		shippingNet?: number | null;
		shippingGross: number;
		totalTax: number;
		total: number;
		totalGross?: number;
		discountCodes?: Array<{ code: string; amountNet: number; amountGross: number }> | null;
		customer?: { email?: string | null; name?: string | null } | null;
		shipping?: { name?: string | null } | null;
		shippingAddress?: {
			name?: string | null;
			line1?: string | null;
			line2?: string | null;
			city?: string | null;
			state?: string | null;
			postalCode?: string | null;
			country?: string | null;
		} | null;
		lineItems: Array<{
			id: string;
			quantity: number;
			productName: string;
			variantName?: string | null;
			unitPrice: number;
			totalPrice: number;
			image?: string | null;
			productVariant: {
				id: string;
				price: string;
				priceGross?: string | null;
				images: string[];
				product: { id: string; name: string; slug: string; images: string[] };
			};
		}>;
	};
};

export class YNSAPIError extends Error {
	status: number;
	constructor(message: string, status = 400) {
		super(message);
		this.name = "YNSAPIError";
		this.status = status;
	}
}

export function Commerce(_config: unknown) {
	throw new Error("Remote Commerce SDK removed in UI-only mode");
}
