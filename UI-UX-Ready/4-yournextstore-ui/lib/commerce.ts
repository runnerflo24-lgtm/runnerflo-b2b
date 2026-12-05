import { cacheFallback, cacheUntil } from "@/lib/cache-life";
import { tagKinds, tagProduct } from "@/lib/cache-tags";
import {
	buildMockFacets,
	MOCK_BRANDS,
	MOCK_CATEGORIES,
	MOCK_COLLECTIONS,
	MOCK_COUPONS,
	MOCK_LEGAL_PAGES,
	MOCK_ME,
	MOCK_POSTS,
	MOCK_PRODUCTS,
	MOCK_REVIEWS,
	MOCK_SAMPLE_ORDER,
} from "@/lib/mock-data";
import type { APIProductsBrowseResult, MockProduct } from "@/lib/mock-commerce-kit";

type BrowseParams = {
	active?: boolean;
	limit?: number;
	offset?: number;
	query?: string;
	category?: string;
	collection?: string;
	brand?: string;
	orderBy?: string;
	orderDirection?: string;
	minPrice?: number;
	maxPrice?: number;
	[key: string]: unknown;
};

function filterProducts(params: BrowseParams = {}): MockProduct[] {
	let list = [...MOCK_PRODUCTS];

	if (params.query) {
		const q = String(params.query).toLowerCase().trim();
		list = list.filter(
			(p) =>
				p.name.toLowerCase().includes(q) ||
				(p.summary ?? "").toLowerCase().includes(q) ||
				(p.category?.name ?? "").toLowerCase().includes(q),
		);
	}
	if (params.category) {
		const cat = String(params.category).toLowerCase();
		list = list.filter((p) => p.category?.slug.toLowerCase() === cat || p.categoryId === cat);
	}
	if (params.collection) {
		const col = String(params.collection).toLowerCase();
		list = list.filter((p) => p.collectionSlugs?.includes(col));
	}
	if (params.brand) {
		const br = String(params.brand).toLowerCase();
		list = list.filter((p) => p.brand?.slug.toLowerCase() === br || p.brandId === br);
	}
	if (typeof params.minPrice === "number") {
		list = list.filter((p) => p.variants.some((v) => Number(v.price) >= params.minPrice!));
	}
	if (typeof params.maxPrice === "number") {
		list = list.filter((p) => p.variants.some((v) => Number(v.price) <= params.maxPrice!));
	}

	if (params.orderBy === "price") {
		list.sort((a, b) => {
			const pa = Number(a.variants[0]?.price ?? 0);
			const pb = Number(b.variants[0]?.price ?? 0);
			return params.orderDirection === "desc" ? pb - pa : pa - pb;
		});
	} else if (params.orderBy === "name") {
		list.sort((a, b) => a.name.localeCompare(b.name));
	}

	return list;
}

export const commerce = {
	meGet: async () => MOCK_ME,

	productBrowse: async (params: BrowseParams = {}): Promise<APIProductsBrowseResult> => {
		const filtered = filterProducts(params);
		const offset = Number(params.offset ?? 0);
		const limit = Number(params.limit ?? filtered.length);
		return {
			data: filtered.slice(offset, offset + limit),
			meta: {
				count: filtered.length,
				resolution: null,
				topic: null,
				redirect: null,
				match: null,
				correctedQuery: null,
				relaxedQuery: null,
			},
			fallback:
				filtered.length === 0
					? {
							categories: MOCK_CATEGORIES.map((c) => ({ id: c.id, name: c.name, slug: c.slug })),
							brands: MOCK_BRANDS.map((b) => ({ id: b.id, name: b.name, slug: b.slug })),
							topics: [{ id: "top_1", name: "Audio", query: "headphones" }],
							products: MOCK_PRODUCTS.slice(0, 3),
						}
					: null,
		};
	},

	productGet: async ({ idOrSlug }: { idOrSlug: string }) => {
		const found = MOCK_PRODUCTS.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
		if (!found) throw new Error(`Product not found: ${idOrSlug}`);
		return found;
	},

	productRelated: async ({ idOrSlug, limit = 6 }: { idOrSlug: string; limit?: number }) => {
		const related = MOCK_PRODUCTS.filter((p) => p.id !== idOrSlug && p.slug !== idOrSlug).slice(0, limit);
		return { data: related };
	},

	productFilters: async (_params?: unknown) => buildMockFacets(),

	productReviewsBrowse: async (_params?: unknown, _opts?: unknown) => MOCK_REVIEWS,

	productReviewCreate: async (_params?: unknown, _body?: unknown) => ({ ok: true }),

	collectionBrowse: async ({ limit = 10 }: { active?: boolean; limit?: number } = {}) => ({
		data: MOCK_COLLECTIONS.slice(0, limit),
		meta: { count: MOCK_COLLECTIONS.length },
	}),

	collectionGet: async ({ idOrSlug }: { idOrSlug: string }) => {
		const found = MOCK_COLLECTIONS.find((c) => c.id === idOrSlug || c.slug === idOrSlug);
		if (!found) throw new Error(`Collection not found: ${idOrSlug}`);
		return found;
	},

	categoriesBrowse: async ({ limit = 50 }: { active?: boolean; limit?: number } = {}) => ({
		data: MOCK_CATEGORIES.slice(0, limit),
		meta: { count: MOCK_CATEGORIES.length },
	}),

	categoryGet: async ({ idOrSlug }: { idOrSlug: string }) => {
		const found = MOCK_CATEGORIES.find((c) => c.id === idOrSlug || c.slug === idOrSlug);
		if (!found) throw new Error(`Category not found: ${idOrSlug}`);
		return { ...found, parent: null, children: [] };
	},

	brandGet: async ({ idOrSlug }: { idOrSlug: string }) => {
		return MOCK_BRANDS.find((b) => b.id === idOrSlug || b.slug === idOrSlug) ?? null;
	},

	postBrowse: async ({ limit = 24 }: { active?: boolean; limit?: number } = {}) => ({
		data: MOCK_POSTS.slice(0, limit),
		meta: { count: MOCK_POSTS.length },
	}),

	postGet: async ({ idOrSlug }: { idOrSlug: string }) => {
		const found = MOCK_POSTS.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
		if (!found) throw new Error(`Post not found: ${idOrSlug}`);
		return found;
	},

	legalPageBrowse: async () => ({
		data: MOCK_LEGAL_PAGES,
	}),

	legalPageGet: async (slug: string) => {
		const found = MOCK_LEGAL_PAGES.find((p) => p.slug === slug);
		if (!found) throw new Error(`Legal page not found: ${slug}`);
		return found;
	},

	orderGet: async ({ id }: { id: string }) => {
		return { ...MOCK_SAMPLE_ORDER, id };
	},

	couponGet: async ({ idOrCode }: { idOrCode: string }) => {
		const found = MOCK_COUPONS.find((c) => c.code.toUpperCase() === idOrCode.toUpperCase());
		if (!found) throw new Error(`Coupon not found: ${idOrCode}`);
		return found;
	},

	contactMessageCreate: async (_body?: unknown) => ({ ok: true }),

	subscriberCreate: async (_body?: unknown) => ({ pending: false }),

	cartGet: async () => null,
	cartUpsert: async () => null,
	cartAddBundle: async () => null,
	cartCouponApply: async () => null,
	cartCouponRemove: async () => ({ ok: true }),

	request: async <T>(path: string, _opts?: unknown): Promise<T> => {
		if (path.startsWith("/collections/")) {
			const slug = decodeURIComponent(path.split("/")[2] ?? "");
			const col = MOCK_COLLECTIONS.find((c) => c.slug === slug);
			const data = col ? col.productCollections.map((pc) => pc.product) : MOCK_PRODUCTS;
			return { data, meta: { count: data.length } } as T;
		}
		if (path === "/availability-notifications") {
			return { status: "subscribed" } as T;
		}
		if (path.endsWith("/vote")) {
			return { helpfulCount: 1, unhelpfulCount: 0 } as T;
		}
		return { data: [], meta: { count: 0 } } as T;
	},
};

export const meGetCached = async (_token?: string) => {
	"use cache";
	tagKinds("store");
	cacheUntil();
	return MOCK_ME;
};

export const productGetCached = async (idOrSlug: string) => {
	"use cache";
	tagKinds("product");
	const product = MOCK_PRODUCTS.find((p) => p.id === idOrSlug || p.slug === idOrSlug) ?? null;
	if (!product) {
		cacheFallback();
		return null;
	}
	tagProduct(product.id);
	cacheUntil();
	return product;
};

export async function getStoreSeo() {
	"use cache";
	tagKinds("store");
	cacheUntil();
	return {
		storeName: MOCK_ME.store.name,
		storeDescription: MOCK_ME.store.settings.storeDescription,
	};
}

export function getStoreFaviconUrl(
	settings: typeof MOCK_ME.store.settings | null | undefined,
) {
	return settings?.favicon?.imageUrl ?? (typeof settings?.logo === "string" ? settings.logo : settings?.logo?.imageUrl) ?? null;
}

export function getCanonicalUrl(): string {
	return process.env.NEXT_PUBLIC_URL?.replace(/\/$/, "") || "http://localhost:3004";
}

export const getSubdomainPublicUrl = async () => ({
	subdomain: "demo",
	publicUrl: getCanonicalUrl(),
});
