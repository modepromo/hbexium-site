import Link from "next/link";
import { PremiumCard } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { getPublicServices } from "@/server/services/public-content.service";

export const dynamic = "force-dynamic";

export default async function Page() {
	const services = await getPublicServices();

	return (
		<main className="container-premium section-shell pb-28">
			<span className="eyebrow">Catalogue</span>
			<h1 className="section-heading mt-6 font-[var(--font-display)]">Services HBexium</h1>
			<p className="section-copy">
				Des services numeriques pour lancer, securiser et faire evoluer votre
				organisation, geres et publies depuis notre plateforme.
			</p>

			{services.length === 0 ? (
				<PremiumCard className="mt-12">
					<p className="text-[#355a86]">
						Nos services seront publies tres prochainement. Contactez-nous pour un
						accompagnement personnalise.
					</p>
					<div className="mt-5">
						<ButtonLink href="/contact">Nous contacter</ButtonLink>
					</div>
				</PremiumCard>
			) : (
				<div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
					{services.map((service) => (
						<PremiumCard key={service.slug} className="flex flex-col">
							<span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2f79ca]">
								{service.type}
							</span>
							<h3 className="mt-3 font-[var(--font-display)] text-2xl font-semibold tracking-[-0.03em] text-[#132b47]">
								{service.title}
							</h3>
							<p className="mt-3 flex-1 text-[#355a86]">{service.summary}</p>
							<Link
								className="mt-6 inline-flex w-fit items-center gap-2 rounded-full border border-[#5f9fe5] px-4 py-2 text-sm font-semibold text-[#2f79ca] transition hover:bg-[#eaf3ff]"
								href={`/services/${service.slug}`}
							>
								En savoir plus
								<span aria-hidden="true">→</span>
							</Link>
						</PremiumCard>
					))}
				</div>
			)}
		</main>
	);
}
