import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { pricingPlans } from "@/content/defaults";

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ plan?: string }>;
}) {
	const { plan: planSlug } = await searchParams;
	const selectedPlan = pricingPlans.find((plan) => plan.slug === planSlug) ?? null;

	return (
		<main className="container-premium section-shell pb-28">
			<nav aria-label="Progression commande" className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em]">
				<Link
					href={selectedPlan ? `/order/product?plan=${selectedPlan.slug}` : "/order/product"}
					className="rounded-full border border-[#cfe2f6] bg-[#f3f9ff] px-3 py-1 text-[#5b7ea7] transition hover:border-[#5a9be2]"
				>
					1. Produit
				</Link>
				<span className="text-[#94b0d0]">→</span>
				<span className="rounded-full bg-[#2f8cff] px-3 py-1 text-white">2. Configuration</span>
				<span className="text-[#94b0d0]">→</span>
				<span className="rounded-full border border-[#cfe2f6] bg-[#f3f9ff] px-3 py-1 text-[#5b7ea7]">3. Paiement</span>
			</nav>

			<span className="eyebrow mt-8">Configuration</span>
			<h1 className="section-heading mt-6 font-[var(--font-display)]">
				Configurez votre environnement
			</h1>
			<p className="section-copy">
				{selectedPlan
					? `Personnalisez les options de votre plan ${selectedPlan.name} avant le paiement.`
					: "Selectionnez d'abord un plan pour configurer votre commande."}
			</p>

			<div className="mt-10">
				<ButtonLink
					href={selectedPlan ? `/order/checkout?plan=${selectedPlan.slug}` : "/pricing"}
				>
					{selectedPlan ? "Continuer vers le paiement" : "Choisir un plan"}
				</ButtonLink>
			</div>
		</main>
	);
}
