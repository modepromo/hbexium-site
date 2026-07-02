import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { PremiumCard } from "@/components/ui/card";
import { serviceCatalog } from "@/content/defaults";

export default function Page() {
	return (
		<main className="container-premium section-shell pb-28">
			<span className="eyebrow">Nos solutions</span>
			<h1 className="section-heading mt-6 font-[var(--font-display)]">
				Des solutions completes pour digitaliser et securiser votre activite.
			</h1>
			<p className="section-copy">
				Hebergement, sites web, Microsoft 365, ERP Odoo, cybersecurite et
				support IT : choisissez la solution adaptee et lancez-vous avec un
				accompagnement de bout en bout.
			</p>

			<div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
				{serviceCatalog.map((service) => (
					<PremiumCard key={service.slug} className="flex flex-col">
						<h2 className="font-[var(--font-display)] text-2xl font-semibold tracking-[-0.02em] text-[#132b47]">
							{service.title}
						</h2>
						<p className="mt-3 text-[#355a86]">{service.summary}</p>

						<ul className="mt-5 grid gap-2 text-sm text-[#486d97]">
							{service.features.slice(0, 4).map((feature) => (
								<li key={feature}>✓ {feature}</li>
							))}
						</ul>

						<div className="mt-6 flex flex-wrap gap-3">
							<ButtonLink href="/pricing">Voir les plans</ButtonLink>
							<ButtonLink href="/contact" variant="ghost">
								Demander un devis
							</ButtonLink>
						</div>
					</PremiumCard>
				))}
			</div>

			<section className="glass panel-edge mt-14 rounded-[1.6rem] p-8 text-center">
				<h2 className="font-[var(--font-display)] text-3xl tracking-[-0.03em] text-[#132b47]">
					Vous ne savez pas quelle solution choisir ?
				</h2>
				<p className="mx-auto mt-3 max-w-3xl text-[#42678f]">
					Nos experts analysent votre besoin et vous recommandent la
					configuration la plus efficace pour vos objectifs.
				</p>
				<div className="mt-7 flex flex-wrap justify-center gap-3">
					<ButtonLink href="/pricing">Commencer maintenant</ButtonLink>
					<Link href="/contact" className="btn-ghost">
						Parler a un expert
					</Link>
				</div>
			</section>
		</main>
	);
}
