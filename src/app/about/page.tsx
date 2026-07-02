import { PremiumCard } from "@/components/ui/card";

export default function Page() {
	return (
		<main className="container-premium section-shell pb-28">
			<span className="eyebrow">HBexium story</span>
			<h1 className="section-heading mt-6 font-[var(--font-display)]">A propos de HBexium</h1>
			<p className="section-copy">
				Nous construisons des experiences numeriques robustes pour les
				organisations qui veulent aller plus vite, avec plus de maitrise et une
				execution durable.
			</p>

			<div className="mt-12 grid gap-5 md:grid-cols-3">
				{[
					[
						"Strategie",
						"Roadmaps claires, priorisation orientee impact et pilotage continu.",
					],
					[
						"Execution",
						"Livraison produit, infra cloud et operations dans un cadre unifie.",
					],
					[
						"Evolution",
						"Support proactif, supervision et optimisation progressive de vos actifs.",
					],
				].map(([title, copy]) => (
					<PremiumCard key={title}>
						<h3 className="font-[var(--font-display)] text-2xl font-semibold tracking-[-0.02em] text-[#132b47]">
							{title}
						</h3>
						<p className="mt-3 text-[#355a86]">{copy}</p>
					</PremiumCard>
				))}
			</div>
		</main>
	);
}