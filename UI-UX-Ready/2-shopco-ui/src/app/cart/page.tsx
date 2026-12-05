"use client";

import BreadcrumbCart from "@/components/cart-page/BreadcrumbCart";
import ProductCard from "@/components/cart-page/ProductCard";
import { Button } from "@/components/ui/button";
import InputGroup from "@/components/ui/input-group";
import { cn } from "@/lib/utils";
import { integralCF } from "@/styles/fonts";
import { FaArrowRight } from "react-icons/fa6";
import { MdOutlineLocalOffer } from "react-icons/md";
import { TbBasketExclamation } from "react-icons/tb";
import React, { useState } from "react";
import { RootState } from "@/lib/store";
import { useAppDispatch, useAppSelector } from "@/lib/hooks/redux";
import { clearCart } from "@/lib/features/carts/cartsSlice";
import Link from "next/link";

const PROMOS: Record<string, number> = {
  SHOP20: 20,
  SAVE10: 10,
  WELCOME15: 15,
};

export default function CartPage() {
  const dispatch = useAppDispatch();
  const { cart, totalPrice, adjustedTotalPrice } = useAppSelector(
    (state: RootState) => state.carts
  );

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; percent: number } | null>(null);
  const [promoMsg, setPromoMsg] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderPlacedId, setOrderPlacedId] = useState<string | null>(null);
  const [checkoutForm, setCheckoutForm] = useState({
    name: "Alex Morgan",
    email: "alex@shopco.local",
    address: "742 Evergreen Terrace, NY",
    payment: "Card",
  });

  const extraDiscount = appliedPromo
    ? Math.round((adjustedTotalPrice * appliedPromo.percent) / 100)
    : 0;
  const finalTotal = Math.max(0, Math.round(adjustedTotalPrice - extraDiscount));

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoMsg("Enter a promo code (try SHOP20 or SAVE10).");
      return;
    }
    const percent = PROMOS[code];
    if (!percent) {
      setPromoMsg("Invalid code. Try SHOP20 (20% off) or SAVE10 (10% off).");
      return;
    }
    setAppliedPromo({ code, percent });
    setPromoMsg(`Code ${code} applied (-${percent}%)!`);
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    dispatch(clearCart());
    setCheckoutOpen(false);
    setAppliedPromo(null);
    setOrderPlacedId(id);
  };

  return (
    <main className="pb-20">
      <div className="max-w-frame mx-auto px-4 xl:px-0">
        {orderPlacedId ? (
          <div className="flex flex-col items-center text-center py-24 space-y-4">
            <div className="w-16 h-16 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-2xl font-bold">
              ✓
            </div>
            <h2 className={cn([integralCF.className, "text-3xl font-bold text-black"])}>
              Order Confirmed!
            </h2>
            <p className="text-black/60 max-w-md">
              Thank you, {checkoutForm.name}. Order <span className="font-semibold text-black">#{orderPlacedId}</span> has been placed in this UI demo.
            </p>
            <Button className="rounded-full px-8" asChild>
              <Link href="/shop">Continue Shopping</Link>
            </Button>
          </div>
        ) : cart && cart.items.length > 0 ? (
          <>
            <BreadcrumbCart />
            <h2
              className={cn([
                integralCF.className,
                "font-bold text-[32px] md:text-[40px] text-black uppercase mb-5 md:mb-6",
              ])}
            >
              your cart
            </h2>
            <div className="flex flex-col lg:flex-row space-y-5 lg:space-y-0 lg:space-x-5 items-start">
              <div className="w-full p-3.5 md:px-6 flex-col space-y-4 md:space-y-6 rounded-[20px] border border-black/10">
                {cart?.items.map((product, idx, arr) => (
                  <React.Fragment key={idx}>
                    <ProductCard data={product} />
                    {arr.length - 1 !== idx && (
                      <hr className="border-t-black/10" />
                    )}
                  </React.Fragment>
                ))}
              </div>
              <div className="w-full lg:max-w-[505px] p-5 md:px-6 flex-col space-y-4 md:space-y-6 rounded-[20px] border border-black/10">
                <h6 className="text-xl md:text-2xl font-bold text-black">
                  Order Summary
                </h6>
                <div className="flex flex-col space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="md:text-xl text-black/60">Subtotal</span>
                    <span className="md:text-xl font-bold">${totalPrice}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="md:text-xl text-black/60">
                      Discount (-
                      {totalPrice > 0
                        ? Math.round(
                            ((totalPrice - adjustedTotalPrice) / totalPrice) * 100
                          )
                        : 0}
                      %)
                    </span>
                    <span className="md:text-xl font-bold text-red-600">
                      -${Math.round(totalPrice - adjustedTotalPrice)}
                    </span>
                  </div>
                  {appliedPromo && (
                    <div className="flex items-center justify-between">
                      <span className="md:text-xl text-black/60">
                        Promo ({appliedPromo.code} -{appliedPromo.percent}%)
                      </span>
                      <span className="md:text-xl font-bold text-green-600">
                        -${extraDiscount}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="md:text-xl text-black/60">
                      Delivery Fee
                    </span>
                    <span className="md:text-xl font-bold">Free</span>
                  </div>
                  <hr className="border-t-black/10" />
                  <div className="flex items-center justify-between">
                    <span className="md:text-xl text-black">Total</span>
                    <span className="text-xl md:text-2xl font-bold">
                      ${finalTotal}
                    </span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex space-x-3">
                    <InputGroup className="bg-[#F0F0F0]">
                      <InputGroup.Text>
                        <MdOutlineLocalOffer className="text-black/40 text-2xl" />
                      </InputGroup.Text>
                      <InputGroup.Input
                        type="text"
                        name="code"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Add promo code (SHOP20)"
                        className="bg-transparent placeholder:text-black/40"
                      />
                    </InputGroup>
                    <Button
                      type="button"
                      onClick={handleApplyPromo}
                      className="bg-black rounded-full w-full max-w-[119px] h-[48px]"
                    >
                      Apply
                    </Button>
                  </div>
                  {promoMsg && (
                    <p className="text-xs text-black/60 px-2">{promoMsg}</p>
                  )}
                </div>
                <Button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className="text-sm md:text-base font-medium bg-black rounded-full w-full py-4 h-[54px] md:h-[60px] group"
                >
                  Go to Checkout{" "}
                  <FaArrowRight className="text-xl ml-2 group-hover:translate-x-1 transition-all" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center flex-col text-gray-300 mt-32">
            <TbBasketExclamation strokeWidth={1} className="text-6xl" />
            <span className="block mb-4">Your shopping cart is empty.</span>
            <Button className="rounded-full w-24" asChild>
              <Link href="/shop">Shop</Link>
            </Button>
          </div>
        )}
      </div>

      {checkoutOpen && (
        <div
          onClick={() => setCheckoutOpen(false)}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCheckoutSubmit}
            className="bg-white rounded-[20px] max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className={cn([integralCF.className, "text-xl font-bold"])}>
                Checkout
              </h3>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="text-black/50 hover:text-black text-sm"
              >
                Close
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-black/60 mb-1">Full Name</label>
                <input
                  required
                  value={checkoutForm.name}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, name: e.target.value })}
                  className="w-full border border-black/15 rounded-lg px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block text-black/60 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={checkoutForm.email}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, email: e.target.value })}
                  className="w-full border border-black/15 rounded-lg px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block text-black/60 mb-1">Shipping Address</label>
                <input
                  required
                  value={checkoutForm.address}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, address: e.target.value })}
                  className="w-full border border-black/15 rounded-lg px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block text-black/60 mb-1">Payment Method</label>
                <select
                  value={checkoutForm.payment}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, payment: e.target.value })}
                  className="w-full border border-black/15 rounded-lg px-3 py-2 outline-none bg-white"
                >
                  <option value="Card">Credit / Debit Card</option>
                  <option value="PayPal">PayPal</option>
                  <option value="COD">Cash on Delivery</option>
                </select>
              </div>
            </div>
            <Button type="submit" className="w-full rounded-full h-12 bg-black text-white">
              Place Order (${finalTotal})
            </Button>
          </form>
        </div>
      )}
    </main>
  );
}
