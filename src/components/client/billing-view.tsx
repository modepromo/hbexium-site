"use client";

import { useMemo, useState } from "react";
import { StatusPill, StatTile, EmptyState } from "@/components/client/portal-ui";
import { formatMoney, formatDate } from "@/lib/format";

export type InvoiceRow = {
	id: string;
	number: string;
	status: string;
	total: number;
	createdAt: string;
	dueAt: string | null;
	paidAt: string | null;
	monthKey: string;
	monthLabel: string;
};

export type PaymentRow = {
	id: string;
	provider: string;
	status: string;
	amount: number;
	currency: string;
	reference: string | null;
	createdAt: string;
};

const statusFilters: { key: string; label: string; match: (s: string) => boolean }[] = [
	{ key: "all", label: "Toutes", match: () => true },
	{ key: "paid", label: "Payées", match: (s) => s === "PAID" },
	{ key: "open", label: "Ouvertes", match: (s) => s === "SENT" },
	{ key: "overdue", label: "Échues", match: (s) => s === "OVERDUE" },
	{ key: "draft", label: "Brouillon", match: (s) => s === "DRAFT" },
	{ key: "void", label: "Annulées", match: (s) => s === "VOID" },
];

export function BillingView({
	invoices,
	payments,
}: {
	invoices: InvoiceRow[];
	payments: PaymentRow[];
}) {
	const [status, setStatus] = useState("all");
	const [month, setMonth] = useState("all");

	const months = useMemo(() => {
		const seen = new Map<string, string>();
		for (const inv of invoices) seen.set(inv.monthKey, inv.monthLabel);
		return Array.from(seen.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1));
	}, [invoices]);

	const totals = useMemo(() => {
		const outstanding = invoices
			.filter((i) => ["SENT", "OVERDUE"].includes(i.status))
			.reduce((s, i) => s + i.total, 0);
		const paid = invoices.filter((i) => i.status === "PAID").reduce((s, i) => s + i.total, 0);
		const overdue = invoices.filter((i) => i.status === "OVERDUE").reduce((s, i) => s + i.total, 0);
		return { outstanding, paid, overdue };
	}, [invoices]);

	const filtered = useMemo(() => {
		const f = statusFilters.find((x) => x.key === status) ?? statusFilters[0];
		return invoices
			.filter((i) => f.match(i.status))
			.filter((i) => (month === "all" ? true : i.monthKey === month));
	}, [invoices, status, month]);

	return (
		<div className="grid gap-6">
			<div className="grid gap-4 sm:grid-cols-3">
				<StatTile label="Solde dû" value={formatMoney(totals.outstanding)} tone={totals.outstanding > 0 ? "amber" : "green"} />
				<StatTile label="Échu" value={formatMoney(totals.overdue)} tone={totals.overdue > 0 ? "red" : "green"} />
				<StatTile label="Réglé (total)" value={formatMoney(totals.paid)} tone="green" />
			</div>

			<div className="glass panel-edge rounded-[1.5rem] p-6">
				<div className="flex flex-wrap items-center gap-2">
					<div className="flex flex-wrap gap-1.5">
						{statusFilters.map((f) => (
							<button
								key={f.key}
								type="button"
								onClick={() => setStatus(f.key)}
								className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
									status === f.key
										? "bg-gradient-to-r from-[#2f8cff] to-[#63d7b5] text-white shadow-[0_8px_20px_rgba(47,140,255,0.28)]"
										: "border border-[#cfe0f3] bg-white/70 text-[#41618a] hover:border-[#5a9be2]"
								}`}
							>
								{f.label}
							</button>
						))}
					</div>
					<select
						value={month}
						onChange={(e) => setMonth(e.target.value)}
						className="input ml-auto w-full max-w-xs capitalize"
						aria-label="Filtrer par mois"
					>
						<option value="all">Tous les mois</option>
						{months.map(([key, label]) => (
							<option key={key} value={key} className="capitalize">
								{label}
							</option>
						))}
					</select>
				</div>

				<div className="mt-5">
					{filtered.length === 0 ? (
						<EmptyState
							title="Aucune facture"
							description="Aucune facture ne correspond à ces critères."
						/>
					) : (
						<div className="overflow-x-auto">
							<table className="w-full min-w-[640px] border-collapse text-sm">
								<thead>
									<tr className="text-left text-xs uppercase tracking-[0.08em] text-[#7191b6]">
										<th className="pb-3 pr-4 font-semibold">Numéro</th>
										<th className="pb-3 pr-4 font-semibold">Émise</th>
										<th className="pb-3 pr-4 font-semibold">Échéance</th>
										<th className="pb-3 pr-4 font-semibold">Montant</th>
										<th className="pb-3 pr-4 font-semibold">Statut</th>
										<th className="pb-3 font-semibold text-right">Action</th>
									</tr>
								</thead>
								<tbody>
									{filtered.map((inv) => (
										<tr key={inv.id} className="border-t border-[#eaf1fa]">
											<td className="py-3 pr-4 font-semibold text-[#132b47]">{inv.number}</td>
											<td className="py-3 pr-4 text-[#6f8db1]">{formatDate(inv.createdAt)}</td>
											<td className="py-3 pr-4 text-[#6f8db1]">{formatDate(inv.dueAt)}</td>
											<td className="py-3 pr-4 font-semibold text-[#0f2743]">{formatMoney(inv.total)}</td>
											<td className="py-3 pr-4"><StatusPill status={inv.status} /></td>
											<td className="py-3 text-right">
												{["SENT", "OVERDUE"].includes(inv.status) ? (
													<span className="inline-flex cursor-not-allowed rounded-full bg-gradient-to-r from-[#2f8cff] to-[#63d7b5] px-3.5 py-1.5 text-xs font-semibold text-white opacity-90">
														Régler
													</span>
												) : (
													<span className="text-xs text-[#94b0d0]">—</span>
												)}
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					)}
				</div>
			</div>

			<div className="glass panel-edge rounded-[1.5rem] p-6">
				<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Historique des paiements</h2>
				<div className="mt-4">
					{payments.length === 0 ? (
						<p className="rounded-2xl border border-dashed border-[#cfe0f3] px-4 py-8 text-center text-sm text-[#6f8db1]">
							Aucun paiement enregistré.
						</p>
					) : (
						<div className="grid gap-2">
							{payments.map((p) => (
								<div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e0ebf8] bg-white/70 px-4 py-3">
									<div className="min-w-0">
										<strong className="block text-sm capitalize text-[#132b47]">{p.provider}</strong>
										<span className="text-xs text-[#6f8db1]">
											{formatDate(p.createdAt)}
											{p.reference ? ` · ${p.reference}` : ""}
										</span>
									</div>
									<div className="flex items-center gap-3">
										<span className="font-semibold text-[#0f2743]">{formatMoney(p.amount, p.currency)}</span>
										<StatusPill status={p.status} />
									</div>
								</div>
							))}
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
