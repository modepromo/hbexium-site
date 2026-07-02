import { getAdminHosting, getClientOptions } from "@/server/services/admin.service";
import { isSpanelConfigured } from "@/server/services/spanel.service";
import { PageHeader, AdminCard, DataTable, Th, Td, Row, StatusPill, EmptyState } from "@/components/admin/admin-ui";
import {
	provisionClientHostingAction,
	retryHostingProvisionAction,
	setHostingStatusAction,
} from "@/app/admin/billing-actions";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Page() {
	const [accounts, clients] = await Promise.all([getAdminHosting(), getClientOptions()]);
	const spanelReady = isSpanelConfigured();

	return (
		<div className="grid gap-6">
			<PageHeader eyebrow="Catalogue" title="Hébergements" description="Provisioning automatique après paiement, avec finalisation ou activation manuelle." />

			<div className={`rounded-2xl border px-5 py-3 text-sm font-medium ${spanelReady ? "border-[#b8ecd6] bg-[#e7f8f0] text-[#127a56]" : "border-[#f4d99a] bg-[#fff8ec] text-[#9a6a10]"}`}>
				{spanelReady
					? "SPanel configuré : les comptes sont créés automatiquement après paiement."
					: "SPanel non configuré (plan revendeur non souscrit). Les comptes restent en attente — vous pouvez les activer manuellement une fois le compte créé côté SPanel."}
			</div>

			<AdminCard>
				<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Créer / activer un hébergement manuellement</h2>
				<p className="mt-1 text-sm text-[#6f8db1]">Provisionne un compte pour un client (utile si le processus automatique n'a pas abouti).</p>
				<form action={provisionClientHostingAction} className="mt-4 grid gap-3 sm:grid-cols-4">
					<div className="sm:col-span-2">
						<label className="form-label">Client</label>
						<select name="clientId" required className="input !py-2 !text-sm">
							<option value="">Sélectionner…</option>
							{clients.map((c) => <option key={c.id} value={c.id}>{c.user?.name ?? c.user?.email}</option>)}
						</select>
					</div>
					<div>
						<label className="form-label">Domaine</label>
						<input name="domain" placeholder="exemple.com" className="input !py-2 !text-sm" required />
					</div>
					<div>
						<label className="form-label">Plan</label>
						<input name="plan" defaultValue="default" className="input !py-2 !text-sm" />
					</div>
					<div className="sm:col-span-4">
						<button type="submit" className="btn-primary text-sm">Provisionner l'hébergement</button>
					</div>
				</form>
			</AdminCard>

			<AdminCard>
				{accounts.length === 0 ? (
					<EmptyState title="Aucun hébergement" description="Provisionnez un hébergement ci-dessus ou depuis une commande." actionHref="/admin/orders" actionLabel="Voir les commandes" />
				) : (
					<DataTable head={<><Th>Domaine</Th><Th>Client</Th><Th>Utilisateur</Th><Th>Créé</Th><Th>Statut</Th><Th>Actions</Th></>} minWidth={860}>
						{accounts.map((h) => (
							<Row key={h.id}>
								<Td className="font-semibold text-[#132b47]">{h.domain}</Td>
								<Td>{h.client?.user?.name ?? h.client?.user?.email ?? "—"}</Td>
								<Td className="text-[#6f8db1]">{h.username}</Td>
								<Td className="text-[#6f8db1]">{formatDate(h.createdAt)}</Td>
								<Td><StatusPill status={h.status} /></Td>
								<Td>
									<div className="inline-flex flex-wrap gap-2">
										{h.status === "ACTIVE" && (
											<>
												<a href={`/api/hosting/${h.id}/sso`} className="rounded-full border border-[#cfe0f3] px-3 py-1.5 text-xs font-semibold text-[#1f63b6] hover:bg-[#eef4fc]">Ouvrir</a>
												<form action={setHostingStatusAction}>
													<input type="hidden" name="id" value={h.id} />
													<input type="hidden" name="status" value="SUSPENDED" />
													<button type="submit" className="rounded-full border border-[#f6c4b8] px-3 py-1.5 text-xs font-semibold text-[#c0432c] hover:bg-[#ffece7]">Suspendre</button>
												</form>
											</>
										)}
										{h.status === "SUSPENDED" && (
											<form action={setHostingStatusAction}>
												<input type="hidden" name="id" value={h.id} />
												<input type="hidden" name="status" value="ACTIVE" />
												<button type="submit" className="rounded-full border border-[#b8ecd6] px-3 py-1.5 text-xs font-semibold text-[#127a56] hover:bg-[#e7f8f0]">Réactiver</button>
											</form>
										)}
										{(h.status === "PENDING" || h.status === "FAILED" || h.status === "PROVISIONING") && (
											<>
												<form action={retryHostingProvisionAction}>
													<input type="hidden" name="id" value={h.id} />
													<button type="submit" className="rounded-full border border-[#cfe0f3] px-3 py-1.5 text-xs font-semibold text-[#1f63b6] hover:bg-[#eef4fc]">Réessayer</button>
												</form>
												<form action={setHostingStatusAction}>
													<input type="hidden" name="id" value={h.id} />
													<input type="hidden" name="status" value="ACTIVE" />
													<button type="submit" className="rounded-full border border-[#b8ecd6] px-3 py-1.5 text-xs font-semibold text-[#127a56] hover:bg-[#e7f8f0]">Activer manuellement</button>
												</form>
											</>
										)}
									</div>
									{h.lastError && <p className="mt-1 max-w-[220px] truncate text-[10px] text-[#c0432c]" title={h.lastError}>{h.lastError}</p>}
								</Td>
							</Row>
						))}
					</DataTable>
				)}
			</AdminCard>
		</div>
	);
}