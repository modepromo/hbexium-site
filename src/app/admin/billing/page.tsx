import Link from "next/link";
import { requireAdmin } from "@/lib/admin-guard";
import { getBillingClients, type BillingClientFilter } from "@/server/services/billing.service";
import { PageHeader, AdminCard, StatTile, EmptyState } from "@/components/admin/admin-ui";
import { formatMoney, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

const FILTERS: { value: BillingClientFilter; label: string }[] = [
	{ value: "all", label: "Tous" },
	{ value: "outstanding", label: "Solde dû" },
	{ value: "overdue", label: "Échues" },
	{ value: "blocked", label: "Bloqués" },
	{ value: "blacklisted", label: "Black-listés" },
];

const healthTone: Record<string, string> = {
	healthy: "bg-[#e7f8f0] text-[#127a56]",
	outstanding: "bg-[#fff5e2] text-[#9a6a10]",
	overdue: "bg-[#ffece7] text-[#c0432c]",
	blocked: "bg-[#f0f2f6] text-[#4b5563]",
	blacklisted: "bg-[#2a2f36] text-white",
};
const healthLabel: Record<string, string> = {
	healthy: "À jour",
	outstanding: "Solde dû",
	overdue: "Échue",
	blocked: "Bloqué",
	blacklisted: "Black-listé",
};

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ q?: string; filter?: string; page?: string }>;
}) {
	await requireAdmin();
	const sp = await searchParams;
	const q = sp.q ?? "";
	const filter = (sp.filter as BillingClientFilter) ?? "all";
	const page = Number.parseInt(sp.page ?? "1", 10) || 1;

	const { rows, total, pages } = await getBillingClients({ q, filter, page });

	const totOutstanding = rows.reduce((s, r) => s + r.outstanding, 0);
	const totOverdue = rows.reduce((s, r) => s + r.overdue, 0);

	const buildQuery = (patch: Record<string, string>) => {
		const p = new URLSearchParams();
		if (q) p.set("q", q);
		if (filter && filter !== "all") p.set("filter", filter);
		for (const [k, v] of Object.entries(patch)) {
			if (v) p.set(k, v);
			else p.delete(k);
		}
		const s = p.toString();
		return s ? `?${s}` : "";
	};

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Facturation"
				title="Comptes de facturation"
				description="Recherchez un client et ouvrez son dossier pour gérer factures, paiements et services."
			/>

			<div className="grid gap-4 sm:grid-cols-3">
				<StatTile label="Clients (page)" value={rows.length} hint={`${total} au total`} tone="blue" />
				<StatTile label="Solde dû (page)" value={formatMoney(totOutstanding)} tone="amber" />
				<StatTile label="Échu (page)" value={formatMoney(totOverdue)} tone="red" />
			</div>

			<AdminCard>
				<form method="get" className="flex flex-wrap items-end gap-3">
					<div className="min-w-[240px] flex-1">
						<label className="form-label">Rechercher un client</label>
						<input
							name="q"
							defaultValue={q}
							placeholder="Nom, e-mail ou organisation…"
							className="input !py-2.5"
						/>
					</div>
					{filter !== "all" && <input type="hidden" name="filter" value={filter} />}
					<button type="submit" className="btn-primary text-sm">Rechercher</button>
					{(q || filter !== "all") && (
						<Link href="/admin/billing" className="btn-ghost text-sm">Réinitialiser</Link>
					)}
				</form>

				<div className="mt-4 flex flex-wrap gap-2">
					{FILTERS.map((f) => (
						<Link
							key={f.value}
							href={`/admin/billing${buildQuery({ filter: f.value === "all" ? "" : f.value, page: "" })}`}
							className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
								filter === f.value
									? "border-[#2f8cff] bg-[#eef4fc] text-[#1f63b6]"
									: "border-[#cfe0f3] text-[#4f739d] hover:bg-[#eef4fc]"
							}`}
						>
							{f.label}
						</Link>
					))}
				</div>
			</AdminCard>

			<AdminCard>
				{rows.length === 0 ? (
					<EmptyState title="Aucun client" description="Ajustez votre recherche ou vos filtres." />
				) : (
					<div className="grid gap-3">
						{rows.map((c) => (
							<div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6eff8] bg-white/70 p-4">
								<div className="min-w-0">
									<div className="flex flex-wrap items-center gap-2">
										<strong className="text-sm text-[#132b47]">{c.name}</strong>
										<span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${healthTone[c.billingHealth]}`}>
											{healthLabel[c.billingHealth]}
										</span>
									</div>
									<p className="truncate text-xs text-[#6f8db1]">
										{c.email}
										{c.organizationName ? ` · ${c.organizationName}` : ""}
										{c.paymentPromiseAt ? ` · Promesse : ${formatDate(c.paymentPromiseAt)}` : ""}
									</p>
								</div>
								<div className="flex items-center gap-5 text-xs">
									<div className="text-right">
										<span className="block font-semibold text-[#132b47]">{formatMoney(c.outstanding, c.currency)}</span>
										<span className="text-[#9fb2cc]">solde dû</span>
									</div>
									<div className="text-right">
										<span className="block font-semibold text-[#127a56]">{formatMoney(c.paidTotal, c.currency)}</span>
										<span className="text-[#9fb2cc]">encaissé</span>
									</div>
									<Link href={`/admin/billing/${c.id}`} className="btn-primary !px-4 !py-2 text-xs">
										Ouvrir le dossier
									</Link>
								</div>
							</div>
						))}
					</div>
				)}

				{pages > 1 && (
					<div className="mt-5 flex items-center justify-center gap-2">
						{Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
							<Link
								key={p}
								href={`/admin/billing${buildQuery({ page: String(p) })}`}
								className={`grid h-9 w-9 place-items-center rounded-xl text-xs font-semibold transition ${
									p === page
										? "bg-gradient-to-r from-[#2f8cff] to-[#63d7b5] text-white"
										: "border border-[#cfe0f3] text-[#4f739d] hover:bg-[#eef4fc]"
								}`}
							>
								{p}
							</Link>
						))}
					</div>
				)}
			</AdminCard>
		</div>
	);
}
