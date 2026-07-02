"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireSuperAdmin } from "@/lib/admin-guard";
import { provisionHostingAccount } from "@/server/services/spanel.service";
import { sendTransactionalEmail } from "@/server/services/email.service";
import {
	BenefitType,
	BillingCycle,
	HostingStatus,
	InvoiceStatus,
	ServiceType,
	TicketPriority,
	TicketStatus,
} from "@prisma/client";

// --------------------------------------------------------------------------
// Helpers
// --------------------------------------------------------------------------

function str(fd: FormData, key: string) {
	return String(fd.get(key) ?? "").trim();
}
function bool(fd: FormData, key: string) {
	const v = fd.get(key);
	return v === "on" || v === "true" || v === "1";
}
function intCents(fd: FormData, key: string) {
	const raw = String(fd.get(key) ?? "").replace(",", ".").trim();
	const num = Number.parseFloat(raw);
	return Number.isFinite(num) ? Math.round(num * 100) : 0;
}
function intVal(fd: FormData, key: string, fallback = 0) {
	const num = Number.parseInt(String(fd.get(key) ?? ""), 10);
	return Number.isFinite(num) ? num : fallback;
}
function dateOrNull(fd: FormData, key: string) {
	const raw = str(fd, key);
	if (!raw) return null;
	const d = new Date(raw);
	return Number.isNaN(d.getTime()) ? null : d;
}
function enumOr<T extends Record<string, string>>(e: T, value: string, fallback: T[keyof T]): T[keyof T] {
	return (Object.values(e) as string[]).includes(value) ? (value as T[keyof T]) : fallback;
}

async function audit(action: string, entity: string, entityId?: string, metadata?: object) {
	try {
		const admin = await requireAdmin();
		await prisma.auditLog.create({
			data: { userId: admin.id, action, entity, entityId, metadata: metadata ?? undefined },
		});
	} catch {
		/* best-effort */
	}
}

function nextInvoiceNumber() {
	const now = new Date();
	const y = now.getFullYear();
	const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
	return `INV-${y}-${Date.now().toString(36).slice(-5).toUpperCase()}${rand}`;
}

async function notifyClient(clientId: string, title: string, body: string, category = "billing") {
	try {
		const client = await prisma.client.findUnique({
			where: { id: clientId },
			include: { user: true },
		});
		if (!client?.user) return;
		await prisma.notification.create({
			data: { userId: client.user.id, title, body, category },
		});
	} catch {
		/* best-effort */
	}
}

// ==========================================================================
// TICKETS — module de traitement
// ==========================================================================

export async function replyTicketAction(fd: FormData) {
	const admin = await requireAdmin();
	const ticketId = str(fd, "ticketId");
	const message = str(fd, "message");
	if (!ticketId || message.length < 1) {
		revalidatePath(`/admin/tickets/${ticketId}`);
		return;
	}
	const newStatus = enumOr(TicketStatus, str(fd, "status"), TicketStatus.PENDING);
	try {
		await prisma.ticketReply.create({
			data: { ticketId, authorId: admin.id, message },
		});
		await prisma.ticket.update({
			where: { id: ticketId },
			data: { status: newStatus },
		});
		const ticket = await prisma.ticket.findUnique({
			where: { id: ticketId },
			include: { user: true },
		});
		if (ticket?.user?.email) {
			await prisma.notification.create({
				data: {
					userId: ticket.userId,
					title: `Réponse à votre ticket : ${ticket.subject}`,
					body: message.slice(0, 500),
					category: "support",
				},
			});
			await sendTransactionalEmail({
				to: ticket.user.email,
				subject: `Réponse à votre ticket : ${ticket.subject}`,
				html: `<p>${message.replace(/\n/g, "<br/>")}</p>`,
			}).catch(() => undefined);
		}
		await audit("reply", "ticket", ticketId);
	} catch {
		/* ignore */
	}
	revalidatePath(`/admin/tickets/${ticketId}`);
	revalidatePath("/admin/tickets");
}

export async function setTicketStatusAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	const status = enumOr(TicketStatus, str(fd, "status"), TicketStatus.OPEN);
	try {
		await prisma.ticket.update({ where: { id }, data: { status } });
		await audit("update-status", "ticket", id, { status });
	} catch {
		/* ignore */
	}
	revalidatePath(`/admin/tickets/${id}`);
	revalidatePath("/admin/tickets");
}

export async function setTicketPriorityAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	const priority = enumOr(TicketPriority, str(fd, "priority"), TicketPriority.NORMAL);
	try {
		await prisma.ticket.update({ where: { id }, data: { priority } });
		await audit("update-priority", "ticket", id, { priority });
	} catch {
		/* ignore */
	}
	revalidatePath(`/admin/tickets/${id}`);
	revalidatePath("/admin/tickets");
}

// ==========================================================================
// HOSTING — provisioning automatique + finalisation manuelle
// ==========================================================================

export async function provisionClientHostingAction(fd: FormData) {
	await requireAdmin();
	const clientId = str(fd, "clientId");
	const domain = str(fd, "domain").toLowerCase();
	const plan = str(fd, "plan") || "default";
	const back = str(fd, "back") || "/admin/hosting";
	if (!clientId || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) {
		revalidatePath(back);
		return;
	}
	try {
		const client = await prisma.client.findUnique({
			where: { id: clientId },
			include: { user: true },
		});
		if (!client) {
			revalidatePath(back);
			return;
		}
		const service = await prisma.activeService.create({
			data: {
				clientId,
				type: ServiceType.HOSTING,
				name: `Hébergement ${domain}`,
				domain,
				status: "provisioning",
			},
		});
		await provisionHostingAccount({
			clientId,
			serviceId: service.id,
			domain,
			plan,
			email: client.user.email,
		});
		await audit("provision", "hosting", clientId, { domain });
	} catch {
		/* ignore */
	}
	revalidatePath(back);
	revalidatePath("/admin/hosting");
}

export async function retryHostingProvisionAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	const back = str(fd, "back") || "/admin/hosting";
	try {
		const account = await prisma.hostingAccount.findUnique({
			where: { id },
			include: { client: { include: { user: true } } },
		});
		if (!account) {
			revalidatePath(back);
			return;
		}
		// On relance un provisioning propre sur le meme domaine et on supprime
		// l'enregistrement en echec pour eviter les doublons de username.
		await prisma.hostingAccount.delete({ where: { id } }).catch(() => undefined);
		const service = account.serviceId
			? await prisma.activeService.findUnique({ where: { id: account.serviceId } })
			: null;
		await provisionHostingAccount({
			clientId: account.clientId,
			serviceId: service?.id ?? null,
			domain: account.domain,
			plan: account.plan,
			email: account.client.user.email,
		});
		await audit("retry-provision", "hosting", id);
	} catch {
		/* ignore */
	}
	revalidatePath(back);
	revalidatePath("/admin/hosting");
}

export async function setHostingStatusAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	const status = enumOr(HostingStatus, str(fd, "status"), HostingStatus.ACTIVE);
	const back = str(fd, "back") || "/admin/hosting";
	try {
		await prisma.hostingAccount.update({
			where: { id },
			data: {
				status,
				provisionedAt: status === HostingStatus.ACTIVE ? new Date() : undefined,
				lastError: status === HostingStatus.ACTIVE ? null : undefined,
			},
		});
		// Synchronise le service associe
		const account = await prisma.hostingAccount.findUnique({ where: { id } });
		if (account?.serviceId) {
			await prisma.activeService.update({
				where: { id: account.serviceId },
				data: {
					status:
						status === HostingStatus.ACTIVE
							? "active"
							: status === HostingStatus.SUSPENDED
								? "suspended"
								: "provisioning",
				},
			});
		}
		await audit("set-status", "hosting", id, { status });
	} catch {
		/* ignore */
	}
	revalidatePath(back);
	revalidatePath("/admin/hosting");
}

// ==========================================================================
// FACTURATION — factures
// ==========================================================================

export async function createInvoiceAction(fd: FormData) {
	await requireAdmin();
	const clientId = str(fd, "clientId");
	if (!clientId) return;
	const description = str(fd, "description") || "Prestation HBexium";
	const quantity = Math.max(1, intVal(fd, "quantity", 1));
	const unitPrice = intCents(fd, "unitPrice");
	const tax = intCents(fd, "tax");
	const dueAt = dateOrNull(fd, "dueAt") ?? new Date(Date.now() + 14 * 86400000);
	const status = enumOr(InvoiceStatus, str(fd, "status"), InvoiceStatus.SENT);
	const currency = str(fd, "currency") || "USD";
	const lineTotal = quantity * unitPrice;
	const total = lineTotal + tax;
	try {
		const invoice = await prisma.invoice.create({
			data: {
				clientId,
				number: nextInvoiceNumber(),
				status,
				subtotal: lineTotal,
				tax,
				total,
				currency,
				dueAt,
				paidAt: status === InvoiceStatus.PAID ? new Date() : null,
				items: { create: { description, quantity, unitPrice, total: lineTotal } },
			},
		});
		await audit("create", "invoice", invoice.id, { clientId });
		await notifyClient(clientId, "Nouvelle facture", `Facture ${invoice.number} émise.`);
	} catch {
		/* ignore */
	}
	revalidatePath(`/admin/billing/${clientId}`);
}

export async function addInvoiceItemAction(fd: FormData) {
	await requireAdmin();
	const invoiceId = str(fd, "invoiceId");
	const clientId = str(fd, "clientId");
	const description = str(fd, "description");
	const quantity = Math.max(1, intVal(fd, "quantity", 1));
	const unitPrice = intCents(fd, "unitPrice");
	if (!invoiceId || !description) {
		revalidatePath(`/admin/billing/${clientId}/invoice/${invoiceId}`);
		return;
	}
	try {
		await prisma.invoiceItem.create({
			data: { invoiceId, description, quantity, unitPrice, total: quantity * unitPrice },
		});
		await recomputeInvoiceTotals(invoiceId);
		await audit("add-item", "invoice", invoiceId);
	} catch {
		/* ignore */
	}
	revalidatePath(`/admin/billing/${clientId}/invoice/${invoiceId}`);
}

export async function deleteInvoiceItemAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	const invoiceId = str(fd, "invoiceId");
	const clientId = str(fd, "clientId");
	try {
		await prisma.invoiceItem.delete({ where: { id } });
		await recomputeInvoiceTotals(invoiceId);
	} catch {
		/* ignore */
	}
	revalidatePath(`/admin/billing/${clientId}/invoice/${invoiceId}`);
}

async function recomputeInvoiceTotals(invoiceId: string) {
	const inv = await prisma.invoice.findUnique({
		where: { id: invoiceId },
		include: { items: true },
	});
	if (!inv) return;
	const subtotal = inv.items.reduce((s, i) => s + i.total, 0);
	await prisma.invoice.update({
		where: { id: invoiceId },
		data: { subtotal, total: subtotal + inv.tax },
	});
}

export async function updateInvoiceAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	const clientId = str(fd, "clientId");
	const status = enumOr(InvoiceStatus, str(fd, "status"), InvoiceStatus.DRAFT);
	const dueAt = dateOrNull(fd, "dueAt");
	const tax = fd.get("tax") != null ? intCents(fd, "tax") : undefined;
	try {
		const inv = await prisma.invoice.findUnique({ where: { id }, include: { items: true } });
		if (!inv) {
			revalidatePath(`/admin/billing/${clientId}`);
			return;
		}
		const newTax = tax ?? inv.tax;
		const subtotal = inv.items.reduce((s, i) => s + i.total, 0);
		await prisma.invoice.update({
			where: { id },
			data: {
				status,
				dueAt: dueAt ?? inv.dueAt,
				tax: newTax,
				subtotal,
				total: subtotal + newTax,
				paidAt: status === InvoiceStatus.PAID ? inv.paidAt ?? new Date() : status === InvoiceStatus.PAID ? new Date() : null,
			},
		});
		await audit("update", "invoice", id, { status });
		if (status === InvoiceStatus.PAID) {
			await notifyClient(clientId, "Facture réglée", `Votre facture ${inv.number} est marquée comme payée.`);
		}
		if (status === InvoiceStatus.CORRECTION) {
			await notifyClient(clientId, "Facture en correction", `Votre facture ${inv.number} est en cours de correction.`);
		}
	} catch {
		/* ignore */
	}
	revalidatePath(`/admin/billing/${clientId}`);
	revalidatePath(`/admin/billing/${clientId}/invoice/${id}`);
}

export async function sendInvoiceAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	const clientId = str(fd, "clientId");
	const channel = str(fd, "channel") || "email";
	try {
		const inv = await prisma.invoice.findUnique({
			where: { id },
			include: { client: { include: { user: true } } },
		});
		if (!inv) {
			revalidatePath(`/admin/billing/${clientId}`);
			return;
		}
		const to = inv.client.billingEmail || inv.client.user?.email;
		if (inv.status === InvoiceStatus.DRAFT) {
			await prisma.invoice.update({ where: { id }, data: { status: InvoiceStatus.SENT } });
		}
		if (channel === "email" && to) {
			await sendTransactionalEmail({
				to,
				subject: `Votre facture ${inv.number}`,
				html: `<p>Bonjour,</p><p>Veuillez trouver votre facture <b>${inv.number}</b> d'un montant de ${(inv.total / 100).toFixed(2)} ${inv.currency}.</p><p>Vous pouvez la consulter et la télécharger depuis votre espace client.</p>`,
			}).catch(() => undefined);
		}
		await notifyClient(
			clientId,
			`Facture ${inv.number} envoyée`,
			`Votre facture a été transmise par ${channel}.`
		);
		await audit("send", "invoice", id, { channel });
	} catch {
		/* ignore */
	}
	revalidatePath(`/admin/billing/${clientId}`);
	revalidatePath(`/admin/billing/${clientId}/invoice/${id}`);
}

// ==========================================================================
// FACTURATION — gestion du compte client
// ==========================================================================

export async function toggleServiceBlockAction(fd: FormData) {
	await requireAdmin();
	const clientId = str(fd, "clientId");
	const block = bool(fd, "block");
	const promiseAt = dateOrNull(fd, "paymentPromiseAt");
	try {
		await prisma.client.update({
			where: { id: clientId },
			data: {
				servicesBlocked: block,
				paymentPromiseAt: block ? null : promiseAt,
			},
		});
		// Suspend / reactive les hebergements du client
		await prisma.hostingAccount.updateMany({
			where: { clientId, status: block ? HostingStatus.ACTIVE : HostingStatus.SUSPENDED },
			data: { status: block ? HostingStatus.SUSPENDED : HostingStatus.ACTIVE },
		});
		await audit(block ? "block-services" : "unblock-services", "client-billing", clientId);
		await notifyClient(
			clientId,
			block ? "Services suspendus" : "Services rétablis",
			block
				? "Vos services ont été suspendus pour facture impayée. Contactez-nous pour régulariser."
				: "Vos services ont été rétablis."
		);
	} catch {
		/* ignore */
	}
	revalidatePath(`/admin/billing/${clientId}`);
}

export async function setPaymentPromiseAction(fd: FormData) {
	await requireAdmin();
	const clientId = str(fd, "clientId");
	const promiseAt = dateOrNull(fd, "paymentPromiseAt");
	try {
		await prisma.client.update({
			where: { id: clientId },
			data: {
				paymentPromiseAt: promiseAt,
				// Une promesse de paiement debloque temporairement les services
				servicesBlocked: promiseAt ? false : undefined,
			},
		});
		await prisma.hostingAccount.updateMany({
			where: { clientId, status: HostingStatus.SUSPENDED },
			data: promiseAt ? { status: HostingStatus.ACTIVE } : {},
		});
		await audit("payment-promise", "client-billing", clientId, {
			promiseAt: promiseAt?.toISOString(),
		});
		await notifyClient(
			clientId,
			"Promesse de paiement enregistrée",
			promiseAt
				? `Vos services restent actifs jusqu'au ${promiseAt.toLocaleDateString("fr-FR")}.`
				: "Promesse de paiement annulée."
		);
	} catch {
		/* ignore */
	}
	revalidatePath(`/admin/billing/${clientId}`);
}

export async function toggleBlacklistAction(fd: FormData) {
	await requireAdmin();
	const clientId = str(fd, "clientId");
	const blacklist = bool(fd, "blacklist");
	try {
		await prisma.client.update({
			where: { id: clientId },
			data: {
				blacklisted: blacklist,
				servicesBlocked: blacklist ? true : undefined,
			},
		});
		if (blacklist) {
			await prisma.hostingAccount.updateMany({
				where: { clientId, status: HostingStatus.ACTIVE },
				data: { status: HostingStatus.SUSPENDED },
			});
		}
		await audit(blacklist ? "blacklist" : "unblacklist", "client-billing", clientId);
	} catch {
		/* ignore */
	}
	revalidatePath(`/admin/billing/${clientId}`);
}

export async function updateClientBillingAction(fd: FormData) {
	await requireAdmin();
	const clientId = str(fd, "clientId");
	const organizationName = str(fd, "organizationName") || null;
	const taxId = str(fd, "taxId") || null;
	const billingEmail = str(fd, "billingEmail") || null;
	const notes = str(fd, "notes") || null;
	try {
		await prisma.client.update({
			where: { id: clientId },
			data: { organizationName, taxId, billingEmail, notes },
		});
		await audit("update", "client-billing", clientId);
	} catch {
		/* ignore */
	}
	revalidatePath(`/admin/billing/${clientId}`);
	revalidatePath(`/admin/clients/${clientId}`);
}

// ==========================================================================
// ABONNEMENTS — gestion par client
// ==========================================================================

export async function createSubscriptionAction(fd: FormData) {
	await requireAdmin();
	const clientId = str(fd, "clientId");
	const productId = str(fd, "productId");
	if (!clientId || !productId) {
		revalidatePath(`/admin/subscriptions`);
		return;
	}
	const cycle = enumOr(BillingCycle, str(fd, "cycle"), BillingCycle.MONTHLY);
	const amount = intCents(fd, "amount");
	const renewsAt = dateOrNull(fd, "renewsAt");
	try {
		await prisma.subscription.create({
			data: { clientId, productId, cycle, amount, status: "active", renewsAt },
		});
		await audit("create", "subscription", clientId);
	} catch {
		/* ignore */
	}
	revalidatePath(`/admin/subscriptions`);
	revalidatePath(`/admin/clients/${clientId}`);
}

export async function modifySubscriptionAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	const cycle = enumOr(BillingCycle, str(fd, "cycle"), BillingCycle.MONTHLY);
	const amount = fd.get("amount") != null ? intCents(fd, "amount") : undefined;
	const status = str(fd, "status") || "active";
	const renewsAt = dateOrNull(fd, "renewsAt");
	try {
		await prisma.subscription.update({
			where: { id },
			data: { cycle, amount, status, renewsAt: renewsAt ?? undefined },
		});
		await audit("modify", "subscription", id);
	} catch {
		/* ignore */
	}
	revalidatePath(`/admin/subscriptions`);
}

export async function extendSubscriptionAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	const months = Math.max(1, intVal(fd, "months", 1));
	try {
		const sub = await prisma.subscription.findUnique({ where: { id } });
		if (sub) {
			const base = sub.renewsAt && sub.renewsAt > new Date() ? sub.renewsAt : new Date();
			const renewsAt = new Date(base);
			renewsAt.setMonth(renewsAt.getMonth() + months);
			await prisma.subscription.update({
				where: { id },
				data: { renewsAt, status: "active", cancelledAt: null },
			});
			await audit("extend", "subscription", id, { months });
		}
	} catch {
		/* ignore */
	}
	revalidatePath(`/admin/subscriptions`);
}

export async function cancelSubscriptionAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	try {
		await prisma.subscription.update({
			where: { id },
			data: { status: "cancelled", cancelledAt: new Date() },
		});
		await audit("cancel", "subscription", id);
	} catch {
		/* ignore */
	}
	revalidatePath(`/admin/subscriptions`);
}

// ==========================================================================
// BENEFITS — avantages clients
// ==========================================================================

export async function saveBenefitAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	const name = str(fd, "name");
	if (name.length < 2) {
		revalidatePath("/admin/benefits");
		return;
	}
	const clientId = str(fd, "clientId") || null;
	const description = str(fd, "description") || null;
	const type = enumOr(BenefitType, str(fd, "type"), BenefitType.LOYALTY);
	const isPercent = bool(fd, "isPercent");
	const value = fd.get("value") != null && str(fd, "value") !== "" ? (isPercent ? intVal(fd, "value") : intCents(fd, "value")) : null;
	const code = str(fd, "code").toUpperCase() || null;
	const active = bool(fd, "active");
	const startAt = dateOrNull(fd, "startAt") ?? new Date();
	const endAt = dateOrNull(fd, "endAt");
	try {
		if (id) {
			await prisma.benefit.update({
				where: { id },
				data: { name, clientId, description, type, isPercent, value, code, active, startAt, endAt },
			});
			await audit("update", "benefit", id);
		} else {
			const b = await prisma.benefit.create({
				data: { name, clientId, description, type, isPercent, value, code, active, startAt, endAt },
			});
			await audit("create", "benefit", b.id);
			if (clientId) {
				await notifyClient(clientId, "Nouvel avantage", `Vous bénéficiez de : ${name}.`, "benefit");
			}
		}
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/benefits");
}

export async function extendBenefitAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	const months = Math.max(1, intVal(fd, "months", 1));
	try {
		const b = await prisma.benefit.findUnique({ where: { id } });
		if (b) {
			const base = b.endAt && b.endAt > new Date() ? b.endAt : new Date();
			const endAt = new Date(base);
			endAt.setMonth(endAt.getMonth() + months);
			await prisma.benefit.update({ where: { id }, data: { endAt, active: true } });
			await audit("extend", "benefit", id, { months });
		}
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/benefits");
}

export async function deleteBenefitAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	try {
		await prisma.benefit.delete({ where: { id } });
		await audit("delete", "benefit", id);
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/benefits");
}

// ==========================================================================
// PAIEMENTS — reglages avances (super admin uniquement)
// ==========================================================================

export type SettingActionState = { ok: boolean; message: string };

export async function updateSecurePaymentSettingAction(
	_prev: SettingActionState,
	fd: FormData
): Promise<SettingActionState> {
	await requireSuperAdmin();
	const key = str(fd, "key");
	if (!key.startsWith("payments.")) return { ok: false, message: "Clé non autorisée." };
	const raw = str(fd, "value");
	let value: unknown = raw;
	try {
		value = JSON.parse(raw);
	} catch {
		value = raw;
	}
	try {
		await prisma.setting.upsert({
			where: { key },
			create: { key, value: value as object },
			update: { value: value as object },
		});
		await audit("update-secure", "setting", key);
		revalidatePath("/admin/payments");
		return { ok: true, message: "Réglage enregistré." };
	} catch {
		return { ok: false, message: "Impossible d'enregistrer." };
	}
}

export async function togglePaymentGatewayAction(fd: FormData) {
	await requireSuperAdmin();
	const gateway = str(fd, "gateway");
	const enabled = bool(fd, "enabled");
	if (!["stripe", "paypal", "manual"].includes(gateway)) {
		revalidatePath("/admin/payments");
		return;
	}
	try {
		await prisma.setting.upsert({
			where: { key: `payments.${gateway}.enabled` },
			create: { key: `payments.${gateway}.enabled`, value: enabled },
			update: { value: enabled },
		});
		await audit("toggle-gateway", "setting", gateway, { enabled });
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/payments");
}
