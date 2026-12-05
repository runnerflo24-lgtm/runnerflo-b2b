"use client";

import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useRef, useState, useTransition } from "react";
import { loadLocalCart, saveLocalCart } from "@/app/cart/cart-api";
import {
	type Cart,
	type CartAction,
	type CartLineItem,
	cartReducer,
	getCartDisplaySubtotal,
	getLineItemUnitPrice,
} from "@/app/cart/cart-math";
import { useStoreConfig } from "@/components/store-config-provider";

export { type Cart, type CartLineItem, getLineItemUnitPrice };

type CartContextValue = {
	cart: Cart | null;
	items: CartLineItem[];
	itemCount: number;
	subtotal: bigint;
	isOpen: boolean;
	isMutating: boolean;
	cartId: string | null;
	openCart: () => void;
	closeCart: () => void;
	dispatch: (action: CartAction) => void;
	syncCart: (next: Cart | null) => void;
	reconcile: () => Promise<void>;
	startMutation: (fn: () => void | Promise<void>) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
	const { taxBehavior } = useStoreConfig();
	const [isOpen, setIsOpen] = useState(false);
	const [isMutating, startMutation] = useTransition();
	const [cart, setCart] = useState<Cart | null>(null);
	const written = useRef(false);

	const dispatch = (action: CartAction) => {
		written.current = true;
		setCart((prev) => {
			const next = cartReducer(prev, action);
			saveLocalCart(next);
			return next;
		});
	};

	const syncCart = (next: Cart | null) => {
		written.current = true;
		setCart(next);
		saveLocalCart(next);
	};

	const reconcile = async () => {
		written.current = true;
		setCart(loadLocalCart());
	};

	useEffect(() => {
		if (!written.current) {
			setCart(loadLocalCart());
		}
	}, []);

	const items = cart?.lineItems ?? [];
	const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
	const subtotal = getCartDisplaySubtotal(cart, taxBehavior);
	const cartId = cart?.id && cart.id !== "local" ? cart.id : null;

	const value = {
		cart,
		items,
		itemCount,
		subtotal,
		isOpen,
		isMutating,
		cartId,
		openCart: () => setIsOpen(true),
		closeCart: () => setIsOpen(false),
		dispatch,
		syncCart,
		reconcile,
		startMutation,
	};

	return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
	const context = useContext(CartContext);
	if (!context) {
		throw new Error("useCart must be used within a CartProvider");
	}
	return context;
}
