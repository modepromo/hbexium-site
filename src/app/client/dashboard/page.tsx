import Link from "next/link";
import { getDashboardData } from "@/server/services/client-portal.service";
import { PageHeader, StatTile, PortalCard, StatusPill, EmptyState } from "@/components/client/portal-ui";
import { formatMoney, formatDate, relativeTime } from "@/lib/format";

export default async function Page() {
	const data = await getDashboardData();
	if (!data) return null;

	const { identity, stats, recentOrders, recentInvoices, upcomingRenewals, notifications } = data;

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Tableau de bord"
				title={`Bonjour ${identity.firstName}`}
				description="Vue d'ensemble de vos services, commandes, facturation et activité en temps réel."
				actions={
					<>
						<Link href="/pricing" className="btn-primary">Nouvelle commande</Link>
						<Link href="/client/support" className="btn-ghost">Contacter le support</Link>
					</>
				}
			/>

			<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<StatTile label="Services actifs" value={stats.activeServices} hint="En cours d'exécution" tone="green" />
				<StatTile label="Commandes ouvertes" value={stats.openOrders} hint="En traitement" tone="blue" />
				<StatTile
					label="Factures dues"
					value={stats.outstandingInvoices}
					hint={formatMoney(stats.outstandingAmount)}
					tone={stats.outstandingInvoices > 0 ? "amber" : "green"}
				/>
				<StatTile label="Tickets ouverts" value={stats.openTickets} hint="Support en cours" tone={stats.openTickets > 0 ? "red" : "green"} />
			</div>

			<div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
				<PortalCard>
					<div className="flex items-center justify-between">
						<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Commandes récentes</h2>
						<Link href="/client/orders" className="text-sm font-semibold text-[#2f79ca] hover:text-[#1e5eab]">Tout voir →</Link>
					</div>
					<div className="mt-4">
						{recentOrders.length === 0 ? (
							<EmptyState
								title="Aucune commande"
								description="Vos commandes apparaîtront ici dès votre première souscription."
								actionHref="/pricing"
								actionLabel="Découvrir les plans"
							/>
						) : (
							<div className="grid gap-2">
								{recentOrders.map((order) => (
									<Link
										key={order.id}
										href="/client/orders"
										className="flex items-center justify-between gap-3 rounded-2xl border border-[#e0ebf8] bg-white/70 px-4 py-3 transition hover:border-[#5a9be2]"
									>
										<div className="min-w-0">
											<strong className="block truncate text-sm text-[#132b47]">
												Commande #{order.id.slice(-6).toUpperCase()}
											</strong>
											<span className="text-xs text-[#6f8db1]">{formatDate(order.createdAt)}</span>
										</div>
										<div className="flex items-center gap-3">
											<span className="text-sm font-semibold text-[#0f2743]">{formatMoney(order.total, order.currency)}</span>
											<StatusPill status={order.status} />
										</div>
									</Link>
								))}
							</div>
						)}
					</div>
				</PortalCard>

				<PortalCard>
					<div className="flex items-center justify-between">
						<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Renouvellements</h2>
						<Link href="/client/services" className="text-sm font-semibold text-[#2f79ca] hover:text-[#1e5eab]">Services →</Link>
					</div>
					<div className="mt-4">
						{upcomingRenewals.length === 0 ? (
							<p className="rounded-2xl border border-dashed border-[#cfe0f3] px-4 py-8 text-center text-sm text-[#6f8db1]">
								Aucun renouvellement planifié.
							</p>
						) : (
							<div className="grid gap-2">
								{upcomingRenewals.map((service) => (
									<div key={service.id} className="rounded-2xl border border-[#e0ebf8] bg-white/70 px-4 py-3">
										<div className="flex items-center justify-between gap-2">
											<strong className="truncate text-sm text-[#132b47]">{service.name}</strong>
											<StatusPill status={service.status} />
										</div>
										<span className="text-xs text-[#6f8db1]">Renouvellement : {formatDate(service.renewsAt)}</span>
									</div>
								))}
							</div>
						)}
					</div>
				</PortalCard>
			</div>

			<div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
				<PortalCard>
					<div className="flex items-center justify-between">
						<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Dernières factures</h2>
						<Link href="/client/invoices" className="text-sm font-semibold text-[#2f79ca] hover:text-[#1e5eab]">Facturation →</Link>
					</div>
					<div className="mt-4">
						{recentInvoices.length === 0 ? (
							<p className="rounded-2xl border border-dashed border-[#cfe0f3] px-4 py-8 text-center text-sm text-[#6f8db1]">
								Aucune facture disponible.
							</p>
						) : (
							<div className="grid gap-2">
								{recentInvoices.map((invoice) => (
									<div key={invoice.id} className="flex items-center justify-between gap-3 rounded-2xl border border-[#e0ebf8] bg-white/70 px-4 py-3">
										<div className="min-w-0">
											<strong className="block truncate text-sm text-[#132b47]">{invoice.number}</strong>
											<span className="text-xs text-[#6f8db1]">{formatDate(invoice.createdAt)}</span>
										</div>
										<div className="flex items-center gap-3">
											<span className="text-sm font-semibold text-[#0f2743]">{formatMoney(invoice.total)}</span>
											<StatusPill status={invoice.status} />
										</div>
									</div>
								))}
							</div>
						)}
					</div>
				</PortalCard>

				<PortalCard>
					<div className="flex items-center justify-between">
						<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Activité récente</h2>
						<Link href="/client/notifications" className="text-sm font-semibold text-[#2f79ca] hover:text-[#1e5eab]">Historique →</Link>
					</div>
					<div className="mt-4">
						{notifications.length === 0 ? (
							<p className="rounded-2xl border border-dashed border-[#cfe0f3] px-4 py-8 text-center text-sm text-[#6f8db1]">
								Aucune activité pour le moment.
							</p>
						) : (
							<div className="grid gap-2">
								{notifications.map((n) => (
									<div key={n.id} className={`rounded-2xl border px-4 py-3 ${n.read ? "border-[#e0ebf8] bg-white/70" : "border-[#bcd8f7] bg-[#f2f8ff]"}`}>
										<div className="flex items-center justify-between gap-2">
											<strong className="truncate text-sm text-[#132b47]">{n.title}</strong>
											<span className="shrink-0 text-xs text-[#6f8db1]">{relativeTime(n.createdAt)}</span>
										</div>
									</div>
								))}
							</div>
						)}
					</div>
				</PortalCard>
			</div>
		</div>
	);
}