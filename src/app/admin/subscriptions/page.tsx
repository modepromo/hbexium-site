import { getAdminSubscriptions, getClientOptions, getProductOptions } from "@/server/services/admin.service";
import { PageHeader, AdminCard, StatusPill, EmptyState } from "@/components/admin/admin-ui";
import {
	createSubscriptionAction,
	modifySubscriptionAction,
	extendSubscriptionAction,
	cancelSubscriptionAction,
} from "@/app/admin/billing-actions";
import { formatMoney, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

const cycles = ["MONTHLY", "YEARLY", "ONE_TIME"];
const cycleLabels: Record<string, string> = { MONTHLY: "Mensuel", YEARLY: "Annuel", ONE_TIME: "Unique" };
const statuses = ["active", "paused", "cancelled", "expired"];

type Sub = Awaited<ReturnType<typeof getAdminSubscriptions>>[number];

export default async function Page() {
	const [subs, clients, products] = await Promise.all([
		getAdminSubscriptions(),
		getClientOptions(),
		getProductOptions(),
	]);

	// Regroupement par client
	const groups = new Map<string, { name: string; email: string; items: Sub[] }>();
	for (const s of subs) {
		const key = s.clientId;
		const name = s.client?.user?.name ?? s.client?.user?.email ?? "Client";
		const email = s.client?.user?.email ?? "";
		if (!groups.has(key)) groups.set(key, { name, email, items: [] });
		groups.get(key)!.items.push(s);
	}

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Facturation"
				title="Abonnements par client"
				description="Gérez les abonnements récurrents : modification, prolongation, résiliation."
			/>

			<AdminCard>
				<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Créer un abonnement</h2>
				<form action={createSubscriptionAction} className="mt-4 grid gap-3 sm:grid-cols-5">
					<div className="sm:col-span-2">
						<label className="form-label">Client</label>
						<select name="clientId" required className="input !py-2 !text-sm">
							<option value="">Sélectionner…</option>
							{clients.map((c) => (
								<option key={c.id} value={c.id}>{c.user?.name ?? c.user?.email}</option>
							))}
						</select>
					</div>
					<div>
						<label className="form-label">Produit</label>
						<select name="productId" required className="input !py-2 !text-sm">
							<option value="">…</option>
							{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
						</select>
					</div>
					<div>
						<label className="form-label">Cycle</label>
						<select name="cycle" className="input !py-2 !text-sm">
							{cycles.map((c) => <option key={c} value={c}>{cycleLabels[c]}</option>)}
						</select>
					</div>
					<div>
						<label className="form-label">Montant</label>
						<input name="amount" type="number" step="0.01" placeholder="19.00" className="input !py-2 !text-sm" />
					</div>
					<div className="sm:col-span-5">
						<button type="submit" className="btn-primary text-sm">Créer l'abonnement</button>
					</div>
				</form>
			</AdminCard>

			{groups.size === 0 ? (
				<AdminCard><EmptyState title="Aucun abonnement" description="Les abonnements créés apparaîtront ici, regroupés par client." /></AdminCard>
			) : (
				[...groups.entries()].map(([clientId, group]) => (
					<AdminCard key={clientId}>
						<div className="flex flex-wrap items-center justify-between gap-2">
							<div>
								<strong className="text-sm text-[#132b47]">{group.name}</strong>
								<p className="text-xs text-[#6f8db1]">{group.email}</p>
							</div>
							<span className="text-xs text-[#9fb2cc]">{group.items.length} abonnement(s)</span>
						</div>

						<div className="mt-4 grid gap-3">
							{group.items.map((s) => (
								<div key={s.id} className="rounded-2xl border border-[#e6eff8] bg-white/70 p-4">
									<div className="flex flex-wrap items-center justify-between gap-2">
										<div>
											<strong className="text-sm text-[#132b47]">{s.product?.name ?? "—"}</strong>
											<span className="ml-2 text-xs text-[#6f8db1]">
												{cycleLabels[s.cycle] ?? s.cycle} · {formatMoney(s.amount ?? 0, s.currency ?? "USD")}
											</span>
										</div>
										<StatusPill status={s.status} />
									</div>
									<p className="mt-1 text-xs text-[#9fb2cc]">
										Depuis {formatDate(s.startAt)}
										{s.renewsAt ? ` · Renouvelle le ${formatDate(s.renewsAt)}` : ""}
										{s.cancelledAt ? ` · Résilié le ${formatDate(s.cancelledAt)}` : ""}
									</p>

									<div className="mt-3 flex flex-wrap items-end gap-2 border-t border-[#eaf1fa] pt-3">
										<form action={modifySubscriptionAction} className="flex flex-wrap items-end gap-2">
											<input type="hidden" name="id" value={s.id} />
											<div>
												<label className="form-label text-[10px]">Cycle</label>
												<select name="cycle" defaultValue={s.cycle} className="input !py-1.5 !text-xs">
													{cycles.map((c) => <option key={c} value={c}>{cycleLabels[c]}</option>)}
												</select>
											</div>
											<div>
												<label className="form-label text-[10px]">Montant</label>
												<input name="amount" type="number" step="0.01" defaultValue={((s.amount ?? 0) / 100).toFixed(2)} className="input !py-1.5 !text-xs w-24" />
											</div>
											<div>
												<label className="form-label text-[10px]">Statut</label>
												<select name="status" defaultValue={s.status} className="input !py-1.5 !text-xs">
													{statuses.map((st) => <option key={st} value={st}>{st}</option>)}
												</select>
											</div>
											<div>
												<label className="form-label text-[10px]">Renouvelle</label>
												<input name="renewsAt" type="date" defaultValue={s.renewsAt ? new Date(s.renewsAt).toISOString().slice(0, 10) : ""} className="input !py-1.5 !text-xs" />
											</div>
											<button type="submit" className="rounded-full border border-[#cfe0f3] px-3 py-1.5 text-xs font-semibold text-[#1f63b6] hover:bg-[#eef4fc]">Modifier</button>
										</form>
										<form action={extendSubscriptionAction} className="flex items-end gap-1">
											<input type="hidden" name="id" value={s.id} />
											<div>
												<label className="form-label text-[10px]">Prolonger (mois)</label>
												<input name="months" type="number" min="1" defaultValue="1" className="input !py-1.5 !text-xs w-16" />
											</div>
											<button type="submit" className="rounded-full border border-[#cfe0f3] px-3 py-1.5 text-xs font-semibold text-[#127a56] hover:bg-[#e7f8f0]">Prolonger</button>
										</form>
										<form action={cancelSubscriptionAction} onSubmit={(e) => { if (!confirm("Résilier cet abonnement ?")) e.preventDefault(); }}>
											<input type="hidden" name="id" value={s.id} />
											<button type="submit" className="rounded-full border border-[#f6c4b8] px-3 py-1.5 text-xs font-semibold text-[#c0432c] hover:bg-[#ffece7]">Résilier</button>
										</form>
									</div>
								</div>
							))}
						</div>
					</AdminCard>
				))
			)}
		</div>
	);
}