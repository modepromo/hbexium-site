import { PremiumCard } from "@/components/ui/card";
import { TestimonialForm } from "@/components/sections/testimonial-form";
import { getPublicTestimonials } from "@/server/services/public-content.service";

export const dynamic = "force-dynamic";

function Stars({ rating }: { rating: number }) {
	return (
		<div className="flex gap-0.5 text-[#f5b63c]" aria-label={`Note ${rating} sur 5`}>
			{Array.from({ length: 5 }).map((_, i) => (
				<span key={i} aria-hidden="true">
					{i < rating ? "★" : "☆"}
				</span>
			))}
		</div>
	);
}

export default async function Page() {
	const testimonials = await getPublicTestimonials();

	return (
		<main className="container-premium section-shell pb-28">
			<div className="max-w-3xl">
				<span className="eyebrow">Temoignages</span>
				<h1 className="section-heading mt-6 font-[var(--font-display)]">
					Ils nous font confiance
				</h1>
				<p className="section-copy">
					Des ONG, PME et entrepreneurs qui ont accelere leur transformation
					numerique avec HBexium.
				</p>
			</div>

			{testimonials.length > 0 && (
				<div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
					{testimonials.map((t) => (
						<PremiumCard key={t.id} className="flex flex-col">
							<Stars rating={t.rating} />
							<p className="mt-4 flex-1 text-[17px] leading-8 text-[#2f4a6c]">
								“{t.quote}”
							</p>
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
			)}

			<section className="mt-16 grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-start">
				<div className="lg:pt-6">
					<h2 className="font-[var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-[#132b47]">
						Votre avis compte
					</h2>
					<p className="mt-4 max-w-md leading-7 text-[#355a86]">
						Vous etes client HBexium ? Partagez votre experience en quelques lignes.
						Chaque temoignage est relu par notre equipe avant publication.
					</p>
				</div>
				<TestimonialForm />
			</section>
		</main>
	);
}