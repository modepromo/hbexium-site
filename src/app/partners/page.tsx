import { PremiumCard } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { getPublicPartners } from "@/server/services/public-content.service";

export const dynamic = "force-dynamic";

export default async function Page() {
	const partners = await getPublicPartners();

	return (
		<main className="container-premium section-shell pb-28">
			<div className="max-w-3xl">
				<span className="eyebrow">Ecosysteme</span>
				<h1 className="section-heading mt-6 font-[var(--font-display)]">
					Nos partenaires technologiques
				</h1>
				<p className="section-copy">
					Nous nous appuyons sur des technologies et des partenaires de premier plan
					pour vous offrir des services fiables, securises et performants.
				</p>
			</div>

			{partners.length === 0 ? (
				<PremiumCard className="mt-12">
					<p className="text-[#355a86]">
						Nos partenariats seront annonces prochainement.
					</p>
				</PremiumCard>
			) : (
				<div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
					{partners.map((p) => {
						const card = (
							<PremiumCard className="flex h-full flex-col">
								<div className="flex items-center gap-4">
									{p.logo ? (
										// eslint-disable-next-line @next/next/no-img-element
										<img
											src={p.logo}
											alt={p.name}
											className="h-12 w-12 rounded-xl object-contain"
										/>
									) : (
										<span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#2f8cff] to-[#64d6b4] font-[var(--font-display)] text-lg font-bold text-white">
											{p.name.charAt(0).toUpperCase()}
										</span>
									)}
									<strong className="font-[var(--font-display)] text-lg text-[#132b47]">
										{p.name}
									</strong>
								</div>
								{p.description && (
									<p className="mt-4 flex-1 text-sm leading-7 text-[#355a86]">
										{p.description}
									</p>
								)}
								{p.website && (
									<span className="mt-5 inline-flex w-fit items-center gap-1 text-sm font-semibold text-[#2f79ca]">
										Visiter le site <span aria-hidden="true">→</span>
									</span>
								)}
							</PremiumCard>
						);

						return p.website ? (
							<a
								key={p.id}
								href={p.website}
								target="_blank"
								rel="noopener noreferrer"
								className="block"
							>
								{card}
							</a>
						) : (
							<div key={p.id}>{card}</div>
						);
					})}
				</div>
			)}

			<section className="glass panel-edge mt-16 flex flex-col items-start gap-5 rounded-[1.6rem] p-8 md:flex-row md:items-center md:justify-between">
				<div>
					<h2 className="font-[var(--font-display)] text-2xl font-semibold text-[#132b47]">
						Devenir partenaire
					</h2>
					<p className="mt-2 max-w-xl text-[#355a86]">
						Vous souhaitez collaborer avec HBexium ? Parlons de votre projet et
						construisons ensemble une offre a valeur ajoutee.
					</p>
				</div>
				<ButtonLink href="/contact">Nous ecrire</ButtonLink>
			</section>
		</main>
	);
}