import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-guard";
import { getInvoiceForAdmin } from "@/server/services/billing.service";
import { PageHeader, AdminCard, StatusPill } from "@/components/admin/admin-ui";
import {
	addInvoiceItemAction,
	deleteInvoiceItemAction,
	updateInvoiceAction,
	sendInvoiceAction,
} from "@/app/admin/billing-actions";
import { formatMoney, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

const invoiceStatuses = ["DRAFT", "SENT", "PAID", "OVERDUE", "CORRECTION", "VOID"];

export default async function Page({
	params,
}: {
	params: Promise<{ clientId: string; invoiceId: string }>;
}) {
	const { clientId, invoiceId } = await params;
	await requireAdmin();
	const invoice = await getInvoiceForAdmin(invoiceId);
	if (!invoice || invoice.clientId !== clientId) notFound();

	const currency = invoice.currency;

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Facturation · Facture"
				title={invoice.number}
				description={`${invoice.client?.user?.name ?? invoice.client?.user?.email ?? ""} · émise le ${formatDate(invoice.createdAt)}`}
				actions={
					<div className="flex gap-2">
						<a href={`/api/admin/invoices/${invoice.id}/pdf`} target="_blank" className="btn-ghost text-sm">PDF</a>
						<Link href={`/admin/billing/${clientId}`} className="btn-ghost text-sm">← Dossier</Link>
					</div>
				}
			/>

			<div className="grid gap-6 lg:grid-cols-[1fr_320px]">
				<div className="grid gap-6">
					<AdminCard>
						<div className="flex flex-wrap items-center justify-between gap-2">
							<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Lignes de facture</h2>
							<StatusPill status={invoice.status} />
						</div>
						<div className="mt-4 overflow-x-auto">
							<table className="w-full min-w-[560px] border-collapse text-sm">
								<thead>
									<tr className="text-left text-xs uppercase tracking-[0.08em] text-[#7191b6]">
										<th className="pb-3 pr-4 font-semibold">Description</th>
										<th className="pb-3 pr-4 font-semibold">Qté</th>
										<th className="pb-3 pr-4 font-semibold">PU</th>
										<th className="pb-3 pr-4 font-semibold">Total</th>
										<th className="pb-3 text-right font-semibold"></th>
									</tr>
								</thead>
								<tbody>
									{invoice.items.map((it) => (
										<tr key={it.id} className="border-t border-[#eaf1fa] text-[#3a5f8b]">
											<td className="py-3 pr-4 text-[#132b47]">{it.description}</td>
											<td className="py-3 pr-4">{it.quantity}</td>
											<td className="py-3 pr-4">{formatMoney(it.unitPrice, currency)}</td>
											<td className="py-3 pr-4 font-semibold">{formatMoney(it.total, currency)}</td>
											<td className="py-3 text-right">
												<form action={deleteInvoiceItemAction}>
													<input type="hidden" name="id" value={it.id} />
													<input type="hidden" name="invoiceId" value={invoice.id} />
													<input type="hidden" name="clientId" value={clientId} />
													<button type="submit" className="text-[#c0432c]" aria-label="Supprimer">×</button>
												</form>
											</td>
										</tr>
									))}
									{invoice.items.length === 0 && (
										<tr><td colSpan={5} className="py-6 text-center text-sm text-[#6f8db1]">Aucune ligne.</td></tr>
									)}
								</tbody>
							</table>
						</div>

						<form action={addInvoiceItemAction} className="mt-4 grid gap-2 border-t border-[#eaf1fa] pt-4 sm:grid-cols-[1fr_80px_120px_auto]">
							<input type="hidden" name="invoiceId" value={invoice.id} />
							<input type="hidden" name="clientId" value={clientId} />
							<input name="description" placeholder="Description" className="input !py-2 !text-sm" required />
							<input name="quantity" type="number" min="1" defaultValue="1" className="input !py-2 !text-sm" />
							<input name="unitPrice" type="number" step="0.01" placeholder={`PU (${currency})`} className="input !py-2 !text-sm" required />
							<button type="submit" className="btn-ghost !px-3 !py-2 text-xs">Ajouter</button>
						</form>

						<div className="mt-5 grid gap-1 border-t border-[#eaf1fa] pt-4 text-sm">
							<div className="flex justify-between"><span className="text-[#6f8db1]">Sous-total</span><span>{formatMoney(invoice.subtotal, currency)}</span></div>
							<div className="flex justify-between"><span className="text-[#6f8db1]">TVA</span><span>{formatMoney(invoice.tax, currency)}</span></div>
							<div className="flex justify-between text-base font-semibold text-[#132b47]"><span>Total</span><span>{formatMoney(invoice.total, currency)}</span></div>
						</div>
					</AdminCard>
				</div>

				<aside className="grid gap-4">
					<AdminCard>
						<h3 className="text-sm font-semibold text-[#132b47]">Modifier / corriger</h3>
						<form action={updateInvoiceAction} className="mt-3 grid gap-3">
							<input type="hidden" name="id" value={invoice.id} />
							<input type="hidden" name="clientId" value={clientId} />
							<div>
								<label className="form-label">Statut</label>
								<select name="status" defaultValue={invoice.status} className="input !py-2 !text-sm">
									{invoiceStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
								</select>
							</div>
							<div>
								<label className="form-label">Échéance</label>
								<input name="dueAt" type="date" defaultValue={invoice.dueAt ? new Date(invoice.dueAt).toISOString().slice(0, 10) : ""} className="input !py-2 !text-sm" />
							</div>
							<div>
								<label className="form-label">TVA ({currency})</label>
								<input name="tax" type="number" step="0.01" defaultValue={(invoice.tax / 100).toFixed(2)} className="input !py-2 !text-sm" />
							</div>
							<button type="submit" className="btn-primary text-sm">Enregistrer</button>
						</form>
					</AdminCard>

					<AdminCard>
						<h3 className="text-sm font-semibold text-[#132b47]">Envoyer au client</h3>
						<div className="mt-3 grid gap-2">
							{["email", "notification"].map((ch) => (
								<form key={ch} action={sendInvoiceAction}>
									<input type="hidden" name="id" value={invoice.id} />
									<input type="hidden" name="clientId" value={clientId} />
									<input type="hidden" name="channel" value={ch} />
									<button type="submit" className="btn-ghost w-full justify-center text-sm capitalize">
										Envoyer par {ch === "email" ? "e-mail" : "notification"}
									</button>
								</form>
							))}
							<a href={`/api/admin/invoices/${invoice.id}/pdf`} target="_blank" className="btn-ghost w-full justify-center text-sm">
								Consulter le PDF
							</a>
						</div>
					</AdminCard>
				</aside>
			</div>
		</div>
	);
}
