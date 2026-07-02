import { getAdminStats } from "@/server/services/admin.service";
import { PageHeader, AdminCard, StatusPill } from "@/components/admin/admin-ui";
import { formatMoney } from "@/lib/format";

export default async function Page() {
	const { ordersByStatus, invoicesByStatus, ticketsByStatus, topProducts } = await getAdminStats();

	return (
		<div className="grid gap-6">
			<PageHeader eyebrow="Pilotage" title="Statistiques" description="Répartition des commandes, factures, tickets et meilleurs produits." />

			<div className="grid gap-6 lg:grid-cols-2">
				<AdminCard>
					<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Commandes par statut</h2>
					<div className="mt-4 grid gap-2">
						{ordersByStatus.length === 0 ? (
							<p className="text-sm text-[#6f8db1]">Aucune donnée.</p>
						) : (
							ordersByStatus.map((o) => (
								<div key={o.status} className="flex items-center justify-between rounded-xl border border-[#e0ebf8] bg-white/70 px-3 py-2">
									<StatusPill status={o.status} />
									<span className="text-sm text-[#3a5f8b]">
										<b>{o._count._all}</b> · {formatMoney(o._sum.total ?? 0, "EUR")}
									</span>
								</div>
							))
						)}
					</div>
				</AdminCard>

				<AdminCard>
					<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Factures par statut</h2>
					<div className="mt-4 grid gap-2">
						{invoicesByStatus.length === 0 ? (
							<p className="text-sm text-[#6f8db1]">Aucune donnée.</p>
						) : (
							invoicesByStatus.map((i) => (
								<div key={i.status} className="flex items-center justify-between rounded-xl border border-[#e0ebf8] bg-white/70 px-3 py-2">
									<StatusPill status={i.status} />
									<span className="text-sm text-[#3a5f8b]">
										<b>{i._count._all}</b> · {formatMoney(i._sum.total ?? 0, "EUR")}
									</span>
								</div>
							))
						)}
					</div>
				</AdminCard>

				<AdminCard>
					<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Tickets par statut</h2>
					<div className="mt-4 grid gap-2">
						{ticketsByStatus.length === 0 ? (
							<p className="text-sm text-[#6f8db1]">Aucune donnée.</p>
						) : (
							ticketsByStatus.map((t) => (
								<div key={t.status} className="flex items-center justify-between rounded-xl border border-[#e0ebf8] bg-white/70 px-3 py-2">
									<StatusPill status={t.status} />
									<span className="text-sm font-semibold text-[#3a5f8b]">{t._count._all}</span>
								</div>
							))
						)}
					</div>
				</AdminCard>

				<AdminCard>
					<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Meilleurs produits</h2>
					<div className="mt-4 grid gap-2">
						{topProducts.length === 0 ? (
							<p className="text-sm text-[#6f8db1]">Aucune donnée.</p>
						) : (
							topProducts.map((p) => (
								<div key={p.productId} className="flex items-center justify-between rounded-xl border border-[#e0ebf8] bg-white/70 px-3 py-2">
									<span className="text-sm font-semibold text-[#132b47]">{p.name}</span>
									<span className="text-sm text-[#3a5f8b]">
										<b>{p.count}</b> vendu(s) · {formatMoney(p.total, "EUR")}
									</span>
								</div>
							))
						)}
					</div>
				</AdminCard>
			</div>
		</div>
	);
}