/**
 * Generateur de PDF de facture (sans dependance externe).
 * Produit un PDF 1 page lisible avec l'entete HBexium, les coordonnees
 * client, le detail des lignes et les totaux.
 */

type InvoiceItem = { description: string; quantity: number; unitPrice: number; total: number };
type InvoiceData = {
	number: string;
	status: string;
	total: number;
	subtotal?: number;
	tax?: number;
	currency: string;
	createdAt?: Date | string | null;
	dueAt?: Date | string | null;
	clientName?: string;
	clientEmail?: string;
	organizationName?: string | null;
	items?: InvoiceItem[];
};

function esc(s: string) {
	return s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function money(cents: number, currency: string) {
	return `${(cents / 100).toFixed(2)} ${currency}`;
}

function fmtDate(d?: Date | string | null) {
	if (!d) return "-";
	const date = typeof d === "string" ? new Date(d) : d;
	if (Number.isNaN(date.getTime())) return "-";
	return date.toLocaleDateString("fr-FR");
}

type Line = { text: string; size: number; dy: number };

function buildTextStream(lines: Line[]): string {
	let y = 780;
	const out: string[] = ["BT"];
	for (const l of lines) {
		y -= l.dy;
		out.push(`/F1 ${l.size} Tf 1 0 0 1 50 ${y} Tm (${esc(l.text)}) Tj`);
	}
	out.push("ET");
	return out.join("\n");
}

export function buildInvoicePdf(invoice: InvoiceData): Buffer {
	const lines: Line[] = [];
	lines.push({ text: "HBexium Consulting", size: 20, dy: 0 });
	lines.push({ text: "Facture", size: 14, dy: 28 });
	lines.push({ text: `N ${invoice.number}`, size: 11, dy: 20 });
	lines.push({ text: `Statut : ${invoice.status}`, size: 11, dy: 16 });
	lines.push({ text: `Date : ${fmtDate(invoice.createdAt)}   Echeance : ${fmtDate(invoice.dueAt)}`, size: 11, dy: 16 });
	lines.push({ text: "", size: 11, dy: 10 });
	if (invoice.clientName) lines.push({ text: `Client : ${invoice.clientName}`, size: 11, dy: 18 });
	if (invoice.organizationName) lines.push({ text: `Organisation : ${invoice.organizationName}`, size: 11, dy: 16 });
	if (invoice.clientEmail) lines.push({ text: `Email : ${invoice.clientEmail}`, size: 11, dy: 16 });
	lines.push({ text: "", size: 11, dy: 12 });
	lines.push({ text: "Description                         Qte     PU          Total", size: 10, dy: 18 });
	for (const it of invoice.items ?? []) {
		const desc = it.description.slice(0, 34).padEnd(34, " ");
		const qty = String(it.quantity).padStart(3, " ");
		const pu = money(it.unitPrice, invoice.currency).padStart(11, " ");
		const tot = money(it.total, invoice.currency).padStart(11, " ");
		lines.push({ text: `${desc} ${qty}  ${pu}  ${tot}`, size: 10, dy: 15 });
	}
	lines.push({ text: "", size: 11, dy: 10 });
	if (invoice.subtotal != null) lines.push({ text: `Sous-total : ${money(invoice.subtotal, invoice.currency)}`, size: 11, dy: 16 });
	if (invoice.tax) lines.push({ text: `TVA : ${money(invoice.tax, invoice.currency)}`, size: 11, dy: 16 });
	lines.push({ text: `TOTAL : ${money(invoice.total, invoice.currency)}`, size: 13, dy: 20 });
	lines.push({ text: "", size: 11, dy: 20 });
	lines.push({ text: "Merci de votre confiance.", size: 10, dy: 16 });

	const stream = buildTextStream(lines);
	const pdf = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj
4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
5 0 obj << /Length ${stream.length} >> stream
${stream}
endstream endobj
trailer << /Root 1 0 R >>
%%EOF`;
	return Buffer.from(pdf, "utf8");
}

// Compat : ancien nom conserve
export function buildSimpleInvoicePdf(invoice: { number: string; total: number; currency: string }): Buffer {
	return buildInvoicePdf({ ...invoice, status: "", items: [] });
}
