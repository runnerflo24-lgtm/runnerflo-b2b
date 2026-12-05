'use client'
import { CheckIcon } from "lucide-react"
import { useState } from "react"
import toast from "react-hot-toast"

export default function PricingPage() {
    const [activePlan, setActivePlan] = useState("free")

    const plans = [
        {
            id: "free",
            name: "Free",
            price: "$0",
            period: "/month",
            description: "Essential shopping features for everyday buyers.",
            features: [
                "Access to all public stores",
                "Standard delivery rates",
                "Order tracking & product reviews",
                "Email support",
            ],
        },
        {
            id: "plus",
            name: "GoCart Plus",
            price: "$9.99",
            period: "/month",
            description: "Exclusive member perks, free shipping, and member coupons.",
            features: [
                "Free express shipping on all orders",
                "Exclusive PLUS10 member discounts",
                "Early access to new arrivals",
                "Priority 24/7 customer support",
            ],
            featured: true,
        },
    ]

    return (
        <div className="mx-auto max-w-4xl px-6 my-20">
            <div className="text-center mb-12">
                <h1 className="text-3xl sm:text-4xl font-semibold text-slate-800">Simple, Transparent Pricing</h1>
                <p className="text-slate-500 mt-3 max-w-lg mx-auto">Upgrade to GoCart Plus for free express shipping and exclusive member-only deals.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {plans.map((plan) => {
                    const isCurrent = activePlan === plan.id
                    return (
                        <div
                            key={plan.id}
                            className={`rounded-2xl border p-8 flex flex-col justify-between transition ${plan.featured ? "border-green-500 bg-green-50/30 shadow-md" : "border-slate-200 bg-white"}`}
                        >
                            <div>
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xl font-semibold text-slate-800">{plan.name}</h2>
                                    {plan.featured && (
                                        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-green-500 text-white">Popular</span>
                                    )}
                                </div>
                                <div className="mt-4 flex items-baseline gap-1">
                                    <span className="text-4xl font-bold text-slate-900">{plan.price}</span>
                                    <span className="text-slate-500 text-sm">{plan.period}</span>
                                </div>
                                <p className="text-sm text-slate-500 mt-3">{plan.description}</p>
                                <ul className="mt-6 space-y-3 text-sm text-slate-600">
                                    {plan.features.map((feat) => (
                                        <li key={feat} className="flex items-center gap-2">
                                            <CheckIcon size={16} className="text-green-600 shrink-0" />
                                            <span>{feat}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <button
                                onClick={() => {
                                    setActivePlan(plan.id)
                                    toast.success(`Switched to ${plan.name} plan (UI Demo)`)
                                }}
                                className={`mt-8 w-full py-2.5 rounded-lg text-sm font-medium transition ${isCurrent ? "bg-slate-200 text-slate-700" : plan.featured ? "bg-green-600 hover:bg-green-700 text-white" : "bg-slate-800 hover:bg-slate-900 text-white"}`}
                            >
                                {isCurrent ? "Current Plan" : `Choose ${plan.name}`}
                            </button>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
