import { notFound } from "next/navigation";
import { PremiumCard } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { getPublicServiceDetail } from "@/server/services/public-content.service";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	const service = await getPublicServiceDetail(slug);
	if (!service) return notFound();

	return (
		<main className="container-premium section-shell pb-28">
			<span className="eyebrow">{service.type}</span>
			<h1 className="section-heading mt-6 font-[var(--font-display)]">{service.title}</h1>
			<p className="section-copy">{service.hero}</p>

			<div className="mt-10 flex flex-wrap gap-3">
				<ButtonLink href="/contact">Demander un devis</ButtonLink>
				<ButtonLink href="/order/product" variant="ghost">
					Commander
				</ButtonLink>
			</div>

			{service.body && (
				<PremiumCard className="mt-12">
					<div className="whitespace-pre-line text-[#355a86]">{service.body}</div>
				</PremiumCard>
			)}

			{(service.features.length > 0 || service.benefits.length > 0) && (
				<div className="mt-12 grid gap-6 lg:grid-cols-2">
					{service.features.length > 0 && (
						<PremiumCard>
							<h2 className="font-[var(--font-display)] text-2xl font-semibold text-[#132b47]">
								Caracteristiques
							</h2>
							<ul className="mt-5 grid gap-3 text-[#355a86]">
								{service.features.map((f) => (
									<li key={f} className="flex gap-2">
										<span className="text-[#2f8cff]" aria-hidden="true">
											✓
										</span>
										{f}
									</li>
								))}
							</ul>
						</PremiumCard>
					)}
					{service.benefits.length > 0 && (
						<PremiumCard>
							<h2 className="font-[var(--font-display)] text-2xl font-semibold text-[#132b47]">
								Avantages
							</h2>
							<ul className="mt-5 grid gap-3 text-[#355a86]">
								{service.benefits.map((b) => (
									<li key={b} className="flex gap-2">
										<span className="text-[#ff7a59]" aria-hidden="true">
											→
										</span>
										{b}
									</li>
								))}
							</ul>
						</PremiumCard>
					)}
				</div>
			)}

			{service.faqs.length > 0 && (
				<section className="mt-16">
					<h2 className="font-[var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-[#132b47]">
						Questions frequentes
					</h2>
					<div className="mt-6 grid gap-3">
						{service.faqs.map((f) => (
							<details
								key={f.question}
								className="glass panel-edge group rounded-2xl p-5 [&_summary::-webkit-details-marker]:hidden"
							>
								<summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold text-[#132b47]">
									{f.question}
									<span
										className="text-[#2f8cff] transition group-open:rotate-45"
										aria-hidden="true"
									>
										+
									</span>
								</summary>
								<p className="mt-3 text-[#355a86]">{f.answer}</p>
							</details>
						))}
					</div>
				</section>
			)}
		</main>
	);
}
