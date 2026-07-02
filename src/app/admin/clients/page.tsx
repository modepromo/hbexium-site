import Link from "next/link";
import { getAdminClients } from "@/server/services/admin.service";
import { PageHeader, AdminCard, EmptyState } from "@/components/admin/admin-ui";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Page() {
	const clients = await getAdminClients();

	return (
		<div className="grid gap-6">
			<PageHeader eyebrow="Clients" title="Clients" description="Ouvrez le dossier d'un client pour consulter et gérer son compte." />
			{clients.length === 0 ? (
				<AdminCard><EmptyState title="Aucun client" description="Les clients enregistrés apparaîtront ici." /></AdminCard>
			) : (
				<div className="grid gap-3">
					{clients.map((c) => (
						<AdminCard key={c.id}>
							<div className="flex flex-wrap items-center justify-between gap-3">
								<div className="min-w-0">
									<strong className="text-sm text-[#132b47]">{c.user?.name ?? c.user?.email ?? "Client"}</strong>
									<p className="text-xs text-[#6f8db1]">
										{c.user?.email} · Membre depuis {formatDate(c.createdAt)}
										{c.organizationName ? ` · ${c.organizationName}` : ""}
									</p>
								</div>
								<div className="flex items-center gap-4">
									<div className="flex gap-4 text-xs text-[#6f8db1]">
										<span>{c._count.orders} cmd</span>
										<span>{c._count.invoices} fact.</span>
										<span>{c._count.services} svc</span>
									</div>
									<Link href={`/admin/clients/${c.id}`} className="btn-primary !px-4 !py-2 text-xs">
										Consulter le dossier
									</Link>
								</div>
							</div>
						</AdminCard>
					))}
				</div>
			)}
		</div>
	);
}