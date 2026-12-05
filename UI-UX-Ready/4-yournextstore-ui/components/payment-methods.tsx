import { cn } from "@/lib/utils";

export type PaymentMethodId = "visa" | "mastercard" | "amex" | "apple_pay" | "google_pay" | string;

const LABELS: Record<string, string> = {
	visa: "VISA",
	mastercard: "Mastercard",
	amex: "AMEX",
	apple_pay: "Apple Pay",
	google_pay: "Google Pay",
};

const DEFAULT_METHODS: PaymentMethodId[] = ["visa", "mastercard", "amex", "apple_pay", "google_pay"];

export function PaymentMethods({
	methods = DEFAULT_METHODS,
	className,
}: {
	methods?: PaymentMethodId[];
	className?: string;
}) {
	return (
		<ul aria-label="Payment methods" className={cn("flex flex-wrap items-center gap-2", className)}>
			{methods.map((method) => (
				<li
					key={method}
					className="inline-flex h-6 items-center rounded border border-border bg-background px-2 text-[10px] font-semibold tracking-wider text-muted-foreground"
				>
					{LABELS[method] ?? method.toUpperCase()}
				</li>
			))}
		</ul>
	);
}
