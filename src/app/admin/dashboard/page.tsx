import Link from "next/link";
import { getAdminDashboard } from "@/server/services/admin.service";
import { PageHeader, AdminCard, StatTile, StatusPill, EmptyState } from "@/components/admin/admin-ui";
import { formatMoney, formatDate, relativeTime } from "@/lib/format";

export default async function Page() {
	const { stats, recentOrders, recentTickets, recentUsers } = await getAdminDashboard();

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Administration"
				title="Tableau de bord"
				description="Vue d'ensemble de l'activité commerciale et opérationnelle de HBexium."
				actions={<Link href="/admin/stats" className="btn-ghost text-sm">Statistiques détaillées</Link>}
			/>

			<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<StatTile label="Revenu du mois" value={formatMoney(stats.revenueThisMonth, "EUR")} tone="green" />
				<StatTile label="En attente" value={formatMoney(stats.outstandingAmount, "EUR")} hint="Factures ouvertes / échues" tone="amber" />
				<StatTile label="Commandes en cours" value={stats.pendingOrders} hint={`${stats.orders} au total`} tone="blue" />
				<StatTile label="Tickets ouverts" value={stats.openTickets} tone={stats.openTickets > 0 ? "red" : "green"} />
			</div>

			<div className="grid gap-4 sm:grid-cols-3">
				<StatTile label="Utilisateurs" value={stats.users} tone="blue" />
				<StatTile label="Clients" value={stats.clients} tone="blue" />
				<StatTile label="Produits actifs" value={stats.products} tone="blue" />
			</div>

			<div className="grid gap-6 xl:grid-cols-3">
				<AdminCard className="xl:col-span-2">
					<div className="flex items-center justify-between">
						<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Commandes récentes</h2>
						<Link href="/admin/orders" className="text-sm font-semibold text-[#1f63b6]">Tout voir</Link>
					</div>
					<div className="mt-4">
						{recentOrders.length === 0 ? (
							<EmptyState title="Aucune commande" description="Les nouvelles commandes apparaîtront ici." />
						) : (
							<div className="overflow-x-auto">
								<table className="w-full min-w-[520px] border-collapse text-sm">
									<tbody>
										{recentOrders.map((o) => (
											<tr key={o.id} className="border-t border-[#eaf1fa]">
												<td className="py-3 pr-4 font-semibold text-[#132b47]">
													{o.client?.user?.name ?? o.client?.user?.email ?? "Client"}
												</td>
												<td className="py-3 pr-4 text-[#3a5f8b]">{formatMoney(o.total, o.currency)}</td>
												<td className="py-3 pr-4 text-[#6f8db1]">{formatDate(o.createdAt)}</td>
												<td className="py-3 text-right"><StatusPill status={o.status} /></td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						)}
					</div>
				</AdminCard>

				<AdminCard>
					<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Derniers tickets</h2>
					<div className="mt-4 grid gap-3">
						{recentTickets.length === 0 ? (
							<p className="text-sm text-[#6f8db1]">Aucun ticket.</p>
						) : (
							recentTickets.map((t) => (
								<div key={t.id} className="rounded-2xl border border-[#e0ebf8] bg-white/70 p-3">
									<div className="flex items-center justify-between gap-2">
										<strong className="truncate text-sm text-[#132b47]">{t.subject}</strong>
										<StatusPill status={t.status} />
									</div>
									<p className="mt-1 text-xs text-[#6f8db1]">{t.user?.email} · {relativeTime(t.createdAt)}</p>
								</div>
							))
						)}
					</div>
				</AdminCard>
			</div>

			<AdminCard>
				<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Nouveaux utilisateurs</h2>
				<div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
					{recentUsers.length === 0 ? (
						<p className="text-sm text-[#6f8db1]">Aucun utilisateur.</p>
					) : (
						recentUsers.map((u) => (
							<div key={u.id} className="flex items-center justify-between rounded-xl border border-[#e0ebf8] bg-white/70 px-3 py-2">
								<div className="min-w-0">
									<strong className="block truncate text-sm text-[#132b47]">{u.name ?? "—"}</strong>
									<span className="block truncate text-xs text-[#6f8db1]">{u.email}</span>
								</div>
								<span className="rounded-full bg-[#eef4fc] px-2 py-1 text-[10px] font-semibold text-[#1f63b6]">{u.role}</span>
							</div>
						))
					)}
				</div>
			</AdminCard>
		</div>
	);
}