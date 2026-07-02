import { getBillingData } from "@/server/services/client-portal.service";
import { PageHeader } from "@/components/client/portal-ui";
import { BillingView, type InvoiceRow, type PaymentRow } from "@/components/client/billing-view";
import { formatMonth } from "@/lib/format";

export default async function Page() {
	const data = await getBillingData();
	if (!data) return null;

	const invoices: InvoiceRow[] = data.invoices.map((inv) => {
		const d = inv.createdAt;
		const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
		return {
			id: inv.id,
			number: inv.number,
			status: inv.status,
			total: inv.total,
			createdAt: inv.createdAt.toISOString(),
			dueAt: inv.dueAt ? inv.dueAt.toISOString() : null,
			paidAt: inv.paidAt ? inv.paidAt.toISOString() : null,
			monthKey,
			monthLabel: formatMonth(inv.createdAt),
		};
	});

	const payments: PaymentRow[] = data.payments.map((p) => ({
		id: p.id,
		provider: p.provider,
		status: p.status,
		amount: p.amount,
		currency: p.currency,
		reference: p.reference ?? null,
		createdAt: p.createdAt.toISOString(),
	}));

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Facturation"
				title="Comptabilité & factures"
				description="Vos factures et paiements réunis : filtrez par statut (payée, ouverte, échue) et par mois."
			/>
			<BillingView invoices={invoices} payments={payments} />
		</div>
	);
}