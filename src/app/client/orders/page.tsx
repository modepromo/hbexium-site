import Link from "next/link";
import { getOrdersData } from "@/server/services/client-portal.service";
import { PageHeader } from "@/components/client/portal-ui";
import { OrdersView, type OrderRow } from "@/components/client/orders-view";

export default async function Page() {
	const data = await getOrdersData();
	if (!data) return null;

	const rows: OrderRow[] = data.orders.map((order) => ({
		id: order.id,
		status: order.status,
		total: order.total,
		currency: order.currency,
		createdAt: order.createdAt.toISOString(),
		items: order.items.map((it) => ({
			name: it.product?.name ?? "Produit",
			quantity: it.quantity,
		})),
		hasInvoice: Boolean(order.invoice),
		paid: order.payments.some((p) => p.status === "PAID"),
	}));

	return (
		<div className="grid gap-6">
			<PageHeader
				eyebrow="Commandes"
				title="Historique des commandes"
				description="Suivez, filtrez et retrouvez toutes vos commandes par statut."
				actions={<Link href="/pricing" className="btn-primary">Nouvelle commande</Link>}
			/>
			<OrdersView orders={rows} />
		</div>
	);
}