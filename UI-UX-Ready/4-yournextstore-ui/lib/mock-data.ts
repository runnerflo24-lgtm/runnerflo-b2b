import type {
	APICollectionGetByIdResult,
	APIOrderGetByIdResult,
	APIProductFiltersResult,
	APIProductReviewsBrowseResult,
	JSONContent,
	MockProduct,
} from "./mock-commerce-kit";

const NOW = "2026-01-15T10:00:00.000Z";

type SeoFields = {
	title?: string | null;
	description?: string | null;
	canonical?: string | null;
	hiddenFromSearch?: boolean;
} | null;

export const MOCK_CATEGORIES: Array<{
	id: string;
	name: string;
	slug: string;
	active: boolean;
	parentId: string | null;
	image: string | null;
	description: string;
	createdAt: string;
	updatedAt: string;
	seo: SeoFields;
	hiddenFromSearch: boolean;
}> = [
	{
		id: "cat_audio",
		name: "Audio",
		slug: "audio",
		active: true,
		parentId: null,
		image: "https://cf.cjdropshipping.com/20200708/1428098650339.png",
		description: "Precision headphones, DACs, and acoustic essentials.",
		createdAt: NOW,
		updatedAt: NOW,
		seo: null,
		hiddenFromSearch: false,
	},
	{
		id: "cat_carry",
		name: "Carry & Bags",
		slug: "carry",
		active: true,
		parentId: null,
		image: "https://oss-cf.cjdropshipping.com/product/2025/04/23/05/6885b4fa-7bc0-4279-a0ff-6219b03579db.jpg",
		description: "Weatherproof packs and minimal everyday organizers.",
		createdAt: NOW,
		updatedAt: NOW,
		seo: null,
		hiddenFromSearch: false,
	},
	{
		id: "cat_desk",
		name: "Workspace",
		slug: "workspace",
		active: true,
		parentId: null,
		image: "https://cf.cjdropshipping.com/f03d5ba5-9e08-4680-9db3-f196695cdd54.jpg",
		description: "Desk instruments built for calm, focused work.",
		createdAt: NOW,
		updatedAt: NOW,
		seo: null,
		hiddenFromSearch: false,
	},
	{
		id: "cat_gift",
		name: "Gift Cards",
		slug: "gift-cards",
		active: true,
		parentId: null,
		image: "https://cf.cjdropshipping.com/20180914/1287587721970.png",
		description: "Digital gift cards for every occasion.",
		createdAt: NOW,
		updatedAt: NOW,
		seo: null,
		hiddenFromSearch: false,
	},
];

export const MOCK_BRANDS = [
	{ id: "brand_atelier", name: "Runnerflo Curated", slug: "atelier-mono", active: true },
	{ id: "brand_nord", name: "Nordic Craft", slug: "nordic-craft", active: true },
	{ id: "brand_studio", name: "Studio Form", slug: "studio-form", active: true },
];

const COLOR_TYPE: { id: string; label: string; type: "string" | "color" } = { id: "vt_color", label: "Color", type: "color" };
const SIZE_TYPE: { id: string; label: string; type: "string" | "color" } = { id: "vt_size", label: "Size", type: "string" };

export const MOCK_PRODUCTS: MockProduct[] = [
	{
		id: "prod_headphones",
		name: "TUNE120TWS Wireless Headphones",
		slug: "studio-wireless-headphones",
		active: true,
		status: "published",
		type: "regular",
		subscriptionMode: "optional",
		subscriptionPlanProducts: [],
		summary: "Reference-grade wireless ANC headphones with 45-hour battery life and machined aluminum hinges.",
		content: {
			type: "doc",
			content: [
				{
					type: "paragraph",
					content: [
						{
							type: "text",
							text: "Engineered with custom 40mm beryllium drivers, adaptive hybrid active noise cancellation, and memory-foam lambskin ear cushions for effortless all-day listening.",
						},
					],
				},
			],
		},
		images: ["https://cf.cjdropshipping.com/20200708/1428098650339.png", "https://cf.cjdropshipping.com/15665760/220738497525.jpg"],
		categoryId: "cat_audio",
		category: { id: "cat_audio", name: "Audio", slug: "audio" },
		brandId: "brand_atelier",
		brand: MOCK_BRANDS[0],
		collectionSlugs: ["essentials", "new-arrivals"],
		bundlePriceMode: "percent",
		bundleFixedPriceAmount: null,
		bundleFixedPriceAmountGross: null,
		bundleAmountOffAmount: null,
		bundleAmountOffAmountGross: null,
		createdAt: NOW,
		updatedAt: NOW,
		variants: [
			{
				id: "var_hp_obsidian",
				sku: "AT-HP-OBS",
				price: "24900",
				priceGross: "24900",
				originalPrice: "29900",
				originalPriceGross: "29900",
				omnibusPrice: null,
				stock: 14,
				images: ["https://cf.cjdropshipping.com/20200708/1428098650339.png"],
				combinations: [
					{
						variantValue: {
							id: "vv_obsidian",
							value: "Obsidian",
							position: 1,
							colorValue: "#18181B",
							variantType: COLOR_TYPE,
						},
					},
				],
			},
			{
				id: "var_hp_silver",
				sku: "AT-HP-SLV",
				price: "24900",
				priceGross: "24900",
				originalPrice: "29900",
				originalPriceGross: "29900",
				omnibusPrice: null,
				stock: 8,
				images: ["https://cf.cjdropshipping.com/15665760/220738497525.jpg"],
				combinations: [
					{
						variantValue: {
							id: "vv_silver",
							value: "Silver",
							position: 2,
							colorValue: "#CBD5E1",
							variantType: COLOR_TYPE,
						},
					},
				],
			},
		],
	},
	{
		id: "prod_backpack",
		name: "Artisan Workshop Canvas Tote Bag",
		slug: "minimalist-tech-backpack",
		active: true,
		status: "published",
		type: "regular",
		subscriptionMode: "optional",
		subscriptionPlanProducts: [],
		summary: "Waterproof ballistic nylon 22L commuter pack with suspended 16-inch laptop vault.",
		content: {
			type: "doc",
			content: [
				{
					type: "paragraph",
					content: [
						{
							type: "text",
							text: "Built from 1680D Cordura ballistic nylon with YKK AquaGuard zippers, magnetic sternum strap, and quick-access top tech pocket.",
						},
					],
				},
			],
		},
		images: ["https://oss-cf.cjdropshipping.com/product/2025/04/23/05/6885b4fa-7bc0-4279-a0ff-6219b03579db.jpg", "https://cf.cjdropshipping.com/1620095706598.jpg"],
		categoryId: "cat_carry",
		category: { id: "cat_carry", name: "Carry & Bags", slug: "carry" },
		brandId: "brand_nord",
		brand: MOCK_BRANDS[1],
		collectionSlugs: ["essentials", "travel"],
		bundlePriceMode: "percent",
		bundleFixedPriceAmount: null,
		bundleFixedPriceAmountGross: null,
		bundleAmountOffAmount: null,
		bundleAmountOffAmountGross: null,
		createdAt: NOW,
		updatedAt: NOW,
		variants: [
			{
				id: "var_bp_charcoal_22",
				sku: "NC-BP-22",
				price: "16500",
				priceGross: "16500",
				originalPrice: "",
				omnibusPrice: null,
				stock: 20,
				images: ["https://oss-cf.cjdropshipping.com/product/2025/04/23/05/6885b4fa-7bc0-4279-a0ff-6219b03579db.jpg"],
				combinations: [
					{
						variantValue: {
							id: "vv_charcoal",
							value: "Charcoal",
							position: 1,
							colorValue: "#292524",
							variantType: COLOR_TYPE,
						},
					},
					{
						variantValue: {
							id: "vv_22l",
							value: "22L",
							position: 1,
							colorValue: null,
							variantType: SIZE_TYPE,
						},
					},
				],
			},
			{
				id: "var_bp_forest_28",
				sku: "NC-BP-28",
				price: "18900",
				priceGross: "18900",
				originalPrice: "",
				omnibusPrice: null,
				stock: 6,
				images: ["https://cf.cjdropshipping.com/1620095706598.jpg"],
				combinations: [
					{
						variantValue: {
							id: "vv_forest",
							value: "Forest",
							position: 2,
							colorValue: "#064E3B",
							variantType: COLOR_TYPE,
						},
					},
					{
						variantValue: {
							id: "vv_28l",
							value: "28L",
							position: 1,
							colorValue: null,
							variantType: SIZE_TYPE,
						},
					},
				],
			},
		],
	},
	{
		id: "prod_desk_clock",
		name: "Retro Wood Hanging Table Lamp",
		slug: "monolith-desk-timer",
		active: true,
		status: "published",
		type: "regular",
		subscriptionMode: "optional",
		subscriptionPlanProducts: [],
		summary: "CNC-milled anodized aluminum Pomodoro timer and ambient E-ink desk clock.",
		content: {
			type: "doc",
			content: [
				{
					type: "paragraph",
					content: [
						{
							type: "text",
							text: "A distraction-free timepiece with high-contrast E-ink display, rotary knurled brass bezel, and USB-C charging that lasts 6 months per charge.",
						},
					],
				},
			],
		},
		images: ["https://cf.cjdropshipping.com/f03d5ba5-9e08-4680-9db3-f196695cdd54.jpg"],
		categoryId: "cat_desk",
		category: { id: "cat_desk", name: "Workspace", slug: "workspace" },
		brandId: "brand_studio",
		brand: MOCK_BRANDS[2],
		collectionSlugs: ["essentials", "new-arrivals"],
		volumePricingTiers: [
			{ id: "vp_1", minQuantity: 2, maxQuantity: 4, productVariantId: "var_dt_slate", price: "8900", priceGross: "8900" },
			{ id: "vp_2", minQuantity: 5, maxQuantity: null, productVariantId: "var_dt_slate", price: "7900", priceGross: "7900" },
		],
		bundlePriceMode: "percent",
		bundleFixedPriceAmount: null,
		bundleFixedPriceAmountGross: null,
		bundleAmountOffAmount: null,
		bundleAmountOffAmountGross: null,
		createdAt: NOW,
		updatedAt: NOW,
		variants: [
			{
				id: "var_dt_slate",
				sku: "SF-DT-SLT",
				price: "9900",
				priceGross: "9900",
				originalPrice: "",
				omnibusPrice: null,
				stock: 18,
				images: ["https://cf.cjdropshipping.com/f03d5ba5-9e08-4680-9db3-f196695cdd54.jpg"],
				combinations: [
					{
						variantValue: {
							id: "vv_slate",
							value: "Slate",
							position: 1,
							colorValue: "#0F172A",
							variantType: COLOR_TYPE,
						},
					},
				],
			},
		],
	},
	{
		id: "prod_dac",
		name: "Bluetooth Magnetic Transparent Speaker",
		slug: "pocket-hifi-dac-amp",
		active: true,
		status: "published",
		type: "regular",
		subscriptionMode: "optional",
		subscriptionPlanProducts: [],
		summary: "Balanced 4.4mm + 3.5mm portable USB-C DAC with dual flagship ESS Sabre chips.",
		content: {
			type: "doc",
			content: [
				{
					type: "paragraph",
					content: [
						{
							type: "text",
							text: "Drives studio planar headphones from any laptop or phone with ultra-low noise floor and zero coloration.",
						},
					],
				},
			],
		},
		images: ["https://cf.cjdropshipping.com/15665760/220738497525.jpg"],
		categoryId: "cat_audio",
		category: { id: "cat_audio", name: "Audio", slug: "audio" },
		brandId: "brand_atelier",
		brand: MOCK_BRANDS[0],
		collectionSlugs: ["new-arrivals"],
		bundlePriceMode: "percent",
		bundleFixedPriceAmount: null,
		bundleFixedPriceAmountGross: null,
		bundleAmountOffAmount: null,
		bundleAmountOffAmountGross: null,
		createdAt: NOW,
		updatedAt: NOW,
		variants: [
			{
				id: "var_dac_std",
				sku: "AT-DAC-01",
				price: "12900",
				priceGross: "12900",
				originalPrice: "14900",
				originalPriceGross: "14900",
				omnibusPrice: null,
				stock: 11,
				images: ["https://cf.cjdropshipping.com/15665760/220738497525.jpg"],
				combinations: [],
			},
		],
	},
	{
		id: "prod_organizer",
		name: "Full Circle Sleep Monitoring Watch",
		slug: "everyday-cable-folio",
		active: true,
		status: "published",
		type: "regular",
		subscriptionMode: "optional",
		subscriptionPlanProducts: [
			{
				subscriptionPlan: {
					id: "plan_quarterly",
					name: "Quarterly Refresh",
					discountPercent: 10,
					active: true,
					position: 1,
					benefits: "Save 10% on every delivery · Free priority shipping · Cancel anytime",
				},
			},
		],
		summary: "Structured waxed-canvas pouch with elastic cable loops, SD card slots, and AirTag pocket.",
		images: ["https://cf.cjdropshipping.com/1620095706598.jpg"],
		categoryId: "cat_carry",
		category: { id: "cat_carry", name: "Carry & Bags", slug: "carry" },
		brandId: "brand_nord",
		brand: MOCK_BRANDS[1],
		collectionSlugs: ["travel", "essentials"],
		bundlePriceMode: "percent",
		bundleFixedPriceAmount: null,
		bundleFixedPriceAmountGross: null,
		bundleAmountOffAmount: null,
		bundleAmountOffAmountGross: null,
		createdAt: NOW,
		updatedAt: NOW,
		variants: [
			{
				id: "var_org_emerald",
				sku: "NC-ORG-EM",
				price: "4900",
				priceGross: "4900",
				originalPrice: "",
				omnibusPrice: null,
				stock: 30,
				images: ["https://cf.cjdropshipping.com/1620095706598.jpg"],
				combinations: [],
			},
		],
	},
	{
		id: "prod_gift_card",
		name: "Mechanical Business Casual Watch",
		slug: "digital-gift-card",
		active: true,
		status: "published",
		type: "regular",
		isGiftCard: true,
		subscriptionMode: "optional",
		subscriptionPlanProducts: [],
		summary: "Send an instant digital gift card with a personalized note and scheduled delivery date.",
		images: ["https://cf.cjdropshipping.com/20180914/1287587721970.png"],
		categoryId: "cat_gift",
		category: { id: "cat_gift", name: "Gift Cards", slug: "gift-cards" },
		brandId: "brand_studio",
		brand: MOCK_BRANDS[2],
		collectionSlugs: ["essentials"],
		bundlePriceMode: "percent",
		bundleFixedPriceAmount: null,
		bundleFixedPriceAmountGross: null,
		bundleAmountOffAmount: null,
		bundleAmountOffAmountGross: null,
		createdAt: NOW,
		updatedAt: NOW,
		variants: [
			{
				id: "var_gc_50",
				sku: "GC-50",
				price: "5000",
				priceGross: "5000",
				originalPrice: "",
				omnibusPrice: null,
				stock: 999,
				images: ["https://cf.cjdropshipping.com/20180914/1287587721970.png"],
				combinations: [
					{
						variantValue: {
							id: "vv_50",
							value: "$50",
							position: 1,
							colorValue: null,
							variantType: { id: "vt_amt", label: "Amount", type: "string" as const },
						},
					},
				],
			},
			{
				id: "var_gc_100",
				sku: "GC-100",
				price: "10000",
				priceGross: "10000",
				originalPrice: "",
				omnibusPrice: null,
				stock: 999,
				images: ["https://cf.cjdropshipping.com/20180914/1287587721970.png"],
				combinations: [
					{
						variantValue: {
							id: "vv_100",
							value: "$100",
							position: 1,
							colorValue: null,
							variantType: { id: "vt_amt", label: "Amount", type: "string" as const },
						},
					},
				],
			},
		],
	},
];

export const MOCK_COLLECTIONS: APICollectionGetByIdResult[] = [
	{
		id: "col_essentials",
		name: "Essentials",
		slug: "essentials",
		active: true,
		image: "https://cf.cjdropshipping.com/20200708/1428098650339.png",
		description: "Timeless everyday tools designed for quiet durability.",
		updatedAt: NOW,
		productCollections: MOCK_PRODUCTS.filter((p) => p.collectionSlugs?.includes("essentials")).map((product) => ({
			product,
		})),
	},
	{
		id: "col_new",
		name: "New Arrivals",
		slug: "new-arrivals",
		active: true,
		image: "https://cf.cjdropshipping.com/f03d5ba5-9e08-4680-9db3-f196695cdd54.jpg",
		description: "The latest studio releases across audio and workspace.",
		updatedAt: NOW,
		productCollections: MOCK_PRODUCTS.filter((p) => p.collectionSlugs?.includes("new-arrivals")).map((product) => ({
			product,
		})),
	},
	{
		id: "col_travel",
		name: "Travel Kit",
		slug: "travel",
		active: true,
		image: "https://oss-cf.cjdropshipping.com/product/2025/04/23/05/6885b4fa-7bc0-4279-a0ff-6219b03579db.jpg",
		description: "Modular bags and pouches built to move light.",
		updatedAt: NOW,
		productCollections: MOCK_PRODUCTS.filter((p) => p.collectionSlugs?.includes("travel")).map((product) => ({
			product,
		})),
	},
];

export const MOCK_REVIEWS: APIProductReviewsBrowseResult = {
	summary: { averageRating: 4.8, reviewCount: 2 },
	data: [
		{
			id: "11111111-1111-4111-8111-111111111111",
			rating: 5,
			author: "Elena Rostova",
			content: "Build quality is phenomenal and the minimalist aesthetic looks right at home on my desk.",
			verified: true,
			createdAt: "2026-01-10T12:00:00.000Z",
			helpfulCount: 12,
			unhelpfulCount: 0,
			reply: {
				author: "Runnerflo Store",
				content: "Thank you Elena! Glad it elevates your daily setup.",
			},
		},
		{
			id: "22222222-2222-4222-8222-222222222222",
			rating: 5,
			author: "Marcus Chen",
			content: "Super fast shipping and the tactile finish feels much more premium than expected.",
			verified: true,
			createdAt: "2026-01-14T09:30:00.000Z",
			helpfulCount: 5,
			unhelpfulCount: 1,
		},
	],
};

export const MOCK_POSTS: Array<{
	id: string;
	slug: string;
	title: string;
	tag: string | null;
	active: boolean;
	image: string | null;
	publishedAt: string | null;
	createdAt: string;
	updatedAt: string;
	author: { name: string } | null;
	seo: SeoFields;
	hiddenFromSearch: boolean;
	content: JSONContent;
}> = [
	{
		id: "post_1",
		slug: "designing-calm-workspaces",
		title: "Designing Calm Workspaces for Deep Focus",
		tag: "Guide",
		active: true,
		image: "https://cf.cjdropshipping.com/f03d5ba5-9e08-4680-9db3-f196695cdd54.jpg",
		publishedAt: "2026-01-05T08:00:00.000Z",
		createdAt: "2026-01-05T08:00:00.000Z",
		updatedAt: "2026-01-05T08:00:00.000Z",
		author: { name: "Studio Editorial" },
		seo: { title: "Designing Calm Workspaces", description: "How tactile desk tools reduce visual noise.", canonical: null },
		hiddenFromSearch: false,
		content: {
			type: "doc",
			content: [
				{
					type: "paragraph",
					content: [
						{
							type: "text",
							text: "A great workspace removes friction before you even sit down. By pairing matte anodized surfaces with fewer, better tools, your desk stays intentional all week.",
						},
					],
				},
			],
		},
	},
	{
		id: "post_2",
		slug: "packing-light-for-studio-travel",
		title: "Packing Light: The 22L Carry System",
		tag: "Travel",
		active: true,
		image: "https://oss-cf.cjdropshipping.com/product/2025/04/23/05/6885b4fa-7bc0-4279-a0ff-6219b03579db.jpg",
		publishedAt: "2026-01-12T08:00:00.000Z",
		createdAt: "2026-01-12T08:00:00.000Z",
		updatedAt: "2026-01-12T08:00:00.000Z",
		author: { name: "Nordic Craft Team" },
		seo: { title: "Packing Light", description: "Organizing cables, audio gear, and laptops without bulk.", canonical: null },
		hiddenFromSearch: false,
		content: {
			type: "doc",
			content: [
				{
					type: "paragraph",
					content: [
						{
							type: "text",
							text: "With dedicated cable folios and weather-sealed zippers, traveling with studio equipment doesn't require an oversized suitcase.",
						},
					],
				},
			],
		},
	},
];

export const MOCK_LEGAL_PAGES = [
	{
		id: "legal_privacy",
		slug: "privacy-policy",
		href: "/privacy-policy",
		label: "Privacy Policy",
		updatedAt: NOW,
		contentHtml:
			"<p>This UI demo runs 100% locally in your browser without external backend tracking. Cart items are stored in localStorage.</p>",
	},
	{
		id: "legal_terms",
		slug: "terms-of-service",
		href: "/terms-of-service",
		label: "Terms of Service",
		updatedAt: NOW,
		contentHtml:
			"<p>All products, prices, and orders shown in this template are demo data for UI/UX testing.</p>",
	},
];

export const MOCK_COUPONS = [
	{
		code: "WELCOME10",
		type: "percentage",
		value: "10000",
		startDate: null,
		endDate: null,
		maxUses: null,
		timesRedeemed: 0,
		minProductCount: null,
		maxProductCount: null,
	},
	{
		code: "SAVE20",
		type: "percentage",
		value: "20000",
		startDate: null,
		endDate: null,
		maxUses: null,
		timesRedeemed: 0,
		minProductCount: null,
		maxProductCount: null,
	},
];

export const MOCK_ME: {
	publicUrl: string;
	store: {
		id: string;
		name: string;
		subdomain: string;
		currency: string;
		locale: string;
		taxBehavior: "inclusive" | "exclusive";
		settings: {
			storeDescription: string;
			defaultLanguage: string;
			enabledLanguages: Record<string, boolean>;
			logo: string | { imageUrl: string } | null;
			favicon: { imageUrl: string } | null;
			ogimage: string | null;
			socials: Record<string, string> | null;
			enabledTools: {
				blog: boolean;
				contactForm: boolean;
				reviews: boolean;
				restockNotifications: boolean;
				storeChat: boolean;
				newsletterPopup: boolean;
			};
			storeChat: {
				assistantName: string;
				greeting: string;
				suggestedQuestions: string[];
			} | null;
			newsletterPopup: null;
		};
	};
} = {
	publicUrl: "http://localhost:3004",
	store: {
		id: "store_demo",
		name: "Runnerflo Store",
		subdomain: "demo",
		currency: "USD",
		locale: "en-US",
		taxBehavior: "inclusive",
		settings: {
			storeDescription: "Curated essentials for modern living — UI/UX standalone edition.",
			defaultLanguage: "en",
			enabledLanguages: { en: true },
			logo: "/logo.svg",
			favicon: { imageUrl: "/logo.svg" },
			ogimage: "/logo.svg",
			socials: null,
			enabledTools: {
				blog: true,
				contactForm: true,
				reviews: true,
				restockNotifications: true,
				storeChat: true,
				newsletterPopup: false,
			},
			storeChat: {
				assistantName: "Store Assistant",
				greeting: "Hi! Ask me about headphones, backpacks, desk timers, or gift cards.",
				suggestedQuestions: [
					"Show me wireless headphones",
					"Any travel backpacks in stock?",
					"Do you have gift cards?",
				],
			},
			newsletterPopup: null,
		},
	},
};

export function buildMockFacets(): APIProductFiltersResult {
	const colorOptions = [
		{ id: "vv_obsidian", value: "Obsidian", label: "Obsidian", colorValue: "#18181B", count: 1 },
		{ id: "vv_silver", value: "Silver", label: "Silver", colorValue: "#CBD5E1", count: 1 },
		{ id: "vv_charcoal", value: "Charcoal", label: "Charcoal", colorValue: "#292524", count: 1 },
		{ id: "vv_forest", value: "Forest", label: "Forest", colorValue: "#064E3B", count: 1 },
		{ id: "vv_slate", value: "Slate", label: "Slate", colorValue: "#0F172A", count: 1 },
	];

	return {
		priceBounds: { min: 4900, max: 24900 },
		variantTypes: [
			{
				id: "vt_color",
				label: "Color",
				type: "color",
				values: colorOptions.map((o) => o.value),
				options: colorOptions,
			},
		],
		categories: MOCK_CATEGORIES.map((c) => ({
			id: c.id,
			name: c.name,
			slug: c.slug,
			count: MOCK_PRODUCTS.filter((p) => p.categoryId === c.id).length,
		})),
		collections: MOCK_COLLECTIONS.map((col) => ({
			id: col.id,
			name: col.name,
			slug: col.slug,
			count: col.productCollections.length,
		})),
		brands: MOCK_BRANDS.map((b) => ({
			id: b.id,
			name: b.name,
			slug: b.slug,
			count: MOCK_PRODUCTS.filter((p) => p.brandId === b.id).length,
		})),
		metafields: [],
	};
}

export const MOCK_SAMPLE_ORDER: APIOrderGetByIdResult = {
	id: "ord_demo_1001",
	lookup: "YNS-1001",
	createdAt: NOW,
	orderData: {
		currency: "USD",
		taxBehavior: "inclusive",
		subtotalNet: 24900,
		subtotalGross: 24900,
		shippingNet: 0,
		shippingGross: 0,
		totalTax: 0,
		total: 24900,
		totalGross: 24900,
		discountCodes: [],
		customer: { email: "demo@yournextstore.local", name: "Demo Shopper" },
		shipping: { name: "Express Shipping" },
		shippingAddress: {
			name: "Demo Shopper",
			line1: "123 Studio Way",
			city: "San Francisco",
			state: "CA",
			postalCode: "94107",
			country: "US",
		},
		lineItems: [
			{
				id: "li_1",
				quantity: 1,
				productName: "TUNE120TWS Wireless Headphones",
				variantName: "Obsidian",
				unitPrice: 24900,
				totalPrice: 24900,
				image: "https://cf.cjdropshipping.com/20200708/1428098650339.png",
				productVariant: {
					id: "var_hp_obsidian",
					price: "24900",
					priceGross: "24900",
					images: ["https://cf.cjdropshipping.com/20200708/1428098650339.png"],
					product: {
						id: "prod_headphones",
						name: "TUNE120TWS Wireless Headphones",
						slug: "studio-wireless-headphones",
						images: ["https://cf.cjdropshipping.com/20200708/1428098650339.png"],
					},
				},
			},
		],
	},
};
