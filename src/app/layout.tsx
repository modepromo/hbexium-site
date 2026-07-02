import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ChromeGate } from "@/components/layout/chrome-gate";

const bodyFont = Plus_Jakarta_Sans({
	subsets: ["latin"],
	variable: "--font-body",
	display: "swap",
});

const displayFont = Sora({
	subsets: ["latin"],
	variable: "--font-display",
	display: "swap",
});

export const metadata: Metadata = {
	title: "HBexium Consulting",
	description: "Cloud, Web, SaaS & IT Solutions in Haiti",
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang="fr" suppressHydrationWarning data-scroll-behavior="smooth">
			<body
				className={`${bodyFont.variable} ${displayFont.variable} premium-bg min-h-screen font-[var(--font-body)] text-main`}
			>
				<a href="#main-content" className="skip-link">
					Aller au contenu principal
				</a>
				<ChromeGate>
					<SiteHeader />
				</ChromeGate>
				<main id="main-content" className="relative isolate">
					{children}
				</main>
				<ChromeGate>
					<SiteFooter />
				</ChromeGate>
			</body>
		</html>
	);
}
