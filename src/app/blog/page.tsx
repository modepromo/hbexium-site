import Link from "next/link";
import { PremiumCard } from "@/components/ui/card";
import { getPublicArticles } from "@/server/services/public-content.service";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Page() {
	const posts = await getPublicArticles();

	return (
		<main className="container-premium section-shell pb-28">
			<span className="eyebrow">Blog</span>
			<h1 className="section-heading mt-6 font-[var(--font-display)]">Actualites & conseils</h1>
			<p className="section-copy">
				Guides pratiques, retours d&apos;experience et bonnes pratiques pour tirer le
				meilleur de votre infrastructure numerique.
			</p>

			{posts.length === 0 ? (
				<PremiumCard className="mt-12">
					<p className="text-[#355a86]">Aucun article publie pour le moment.</p>
				</PremiumCard>
			) : (
				<div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
					{posts.map((p) => (
						<PremiumCard key={p.slug} className="flex flex-col">
							<div className="flex items-center gap-3 text-xs">
								<span className="rounded-full border border-[#bfe0ff] bg-[#edf6ff] px-3 py-1 font-semibold uppercase tracking-[0.1em] text-[#2f79ca]">
									{p.category}
								</span>
								{p.createdAt && (
									<span className="text-[#6f8db1]">{formatDate(p.createdAt)}</span>
								)}
							</div>
							<h2 className="mt-4 font-[var(--font-display)] text-2xl font-semibold tracking-[-0.02em] text-[#132b47]">
								{p.title}
							</h2>
							<p className="mt-3 flex-1 text-[#355a86]">{p.excerpt}</p>
							<Link
								href={`/blog/${p.slug}`}
								className="mt-6 inline-flex w-fit items-center gap-2 font-semibold text-[#2f79ca] transition hover:gap-3"
							>
								Lire l&apos;article
								<span aria-hidden="true">→</span>
							</Link>
						</PremiumCard>
					))}
				</div>
			)}
		</main>
	);
}
