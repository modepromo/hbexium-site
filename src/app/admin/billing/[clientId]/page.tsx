import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-guard";
import { getClientBillingDetail } from "@/server/services/billing.service";
import { PageHeader, AdminCard, StatTile, StatusPill } from "@/components/admin/admin-ui";
import { BillingChart } from "@/components/admin/billing-chart";
import {
	createInvoiceAction,
	updateInvoiceAction,
	sendInvoiceAction,
	toggleServiceBlockAction,
	setPaymentPromiseAction,
	toggleBlacklistAction,
	updateClientBillingAction,
} from "@/app/admin/billing-actions";
import { formatMoney, formatDate, relativeTime } from "@/lib/format";

export const dynamic = "force-dynamic";

const invoiceStatuses = ["DRAFT", "SENT", "PAID", "OVERDUE", "CORRECTION", "VOID"];

export default async function Page({ params }: { params: Promise<{ clientId: string }> }) {
	const { clientId } = await params;
	await requireAdmin();
	const data = await getClientBillingDetail(clientId);
	if (!data) notFound();

	const { client, payments, notifications, auditLogs, buckets, totals } = data;
	const currency = client.invoices[0]?.currency ?? "USD";
	const name = client.user?.name ?? client.user?.email ?? "Client";
	const promiseActive = client.paymentPromiseAt && new Date(client.paymentPromiseAt) > new Date();

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Facturation · Dossier"
				title={name}
				description={`${client.user?.email ?? ""}${client.organizationName ? ` · ${client.organizationName}` : ""}`}
				actions={<Link href="/admin/billing" className="btn-ghost text-sm">← Comptes</Link>}
			/>

			{(client.blacklisted || client.servicesBlocked) && (
				<div className={`rounded-2xl border px-5 py-4 text-sm font-medium ${client.blacklisted ? "border-[#2a2f36] bg-[#2a2f36] text-white" : "border-[#f4d99a] bg-[#fff8ec] text-[#9a6a10]"}`}>
					{client.blacklisted
						? "⛔ Client black-listé pour factures impayées. Les services sont suspendus."
						: promiseActive
							? `Services suspendus — promesse de paiement jusqu'au ${formatDate(client.paymentPromiseAt)}.`
							: "Services suspendus pour impayé."}
				</div>
			)}

			<div className="grid gap-4 sm:grid-cols-4">
				<StatTile label="Solde dû" value={formatMoney(totals.outstanding, currency)} tone="amber" />
				<StatTile label="Échu" value={formatMoney(totals.overdue, currency)} tone="red" />
				<StatTile label="Encaissé" value={formatMoney(totals.paid, currency)} tone="green" />
				<StatTile label="Factures" value={totals.invoiceCount} tone="blue" />
			</div>

			<AdminCard>
				<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Facturation — 12 derniers mois</h2>
				<p className="mt-1 text-sm text-[#6f8db1]">Montant facturé par mois, réparti par statut.</p>
				<div className="mt-4">
					<BillingChart buckets={buckets} />
				</div>
			</AdminCard>

			<div className="grid gap-6 lg:grid-cols-[1fr_340px]">
				<div className="grid gap-6">
					{/* Factures */}
					<AdminCard>
						<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Historique des factures</h2>
						{client.invoices.length === 0 ? (
							<p className="mt-3 text-sm text-[#6f8db1]">Aucune facture pour ce client.</p>
						) : (
							<div className="mt-4 overflow-x-auto">
								<table className="w-full min-w-[620px] border-collapse text-sm">
									<thead>
										<tr className="text-left text-xs uppercase tracking-[0.08em] text-[#7191b6]">
											<th className="pb-3 pr-4 font-semibold">Numéro</th>
											<th className="pb-3 pr-4 font-semibold">Montant</th>
											<th className="pb-3 pr-4 font-semibold">Échéance</th>
											<th className="pb-3 pr-4 font-semibold">Statut</th>
											<th className="pb-3 text-right font-semibold">Actions</th>
										</tr>
									</thead>
									<tbody>
										{client.invoices.map((inv) => (
											<tr key={inv.id} className="border-t border-[#eaf1fa] text-[#3a5f8b]">
												<td className="py-3 pr-4 font-semibold text-[#132b47]">{inv.number}</td>
												<td className="py-3 pr-4">{formatMoney(inv.total, inv.currency)}</td>
												<td className="py-3 pr-4 text-[#6f8db1]">{formatDate(inv.dueAt)}</td>
												<td className="py-3 pr-4"><StatusPill status={inv.status} /></td>
												<td className="py-3 text-right">
													<div className="inline-flex flex-wrap justify-end gap-2">
														<Link href={`/admin/billing/${clientId}/invoice/${inv.id}`} className="rounded-full border border-[#cfe0f3] px-3 py-1.5 text-xs font-semibold text-[#1f63b6] hover:bg-[#eef4fc]">
															Ouvrir
														</Link>
														<a href={`/api/admin/invoices/${inv.id}/pdf`} target="_blank" className="rounded-full border border-[#cfe0f3] px-3 py-1.5 text-xs font-semibold text-[#4f739d] hover:bg-[#eef4fc]">
															PDF
														</a>
														<form action={sendInvoiceAction}>
															<input type="hidden" name="id" value={inv.id} />
															<input type="hidden" name="clientId" value={clientId} />
															<input type="hidden" name="channel" value="email" />
															<button type="submit" className="rounded-full border border-[#cfe0f3] px-3 py-1.5 text-xs font-semibold text-[#127a56] hover:bg-[#e7f8f0]">
																Envoyer
															</button>
														</form>
														<form action={updateInvoiceAction} className="inline-flex items-center gap-1">
															<input type="hidden" name="id" value={inv.id} />
															<input type="hidden" name="clientId" value={clientId} />
															<select name="status" defaultValue={inv.status} className="input !py-1.5 !text-xs">
																{invoiceStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
															</select>
															<button type="submit" className="rounded-full border border-[#cfe0f3] px-2.5 py-1.5 text-xs font-semibold text-[#1f63b6] hover:bg-[#eef4fc]">OK</button>
														</form>
													</div>
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						)}

						{/* Créer une facture */}
						<form action={createInvoiceAction} className="mt-5 grid gap-3 rounded-2xl border border-dashed border-[#cfe0f3] bg-white/60 p-4 sm:grid-cols-2">
							<input type="hidden" name="clientId" value={clientId} />
							<input type="hidden" name="currency" value={currency} />
							<div className="sm:col-span-2">
								<h3 className="text-sm font-semibold text-[#132b47]">Créer une facture</h3>
							</div>
							<div className="sm:col-span-2">
								<label className="form-label">Description</label>
								<input name="description" placeholder="Prestation / abonnement…" className="input !py-2 !text-sm" required />
							</div>
							<div>
								<label className="form-label">Quantité</label>
								<input name="quantity" type="number" min="1" defaultValue="1" className="input !py-2 !text-sm" />
							</div>
							<div>
								<label className="form-label">Prix unitaire ({currency})</label>
								<input name="unitPrice" type="number" step="0.01" placeholder="99.00" className="input !py-2 !text-sm" required />
							</div>
							<div>
								<label className="form-label">TVA ({currency})</label>
								<input name="tax" type="number" step="0.01" defaultValue="0" className="input !py-2 !text-sm" />
							</div>
							<div>
								<label className="form-label">Échéance</label>
								<input name="dueAt" type="date" className="input !py-2 !text-sm" />
							</div>
							<div className="sm:col-span-2">
								<label className="form-label">Statut initial</label>
								<div className="flex gap-2">
									<select name="status" defaultValue="SENT" className="input !py-2 !text-sm">
										{invoiceStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
									</select>
									<button type="submit" className="btn-primary text-sm">Créer la facture</button>
								</div>
							</div>
						</form>
					</AdminCard>

					{/* Paiements */}
					<AdminCard>
						<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Historique des paiements</h2>
						{payments.length === 0 ? (
							<p className="mt-3 text-sm text-[#6f8db1]">Aucun paiement enregistré.</p>
						) : (
							<div className="mt-4 grid gap-2">
								{payments.map((p) => (
									<div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#eef2f8] bg-white/70 px-4 py-2.5 text-sm">
										<div>
											<strong className="text-[#132b47]">{formatMoney(p.amount, p.currency)}</strong>
											<span className="ml-2 text-xs text-[#6f8db1]">{p.provider}{p.reference ? ` · ${p.reference.slice(0, 16)}` : ""}</span>
										</div>
										<div className="flex items-center gap-3">
											<StatusPill status={p.status} />
											<span className="text-xs text-[#9fb2cc]">{formatDate(p.createdAt)}</span>
										</div>
									</div>
								))}
							</div>
						)}
					</AdminCard>

					{/* Correspondances */}
					<AdminCard>
						<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Correspondances & notifications</h2>
						{notifications.length === 0 && auditLogs.length === 0 ? (
							<p className="mt-3 text-sm text-[#6f8db1]">Aucune correspondance.</p>
						) : (
							<div className="mt-4 grid gap-2">
								{notifications.map((n) => (
									<div key={n.id} className="rounded-xl border border-[#eef2f8] bg-white/70 px-4 py-2.5">
										<div className="flex items-center justify-between gap-2">
											<strong className="text-sm text-[#132b47]">{n.title}</strong>
											<span className="text-xs text-[#9fb2cc]">{relativeTime(n.createdAt)}</span>
										</div>
										<p className="mt-1 text-xs text-[#6f8db1]">{n.body}</p>
									</div>
								))}
								{auditLogs.map((a) => (
									<div key={a.id} className="flex items-center justify-between gap-2 px-1 text-xs text-[#9fb2cc]">
										<span>Journal : {a.action} · {a.entity}</span>
										<span>{relativeTime(a.createdAt)}</span>
									</div>
								))}
							</div>
						)}
					</AdminCard>
				</div>

				{/* Colonne de gestion */}
				<aside className="grid gap-4">
					<AdminCard>
						<h3 className="text-sm font-semibold text-[#132b47]">Gestion des services</h3>
						<p className="mt-1 text-xs text-[#6f8db1]">
							Bloquez les services en cas d&apos;impayé, ou accordez une promesse de paiement.
						</p>
						<form action={toggleServiceBlockAction} className="mt-4 grid gap-2">
							<input type="hidden" name="clientId" value={clientId} />
							<input type="hidden" name="block" value={client.servicesBlocked ? "false" : "true"} />
							<button
								type="submit"
								className={`w-full rounded-full px-4 py-2.5 text-sm font-semibold ${
									client.servicesBlocked
										? "bg-[#e7f8f0] text-[#127a56] hover:brightness-95"
										: "bg-[#fff1ef] text-[#c0432c] hover:brightness-95"
								}`}
							>
								{client.servicesBlocked ? "Débloquer les services" : "Bloquer les services"}
							</button>
						</form>
						<form action={setPaymentPromiseAction} className="mt-4 grid gap-2 border-t border-[#eaf1fa] pt-4">
							<input type="hidden" name="clientId" value={clientId} />
							<label className="form-label">Promesse de paiement (débloque)</label>
							<input
								name="paymentPromiseAt"
								type="date"
								defaultValue={client.paymentPromiseAt ? new Date(client.paymentPromiseAt).toISOString().slice(0, 10) : ""}
								className="input !py-2 !text-sm"
							/>
							<button type="submit" className="btn-ghost text-sm">Enregistrer la promesse</button>
						</form>
					</AdminCard>

					<AdminCard>
						<h3 className="text-sm font-semibold text-[#132b47]">Statut du compte</h3>
						<form action={toggleBlacklistAction} className="mt-3 grid gap-2">
							<input type="hidden" name="clientId" value={clientId} />
							<input type="hidden" name="blacklist" value={client.blacklisted ? "false" : "true"} />
							<button
								type="submit"
								className={`w-full rounded-full px-4 py-2.5 text-sm font-semibold ${
									client.blacklisted
										? "bg-[#e7f8f0] text-[#127a56]"
										: "bg-[#2a2f36] text-white hover:brightness-110"
								}`}
							>
								{client.blacklisted ? "Retirer de la black-list" : "Black-lister le client"}
							</button>
						</form>
					</AdminCard>

					<AdminCard>
						<h3 className="text-sm font-semibold text-[#132b47]">Coordonnées de facturation</h3>
						<form action={updateClientBillingAction} className="mt-3 grid gap-3">
							<input type="hidden" name="clientId" value={clientId} />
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

					<AdminCard>
						<h3 className="text-sm font-semibold text-[#132b47]">Liens rapides</h3>
						<div className="mt-3 grid gap-2 text-sm">
							<Link href={`/admin/clients/${clientId}`} className="btn-ghost justify-center text-xs">Dossier client complet</Link>
							<Link href={`/admin/subscriptions?client=${clientId}`} className="btn-ghost justify-center text-xs">Abonnements</Link>
						</div>
					</AdminCard>
				</aside>
			</div>
		</div>
	);
}
