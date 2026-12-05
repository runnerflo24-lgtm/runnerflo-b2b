"use client";
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { AppDispatch, useAppSelector } from "@/redux/store";
import { applyCoupon, clearCoupon, selectCartCoupon } from "@/redux/features/cart-slice";
import toast from "react-hot-toast";

const COUPONS: Record<string, number> = {
  SAVE10: 10,
  NEXT20: 20,
  WELCOME15: 15,
};

const Discount = () => {
  const dispatch = useDispatch<AppDispatch>();
  const activeCoupon = useAppSelector(selectCartCoupon);
  const [code, setCode] = useState("");

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = code.trim().toUpperCase();
    if (!normalized) return toast.error("Enter a coupon code (try SAVE10 or NEXT20)");
    const percent = COUPONS[normalized];
    if (!percent) return toast.error("Invalid coupon code (try SAVE10 or NEXT20)");
    dispatch(applyCoupon({ code: normalized, percent }));
    toast.success(`Coupon ${normalized} (-${percent}%) applied!`);
  };

  return (
    <div className="lg:max-w-[670px] w-full">
      <form onSubmit={handleApply}>
        <div className="bg-white shadow-1 rounded-[10px]">
          <div className="border-b border-gray-3 py-5 px-4 sm:px-5.5 flex items-center justify-between">
            <h3 className="">Have any discount code?</h3>
            {activeCoupon && (
              <button
                type="button"
                onClick={() => {
                  dispatch(clearCoupon());
                  toast.success("Coupon removed");
                }}
                className="text-xs text-red hover:underline"
              >
                Remove {activeCoupon.code} (-{activeCoupon.percent}%)
              </button>
            )}
          </div>

          <div className="py-8 px-4 sm:px-8.5">
            <div className="flex flex-wrap gap-4 xl:gap-5.5">
              <div className="max-w-[426px] w-full">
                <input
                  type="text"
                  name="coupon"
                  id="coupon"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Enter coupon code (SAVE10 or NEXT20)"
                  className="rounded-md border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-2.5 px-5 outline-hidden duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                />
              </div>

              <button
                type="submit"
                className="inline-flex font-medium text-white bg-blue py-3 px-8 rounded-md ease-out duration-200 hover:bg-blue-dark"
              >
                Apply Code
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Discount;
