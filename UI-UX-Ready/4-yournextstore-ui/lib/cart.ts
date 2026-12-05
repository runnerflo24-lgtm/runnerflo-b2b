import { type APICartCreateBody } from "@/lib/mock-commerce-kit";

export async function readCart() {
	return null;
}

export async function addCartLine(
	_variantId: string,
	_quantity = 1,
	_subscriptionPlanId?: string | null,
	_properties?: APICartCreateBody["properties"],
) {
	return { success: true, cart: null };
}

export async function addCartBundle(
	_bundleId: string,
	_selections: Array<{ variantId: string; groupId: string; quantity: number }>,
) {
	return { success: true as const, cart: null };
}

export async function setCartLineQuantity(
	_variantId: string,
	_quantity: number,
	_subscriptionPlanId?: string | null,
	_properties?: APICartCreateBody["properties"],
) {
	return { success: true, cart: null };
}

export async function applyCartDiscount(_rawCode: string, _itemCount: number) {
	return { success: true as const, cart: null };
}

export async function removeCartDiscount() {
	return { success: true as const, cart: null };
}
