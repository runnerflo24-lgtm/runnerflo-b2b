"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { clearLocalCart } from "@/app/cart/cart-api";
import { useCart } from "@/app/cart/cart-context";
import { cartDiscountOf } from "@/app/cart/discount-code";
import { useStoreConfig } from "@/components/store-config-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatMoney } from "@/lib/money";

export default function CheckoutPage() {
	const router = useRouter();
	const { currency, locale, taxBehavior } = useStoreConfig();
	const { cart, items, subtotal, syncCart } = useCart();
	const discount = cartDiscountOf(cart, taxBehavior);
	const total = subtotal - (discount ?? 0n);

	const [email, setEmail] = useState("demo@yournextstore.local");
	const [name, setName] = useState("Demo Shopper");
	const [address, setAddress] = useState("123 Studio Way");
	const [city, setCity] = useState("San Francisco");
	const [postalCode, setPostalCode] = useState("94107");
	const [submitting, setSubmitting] = useState(false);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (items.length === 0) {
			toast.error("Your cart is empty");
			return;
		}
		setSubmitting(true);
		setTimeout(() => {
			clearLocalCart();
			syncCart(null);
			toast.success("Order confirmed!");
			router.push("/order/success/ord_demo_1001");
		}, 350);
	};

	if (items.length === 0) {
		return (
			<div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4">
				<h1 className="text-3xl font-medium tracking-tight">Checkout</h1>
				<p className="text-muted-foreground">Your cart is empty. Add items before checking out.</p>
				<Link href="/products" className={buttonVariants()}>
					Browse Products
				</Link>
			</div>
		);
	}

	return (
		<div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
			<h1 className="text-3xl font-medium tracking-tight mb-8">Checkout</h1>
			<div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
				<form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
					<div className="rounded-xl border border-border p-6 space-y-4">
						<h2 className="text-lg font-medium">Contact & Shipping</h2>
						<div className="space-y-2">
							<Label htmlFor="email">Email</Label>
							<Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
						</div>
						<div className="space-y-2">
							<Label htmlFor="name">Full name</Label>
							<Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
						</div>
						<div className="space-y-2">
							<Label htmlFor="address">Address</Label>
							<Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} required />
						</div>
						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="city">City</Label>
								<Input id="city" value={city} onChange={(e) => setCity(e.target.value)} required />
							</div>
							<div className="space-y-2">
								<Label htmlFor="postal">Postal Code</Label>
								<Input id="postal" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} required />
							</div>
						</div>
					</div>
					<Button type="submit" disabled={submitting} className="w-full h-12 text-base">
						{submitting ? "Processing..." : `Pay ${formatMoney({ amount: total, currency, locale })}`}
					</Button>
				</form>

				<div className="lg:col-span-5">
					<div className="rounded-xl border border-border bg-secondary/20 p-6 space-y-4">
						<h2 className="text-lg font-medium">Order Summary</h2>
						<div className="divide-y divide-border">
							{items.map((item, idx) => (
								<div key={idx} className="py-3 flex justify-between text-sm gap-4">
									<div>
										<p className="font-medium">{item.productVariant.product.name}</p>
										<p className="text-muted-foreground">Qty: {item.quantity}</p>
									</div>
									<p className="font-medium">
										{formatMoney({
											amount: BigInt(item.productVariant.priceGross ?? item.productVariant.price) * BigInt(item.quantity),
											currency,
											locale,
										})}
									</p>
								</div>
							))}
						</div>
						<div className="border-t border-border pt-4 space-y-2 text-sm">
							<div className="flex justify-between text-muted-foreground">
								<span>Subtotal</span>
								<span>{formatMoney({ amount: subtotal, currency, locale })}</span>
							</div>
							{discount ? (
								<div className="flex justify-between text-green-700">
									<span>Discount</span>
									<span>−{formatMoney({ amount: discount, currency, locale })}</span>
								</div>
							) : null}
							<div className="flex justify-between font-semibold text-base pt-2 border-t border-border">
								<span>Total</span>
								<span>{formatMoney({ amount: total, currency, locale })}</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
