"use client";

import { ArrowUp, ChevronDown, Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MOCK_PRODUCTS } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import type { StoreChatConfig } from "./chat-launcher";
import { ChatMarkdown } from "./chat-markdown";
import { type ChatProduct, ChatProductCard } from "./chat-product-card";

type LocalMessage = {
	id: string;
	role: "user" | "assistant";
	text: string;
	products?: ChatProduct[];
};

function toChatProduct(p: (typeof MOCK_PRODUCTS)[number]): ChatProduct {
	return {
		productId: p.id,
		name: p.name,
		slug: p.slug,
		summary: p.summary ?? null,
		currency: "USD",
		imageUrl: p.images[0] ?? null,
		variants: p.variants.map((v) => ({
			id: v.id,
			sku: v.sku ?? null,
			label: v.combinations.map((c) => c.variantValue.value).join(" / ") || "Standard",
			price: Number(v.price),
			priceGross: v.priceGross ? Number(v.priceGross) : null,
			inStock: v.stock > 0,
			imageUrl: v.images[0] ?? p.images[0] ?? null,
		})),
	};
}

function buildLocalReply(query: string): { text: string; products: ChatProduct[] } {
	const q = query.toLowerCase();
	const words = q.split(/\s+/).filter((w) => w.length > 2);
	const matched = MOCK_PRODUCTS.filter((p) => {
		const hay = `${p.name} ${p.summary ?? ""} ${p.category?.name ?? ""}`.toLowerCase();
		return words.some((w) => hay.includes(w));
	});

	if (matched.length > 0) {
		return {
			text: `Here ${matched.length === 1 ? "is a match" : "are some matches"} from our studio catalog:`,
			products: matched.slice(0, 3).map(toChatProduct),
		};
	}

	return {
		text: "Here are a few popular essentials you might like (try asking about headphones, backpack, timer, or gift card):",
		products: MOCK_PRODUCTS.slice(0, 3).map(toChatProduct),
	};
}

export function ChatPanel({
	config,
	open,
	onClose,
}: {
	config: StoreChatConfig;
	open: boolean;
	onClose: () => void;
}) {
	const [messages, setMessages] = useState<LocalMessage[]>([]);
	const [input, setInput] = useState("");
	const [isBusy, setIsBusy] = useState(false);
	const [expanded, setExpanded] = useState(false);
	const scrollRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (messages.length > 0) {
			scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
		}
	}, [messages]);

	const submit = (text: string) => {
		const trimmed = text.trim();
		if (!trimmed || isBusy) return;
		setInput("");
		const userMsg: LocalMessage = { id: `u_${Date.now()}`, role: "user", text: trimmed };
		setMessages((prev) => [...prev, userMsg]);
		setIsBusy(true);

		setTimeout(() => {
			const reply = buildLocalReply(trimmed);
			setMessages((prev) => [
				...prev,
				{
					id: `a_${Date.now()}`,
					role: "assistant",
					text: reply.text,
					products: reply.products,
				},
			]);
			setIsBusy(false);
		}, 250);
	};

	const assistantLabel = config.assistantName ?? config.storeName;
	const greeting = config.greeting ?? `Hi! I'm the ${config.storeName} assistant — what are you looking for?`;

	return (
		<div
			className={cn(
				"fixed inset-0 z-50 flex flex-col bg-background text-foreground shadow-2xl transition-[opacity,transform,visibility] duration-200 sm:inset-auto sm:right-4 sm:rounded-2xl sm:border",
				expanded
					? "sm:top-4 sm:bottom-4 sm:w-[clamp(26rem,33.333vw,42rem)]"
					: "sm:bottom-4 sm:h-[min(37.5rem,calc(100dvh-2rem))] sm:w-[25rem]",
				open ? "translate-y-0 opacity-100" : "pointer-events-none invisible translate-y-4 opacity-0",
			)}
			role="dialog"
			aria-label={`Chat with ${assistantLabel}`}
		>
			<header className="flex items-center justify-between gap-2 border-b px-4 py-3">
				<div className="min-w-0">
					<div className="truncate text-sm font-semibold">{assistantLabel}</div>
					<div className="text-xs text-muted-foreground">Instant local demo assistant</div>
				</div>
				<div className="flex shrink-0 items-center gap-1">
					<button
						type="button"
						onClick={() => setExpanded((value) => !value)}
						aria-label={expanded ? "Restore chat size" : "Maximize chat"}
						className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-muted sm:inline-flex"
					>
						{expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
					</button>
					<button
						type="button"
						onClick={onClose}
						aria-label="Minimize chat"
						className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
					>
						<ChevronDown className="h-5 w-5" />
					</button>
				</div>
			</header>

			<div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
				<div className="flex flex-col gap-3">
					<AssistantBubble>{greeting}</AssistantBubble>

					{messages.length === 0 && config.suggestedQuestions.length > 0 && (
						<div className="flex flex-wrap gap-2">
							{config.suggestedQuestions.map((question) => (
								<button
									key={question}
									type="button"
									onClick={() => submit(question)}
									className="cursor-pointer rounded-full border px-3 py-1.5 text-left text-xs transition-colors hover:bg-muted"
								>
									{question}
								</button>
							))}
						</div>
					)}

					{messages.map((message) =>
						message.role === "user" ? (
							<div
								key={message.id}
								className="ml-8 self-end rounded-2xl rounded-br-md bg-foreground px-3 py-2 text-sm whitespace-pre-wrap text-background"
							>
								{message.text}
							</div>
						) : (
							<div key={message.id} className="flex flex-col gap-2">
								<AssistantBubble markdown>
									<ChatMarkdown>{message.text}</ChatMarkdown>
								</AssistantBubble>
								{message.products && message.products.length > 0 && (
									<div className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1">
										{message.products.map((product) => (
											<ChatProductCard
												key={product.productId}
												product={product}
												messageId={message.id}
												locale={config.locale}
											/>
										))}
									</div>
								)}
							</div>
						),
					)}

					{isBusy && (
						<AssistantBubble>
							<span className="inline-flex gap-1">
								<Dot delay="0ms" />
								<Dot delay="150ms" />
								<Dot delay="300ms" />
							</span>
						</AssistantBubble>
					)}
				</div>
			</div>

			<form
				className="flex items-end gap-2 border-t p-3 pb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)]"
				onSubmit={(e) => {
					e.preventDefault();
					submit(input);
				}}
			>
				<textarea
					value={input}
					rows={1}
					maxLength={2000}
					placeholder="Ask about our products…"
					className="max-h-28 flex-1 resize-none rounded-xl border bg-muted/40 px-3 py-2 text-sm outline-none focus:border-foreground/40"
					onChange={(e) => setInput(e.target.value)}
					onKeyDown={(e) => {
						if (e.key === "Enter" && !e.shiftKey) {
							e.preventDefault();
							submit(input);
						}
					}}
				/>
				<button
					type="submit"
					disabled={isBusy || !input.trim()}
					aria-label="Send message"
					className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-foreground text-background transition-opacity disabled:opacity-40"
				>
					<ArrowUp className="h-4 w-4" />
				</button>
			</form>
		</div>
	);
}

function AssistantBubble({ children, markdown = false }: { children: React.ReactNode; markdown?: boolean }) {
	return (
		<div
			className={cn(
				"mr-8 self-start rounded-2xl rounded-bl-md border bg-muted/40 px-3 py-2 text-sm",
				!markdown && "whitespace-pre-wrap",
			)}
		>
			{children}
		</div>
	);
}

function Dot({ delay }: { delay: string }) {
	return (
		<span
			className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground"
			style={{ animationDelay: delay }}
		/>
	);
}
