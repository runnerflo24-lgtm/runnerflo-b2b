"use client";

import { XIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const CONSENT_KEY = "yns_demo_cookie_consent";
const OPEN_EVENT = "yns:open-cookie-banner";

export const CookieConsentBanner = () => {
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const saved = localStorage.getItem(CONSENT_KEY);
		if (!saved) {
			setVisible(true);
		}
		const handleOpen = () => setVisible(true);
		window.addEventListener(OPEN_EVENT, handleOpen);
		return () => window.removeEventListener(OPEN_EVENT, handleOpen);
	}, []);

	if (!visible) return null;

	const saveChoice = (choice: "accepted" | "declined") => {
		localStorage.setItem(CONSENT_KEY, choice);
		setVisible(false);
	};

	return (
		<section
			aria-labelledby="cookie-consent-title"
			className="fixed bottom-0 left-0 right-0 z-[45] border-t border-border bg-background/95 p-4 shadow-lg backdrop-blur-md"
		>
			<div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
				<div className="flex-1">
					<h3 id="cookie-consent-title" className="mb-1 font-semibold">
						We use cookies
					</h3>
					<p className="text-sm text-muted-foreground">
						We use cookies to improve your browsing experience and remember your local cart.
					</p>
				</div>
				<div className="flex items-center gap-2 shrink-0">
					<Button type="button" variant="outline" size="sm" onClick={() => saveChoice("declined")}>
						Decline
					</Button>
					<Button type="button" size="sm" onClick={() => saveChoice("accepted")}>
						Accept
					</Button>
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						onClick={() => saveChoice("declined")}
						aria-label="Decline cookies"
					>
						<XIcon className="h-4 w-4" />
					</Button>
				</div>
			</div>
		</section>
	);
};

export const CookieSettingsLink = () => {
	return (
		<button
			type="button"
			onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
			className="text-sm text-muted-foreground hover:text-foreground transition-colors"
		>
			Cookie settings
		</button>
	);
};
