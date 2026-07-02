import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { getInvoiceForAdmin } from "@/server/services/billing.service";
import { buildInvoicePdf } from "@/server/services/invoice-pdf.service";

export const dynamic = "force-dynamic";

export async function GET(
	_req: Request,
	{ params }: { params: Promise<{ id: string }> }
) {
	await requireAdmin();
	const { id } = await params;
	const invoice = await getInvoiceForAdmin(id);
	if (!invoice) {
		return NextResponse.json({ error: "Facture introuvable" }, { status: 404 });
	}

	const pdf = buildInvoicePdf({
		number: invoice.number,
		status: invoice.status,
		total: invoice.total,
		subtotal: invoice.subtotal,
		tax: invoice.tax,
		currency: invoice.currency,
		createdAt: invoice.createdAt,
		dueAt: invoice.dueAt,
		clientName: invoice.client?.user?.name ?? invoice.client?.user?.email ?? "",
		clientEmail: invoice.client?.user?.email ?? "",
		organizationName: invoice.client?.organizationName ?? null,
		items: invoice.items.map((it) => ({
			description: it.description,
			quantity: it.quantity,
			unitPrice: it.unitPrice,
			total: it.total,
		})),
	});

	return new NextResponse(new Uint8Array(pdf), {
		headers: {
			"Content-Type": "application/pdf",
			"Content-Disposition": `inline; filename="${invoice.number}.pdf"`,
			"Cache-Control": "no-store",
		},
	});
}
