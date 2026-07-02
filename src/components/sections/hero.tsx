import { ButtonLink } from "@/components/ui/button";
import { commercialCopy, pricingPlans } from "@/content/defaults";

const trustPoints = [
	"Migration accompagnee sans interruption",
	"Support humain 24/7 en francais",
	"Activation rapide et accompagnement business",
];

export function Hero() {
	const featuredPlan = pricingPlans.find((plan) => plan.popular) ?? pricingPlans[0];

	return (
		<section className="container-premium grid min-h-[calc(100vh-96px)] items-center gap-12 py-16 lg:grid-cols-[1.05fr_.95fr] lg:py-20">
			<div>
				<span className="eyebrow">Hebergement web • Cloud • VPS • Support IT</span>

				<h1 className="mt-8 max-w-4xl font-[var(--font-display)] text-5xl font-extrabold leading-[0.95] tracking-[-0.05em] text-[#102845] md:text-7xl">
					Transformez vos visiteurs en clients avec une plateforme rapide et
					fiable.
				</h1>

				<p className="mt-7 max-w-2xl text-base leading-8 text-[#2c507c] md:text-lg">
					{commercialCopy.subheadline} Choisissez un plan, activez votre espace,
					et commencez a livrer en quelques heures.
				</p>

				<div className="mt-9 flex flex-wrap gap-3">
					<ButtonLink href="/pricing">Commencer maintenant</ButtonLink>
					<ButtonLink href="/contact" variant="ghost">
						Parler a un expert
					</ButtonLink>
				</div>

				<ul className="mt-9 grid gap-2 text-sm text-[#42678f] md:grid-cols-1">
					{trustPoints.map((point) => (
						<li key={point} className="flex items-center gap-2">
							<span className="inline-block h-2 w-2 rounded-full bg-[#2f8cff]" aria-hidden="true" />
							{point}
						</li>
					))}
				</ul>

				<div className="mt-8 flex flex-wrap gap-3">
					<div className="glass-soft rounded-full px-4 py-2 text-sm font-semibold text-[#2e5887]">
						99.95% disponibilite moyenne
					</div>
					<div className="glass-soft rounded-full px-4 py-2 text-sm font-semibold text-[#2e5887]">
						Support 24/7
					</div>
					<div className="glass-soft rounded-full px-4 py-2 text-sm font-semibold text-[#2e5887]">
						+300 instances supervisees
					</div>
				</div>
			</div>

			<div className="relative">
				<div className="absolute -left-8 top-0 h-44 w-44 rounded-full bg-[#4aa9ff]/26 blur-3xl" />
				<div className="absolute -right-8 bottom-0 h-52 w-52 rounded-full bg-[#ff9f72]/26 blur-3xl" />

				<article className="glass panel-edge relative rounded-[1.8rem] p-7 sm:p-8">
					<span className="inline-flex rounded-full border border-[#bfe0ff] bg-[#edf6ff] px-3 py-1 text-xs font-semibold uppercase tracking-[0.1em] text-[#2f79ca]">
						Plan le plus choisi
					</span>
					<h2 className="mt-5 font-[var(--font-display)] text-3xl tracking-[-0.03em] text-[#132b47]">
						{featuredPlan.name}
					</h2>
					<p className="mt-2 text-[#456a95]">{featuredPlan.description}</p>

					<div className="mt-6 flex items-end gap-2">
						<strong className="font-[var(--font-display)] text-5xl text-[#0f2743]">
							${featuredPlan.price}
						</strong>
						<small className="pb-2 text-sm text-[#5b7ea7]">/{featuredPlan.cycle}</small>
					</div>

					<ul className="mt-6 grid gap-2 text-sm text-[#476c96]">
						{featuredPlan.features.slice(0, 5).map((feature) => (
							<li key={feature}>✓ {feature}</li>
						))}
					</ul>

					<div className="mt-7">
						<ButtonLink href={`/order/product?plan=${featuredPlan.slug}`}>Choisir ce plan</ButtonLink>
					</div>
				</article>

				<div className="mt-4 grid grid-cols-3 gap-3 text-center">
					{[
						["< 24h", "Activation"],
						["24/7", "Support"],
						["SLA", "Disponibilite"],
					].map(([value, label]) => (
						<div key={label} className="glass-soft rounded-2xl border border-[#d7e6f7] p-3">
							<strong className="block text-xl font-[var(--font-display)] text-[#2d7cd1]">{value}</strong>
							<span className="text-xs uppercase tracking-[0.1em] text-[#567ba5]">{label}</span>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
