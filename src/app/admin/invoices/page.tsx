import { getAdminInvoices } from "@/server/services/admin.service";
import { PageHeader, AdminCard, DataTable, Th, Td, Row, StatusPill, EmptyState } from "@/components/admin/admin-ui";
import { updateInvoiceStatusAction } from "@/app/admin/actions";
import { formatMoney, formatDate } from "@/lib/format";

const invoiceStatuses = ["DRAFT", "SENT", "PAID", "OVERDUE", "VOID"];

export default async function Page() {
	const invoices = await getAdminInvoices();

	return (
		<div className="grid gap-6">
			<PageHeader eyebrow="Commerce" title="Factures" description="Suivez le statut et l'encaissement des factures." />
			<AdminCard>
				{invoices.length === 0 ? (
					<EmptyState title="Aucune facture" description="Les factures émises apparaîtront ici." />
				) : (
					<DataTable head={<><Th>Numéro</Th><Th>Client</Th><Th>Montant</Th><Th>Échéance</Th><Th>Statut</Th><Th>Action</Th></>}>
						{invoices.map((i) => (
							<Row key={i.id}>
								<Td className="font-semibold text-[#132b47]">{i.number}</Td>
								<Td>{i.client?.user?.name ?? i.client?.user?.email ?? "—"}</Td>
								<Td>{formatMoney(i.total, "EUR")}</Td>
								<Td className="text-[#6f8db1]">{formatDate(i.dueAt)}</Td>
								<Td><StatusPill status={i.status} /></Td>
								<Td>
									<form action={updateInvoiceStatusAction} className="flex items-center gap-2">
										<input type="hidden" name="id" value={i.id} />
										<select name="status" defaultValue={i.status} className="input !py-2 !text-xs">
											{invoiceStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
										</select>
										<button type="submit" className="btn-ghost !px-3 !py-2 text-xs">OK</button>
									</form>
								</Td>
							</Row>
						))}
					</DataTable>
				)}
			</AdminCard>
		</div>
	);
}