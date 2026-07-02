import { prisma } from "@/lib/prisma";
import type { InvoiceStatus } from "@prisma/client";

/**
 * Couche de donnees du module Facturation (par client).
 * Toutes les lectures sont protegees : si la base est indisponible,
 * on renvoie des valeurs sures (listes vides / zeros).
 */

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
	try {
		return await fn();
	} catch {
		return fallback;
	}
}

export type BillingClientFilter = "all" | "outstanding" | "overdue" | "blacklisted" | "blocked";

export type BillingClientRow = {
	id: string;
	name: string;
	email: string;
	organizationName: string | null;
	blacklisted: boolean;
	servicesBlocked: boolean;
	paymentPromiseAt: Date | null;
	invoiceCount: number;
	outstanding: number;
	overdue: number;
	paidTotal: number;
	currency: string;
	billingHealth: "healthy" | "outstanding" | "overdue" | "blocked" | "blacklisted";
};

const PAGE_SIZE = 12;

export async function getBillingClients(opts: {
	q?: string;
	filter?: BillingClientFilter;
	page?: number;
}): Promise<{ rows: BillingClientRow[]; total: number; page: number; pageSize: number; pages: number }> {
	const q = (opts.q ?? "").trim();
	const filter = opts.filter ?? "all";
	const page = Math.max(1, opts.page ?? 1);

	const where: Record<string, unknown> = {};
	if (q) {
		where.OR = [
			{ organizationName: { contains: q } },
			{ user: { is: { name: { contains: q } } } },
			{ user: { is: { email: { contains: q } } } },
		];
	}
	if (filter === "blacklisted") where.blacklisted = true;
	if (filter === "blocked") where.servicesBlocked = true;

	const clients = await safe(
		() =>
			prisma.client.findMany({
				where,
				orderBy: { createdAt: "desc" },
				include: {
					user: true,
					invoices: { select: { status: true, total: true, currency: true } },
				},
			}),
		[] as Awaited<ReturnType<typeof clientsQuery>>
	);

	const mapped: BillingClientRow[] = clients.map((c) => {
		let outstanding = 0;
		let overdue = 0;
		let paidTotal = 0;
		let currency = "USD";
		for (const inv of c.invoices) {
			currency = inv.currency ?? currency;
			if (inv.status === "PAID") paidTotal += inv.total;
			else if (inv.status === "OVERDUE") {
				overdue += inv.total;
				outstanding += inv.total;
			} else if (inv.status === "SENT" || inv.status === "CORRECTION") {
				outstanding += inv.total;
			}
		}
		const health: BillingClientRow["billingHealth"] = c.blacklisted
			? "blacklisted"
			: c.servicesBlocked
				? "blocked"
				: overdue > 0
					? "overdue"
					: outstanding > 0
						? "outstanding"
						: "healthy";
		return {
			id: c.id,
			name: c.user?.name ?? c.user?.email ?? "Client",
			email: c.user?.email ?? "",
			organizationName: c.organizationName,
			blacklisted: c.blacklisted,
			servicesBlocked: c.servicesBlocked,
			paymentPromiseAt: c.paymentPromiseAt,
			invoiceCount: c.invoices.length,
			outstanding,
			overdue,
			paidTotal,
			currency,
			billingHealth: health,
		};
	});

	let filtered = mapped;
	if (filter === "outstanding") filtered = mapped.filter((r) => r.outstanding > 0);
	if (filter === "overdue") filtered = mapped.filter((r) => r.overdue > 0);

	const total = filtered.length;
	const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
	const start = (page - 1) * PAGE_SIZE;
	const rows = filtered.slice(start, start + PAGE_SIZE);

	return { rows, total, page, pageSize: PAGE_SIZE, pages };
}

// Helper de typage pour le fallback
function clientsQuery() {
	return prisma.client.findMany({
		include: { user: true, invoices: { select: { status: true, total: true, currency: true } } },
	});
}

// --------------------------------------------------------------------------
// Detail par client
// --------------------------------------------------------------------------

export type MonthBucket = {
	label: string;
	year: number;
	month: number;
	paid: number;
	open: number;
	overdue: number;
	correction: number;
	blacklisted: number;
	total: number;
};

export async function getClientBillingDetail(clientId: string) {
	const client = await safe(
		() =>
			prisma.client.findUnique({
				where: { id: clientId },
				include: {
					user: { include: { profile: true } },
					invoices: {
						orderBy: { createdAt: "desc" },
						include: { items: true, order: true },
					},
					subscriptions: { include: { product: true }, orderBy: { startAt: "desc" } },
					services: { orderBy: { id: "desc" } },
					benefits: { orderBy: { startAt: "desc" } },
					orders: {
						orderBy: { createdAt: "desc" },
						take: 20,
						include: { payments: true },
					},
				},
			}),
		null
	);

	if (!client) return null;

	// Paiements (via commandes)
	const payments = await safe(
		() =>
			prisma.payment.findMany({
				where: { order: { is: { clientId } } },
				orderBy: { createdAt: "desc" },
				include: { order: { include: { invoice: true } } },
			}),
		[]
	);

	// Correspondances / notifications de facturation
	const notifications = client.user
		? await safe(
				() =>
					prisma.notification.findMany({
						where: { userId: client.user.id },
						orderBy: { createdAt: "desc" },
						take: 40,
					}),
				[]
			)
		: [];

	// Journal d'audit lie aux factures du client
	const auditLogs = await safe(
		() =>
			prisma.auditLog.findMany({
				where: {
					entity: { in: ["invoice", "client-billing", "payment"] },
					entityId: { in: [clientId, ...client.invoices.map((i) => i.id)] },
				},
				orderBy: { createdAt: "desc" },
				take: 40,
			}),
		[]
	);

	const buckets = buildMonthlyBuckets(client.invoices, client.blacklisted);

	const totals = {
		outstanding: client.invoices
			.filter((i) => i.status === "SENT" || i.status === "OVERDUE" || i.status === "CORRECTION")
			.reduce((s, i) => s + i.total, 0),
		overdue: client.invoices.filter((i) => i.status === "OVERDUE").reduce((s, i) => s + i.total, 0),
		paid: client.invoices.filter((i) => i.status === "PAID").reduce((s, i) => s + i.total, 0),
		invoiceCount: client.invoices.length,
	};

	return { client, payments, notifications, auditLogs, buckets, totals };
}

export function buildMonthlyBuckets(
	invoices: { status: InvoiceStatus; total: number; createdAt: Date }[],
	blacklisted: boolean
): MonthBucket[] {
	const now = new Date();
	const buckets: MonthBucket[] = [];
	for (let i = 11; i >= 0; i--) {
		const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
		buckets.push({
			label: d.toLocaleDateString("fr-FR", { month: "short" }),
			year: d.getFullYear(),
			month: d.getMonth(),
			paid: 0,
			open: 0,
			overdue: 0,
			correction: 0,
			blacklisted: 0,
			total: 0,
		});
	}
	for (const inv of invoices) {
		const created = new Date(inv.createdAt);
		const b = buckets.find(
			(x) => x.year === created.getFullYear() && x.month === created.getMonth()
		);
		if (!b) continue;
		if (blacklisted && inv.status !== "PAID") {
			b.blacklisted += inv.total;
		} else if (inv.status === "PAID") {
			b.paid += inv.total;
		} else if (inv.status === "OVERDUE") {
			b.overdue += inv.total;
		} else if (inv.status === "CORRECTION") {
			b.correction += inv.total;
		} else if (inv.status === "SENT" || inv.status === "DRAFT") {
			b.open += inv.total;
		}
		b.total += inv.total;
	}
	return buckets;
}

// --------------------------------------------------------------------------
// Une facture (pour edition / PDF)
// --------------------------------------------------------------------------

export const getInvoiceForAdmin = (invoiceId: string) =>
	safe(
		() =>
			prisma.invoice.findUnique({
				where: { id: invoiceId },
				include: {
					items: true,
					order: true,
					client: { include: { user: { include: { profile: true } } } },
				},
			}),
		null
	);
