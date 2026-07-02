import { prisma } from "@/lib/prisma";

/**
 * Couche de donnees de l'admin.
 * Toutes les fonctions sont protegees : si la base est indisponible,
 * elles renvoient des valeurs par defaut sures (listes vides / zeros).
 */

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
	try {
		return await fn();
	} catch {
		return fallback;
	}
}

// --------------------------------------------------------------------------
// Dashboard
// --------------------------------------------------------------------------

export async function getAdminDashboard() {
	const now = new Date();
	const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

	const [
		users,
		clients,
		orders,
		pendingOrders,
		products,
		openTickets,
		paidThisMonth,
		outstanding,
		recentOrders,
		recentTickets,
		recentUsers,
	] = await Promise.all([
		safe(() => prisma.user.count(), 0),
		safe(() => prisma.client.count(), 0),
		safe(() => prisma.order.count(), 0),
		safe(
			() =>
				prisma.order.count({
					where: { status: { in: ["PENDING", "PROVISIONING", "PAID"] } },
				}),
			0
		),
		safe(() => prisma.product.count(), 0),
		safe(
			() => prisma.ticket.count({ where: { status: { in: ["OPEN", "PENDING"] } } }),
			0
		),
		safe(
			() =>
				prisma.invoice.findMany({
					where: { status: "PAID", paidAt: { gte: startOfMonth } },
				}),
			[] as { total: number }[]
		),
		safe(
			() =>
				prisma.invoice.findMany({
					where: { status: { in: ["SENT", "OVERDUE"] } },
				}),
			[] as { total: number }[]
		),
		safe(
			() =>
				prisma.order.findMany({
					orderBy: { createdAt: "desc" },
					take: 6,
					include: { client: { include: { user: true } } },
				}),
			[]
		),
		safe(
			() =>
				prisma.ticket.findMany({
					orderBy: { createdAt: "desc" },
					take: 6,
					include: { user: true },
				}),
			[]
		),
		safe(
			() => prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
			[]
		),
	]);

	return {
		stats: {
			users,
			clients,
			orders,
			pendingOrders,
			products,
			openTickets,
			revenueThisMonth: paidThisMonth.reduce((s, i) => s + i.total, 0),
			outstandingAmount: outstanding.reduce((s, i) => s + i.total, 0),
		},
		recentOrders,
		recentTickets,
		recentUsers,
	};
}

// --------------------------------------------------------------------------
// Modules (listes)
// --------------------------------------------------------------------------

export const getAdminUsers = () =>
	safe(
		() =>
			prisma.user.findMany({
				orderBy: { createdAt: "desc" },
				include: { client: true, profile: true },
			}),
		[]
	);

export const getAdminClients = () =>
	safe(
		() =>
			prisma.client.findMany({
				orderBy: { createdAt: "desc" },
				include: {
					user: true,
					_count: { select: { orders: true, invoices: true, services: true } },
				},
			}),
		[]
	);

export const getAdminOrders = () =>
	safe(
		() =>
			prisma.order.findMany({
				orderBy: { createdAt: "desc" },
				include: {
					client: { include: { user: true } },
					items: { include: { product: true } },
					invoice: true,
				},
			}),
		[]
	);

export const getAdminProducts = () =>
	safe(
		() =>
			prisma.product.findMany({
				orderBy: { createdAt: "desc" },
				include: { prices: true, _count: { select: { subscriptions: true } } },
			}),
		[]
	);

export const getAdminServices = () =>
	safe(
		() =>
			prisma.service.findMany({
				orderBy: { createdAt: "desc" },
				include: { product: true },
			}),
		[]
	);

export const getAdminHosting = () =>
	safe(
		() =>
			prisma.hostingAccount.findMany({
				orderBy: { createdAt: "desc" },
				include: { client: { include: { user: true } } },
			}),
		[]
	);

export const getAdminInvoices = () =>
	safe(
		() =>
			prisma.invoice.findMany({
				orderBy: { createdAt: "desc" },
				include: { client: { include: { user: true } } },
			}),
		[]
	);

export const getAdminSubscriptions = () =>
	safe(
		() =>
			prisma.subscription.findMany({
				orderBy: { startAt: "desc" },
				include: { client: { include: { user: true } }, product: true },
			}),
		[]
	);

export const getAdminCoupons = () =>
	safe(
		() =>
			prisma.coupon.findMany({
				orderBy: { code: "asc" },
				include: { product: true, _count: { select: { orders: true } } },
			}),
		[]
	);

/** Liste legere des produits (pour les selecteurs : coupons, promotions…). */
export const getProductOptions = () =>
	safe(
		() =>
			prisma.product.findMany({
				where: { active: true },
				orderBy: { name: "asc" },
				select: { id: true, name: true },
			}),
		[]
	);

export const getAdminArticles = () =>
	safe(
		() =>
			prisma.article.findMany({
				orderBy: { createdAt: "desc" },
				include: { category: true, _count: { select: { comments: true } } },
			}),
		[]
	);

export const getAdminCategories = () =>
	safe(
		() =>
			prisma.category.findMany({
				orderBy: { name: "asc" },
				include: { _count: { select: { articles: true } } },
			}),
		[]
	);

export const getAdminFaqs = () =>
	safe(
		() =>
			prisma.fAQ.findMany({
				orderBy: { order: "asc" },
				include: { service: true },
			}),
		[]
	);

export const getAdminTestimonials = () =>
	safe(() => prisma.testimonial.findMany({ orderBy: { name: "asc" } }), []);

export const getAdminPartners = () =>
	safe(() => prisma.partner.findMany({ orderBy: { name: "asc" } }), []);

export const getAdminComments = () =>
	safe(
		() =>
			prisma.comment.findMany({
				orderBy: { createdAt: "desc" },
				include: { article: true },
			}),
		[]
	);

export async function getAdminSettings() {
	const rows = await safe(() => prisma.setting.findMany(), []);
	const map: Record<string, unknown> = {};
	for (const row of rows) map[row.key] = row.value;
	return map;
}

// --------------------------------------------------------------------------
// Tickets (support)
// --------------------------------------------------------------------------

export const getAdminTickets = () =>
	safe(
		() =>
			prisma.ticket.findMany({
				orderBy: [{ status: "asc" }, { createdAt: "desc" }],
				include: {
					user: true,
					client: { include: { user: true } },
					_count: { select: { replies: true } },
				},
			}),
		[]
	);

export const getAdminTicket = (id: string) =>
	safe(
		() =>
			prisma.ticket.findUnique({
				where: { id },
				include: {
					user: { include: { profile: true } },
					client: { include: { user: true } },
					replies: { orderBy: { createdAt: "asc" } },
				},
			}),
		null
	);

// --------------------------------------------------------------------------
// Benefits (avantages clients existants)
// --------------------------------------------------------------------------

export const getAdminBenefits = () =>
	safe(
		() =>
			prisma.benefit.findMany({
				orderBy: [{ active: "desc" }, { startAt: "desc" }],
				include: { client: { include: { user: true } } },
			}),
		[]
	);

// --------------------------------------------------------------------------
// Detail client (dossier)
// --------------------------------------------------------------------------

export const getAdminClientDetail = (id: string) =>
	safe(
		() =>
			prisma.client.findUnique({
				where: { id },
				include: {
					user: { include: { profile: true } },
					orders: {
						orderBy: { createdAt: "desc" },
						take: 20,
						include: { items: { include: { product: true } }, invoice: true },
					},
					invoices: { orderBy: { createdAt: "desc" }, take: 20 },
					subscriptions: { include: { product: true }, orderBy: { startAt: "desc" } },
					services: { orderBy: { id: "desc" } },
					hostingAccounts: { orderBy: { createdAt: "desc" } },
					tickets: { orderBy: { createdAt: "desc" }, take: 10 },
					benefits: { orderBy: { startAt: "desc" } },
					_count: { select: { orders: true, invoices: true, services: true, tickets: true } },
				},
			}),
		null
	);

export const getAdminUserDetail = (id: string) =>
	safe(
		() =>
			prisma.user.findUnique({
				where: { id },
				include: {
					profile: true,
					client: {
						include: {
							_count: { select: { orders: true, invoices: true, services: true } },
						},
					},
					tickets: { orderBy: { createdAt: "desc" }, take: 10 },
					notifications: { orderBy: { createdAt: "desc" }, take: 10 },
					auditLogs: { orderBy: { createdAt: "desc" }, take: 15 },
				},
			}),
		null
	);

/** Liste legere des clients (pour selecteurs : factures, benefits…). */
export const getClientOptions = () =>
	safe(
		() =>
			prisma.client.findMany({
				orderBy: { createdAt: "desc" },
				include: { user: true },
			}),
		[]
	);

// --------------------------------------------------------------------------
// Stats
// --------------------------------------------------------------------------

export async function getAdminStats() {
	const [ordersByStatus, invoicesByStatus, topProducts, ticketsByStatus] =
		await Promise.all([
			safe(
				() =>
					prisma.order.groupBy({
						by: ["status"],
						_count: { _all: true },
						_sum: { total: true },
					}),
				[]
			),
			safe(
				() =>
					prisma.invoice.groupBy({
						by: ["status"],
						_count: { _all: true },
						_sum: { total: true },
					}),
				[]
			),
			safe(
				() =>
					prisma.orderItem.groupBy({
						by: ["productId"],
						_count: { _all: true },
						_sum: { total: true },
						orderBy: { _sum: { total: "desc" } },
						take: 5,
					}),
				[]
			),
			safe(
				() =>
					prisma.ticket.groupBy({
						by: ["status"],
						_count: { _all: true },
					}),
				[]
			),
		]);

	// Resolution des noms produits
	const productIds = topProducts.map((p) => p.productId);
	const products = productIds.length
		? await safe(
				() => prisma.product.findMany({ where: { id: { in: productIds } } }),
				[]
			)
		: [];
	const productName = new Map(products.map((p) => [p.id, p.name]));

	return {
		ordersByStatus,
		invoicesByStatus,
		ticketsByStatus,
		topProducts: topProducts.map((p) => ({
			productId: p.productId,
			name: productName.get(p.productId) ?? "Produit",
			count: p._count._all,
			total: p._sum.total ?? 0,
		})),
	};
}
