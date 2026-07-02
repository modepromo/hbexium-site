import Link from "next/link";
import { PremiumCard } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ order?: string; manual?: string; session_id?: string }>;
}) {
	const { order: orderId, manual } = await searchParams;

	const order = orderId
		? await prisma.order
				.findUnique({
					where: { id: orderId },
					include: { items: { include: { product: true } }, invoice: true },
				})
				.catch(() => null)
		: null;

	const isManual = manual === "1";
	const paid = order?.status === "PAID" || order?.status === "ACTIVE";

	return (
		<main className="container-premium section-shell pb-28">
			<div className="mx-auto max-w-2xl text-center">
				<div
					className={`mx-auto grid h-16 w-16 place-items-center rounded-full text-3xl ${
						paid
							? "bg-[#e7f8f0] text-[#1f9d6b]"
							: "bg-[#eaf3ff] text-[#2f79ca]"
					}`}
				>
					{paid ? "✓" : "⏱"}
				</div>
				<span className="eyebrow mt-6">Commande</span>
				<h1 className="section-heading mt-4 font-[var(--font-display)]">
					{paid
						? "Merci, votre commande est confirmee !"
						: isManual
							? "Commande enregistree"
							: "Commande en cours de traitement"}
				</h1>
				<p className="section-copy mx-auto">
					{paid
						? "Votre paiement a bien ete recu. Notre equipe active votre service et vous recevrez un email de confirmation."
						: isManual
							? "Nous avons cree votre facture. Reglez-la pour activer votre service ; les instructions vous ont ete envoyees."
							: "Nous confirmons votre paiement. Cette page se mettra a jour une fois le reglement valide."}
				</p>
			</div>

			{order && (
				<PremiumCard className="mx-auto mt-10 max-w-2xl">
					<div className="flex items-center justify-between">
						<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">
							Recapitulatif
						</h2>
						<span className="rounded-full border border-[#cfe2f6] bg-[#f3f9ff] px-3 py-1 text-xs font-semibold uppercase tracking-[0.1em] text-[#2f79ca]">
							#{order.id.slice(-8)}
						</span>
					</div>
					<div className="mt-5 grid gap-3 text-sm">
						{order.items.map((it) => (
							<div key={it.id} className="flex items-center justify-between">
								<span className="text-[#355a86]">
									{it.product?.name ?? "Article"} × {it.quantity}
								</span>
								<span className="font-semibold text-[#132b47]">
									{formatMoney(it.total, order.currency)}
								</span>
							</div>
						))}
						{order.discount > 0 && (
							<div className="flex items-center justify-between text-[#127a56]">
								<span>Remise</span>
								<span>-{formatMoney(order.discount, order.currency)}</span>
							</div>
						)}
						<div className="flex items-center justify-between border-t border-[#dbe8f7] pt-3">
							<span className="text-[#5b7ea7]">Total</span>
							<span className="font-[var(--font-display)] text-2xl text-[#0f2743]">
								{formatMoney(order.total, order.currency)}
							</span>
						</div>
					</div>
				</PremiumCard>
			)}

			<div className="mt-10 flex flex-wrap justify-center gap-3">
				<ButtonLink href="/client/dashboard">Aller a mon espace client</ButtonLink>
				{order?.invoice && (
					<Link
						href="/client/invoices"
						className="inline-flex items-center rounded-full border border-[#9ebee4] bg-white/75 px-5 py-3 text-sm font-semibold text-[#15365f] transition hover:border-[#4e92da]"
					>
						Voir ma facture
					</Link>
				)}
			</div>
		</main>
	);
}