import Link from "next/link";
import { getServicesData } from "@/server/services/client-portal.service";
import { PageHeader, PortalCard, StatusPill, StatTile, EmptyState } from "@/components/client/portal-ui";
import { formatDate } from "@/lib/format";

const cycleLabels: Record<string, string> = {
	MONTHLY: "Mensuel",
	YEARLY: "Annuel",
	ONE_TIME: "Paiement unique",
};

export default async function Page() {
	const data = await getServicesData();
	if (!data) return null;

	const { activeServices, subscriptions, hostingAccounts } = data;
	const activeCount = activeServices.filter((s) => s.status === "active").length;
	const nextRenewal = [...activeServices]
		.filter((s) => s.renewsAt)
		.sort((a, b) => new Date(a.renewsAt!).getTime() - new Date(b.renewsAt!).getTime())[0];

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Services & abonnements"
				title="Vos services actifs"
				description="Services, abonnements et renouvellements regroupés dans un espace unique."
				actions={<Link href="/pricing" className="btn-primary">Ajouter un service</Link>}
			/>

			<div className="grid gap-4 sm:grid-cols-3">
				<StatTile label="Services actifs" value={activeCount} tone="green" />
				<StatTile label="Abonnements" value={subscriptions.length} tone="blue" />
				<StatTile
					label="Prochain renouvellement"
					value={nextRenewal ? formatDate(nextRenewal.renewsAt) : "—"}
					tone="amber"
				/>
			</div>

			<PortalCard>
				<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Services provisionnés</h2>
				<div className="mt-4">
					{activeServices.length === 0 ? (
						<EmptyState
							title="Aucun service actif"
							description="Souscrivez à un plan pour activer votre premier service géré."
							actionHref="/pricing"
							actionLabel="Voir les plans"
						/>
					) : (
						<div className="grid gap-3 md:grid-cols-2">
							{activeServices.map((service) => (
								<div key={service.id} className="rounded-2xl border border-[#e0ebf8] bg-white/70 p-4">
									<div className="flex items-start justify-between gap-3">
										<div className="min-w-0">
											<strong className="block truncate text-sm text-[#132b47]">{service.name}</strong>
											<span className="text-xs uppercase tracking-[0.08em] text-[#7191b6]">{service.type}</span>
										</div>
										<StatusPill status={service.status} />
									</div>
									{service.domain && (
										<p className="mt-3 truncate text-sm text-[#3a5f8b]">{service.domain}</p>
									)}
									<div className="mt-3 flex items-center justify-between text-xs text-[#6f8db1]">
										<span>Renouvellement</span>
										<span className="font-semibold text-[#3a5f8b]">{formatDate(service.renewsAt)}</span>
									</div>
								</div>
							))}
						</div>
					)}
				</div>
			</PortalCard>

			<PortalCard>
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div>
						<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Hébergements & SPanel</h2>
						<p className="mt-1 text-sm text-[#6f8db1]">Accédez à votre panneau d'hébergement en un clic, sans ressaisir vos identifiants.</p>
					</div>
				</div>
				<div className="mt-4">
					{hostingAccounts.length === 0 ? (
						<EmptyState
							title="Aucun hébergement"
							description="Souscrivez à une offre d'hébergement pour obtenir votre espace SPanel géré."
							actionHref="/web-hosting"
							actionLabel="Voir les offres"
						/>
					) : (
						<div className="grid gap-3 md:grid-cols-2">
							{hostingAccounts.map((h) => {
								const ready = h.status === "ACTIVE";
								return (
									<div key={h.id} className="rounded-2xl border border-[#e0ebf8] bg-white/70 p-4">
										<div className="flex items-start justify-between gap-3">
											<div className="min-w-0">
												<strong className="block truncate text-sm text-[#132b47]">{h.domain}</strong>
												<span className="text-xs text-[#7191b6]">Utilisateur : {h.username}</span>
											</div>
											<StatusPill status={h.status} />
										</div>
										<div className="mt-4 flex flex-wrap items-center gap-2">
											{ready ? (
												<a href={`/api/hosting/${h.id}/sso`} className="btn-primary text-sm">
													Ouvrir mon SPanel
												</a>
											) : (
												<span className="rounded-full border border-[#e0ebf8] bg-white px-4 py-2 text-xs font-semibold text-[#7191b6]">
													{h.status === "PENDING"
														? "Activation prochaine (plan revendeur)"
														: h.status === "PROVISIONING"
															? "Préparation en cours…"
															: h.status === "FAILED"
																? "Échec — notre équipe intervient"
																: h.status}
												</span>
											)}
										</div>
									</div>
								);
							})}
						</div>
					)}
				</div>
			</PortalCard>

			<PortalCard>
				<h2 className="font-[var(--font-display)] text-lg font-semibold text-[#132b47]">Abonnements récurrents</h2>
				<div className="mt-4">
					{subscriptions.length === 0 ? (
						<p className="rounded-2xl border border-dashed border-[#cfe0f3] px-4 py-8 text-center text-sm text-[#6f8db1]">
							Aucun abonnement récurrent.
						</p>
					) : (
						<div className="overflow-x-auto">
							<table className="w-full min-w-[560px] border-collapse text-sm">
								<thead>
									<tr className="text-left text-xs uppercase tracking-[0.08em] text-[#7191b6]">
										<th className="pb-3 pr-4 font-semibold">Produit</th>
										<th className="pb-3 pr-4 font-semibold">Cycle</th>
										<th className="pb-3 pr-4 font-semibold">Depuis</th>
										<th className="pb-3 pr-4 font-semibold">Renouvelle</th>
										<th className="pb-3 font-semibold">Statut</th>
									</tr>
								</thead>
								<tbody>
									{subscriptions.map((sub) => (
										<tr key={sub.id} className="border-t border-[#eaf1fa]">
											<td className="py-3 pr-4 font-semibold text-[#132b47]">{sub.product?.name ?? "Produit"}</td>
											<td className="py-3 pr-4 text-[#3a5f8b]">{cycleLabels[sub.cycle] ?? sub.cycle}</td>
											<td className="py-3 pr-4 text-[#6f8db1]">{formatDate(sub.startAt)}</td>
											<td className="py-3 pr-4 text-[#6f8db1]">{formatDate(sub.renewsAt)}</td>
											<td className="py-3"><StatusPill status={sub.status} /></td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					)}
				</div>
			</PortalCard>
		</div>
	);
}