import { ButtonLink } from "@/components/ui/button";
import { getPublicFaqs } from "@/server/services/public-content.service";

export const dynamic = "force-dynamic";

export default async function Page() {
	const faqs = await getPublicFaqs();

	return (
		<main className="container-premium section-shell pb-28">
			<div className="max-w-3xl">
				<span className="eyebrow">Aide</span>
				<h1 className="section-heading mt-6 font-[var(--font-display)]">
					Questions frequentes
				</h1>
				<p className="section-copy">
					Tout ce que vous devez savoir sur nos services, notre support et la gestion
					de vos projets. Une autre question ? Notre equipe repond rapidement.
				</p>
			</div>

			<div className="mt-12 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
				<div className="grid gap-3">
					{faqs.map((f, i) => (
						<details
							key={`${f.question}-${i}`}
							className="glass panel-edge group rounded-2xl p-5 transition [&_summary::-webkit-details-marker]:hidden"
						>
							<summary className="flex cursor-pointer items-start justify-between gap-4">
								<span className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">
									{f.question}
								</span>
								<span
									className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#bfe0ff] bg-[#edf6ff] text-lg text-[#2f8cff] transition group-open:rotate-45"
									aria-hidden="true"
								>
									+
								</span>
							</summary>
							<p className="mt-4 leading-7 text-[#355a86]">{f.answer}</p>
						</details>
					))}
				</div>

				<aside className="glass panel-edge h-fit rounded-[1.6rem] p-7">
					<h2 className="font-[var(--font-display)] text-2xl font-semibold text-[#132b47]">
						Besoin d&apos;aide ?
					</h2>
					<p className="mt-3 text-[#355a86]">
						Notre equipe support est disponible pour vous accompagner sur vos projets
						d&apos;hebergement, de migration et de securite.
					</p>
					<div className="mt-6 grid gap-3">
						<ButtonLink href="/contact">Contacter le support</ButtonLink>
						<ButtonLink href="/knowledge-base" variant="ghost">
							Base de connaissance
						</ButtonLink>
					</div>
				</aside>
			</div>
		</main>
	);
}