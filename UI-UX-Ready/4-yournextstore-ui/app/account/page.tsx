import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function AccountPage() {
	return (
		<div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
			<div>
				<h1 className="text-3xl font-medium tracking-tight">Demo Account</h1>
				<p className="mt-2 text-muted-foreground">
					Standalone UI/UX preview — no external auth server required.
				</p>
			</div>
			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				<div className="rounded-xl border border-border p-6 space-y-2">
					<h2 className="font-medium text-lg">Profile</h2>
					<p className="text-sm text-muted-foreground">Demo Shopper</p>
					<p className="text-sm text-muted-foreground">demo@yournextstore.local</p>
				</div>
				<div className="rounded-xl border border-border p-6 space-y-3">
					<h2 className="font-medium text-lg">Recent Order</h2>
					<p className="text-sm text-muted-foreground">Order #YNS-1001 · Confirmed</p>
					<Link href="/order/success/ord_demo_1001" className={buttonVariants({ variant: "outline", size: "sm" })}>
						View Order Receipt
					</Link>
				</div>
			</div>
		</div>
	);
}
