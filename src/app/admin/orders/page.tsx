import { getAdminOrders } from "@/server/services/admin.service";
import { PageHeader, AdminCard, StatusPill, EmptyState } from "@/components/admin/admin-ui";
import { updateOrderStatusAction, provisionOrderHostingAction } from "@/app/admin/actions";
import { formatMoney, formatDate } from "@/lib/format";

const orderStatuses = [
	"DRAFT", "PENDING", "PAID", "PROVISIONING", "ACTIVE", "SUSPENDED", "CANCELLED", "REFUNDED",
];

export default async function Page() {
	const orders = await getAdminOrders();

	return (
		<div className="grid gap-6">
			<PageHeader eyebrow="Commerce" title="Commandes" description="Suivez, mettez à jour et provisionnez les commandes clients." />

			{orders.length === 0 ? (
				<AdminCard>
					<EmptyState title="Aucune commande" description="Les commandes clients apparaîtront ici." />
				</AdminCard>
			) : (
				<div className="grid gap-4">
					{orders.map((o) => (
						<AdminCard key={o.id}>
							<div className="flex flex-wrap items-start justify-between gap-4">
								<div className="min-w-0">
									<div className="flex items-center gap-2">
										<strong className="text-sm text-[#132b47]">{o.client?.user?.name ?? o.client?.user?.email ?? "Client"}</strong>
										<StatusPill status={o.status} />
									</div>
									<p className="mt-1 text-xs text-[#6f8db1]">
										#{o.id.slice(0, 8)} · {formatDate(o.createdAt)} · {o.items.length} article(s)
									</p>
									<p className="mt-2 text-sm text-[#3a5f8b]">
										{o.items.map((it) => it.product?.name).filter(Boolean).join(", ") || "—"}
									</p>
								</div>
								<div className="text-right">
									<span className="font-[var(--font-display)] text-xl font-bold text-[#0f2743]">
										{formatMoney(o.total, o.currency)}
									</span>
								</div>
							</div>

							<div className="mt-4 grid gap-3 border-t border-[#eaf1fa] pt-4 md:grid-cols-2">
								<form action={updateOrderStatusAction} className="flex items-end gap-2">
									<input type="hidden" name="id" value={o.id} />
									<div className="flex-1">
										<label className="form-label" htmlFor={`st-${o.id}`}>Statut</label>
										<select id={`st-${o.id}`} name="status" defaultValue={o.status} className="input">
											{orderStatuses.map((s) => (
												<option key={s} value={s}>{s}</option>
											))}
										</select>
									</div>
									<button type="submit" className="btn-ghost text-sm">Appliquer</button>
								</form>

								<form action={provisionOrderHostingAction} className="flex items-end gap-2">
									<input type="hidden" name="orderId" value={o.id} />
									<div className="flex-1">
										<label className="form-label" htmlFor={`dom-${o.id}`}>Provisionner un hébergement</label>
										<input id={`dom-${o.id}`} name="domain" placeholder="domaine.com" className="input" />
									</div>
									<input type="hidden" name="plan" value="default" />
									<button type="submit" className="btn-primary text-sm">Créer SPanel</button>
								</form>
							</div>
						</AdminCard>
					))}
				</div>
			)}
		</div>
	);
}