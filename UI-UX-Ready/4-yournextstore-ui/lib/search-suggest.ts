import { MOCK_BRANDS, MOCK_CATEGORIES, MOCK_PRODUCTS } from "@/lib/mock-data";
import type { PricedVariant } from "@/lib/pricing";

export type SearchSuggestion = {
	id: string;
	name: string;
	slug: string;
	image: string | null;
	summary: string | null;
	variants: PricedVariant[];
};

export type SuggestedCategory = { id: string; name: string; slug: string; path: string[] };
export type SuggestedBrand = { id: string; name: string; slug: string };
export type SuggestedTopic = { id: string; name: string; query: string };

export type SearchSuggestions = {
	products: SearchSuggestion[];
	queries: string[];
	categories: SuggestedCategory[];
	brands: SuggestedBrand[];
	topics: SuggestedTopic[];
	topicHeading: string | null;
	redirectName: string | null;
	fallback: SuggestionLists | null;
};

export type SuggestionLists = Pick<SearchSuggestions, "products" | "categories" | "brands" | "topics">;

export async function fetchSearchSuggestions(query: string): Promise<SearchSuggestions | null> {
	const q = query.trim().toLowerCase();
	const matchedProducts = q
		? MOCK_PRODUCTS.filter(
				(p) =>
					p.name.toLowerCase().includes(q) ||
					(p.summary ?? "").toLowerCase().includes(q) ||
					(p.category?.name ?? "").toLowerCase().includes(q),
			)
		: MOCK_PRODUCTS.slice(0, 4);

	const products: SearchSuggestion[] = matchedProducts.slice(0, 5).map((p) => ({
		id: p.id,
		name: p.name,
		slug: p.slug,
		image: p.images[0] ?? null,
		summary: p.summary ?? null,
		variants: p.variants,
	}));

	const categories: SuggestedCategory[] = MOCK_CATEGORIES.filter(
		(c) => !q || c.name.toLowerCase().includes(q),
	).map((c) => ({
		id: c.id,
		name: c.name,
		slug: c.slug,
		path: [c.slug],
	}));

	const brands: SuggestedBrand[] = MOCK_BRANDS.filter((b) => !q || b.name.toLowerCase().includes(q)).map(
		(b) => ({ id: b.id, name: b.name, slug: b.slug }),
	);

	return {
		products,
		queries: q ? [] : ["headphones", "backpack", "timer", "gift card"],
		categories,
		brands,
		topics: [
			{ id: "top_audio", name: "Studio Audio", query: "headphones" },
			{ id: "top_desk", name: "Workspace Tools", query: "timer" },
		],
		topicHeading: null,
		redirectName: null,
		fallback:
			products.length === 0
				? {
						products: MOCK_PRODUCTS.slice(0, 3).map((p) => ({
							id: p.id,
							name: p.name,
							slug: p.slug,
							image: p.images[0] ?? null,
							summary: p.summary ?? null,
							variants: p.variants,
						})),
						categories: [],
						brands: [],
						topics: [],
					}
				: null,
	};
}
