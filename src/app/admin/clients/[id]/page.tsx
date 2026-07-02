import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-guard";
import { getAdminClientDetail } from "@/server/services/admin.service";
import { PageHeader, AdminCard, StatTile, StatusPill, EmptyState } from "@/components/admin/admin-ui";
import { updateClientBillingAction } from "@/app/admin/billing-actions";
import { formatMoney, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	await requireAdmin();
	const client = await getAdminClientDetail(id);
	if (!client) notFound();

	const name = client.user?.name ?? client.user?.email ?? "Client";
	const outstanding = client.invoices
		.filter((i) => i.status === "SENT" || i.status === "OVERDUE" || i.status === "CORRECTION")
		.reduce((s, i) => s + i.total, 0);

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Clients · Dossier"
				title={name}
				description={`${client.user?.email ?? ""}${client.organizationName ? ` · ${client.organizationName}` : ""} · Membre depuis ${formatDate(client.createdAt)}`}
				actions={
					<div className="flex gap-2">
						<Link href={`/admin/billing/${client.id}`} className="btn-primary text-sm">Facturation</Link>
						<Link href="/admin/clients" className="btn-ghost text-sm">← Clients</Link>
					</div>
				}
			/>

			{(client.blacklisted || client.servicesBlocked) && (
				<div className={`rounded-2xl border px-5 py-3 text-sm font-medium ${client.blacklisted ? "border-[#2a2f36] bg-[#2a2f36] text-white" : "border-[#f4d99a] bg-[#fff8ec] text-[#9a6a10]"}`}>
					{client.blacklisted ? "⛔ Client black-listé." : "Services suspendus pour impayé."}
				</div>
			)}

			<div className="grid gap-4 sm:grid-cols-4">
				<StatTile label="Commandes" value={client._count.orders} tone="blue" />
				<StatTile label="Factures" value={client._count.invoices} tone="blue" />
				<StatTile label="Services actifs" value={client._count.services} tone="green" />
				<StatTile label="Solde dû" value={formatMoney(outstanding, client.invoices[0]?.currency ?? "USD")} tone="amber" />
			</div>

			<div className="grid gap-6 lg:grid-cols-[1fr_320px]">
				<div className="grid gap-6">
					<AdminCard>
						<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Commandes récentes</h2>
						{client.orders.length === 0 ? (
							<p className="mt-3 text-sm text-[#6f8db1]">Aucune commande.</p>
						) : (
							<div className="mt-4 grid gap-2">
								{client.orders.map((o) => (
									<div key={o.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#eef2f8] bg-white/70 px-4 py-2.5 text-sm">
										<div>
											<strong className="text-[#132b47]">{formatMoney(o.total, o.currency)}</strong>
											<span className="ml-2 text-xs text-[#6f8db1]">
												{o.items.map((it) => it.product?.name).filter(Boolean).join(", ") || "—"}
											</span>
										</div>
										<div className="flex items-center gap-3">
											<StatusPill status={o.status} />
											<span className="text-xs text-[#9fb2cc]">{formatDate(o.createdAt)}</span>
										</div>
									</div>
								))}
							</div>
						)}
					</AdminCard>

					<AdminCard>
						<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Services & hébergements</h2>
						{client.services.length === 0 && client.hostingAccounts.length === 0 ? (
							<p className="mt-3 text-sm text-[#6f8db1]">Aucun service actif.</p>
						) : (
							<div className="mt-4 grid gap-2">
								{client.services.map((s) => (
									<div key={s.id} className="flex items-center justify-between gap-2 rounded-xl border border-[#eef2f8] bg-white/70 px-4 py-2.5 text-sm">
										<div><strong className="text-[#132b47]">{s.name}</strong><span className="ml-2 text-xs text-[#6f8db1]">{s.type}{s.domain ? ` · ${s.domain}` : ""}</span></div>
										<StatusPill status={s.status} />
									</div>
								))}
								{client.hostingAccounts.map((h) => (
									<div key={h.id} className="flex items-center justify-between gap-2 rounded-xl border border-[#eef2f8] bg-white/70 px-4 py-2.5 text-sm">
										<div><strong className="text-[#132b47]">{h.domain}</strong><span className="ml-2 text-xs text-[#6f8db1]">Hébergement · {h.username}</span></div>
										<StatusPill status={h.status} />
									</div>
								))}
							</div>
						)}
					</AdminCard>

					<AdminCard>
						<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Abonnements & avantages</h2>
						<div className="mt-4 grid gap-2">
							{client.subscriptions.length === 0 && client.benefits.length === 0 && (
								<p className="text-sm text-[#6f8db1]">Aucun abonnement ni avantage.</p>
							)}
							{client.subscriptions.map((s) => (
								<div key={s.id} className="flex items-center justify-between gap-2 rounded-xl border border-[#eef2f8] bg-white/70 px-4 py-2.5 text-sm">
									<div><strong className="text-[#132b47]">{s.product?.name ?? "—"}</strong><span className="ml-2 text-xs text-[#6f8db1]">{s.cycle}</span></div>
									<StatusPill status={s.status} />
								</div>
							))}
							{client.benefits.map((b) => (
								<div key={b.id} className="flex items-center justify-between gap-2 rounded-xl border border-[#eef2f8] bg-white/70 px-4 py-2.5 text-sm">
									<div><strong className="text-[#132b47]">{b.name}</strong><span className="ml-2 text-xs text-[#6f8db1]">Avantage</span></div>
									<span className="text-xs text-[#9fb2cc]">{b.endAt ? `→ ${formatDate(b.endAt)}` : "∞"}</span>
								</div>
							))}
						</div>
					</AdminCard>

					<AdminCard>
						<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Tickets récents</h2>
						{client.tickets.length === 0 ? (
							<p className="mt-3 text-sm text-[#6f8db1]">Aucun ticket.</p>
						) : (
							<div className="mt-4 grid gap-2">
								{client.tickets.map((t) => (
									<Link key={t.id} href={`/admin/tickets/${t.id}`} className="flex items-center justify-between gap-2 rounded-xl border border-[#eef2f8] bg-white/70 px-4 py-2.5 text-sm hover:bg-[#f6faff]">
										<strong className="text-[#132b47]">{t.subject}</strong>
										<StatusPill status={t.status} />
									</Link>
								))}
							</div>
						)}
					</AdminCard>
				</div>

				<aside className="grid gap-4">
					<AdminCard>
						<h3 className="text-sm font-semibold text-[#132b47]">Coordonnées</h3>
						<dl className="mt-3 grid gap-2 text-sm">
							<div className="flex justify-between gap-2"><dt className="text-[#6f8db1]">Email</dt><dd className="text-[#132b47]">{client.user?.email}</dd></div>
							{client.user?.profile?.phone && <div className="flex justify-between gap-2"><dt className="text-[#6f8db1]">Tél.</dt><dd className="text-[#132b47]">{client.user.profile.phone}</dd></div>}
							{client.user?.profile?.country && <div className="flex justify-between gap-2"><dt className="text-[#6f8db1]">Pays</dt><dd className="text-[#132b47]">{client.user.profile.country}</dd></div>}
							{client.user?.profile?.address && <div className="flex justify-between gap-2"><dt className="text-[#6f8db1]">Adresse</dt><dd className="text-right text-[#132b47]">{client.user.profile.address}</dd></div>}
						</dl>
					</AdminCard>

					<AdminCard>
						<h3 className="text-sm font-semibold text-[#132b47]">Fiche facturation</h3>
						<form action={updateClientBillingAction} className="mt-3 grid gap-3">
							<input type="hidden" name="clientId" value={client.id} />
							<div>
								<label className="form-label">Organisation</label>
								<input name="organizationName" defaultValue={client.organizationName ?? ""} className="input !py-2 !text-sm" />
							</div>
							<div>
								<label className="form-label">N° TVA / SIREN</label>
								<input name="taxId" defaultValue={client.taxId ?? ""} className="input !py-2 !text-sm" />
							</div>
							<div>
								<label className="form-label">Email de facturation</label>
								<input name="billingEmail" type="email" defaultValue={client.billingEmail ?? ""} className="input !py-2 !text-sm" />
							</div>
							<div>
								<label className="form-label">Notes internes</label>
								<textarea name="notes" rows={3} defaultValue={client.notes ?? ""} className="input !py-2 !text-sm" />
							</div>
							<button type="submit" className="btn-ghost text-sm">Enregistrer</button>
						</form>
					</AdminCard>
				</aside>
			</div>
		</div>
	);
}
