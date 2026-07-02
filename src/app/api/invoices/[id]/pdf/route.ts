import { auth } from "@/lib/auth";
import { fail } from "@/lib/api-response";
import { captureError, logEvent } from "@/lib/monitoring";
import { prisma } from "@/lib/prisma";
import { canAccessAdmin } from "@/lib/rbac";
import { buildSimpleInvoicePdf } from "@/server/services/invoice-pdf.service";

export async function GET(_: Request, { params }: { params: { id: string } }) {
	const session = await auth();

	if (!session?.user?.id) {
		return fail("Authentication required", 401, "UNAUTHORIZED");
	}

	try {
		const invoice = await prisma.invoice.findUnique({
			where: { id: params.id },
			select: {
				id: true,
				number: true,
				total: true,
				client: {
					select: {
						userId: true,
					},
				},
			},
		});

		if (!invoice) {
			return fail("Invoice not found", 404, "NOT_FOUND");
		}

		const isOwner = invoice.client.userId === session.user.id;
		const canReadAnyInvoice = canAccessAdmin(session.user.role);

		if (!isOwner && !canReadAnyInvoice) {
			logEvent("invoice_pdf_access_denied", {
				actorId: session.user.id,
				invoiceId: params.id,
			});
			return fail("Invoice not found", 404, "NOT_FOUND");
		}

		const pdf = buildSimpleInvoicePdf({
			number: invoice.number,
			total: invoice.total,
			currency: "USD",
		});

		return new Response(pdf, {
			headers: {
				"Content-Type": "application/pdf",
				"Content-Disposition": `inline; filename="${invoice.number}.pdf"`,
			},
		});
	} catch (error) {
		captureError(error, {
			route: "api/invoices/[id]/pdf",
			invoiceId: params.id,
			actorId: session.user.id,
		});
		return fail("Unable to generate invoice PDF", 500, "INVOICE_PDF_ERROR");
	}
}