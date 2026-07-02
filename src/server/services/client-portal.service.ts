import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type ClientIdentity = {
	userId: string;
	name: string;
	firstName: string;
	initials: string;
	email: string;
	role: string;
	clientId: string | null;
	organizationName: string | null;
	unreadNotifications: number;
};

function firstNameOf(name?: string | null, email?: string | null) {
	if (name && name.trim()) return name.trim().split(/\s+/)[0];
	if (email) return email.split("@")[0];
	return "client";
}

function initialsOf(name?: string | null, email?: string | null) {
	if (name && name.trim()) {
		const parts = name.trim().split(/\s+/);
		const first = parts[0]?.[0] ?? "";
		const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
		return (first + last).toUpperCase();
	}
	if (email) return email[0]?.toUpperCase() ?? "C";
	return "C";
}

async function resolveSessionUser() {
	const session = await auth().catch(() => null);
	return session?.user ?? null;
}

export async function getClientIdentity(): Promise<ClientIdentity | null> {
	const sessionUser = await resolveSessionUser();
	if (!sessionUser?.id) return null;

	const base: ClientIdentity = {
		userId: sessionUser.id,
		name: sessionUser.name ?? "Client HBexium",
		firstName: firstNameOf(sessionUser.name, sessionUser.email),
		initials: initialsOf(sessionUser.name, sessionUser.email),
		email: sessionUser.email ?? "",
		role: String(sessionUser.role ?? "CLIENT"),
		clientId: null,
		organizationName: null,
		unreadNotifications: 0,
	};

	try {
		const [client, unread] = await Promise.all([
			prisma.client.findUnique({ where: { userId: sessionUser.id } }),
			prisma.notification.count({
				where: { userId: sessionUser.id, read: false },
			}),
		]);

		return {
			...base,
			clientId: client?.id ?? null,
			organizationName: client?.organizationName ?? null,
			unreadNotifications: unread,
		};
	} catch {
		return base;
	}
}

async function resolveClientId(userId: string) {
	try {
		const client = await prisma.client.findUnique({ where: { userId } });
		return client?.id ?? null;
	} catch {
		return null;
	}
}

export async function getDashboardData() {
	const identity = await getClientIdentity();
	if (!identity) return null;

	const empty = {
		identity,
		stats: {
			activeServices: 0,
			openOrders: 0,
			outstandingInvoices: 0,
			outstandingAmount: 0,
			openTickets: 0,
			monthlySpend: 0,
		},
		recentOrders: [] as Awaited<ReturnType<typeof prisma.order.findMany>>,
		recentInvoices: [] as Awaited<ReturnType<typeof prisma.invoice.findMany>>,
		upcomingRenewals: [] as Awaited<ReturnType<typeof prisma.activeService.findMany>>,
		notifications: [] as Awaited<ReturnType<typeof prisma.notification.findMany>>,
	};

	if (!identity.clientId) return empty;

	try {
		const clientId = identity.clientId;
		const [
			activeServices,
			openOrders,
			outstandingInvoices,
			openTickets,
			recentOrders,
			recentInvoices,
			upcomingRenewals,
			notifications,
			paidInvoices,
		] = await Promise.all([
			prisma.activeService.count({ where: { clientId, status: "active" } }),
			prisma.order.count({
				where: { clientId, status: { in: ["PENDING", "PROVISIONING", "PAID"] } },
			}),
			prisma.invoice.findMany({
				where: { clientId, status: { in: ["SENT", "OVERDUE"] } },
			}),
			prisma.ticket.count({
				where: { clientId, status: { in: ["OPEN", "PENDING"] } },
			}),
			prisma.order.findMany({
				where: { clientId },
				orderBy: { createdAt: "desc" },
				take: 5,
				include: { items: { include: { product: true } } },
			}),
			prisma.invoice.findMany({
				where: { clientId },
				orderBy: { createdAt: "desc" },
				take: 5,
			}),
			prisma.activeService.findMany({
				where: { clientId, renewsAt: { not: null } },
				orderBy: { renewsAt: "asc" },
				take: 5,
			}),
			prisma.notification.findMany({
				where: { userId: identity.userId },
				orderBy: { createdAt: "desc" },
				take: 5,
			}),
			prisma.invoice.findMany({
				where: {
					clientId,
					status: "PAID",
					paidAt: {
						gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
					},
				},
			}),
		]);

		return {
			identity,
			stats: {
				activeServices,
				openOrders,
				outstandingInvoices: outstandingInvoices.length,
				outstandingAmount: outstandingInvoices.reduce((sum, i) => sum + i.total, 0),
				openTickets,
				monthlySpend: paidInvoices.reduce((sum, i) => sum + i.total, 0),
			},
			recentOrders,
			recentInvoices,
			upcomingRenewals,
			notifications,
		};
	} catch {
		return empty;
	}
}

export async function getServicesData() {
	const identity = await getClientIdentity();
	if (!identity) return null;

	const empty = {
		identity,
		activeServices: [] as Awaited<ReturnType<typeof prisma.activeService.findMany>>,
		subscriptions: [] as Awaited<
			ReturnType<typeof prisma.subscription.findMany>
		>,
		hostingAccounts: [] as Awaited<
			ReturnType<typeof prisma.hostingAccount.findMany>
		>,
	};
	if (!identity.clientId) return empty;

	try {
		const clientId = identity.clientId;
		const [activeServices, subscriptions, hostingAccounts] = await Promise.all([
			prisma.activeService.findMany({
				where: { clientId },
				orderBy: { renewsAt: "asc" },
			}),
			prisma.subscription.findMany({
				where: { clientId },
				orderBy: { renewsAt: "asc" },
				include: { product: true },
			}),
			prisma.hostingAccount.findMany({
				where: { clientId },
				orderBy: { createdAt: "desc" },
			}),
		]);
		return { identity, activeServices, subscriptions, hostingAccounts };
	} catch {
		return empty;
	}
}

export async function getOrdersData() {
	const identity = await getClientIdentity();
	if (!identity) return null;

	const empty = {
		identity,
		orders: [] as Awaited<ReturnType<typeof prisma.order.findMany>>,
	};
	if (!identity.clientId) return empty;

	try {
		const orders = await prisma.order.findMany({
			where: { clientId: identity.clientId },
			orderBy: { createdAt: "desc" },
			include: {
				items: { include: { product: true } },
				payments: true,
				invoice: true,
			},
		});
		return { identity, orders };
	} catch {
		return empty;
	}
}

export async function getBillingData() {
	const identity = await getClientIdentity();
	if (!identity) return null;

	const empty = {
		identity,
		invoices: [] as Awaited<ReturnType<typeof prisma.invoice.findMany>>,
		payments: [] as Awaited<ReturnType<typeof prisma.payment.findMany>>,
	};
	if (!identity.clientId) return empty;

	try {
		const clientId = identity.clientId;
		const [invoices, payments] = await Promise.all([
			prisma.invoice.findMany({
				where: { clientId },
				orderBy: { createdAt: "desc" },
				include: { items: true, order: true },
			}),
			prisma.payment.findMany({
				where: { order: { clientId } },
				orderBy: { createdAt: "desc" },
				include: { order: true },
			}),
		]);
		return { identity, invoices, payments };
	} catch {
		return empty;
	}
}

export async function getSupportData() {
	const identity = await getClientIdentity();
	if (!identity) return null;

	const empty = {
		identity,
		tickets: [] as Awaited<ReturnType<typeof prisma.ticket.findMany>>,
	};

	try {
		const tickets = await prisma.ticket.findMany({
			where: {
				OR: [
					identity.clientId ? { clientId: identity.clientId } : undefined,
					{ userId: identity.userId },
				].filter(Boolean) as object[],
			},
			orderBy: { updatedAt: "desc" },
			include: { replies: { orderBy: { createdAt: "asc" } } },
		});
		return { identity, tickets };
	} catch {
		return empty;
	}
}

export async function getNotificationsData() {
	const identity = await getClientIdentity();
	if (!identity) return null;

	try {
		const notifications = await prisma.notification.findMany({
			where: { userId: identity.userId },
			orderBy: { createdAt: "desc" },
			take: 100,
		});
		return { identity, notifications };
	} catch {
		return {
			identity,
			notifications: [] as Awaited<
				ReturnType<typeof prisma.notification.findMany>
			>,
		};
	}
}

export async function getProfileData() {
	const identity = await getClientIdentity();
	if (!identity) return null;

	try {
		const user = await prisma.user.findUnique({
			where: { id: identity.userId },
			include: { profile: true, client: true },
		});
		return { identity, user };
	} catch {
		return { identity, user: null };
	}
}

export type ClientPreferences = {
	emailNotifications: boolean;
	productUpdates: boolean;
	securityAlerts: boolean;
};

const defaultPreferences: ClientPreferences = {
	emailNotifications: true,
	productUpdates: true,
	securityAlerts: true,
};

export async function getSettingsData() {
	const identity = await getClientIdentity();
	if (!identity) return null;

	let twoFactorEnabled = false;
	let preferences = defaultPreferences;

	try {
		const [user, setting] = await Promise.all([
			prisma.user.findUnique({ where: { id: identity.userId } }),
			prisma.setting.findUnique({ where: { key: `pref:${identity.userId}` } }),
		]);
		twoFactorEnabled = user?.twoFactorEnabled ?? false;
		if (setting?.value && typeof setting.value === "object") {
			preferences = { ...defaultPreferences, ...(setting.value as object) } as ClientPreferences;
		}
	} catch {
		// fallback to defaults
	}

	return { identity, twoFactorEnabled, preferences };
}
