import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { PremiumCard } from "@/components/ui/card";
import { pricingPlans } from "@/content/defaults";

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ plan?: string }>;
}) {
	const { plan: planSlug } = await searchParams;
	const selectedPlan =
		pricingPlans.find((plan) => plan.slug === planSlug) ?? null;

	return (
		<main className="container-premium section-shell pb-28">
			<nav aria-label="Progression commande" className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em]">
				<span className="rounded-full bg-[#2f8cff] px-3 py-1 text-white">1. Produit</span>
				<span className="text-[#94b0d0]">→</span>
				<span className="rounded-full border border-[#cfe2f6] bg-[#f3f9ff] px-3 py-1 text-[#5b7ea7]">2. Configuration</span>
				<span className="text-[#94b0d0]">→</span>
				<span className="rounded-full border border-[#cfe2f6] bg-[#f3f9ff] px-3 py-1 text-[#5b7ea7]">3. Paiement</span>
			</nav>

			<span className="eyebrow mt-8">Commande</span>
			<h1 className="section-heading mt-6 font-[var(--font-display)]">
				{selectedPlan ? `Vous demarrez avec ${selectedPlan.name}` : "Choisissez votre plan"}
			</h1>
			<p className="section-copy">
				{selectedPlan
					? "Votre plan est pre-selectionne. Confirmez pour passer a la configuration de votre environnement."
					: "Selectionnez le plan adapte a vos besoins pour lancer votre commande."}
			</p>

			{selectedPlan ? (
				<div className="mt-12 grid gap-6 lg:grid-cols-[1.4fr_.85fr] lg:items-start">
					<PremiumCard className="border border-[#5f9fe5]">
						<div className="flex flex-wrap items-center justify-between gap-3">
							<h2 className="font-[var(--font-display)] text-3xl font-semibold tracking-[-0.03em] text-[#132b47]">
								{selectedPlan.name}
							</h2>
							{selectedPlan.popular && (
								<span className="rounded-full border border-[#bfe0ff] bg-[#edf6ff] px-3 py-1 text-xs font-semibold uppercase tracking-[0.09em] text-[#2f79ca]">
									Recommande
								</span>
							)}
						</div>

						<p className="mt-3 text-[#355a86]">{selectedPlan.description}</p>

						<div className="my-6 flex items-end gap-2">
							<strong className="font-[var(--font-display)] text-5xl text-[#0f2743]">${selectedPlan.price}</strong>
							<small className="pb-2 text-sm text-[#5b7ea7]">/{selectedPlan.cycle}</small>
						</div>

						<ul className="grid gap-2 text-sm text-[#486d97]">
							{selectedPlan.features.map((feature) => (
								<li key={feature}>✓ {feature}</li>
							))}
						</ul>
					</PremiumCard>

					<PremiumCard variant="soft">
						<h3 className="font-[var(--font-display)] text-xl font-semibold tracking-[-0.02em] text-[#132b47]">
							Recapitulatif
						</h3>

						<div className="mt-5 grid gap-3 text-sm">
							<div className="flex items-center justify-between">
								<span className="text-[#5b7ea7]">Plan</span>
								<span className="font-semibold text-[#132b47]">{selectedPlan.name}</span>
							</div>
							<div className="flex items-center justify-between">
								<span className="text-[#5b7ea7]">Cycle</span>
								<span className="font-semibold text-[#132b47]">{selectedPlan.cycle}</span>
							</div>
							<div className="flex items-center justify-between border-t border-[#dbe8f7] pt-3">
								<span className="text-[#5b7ea7]">Total a payer</span>
								<span className="font-[var(--font-display)] text-2xl text-[#0f2743]">${selectedPlan.price}</span>
							</div>
						</div>

						<div className="mt-6 grid gap-2">
							<ButtonLink href={`/order/configure?plan=${selectedPlan.slug}`}>
								Continuer vers la configuration
							</ButtonLink>
							<Link
								href="/pricing"
								className="text-center text-sm font-semibold text-[#2f79ca] hover:text-[#1e5eab]"
							>
								Changer de plan
							</Link>
						</div>

						<p className="mt-4 text-xs text-[#6f8db1]">
							Les licences, domaines, equipements et frais fournisseurs sont
							factures separement.
						</p>
					</PremiumCard>
				</div>
			) : (
				<div className="mt-12 grid gap-6 md:grid-cols-3">
					{pricingPlans.slice(0, 3).map((plan) => (
						<PremiumCard key={plan.slug} className={plan.popular ? "border border-[#5f9fe5]" : ""}>
							<h2 className="font-[var(--font-display)] text-2xl font-semibold tracking-[-0.02em] text-[#132b47]">
								{plan.name}
							</h2>
							<p className="mt-3 text-[#355a86]">{plan.description}</p>
							<div className="my-6 flex items-end gap-2">
								<strong className="font-[var(--font-display)] text-5xl text-[#0f2743]">${plan.price}</strong>
								<small className="pb-2 text-sm text-[#5b7ea7]">/{plan.cycle}</small>
							</div>
							<ButtonLink href={`/order/product?plan=${plan.slug}`} variant={plan.popular ? "primary" : "ghost"}>
								Choisir ce plan
							</ButtonLink>
						</PremiumCard>
					))}
				</div>
			)}
		</main>
	);
}
