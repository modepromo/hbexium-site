import { pricingPlans } from "@/content/defaults";
import { PremiumCard } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";

export default function Page() {
	return (
		<main className="container-premium section-shell pb-28" id="plans">
			<span className="eyebrow">Tarification</span>
			<h1 className="section-heading mt-6 font-[var(--font-display)]">Choisissez votre plan HBexium</h1>
			<p className="section-copy">
				Activez votre espace en quelques minutes. Les licences, domaines,
				equipements et frais fournisseurs sont factures separement.
			</p>

			<div className="mt-12 grid gap-5 md:grid-cols-3">
				{pricingPlans.map((plan) => (
					<PremiumCard
						key={plan.slug}
						className={plan.popular ? "border border-[#5f9fe5]" : ""}
					>
						<div className="flex items-center justify-between">
							<h3 className="font-[var(--font-display)] text-3xl font-semibold tracking-[-0.03em] text-[#132b47]">
								{plan.name}
							</h3>
							{plan.popular && (
								<span className="rounded-full border border-[#bfe0ff] bg-[#edf6ff] px-3 py-1 text-xs font-semibold uppercase tracking-[0.09em] text-[#2f79ca]">
									Top choix
								</span>
							)}
						</div>
						<p className="mt-2 text-[#486d97]">{plan.description}</p>

						<div className="my-6 flex items-end gap-2">
							<strong className="font-[var(--font-display)] text-5xl text-[#0f2743]">
								${plan.price}
							</strong>
							<small className="pb-2 text-sm text-[#5b7ea7]">/{plan.cycle}</small>
						</div>

						<ul className="mb-7 grid gap-2 text-sm text-[#486d97]">
							{plan.features.map((feature) => (
								<li key={feature}>✓ {feature}</li>
							))}
						</ul>

						<ButtonLink href={`/order/product?plan=${plan.slug}`} variant={plan.popular ? "primary" : "ghost"}>
							Commencer maintenant
						</ButtonLink>
					</PremiumCard>
				))}
			</div>
		</main>
	);
}
