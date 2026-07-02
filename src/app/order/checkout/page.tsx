import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { PremiumCard } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { resolveCheckoutItem } from "@/server/services/catalog.service";
import { isStripeConfigured } from "@/server/services/stripe.service";
import { CheckoutForm } from "@/components/order/checkout-form";

export const dynamic = "force-dynamic";

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ plan?: string; canceled?: string; error?: string }>;
}) {
	const { plan: slug, canceled, error } = await searchParams;
	const item = slug ? await resolveCheckoutItem(slug) : null;

	const [session, mode] = await Promise.all([
		auth().catch(() => null),
		getPaymentMode(),
	]);

	if (!item) {
		return (
			<main className="container-premium section-shell pb-28">
				<span className="eyebrow">Paiement</span>
				<h1 className="section-heading mt-6 font-[var(--font-display)]">
					Choisissez un plan
				</h1>
				<p className="section-copy">
					Selectionnez d&apos;abord une offre pour finaliser votre commande.
				</p>
				<div className="mt-8">
					<ButtonLink href="/pricing">Voir les offres</ButtonLink>
				</div>
			</main>
		);
	}

	const needsDomain = item.serviceType === "HOSTING";

	return (
		<main className="container-premium section-shell pb-28">
			<nav
				aria-label="Progression commande"
				className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em]"
			>
				<Link
					href={`/order/product?plan=${item.slug}`}
					className="rounded-full border border-[#cfe2f6] bg-[#f3f9ff] px-3 py-1 text-[#5b7ea7] transition hover:border-[#5a9be2]"
				>
					1. Produit
				</Link>
				<span className="text-[#94b0d0]">→</span>
				<Link
					href={`/order/configure?plan=${item.slug}`}
					className="rounded-full border border-[#cfe2f6] bg-[#f3f9ff] px-3 py-1 text-[#5b7ea7] transition hover:border-[#5a9be2]"
				>
					2. Configuration
				</Link>
				<span className="text-[#94b0d0]">→</span>
				<span className="rounded-full bg-[#2f8cff] px-3 py-1 text-white">3. Paiement</span>
			</nav>

			<span className="eyebrow mt-8">Paiement</span>
			<h1 className="section-heading mt-6 font-[var(--font-display)]">
				Finalisez votre commande
			</h1>
			<p className="section-copy">
				Verifiez votre recapitulatif, appliquez un code promo si vous en avez un,
				puis reglez en toute securite.
			</p>

			{canceled && (
				<PremiumCard className="mt-8 border border-[#f6c4b8]">
					<p className="text-[#c0432c]">
						Paiement annule. Vous pouvez reprendre votre commande ci-dessous.
					</p>
				</PremiumCard>
			)}
			{error && (
				<PremiumCard className="mt-8 border border-[#f6c4b8]">
					<p className="text-[#c0432c]">
						Une erreur est survenue. Merci de reessayer ou de nous contacter.
					</p>
				</PremiumCard>
			)}

			<CheckoutForm
				item={{
					slug: item.slug,
					name: item.name,
					description: item.description,
					unitAmountCents: item.unitAmountCents,
					currency: item.currency,
					cycleLabel: item.cycleLabel,
					needsDomain,
				}}
				stripeEnabled={isStripeConfigured()}
				paymentMode={mode}
				defaultEmail={session?.user?.email ?? ""}
				isAuthenticated={Boolean(session?.user?.id)}
			/>
		</main>
	);
}

async function getPaymentMode(): Promise<string> {
	try {
		const setting = await prisma.setting.findUnique({
			where: { key: "payments.mode" },
		});
		return typeof setting?.value === "string" ? setting.value : "stripe";
	} catch {
		return "stripe";
	}
}