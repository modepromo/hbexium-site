import Link from "next/link";
import { getAdminTickets } from "@/server/services/admin.service";
import { PageHeader, AdminCard, DataTable, Th, Td, Row, StatusPill, EmptyState } from "@/components/admin/admin-ui";
import { relativeTime } from "@/lib/format";

export const dynamic = "force-dynamic";

const priorityTone: Record<string, string> = {
	URGENT: "bg-[#ffe4df] text-[#c0432c]",
	HIGH: "bg-[#fff1ec] text-[#d0562f]",
	NORMAL: "bg-[#eef4fc] text-[#3a5f8b]",
	LOW: "bg-[#f0f2f6] text-[#6b7c92]",
};

export default async function Page() {
	const tickets = await getAdminTickets();
	const open = tickets.filter((t) => t.status === "OPEN" || t.status === "PENDING").length;

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Support"
				title="Tickets"
				description="Traitez les demandes clients : ouvrez un ticket pour répondre et suivre sa résolution."
				actions={
					<span className="inline-flex items-center gap-2 rounded-full border border-[#cfe0f3] bg-white/70 px-4 py-2 text-xs font-semibold text-[#1f63b6]">
						{open} en attente
					</span>
				}
			/>
			<AdminCard>
				{tickets.length === 0 ? (
					<EmptyState title="Aucun ticket" description="Les demandes de support des clients apparaîtront ici." />
				) : (
					<DataTable head={<><Th>Sujet</Th><Th>Client</Th><Th>Priorité</Th><Th>Réponses</Th><Th>Reçu</Th><Th>Statut</Th><Th>Action</Th></>}>
						{tickets.map((t) => (
							<Row key={t.id}>
								<Td className="font-semibold text-[#132b47]">{t.subject}</Td>
								<Td>{t.user?.name ?? t.user?.email ?? t.client?.user?.email ?? "—"}</Td>
								<Td>
									<span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${priorityTone[t.priority] ?? priorityTone.NORMAL}`}>
										{t.priority}
									</span>
								</Td>
								<Td className="text-[#6f8db1]">{t._count.replies}</Td>
								<Td className="text-[#6f8db1]">{relativeTime(t.createdAt)}</Td>
								<Td><StatusPill status={t.status} /></Td>
								<Td>
									<Link href={`/admin/tickets/${t.id}`} className="btn-primary !px-4 !py-2 text-xs">
										Ouvrir & traiter
									</Link>
								</Td>
							</Row>
						))}
					</DataTable>
				)}
			</AdminCard>
		</div>
	);
}
