import Link from "next/link";
import { notFound } from "next/navigation";
import { PremiumCard } from "@/components/ui/card";
import { getPublicArticleDetail } from "@/server/services/public-content.service";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	const article = await getPublicArticleDetail(slug);
	if (!article) return notFound();

	return (
		<main className="container-premium section-shell pb-28">
			<Link
				href="/blog"
				className="inline-flex items-center gap-2 text-sm font-semibold text-[#2f79ca] transition hover:gap-3"
			>
				<span aria-hidden="true">←</span> Retour au blog
			</Link>

			<div className="mt-6 flex flex-wrap items-center gap-3 text-xs">
				<span className="rounded-full border border-[#bfe0ff] bg-[#edf6ff] px-3 py-1 font-semibold uppercase tracking-[0.1em] text-[#2f79ca]">
					{article.category}
				</span>
				{article.createdAt && (
					<span className="text-[#6f8db1]">{formatDate(article.createdAt)}</span>
				)}
				<span className="text-[#6f8db1]">Par {article.author}</span>
			</div>

			<h1 className="section-heading mt-5 font-[var(--font-display)]">{article.title}</h1>
			<p className="section-copy">{article.excerpt}</p>

			<PremiumCard className="mt-10">
				<div className="whitespace-pre-line text-[17px] leading-8 text-[#355a86]">
					{article.content}
				</div>
			</PremiumCard>
		</main>
	);
}