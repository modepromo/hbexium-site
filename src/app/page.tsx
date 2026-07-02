import Link from "next/link";
import { Hero } from "@/components/sections/hero";
import { pricingPlans, serviceCatalog } from "@/content/defaults";
import { PremiumCard } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import {
	getPublicPartners,
	getPublicTestimonials,
} from "@/server/services/public-content.service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
	const topPlans = pricingPlans.slice(0, 3);
	const [testimonials, partners] = await Promise.all([
		getPublicTestimonials(),
		getPublicPartners(),
	]);
	const topTestimonials = testimonials.slice(0, 3);

	return (
		<main className="pb-14">
			<Hero />

			<section className="container-premium section-shell pt-10 md:pt-12">
				<div className="glass-soft panel-edge grid gap-4 rounded-[1.6rem] p-6 text-center md:grid-cols-4 md:text-left">
					{[
						["4.9/5", "Satisfaction clients"],
						["+300", "Instances actives"],
						["24/7", "Support operationnel"],
						["99.95%", "Disponibilite moyenne"],
					].map(([value, label]) => (
						<div key={label}>
							<strong className="block font-[var(--font-display)] text-3xl text-[#2d7cd1]">{value}</strong>
							<span className="mt-1 block text-sm uppercase tracking-[0.08em] text-[#4f729a]">{label}</span>
						</div>
					))}
				</div>
			</section>

			<section className="container-premium section-shell" id="solutions">
				<div className="flex flex-wrap items-end justify-between gap-4">
					<div>
						<span className="eyebrow">Nos solutions</span>
						<h2 className="section-heading mt-6 font-[var(--font-display)]">
							Tout ce qu&apos;il vous faut pour operer en ligne.
						</h2>
					</div>
					<ButtonLink href="/solutions" variant="ghost">
						Voir toutes les solutions
					</ButtonLink>
				</div>

				<div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
					{serviceCatalog.slice(0, 6).map((service) => (
						<PremiumCard key={service.slug} variant="soft">
							<h3 className="font-[var(--font-display)] text-xl font-semibold tracking-[-0.02em] text-[#132b47]">
								{service.title}
							</h3>
							<p className="mt-3 text-[#355a86]">{service.summary}</p>
						</PremiumCard>
					))}
				</div>
			</section>

			<section className="container-premium section-shell" id="plans">
				<span className="eyebrow">Plans hebergement & cloud</span>
				<h2 className="section-heading mt-6 font-[var(--font-display)]">
					Choisissez un plan et lancez votre croissance.
				</h2>
				<p className="section-copy">
					Chaque plan est pense pour convertir plus, servir plus vite et garder
					votre plateforme stable en continu.
				</p>

				<div className="mt-12 grid gap-6 md:grid-cols-3">
					{topPlans.map((plan) => (
						<PremiumCard key={plan.slug} className={plan.popular ? "border border-[#5f9fe5]" : ""}>
							<div className="flex items-center justify-between">
								<h3 className="font-[var(--font-display)] text-3xl font-semibold tracking-[-0.03em] text-[#132b47]">
									{plan.name}
								</h3>
								{plan.popular && (
									<span className="rounded-full border border-[#bfe0ff] bg-[#edf6ff] px-3 py-1 text-xs font-semibold uppercase tracking-[0.09em] text-[#2f79ca]">
										Recommande
									</span>
								)}
							</div>

							<p className="mt-3 text-[#355a86]">{plan.description}</p>

							<div className="my-6 flex items-end gap-2">
								<strong className="font-[var(--font-display)] text-5xl text-[#0f2743]">${plan.price}</strong>
								<small className="pb-2 text-sm text-[#5a7ea8]">/{plan.cycle}</small>
							</div>

							<ul className="mb-7 grid gap-2 text-sm text-[#486d97]">
								{plan.features.slice(0, 5).map((feature) => (
									<li key={feature}>✓ {feature}</li>
								))}
							</ul>

							<ButtonLink href={`/order/product?plan=${plan.slug}`} variant={plan.popular ? "primary" : "ghost"}>
								Commencer maintenant
							</ButtonLink>
						</PremiumCard>
					))}
				</div>
			</section>

			<section className="container-premium section-shell pt-0">
				<span className="eyebrow">Pourquoi HBexium</span>
				<h2 className="section-heading mt-6 font-[var(--font-display)]">
					Un partenaire qui pense resultat, pas juste infrastructure.
				</h2>

				<div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
					{[
						["Conversion", "Pages rapides, securisees et orientees prise de commande."],
						["Accompagnement", "Equipe disponible pour vous guider de la strategie au run."],
						["Protection", "Backups, monitoring et alertes pour limiter tout arret."],
						["Scalabilite", "Vos plans evoluent au rythme de votre croissance."],
					].map(([title, copy]) => (
						<PremiumCard key={title} variant="soft">
							<h3 className="font-[var(--font-display)] text-2xl font-semibold tracking-[-0.02em] text-[#132b47]">
								{title}
							</h3>
							<p className="mt-3 text-[#355a86]">{copy}</p>
						</PremiumCard>
					))}
				</div>
			</section>

			<section className="container-premium section-shell pt-0">
				<span className="eyebrow">Mise en route</span>
				<h2 className="section-heading mt-6 font-[var(--font-display)]">Passez en ligne en 3 etapes</h2>

				<div className="mt-12 grid gap-6 md:grid-cols-3">
					{[
						["01", "Choisissez un plan", "Selectionnez le pack adapte a votre volume et vos objectifs."],
						["02", "Activez votre commande", "Nous preparons l'environnement, la securite et la configuration."],
						["03", "Lancez et convertissez", "Vous commencez a vendre avec un support present en continu."],
					].map(([step, title, copy]) => (
						<PremiumCard key={title}>
							<span className="inline-flex rounded-full border border-[#bfe0ff] bg-[#edf6ff] px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#2f79ca]">
								Etape {step}
							</span>
							<h3 className="mt-4 font-[var(--font-display)] text-2xl font-semibold tracking-[-0.02em] text-[#132b47]">
								{title}
							</h3>
							<p className="mt-3 text-[#355a86]">{copy}</p>
						</PremiumCard>
					))}
				</div>

				<div className="mt-10 text-center">
					<ButtonLink href="/pricing">Commencer maintenant</ButtonLink>
				</div>
			</section>

			{topTestimonials.length > 0 && (
				<section className="container-premium section-shell pt-0">
					<div className="flex flex-wrap items-end justify-between gap-4">
						<div>
							<span className="eyebrow">Temoignages</span>
							<h2 className="section-heading mt-6 font-[var(--font-display)]">
								Ils ont choisi HBexium.
							</h2>
						</div>
						<ButtonLink href="/testimonials" variant="ghost">
							Tous les temoignages
						</ButtonLink>
					</div>

					<div className="mt-12 grid gap-6 md:grid-cols-3">
						{topTestimonials.map((t) => (
							<PremiumCard key={t.id} variant="soft" className="flex flex-col">
								<div className="flex gap-0.5 text-[#f5b63c]" aria-hidden="true">
									{Array.from({ length: 5 }).map((_, i) => (
										<span key={i}>{i < t.rating ? "★" : "☆"}</span>
									))}
								</div>
								<p className="mt-4 flex-1 leading-8 text-[#2f4a6c]">“{t.quote}”</p>
								<div className="mt-6 border-t border-[#e6eef8] pt-4">
									<strong className="block font-[var(--font-display)] text-[#132b47]">
										{t.name}
									</strong>
									<span className="text-sm text-[#6f8db1]">
										{[t.role, t.company].filter(Boolean).join(" · ") || "Client HBexium"}
									</span>
								</div>
							</PremiumCard>
						))}
					</div>
				</section>
			)}

			{partners.length > 0 && (
				<section className="container-premium section-shell pt-0">
					<div className="glass-soft panel-edge rounded-[1.6rem] p-8">
						<div className="flex flex-wrap items-center justify-between gap-4">
							<span className="eyebrow">Partenaires technologiques</span>
							<Link
								href="/partners"
								className="text-sm font-semibold text-[#2f79ca] transition hover:text-[#1f5aa0]"
							>
								Voir tous les partenaires →
							</Link>
						</div>
						<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
							{partners.slice(0, 8).map((p) => (
								<div
									key={p.id}
									className="flex items-center gap-3 rounded-2xl border border-[#e0ebf8] bg-white/70 px-4 py-4"
								>
									{p.logo ? (
										// eslint-disable-next-line @next/next/no-img-element
										<img
											src={p.logo}
											alt={p.name}
											className="h-9 w-9 rounded-lg object-contain"
										/>
									) : (
										<span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-[#2f8cff] to-[#64d6b4] text-sm font-bold text-white">
											{p.name.charAt(0).toUpperCase()}
										</span>
									)}
									<span className="text-sm font-semibold text-[#2b4a6f]">{p.name}</span>
								</div>
							))}
						</div>
					</div>
				</section>
			)}

			<section className="container-premium section-shell pt-0 pb-28">
				<span className="eyebrow">Questions frequentes</span>
				<h2 className="section-heading mt-6 font-[var(--font-display)]">Ce que nos clients demandent avant de commander</h2>

				<div className="mt-12 grid gap-6 md:grid-cols-3">
					{[
						["Puis-je migrer mon site actuel ?", "Oui. Nous planifions la migration et minimisons toute interruption."],
						["Le support est-il inclus ?", "Oui, tous les plans incluent un support operationnel adapte."],
						["Puis-je evoluer de plan plus tard ?", "Oui, vous pouvez monter en puissance selon votre croissance."],
					].map(([question, answer]) => (
						<PremiumCard key={question} variant="soft">
							<h3 className="font-[var(--font-display)] text-xl font-semibold tracking-[-0.02em] text-[#132b47]">
								{question}
							</h3>
							<p className="mt-3 text-[#355a86]">{answer}</p>
						</PremiumCard>
					))}
				</div>

				<div className="glass panel-edge mt-10 rounded-[1.6rem] p-8 text-center">
					<h3 className="font-[var(--font-display)] text-3xl tracking-[-0.03em] text-[#132b47]">
						Pret a securiser votre croissance numerique ?
					</h3>
					<p className="mx-auto mt-3 max-w-3xl text-[#42678f]">
						Choisissez votre plan maintenant et construisez une base technique qui
						soutient vraiment vos objectifs commerciaux.
					</p>
					<div className="mt-7 flex flex-wrap justify-center gap-3">
						<ButtonLink href="/pricing">Commencer maintenant</ButtonLink>
						<ButtonLink href="/contact" variant="ghost">Parler a un expert</ButtonLink>
					</div>
				</div>
			</section>
		</main>
	);
}
