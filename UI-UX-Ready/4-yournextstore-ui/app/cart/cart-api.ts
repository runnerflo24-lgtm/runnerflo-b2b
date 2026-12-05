import { type Cart, type CartLineItem, itemKey, lineKey } from "@/app/cart/cart-math";
import { MOCK_COUPONS, MOCK_PRODUCTS } from "@/lib/mock-data";
import type { APICartCreateBody } from "@/lib/mock-commerce-kit";

const CART_STORAGE_KEY = "yns_demo_cart_v1";

function recalculateCart(cart: Cart): Cart {
	const rawSubtotal = cart.lineItems.reduce(
		(sum, item) => sum + Number(item.productVariant.priceGross ?? item.productVariant.price) * item.quantity,
		0,
	);
	let discounted = rawSubtotal;
	if (cart.coupon) {
		const val = Number(cart.coupon.value);
		if (cart.coupon.type === "percentage" && Number.isFinite(val)) {
			const pct = val / 1000;
			discounted = Math.round(rawSubtotal * (1 - pct / 100));
		} else if (Number.isFinite(val)) {
			discounted = Math.max(0, rawSubtotal - val);
		}
	}
	return {
		...cart,
		subtotal: discounted,
		subtotalNet: discounted,
		subtotalGross: discounted,
	};
}

export function loadLocalCart(): Cart | null {
	if (typeof window === "undefined") return null;
	try {
		const raw = window.localStorage.getItem(CART_STORAGE_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw) as Cart;
		return recalculateCart(parsed);
	} catch {
		return null;
	}
}

export function saveLocalCart(cart: Cart | null): void {
	if (typeof window === "undefined") return;
	try {
		if (!cart || cart.lineItems.length === 0) {
			window.localStorage.removeItem(CART_STORAGE_KEY);
		} else {
			window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
		}
	} catch {
		// ignore storage errors
	}
}

function findVariant(variantId: string) {
	for (const product of MOCK_PRODUCTS) {
		const variant = product.variants.find((v) => v.id === variantId);
		if (variant) return { product, variant };
	}
	return null;
}

export async function addToCart(
	variantId: string,
	quantity = 1,
	subscriptionPlanId?: string | null,
	properties?: APICartCreateBody["properties"],
): Promise<{ success: boolean; cart: Cart | null; error?: string }> {
	const match = findVariant(variantId);
	if (!match) return { success: false, cart: null };
	const { product, variant } = match;
	const plan = subscriptionPlanId
		? product.subscriptionPlanProducts.find((p) => p.subscriptionPlan.id === subscriptionPlanId)?.subscriptionPlan
		: null;

	const current: Cart = loadLocalCart() ?? {
		id: "local_demo_cart",
		lineItems: [],
		coupon: null,
	};

	const targetKey = lineKey(variantId, subscriptionPlanId, properties);
	const existing = current.lineItems.find((item) => itemKey(item) === targetKey);

	let nextItems: CartLineItem[];
	if (existing) {
		nextItems = current.lineItems.map((item) =>
			itemKey(item) === targetKey ? { ...item, quantity: item.quantity + quantity } : item,
		);
	} else {
		const newItem: CartLineItem = {
			quantity,
			subscriptionPlanId: subscriptionPlanId ?? null,
			subscriptionPlan: plan ? { name: plan.name, discountPercent: plan.discountPercent } : null,
			properties: properties ?? null,
			productVariant: {
				id: variant.id,
				price: variant.price,
				priceGross: variant.priceGross ?? variant.price,
				images: variant.images,
				combinations: variant.combinations,
				product: {
					id: product.id,
					name: product.name,
					slug: product.slug,
					images: product.images,
				},
			},
		};
		nextItems = [...current.lineItems, newItem];
	}

	const nextCart = recalculateCart({ ...current, lineItems: nextItems });
	saveLocalCart(nextCart);
	return { success: true, cart: nextCart };
}

export async function setCartQuantity(
	variantId: string,
	quantity: number,
	subscriptionPlanId?: string | null,
	properties?: APICartCreateBody["properties"],
): Promise<{ success: boolean; cart: Cart | null }> {
	const current = loadLocalCart();
	if (!current) return { success: false, cart: null };

	const targetKey = lineKey(variantId, subscriptionPlanId, properties);
	const clamped = Math.max(0, quantity);
	const nextItems =
		clamped === 0
			? current.lineItems.filter((item) => itemKey(item) !== targetKey)
			: current.lineItems.map((item) =>
					itemKey(item) === targetKey ? { ...item, quantity: clamped } : item,
				);

	const nextCart = recalculateCart({ ...current, lineItems: nextItems });
	saveLocalCart(nextCart);
	return { success: true, cart: nextCart };
}

export async function addBundleToCart(
	_bundleId: string,
	selections: Array<{ variantId: string; groupId: string; quantity: number }>,
): Promise<{ success: true; cart: Cart } | { success: false; error: string }> {
	let latest: Cart | null = loadLocalCart();
	for (const sel of selections) {
		if (sel.quantity > 0) {
			const res = await addToCart(sel.variantId, sel.quantity);
			if (res.cart) latest = res.cart;
		}
	}
	if (!latest) return { success: false, error: "Please select at least one item." };
	return { success: true, cart: latest };
}

export async function applyDiscountCode(
	rawCode: string,
	_itemCount: number,
): Promise<{ success: true; cart: Cart } | { success: false; error: string }> {
	const code = rawCode.trim().toUpperCase();
	const current = loadLocalCart();
	if (!current || current.lineItems.length === 0) {
		return { success: false, error: "Add something to your cart first" };
	}
	const coupon = MOCK_COUPONS.find((c) => c.code === code);
	if (!coupon) {
		return { success: false, error: "Invalid code. Try WELCOME10 or SAVE20" };
	}
	const nextCart = recalculateCart({
		...current,
		coupon: { code: coupon.code, type: coupon.type, value: coupon.value },
	});
	saveLocalCart(nextCart);
	return { success: true, cart: nextCart };
}

export async function removeDiscountCode(): Promise<{ success: true; cart: Cart | null } | { success: false; error: string }> {
	const current = loadLocalCart();
	if (!current) return { success: true, cart: null };
	const nextCart = recalculateCart({ ...current, coupon: null });
	saveLocalCart(nextCart);
	return { success: true, cart: nextCart };
}

export function clearLocalCart(): void {
	saveLocalCart(null);
}
