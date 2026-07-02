"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-guard";
import { provisionHostingAccount } from "@/server/services/spanel.service";
import {
	BillingCycle,
	InvoiceStatus,
	OrderStatus,
	Role,
	ServiceType,
	TicketStatus,
} from "@prisma/client";

export type ActionState = { ok: boolean; message: string };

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
function slugify(input: string) {
	return input
		.toLowerCase()
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/(^-|-$)/g, "")
		.slice(0, 60);
}
function enumOr<T extends Record<string, string>>(
	e: T,
	value: string,
	fallback: T[keyof T]
): T[keyof T] {
	return (Object.values(e) as string[]).includes(value)
		? (value as T[keyof T])
		: fallback;
}

async function audit(action: string, entity: string, entityId?: string) {
	try {
		const admin = await requireAdmin();
		await prisma.auditLog.create({
			data: { userId: admin.id, action, entity, entityId },
		});
	} catch {
		/* audit best-effort */
	}
}

function done(path: string, message: string): ActionState {
	revalidatePath(path);
	return { ok: true, message };
}
function error(message: string): ActionState {
	return { ok: false, message };
}

// ==========================================================================
// PRODUITS
// ==========================================================================

export async function saveProductAction(_p: ActionState, fd: FormData): Promise<ActionState> {
	await requireAdmin();
	const id = str(fd, "id");
	const name = str(fd, "name");
	const description = str(fd, "description");
	if (name.length < 2) return error("Le nom est requis.");
	const slug = str(fd, "slug") || slugify(name);
	const type = enumOr(ServiceType, str(fd, "type"), ServiceType.HOSTING);
	const active = bool(fd, "active");
	const featured = bool(fd, "featured");

	// Tarif principal + tarif promotionnel (facultatifs)
	const hasPrice = fd.get("priceAmount") != null && str(fd, "priceAmount") !== "";
	const priceAmount = intCents(fd, "priceAmount");
	const promoAmount = fd.get("promoAmount") != null && str(fd, "promoAmount") !== "" ? intCents(fd, "promoAmount") : null;
	const priceCurrency = str(fd, "priceCurrency") || "USD";
	const priceCycle = enumOr(BillingCycle, str(fd, "priceCycle"), BillingCycle.MONTHLY);

	try {
		const productId = id
			? (await prisma.product.update({
					where: { id },
					data: { name, description, slug, type, active, featured },
				})).id
			: (await prisma.product.create({
					data: { name, description, slug, type, active, featured },
				})).id;

		// Synchronise le tarif principal si un montant est fourni.
		if (hasPrice && priceAmount > 0) {
			const existing = await prisma.price.findFirst({
				where: { productId },
				orderBy: { amount: "asc" },
			});
			if (existing) {
				await prisma.price.update({
					where: { id: existing.id },
					data: { amount: priceAmount, promoAmount, currency: priceCurrency, cycle: priceCycle },
				});
			} else {
				await prisma.price.create({
					data: { productId, amount: priceAmount, promoAmount, currency: priceCurrency, cycle: priceCycle },
				});
			}
		}

		await audit(id ? "update" : "create", "product", productId);
		return done("/admin/products", id ? "Produit mis à jour." : "Produit créé.");
	} catch {
		return error("Impossible d'enregistrer le produit (slug déjà utilisé ?).");
	}
}

export async function deleteProductAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	try {
		await prisma.product.delete({ where: { id } });
		await audit("delete", "product", id);
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/products");
}

export async function addPriceAction(fd: FormData) {
	await requireAdmin();
	const productId = str(fd, "productId");
	if (!productId) return;
	const amount = intCents(fd, "amount");
	const promoAmount = fd.get("promoAmount") != null && str(fd, "promoAmount") !== "" ? intCents(fd, "promoAmount") : null;
	const currency = str(fd, "currency") || "EUR";
	const cycle = enumOr(BillingCycle, str(fd, "cycle"), BillingCycle.MONTHLY);
	try {
		await prisma.price.create({ data: { productId, amount, promoAmount, currency, cycle } });
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/products");
}

export async function deletePriceAction(fd: FormData) {
	await requireAdmin();
	try {
		await prisma.price.delete({ where: { id: str(fd, "id") } });
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/products");
}

// ==========================================================================
// SERVICES
// ==========================================================================

export async function saveServiceAction(_p: ActionState, fd: FormData): Promise<ActionState> {
	await requireAdmin();
	const id = str(fd, "id");
	const title = str(fd, "title");
	const summary = str(fd, "summary");
	if (title.length < 2) return error("Le titre est requis.");
	const slug = str(fd, "slug") || slugify(title);
	const body = str(fd, "body") || null;
	const type = enumOr(ServiceType, str(fd, "type"), ServiceType.HOSTING);
	const active = bool(fd, "active");

	try {
		if (id) {
			await prisma.service.update({
				where: { id },
				data: { title, summary, slug, body, type, active },
			});
			return done("/admin/services", "Service mis à jour.");
		}
		await prisma.service.create({
			data: { title, summary, slug, body, type, active },
		});
		return done("/admin/services", "Service créé.");
	} catch {
		return error("Impossible d'enregistrer le service (slug déjà utilisé ?).");
	}
}

export async function deleteServiceAction(fd: FormData) {
	await requireAdmin();
	try {
		await prisma.service.delete({ where: { id: str(fd, "id") } });
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/services");
}

// ==========================================================================
// BLOG — Articles & Categories & Comments
// ==========================================================================

export async function saveArticleAction(_p: ActionState, fd: FormData): Promise<ActionState> {
	await requireAdmin();
	const id = str(fd, "id");
	const title = str(fd, "title");
	const excerpt = str(fd, "excerpt");
	const content = str(fd, "content");
	if (title.length < 3) return error("Le titre est requis.");
	if (content.length < 10) return error("Le contenu est trop court.");
	const slug = str(fd, "slug") || slugify(title);
	const categoryId = str(fd, "categoryId") || null;
	const published = bool(fd, "published");

	try {
		if (id) {
			await prisma.article.update({
				where: { id },
				data: { title, excerpt, content, slug, categoryId, published },
			});
			return done("/admin/blog", "Article mis à jour.");
		}
		await prisma.article.create({
			data: { title, excerpt, content, slug, categoryId, published },
		});
		return done("/admin/blog", "Article créé.");
	} catch {
		return error("Impossible d'enregistrer l'article (slug déjà utilisé ?).");
	}
}

export async function deleteArticleAction(fd: FormData) {
	await requireAdmin();
	try {
		await prisma.article.delete({ where: { id: str(fd, "id") } });
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/blog");
}

export async function saveCategoryAction(_p: ActionState, fd: FormData): Promise<ActionState> {
	await requireAdmin();
	const name = str(fd, "name");
	if (name.length < 2) return error("Le nom est requis.");
	const slug = str(fd, "slug") || slugify(name);
	try {
		await prisma.category.create({ data: { name, slug } });
		return done("/admin/blog", "Catégorie créée.");
	} catch {
		return error("Catégorie déjà existante.");
	}
}

export async function deleteCategoryAction(fd: FormData) {
	await requireAdmin();
	try {
		await prisma.category.delete({ where: { id: str(fd, "id") } });
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/blog");
}

export async function moderateCommentAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	const action = str(fd, "action");
	try {
		if (action === "delete") {
			await prisma.comment.delete({ where: { id } });
		} else {
			await prisma.comment.update({
				where: { id },
				data: { approved: action === "approve" },
			});
		}
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/blog");
}

// ==========================================================================
// FAQ
// ==========================================================================

export async function saveFaqAction(_p: ActionState, fd: FormData): Promise<ActionState> {
	await requireAdmin();
	const id = str(fd, "id");
	const question = str(fd, "question");
	const answer = str(fd, "answer");
	if (question.length < 4) return error("La question est requise.");
	if (answer.length < 4) return error("La réponse est requise.");
	const order = intVal(fd, "order", 0);
	try {
		if (id) {
			await prisma.fAQ.update({ where: { id }, data: { question, answer, order } });
			return done("/admin/faq", "FAQ mise à jour.");
		}
		await prisma.fAQ.create({ data: { question, answer, order } });
		return done("/admin/faq", "FAQ ajoutée.");
	} catch {
		return error("Impossible d'enregistrer la FAQ.");
	}
}

export async function deleteFaqAction(fd: FormData) {
	await requireAdmin();
	try {
		await prisma.fAQ.delete({ where: { id: str(fd, "id") } });
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/faq");
}

// ==========================================================================
// TESTIMONIALS
// ==========================================================================

export async function saveTestimonialAction(_p: ActionState, fd: FormData): Promise<ActionState> {
	await requireAdmin();
	const id = str(fd, "id");
	const name = str(fd, "name");
	const quote = str(fd, "quote");
	if (name.length < 2) return error("Le nom est requis.");
	if (quote.length < 4) return error("Le témoignage est requis.");
	const role = str(fd, "role") || null;
	const company = str(fd, "company") || null;
	const rating = Math.min(5, Math.max(1, intVal(fd, "rating", 5)));
	const active = bool(fd, "active");
	try {
		if (id) {
			await prisma.testimonial.update({
				where: { id },
				data: { name, quote, role, company, rating, active },
			});
			return done("/admin/testimonials", "Témoignage mis à jour.");
		}
		await prisma.testimonial.create({
			data: { name, quote, role, company, rating, active },
		});
		return done("/admin/testimonials", "Témoignage ajouté.");
	} catch {
		return error("Impossible d'enregistrer le témoignage.");
	}
}

export async function deleteTestimonialAction(fd: FormData) {
	await requireAdmin();
	try {
		await prisma.testimonial.delete({ where: { id: str(fd, "id") } });
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/testimonials");
}

// ==========================================================================
// PARTNERS
// ==========================================================================

export async function savePartnerAction(_p: ActionState, fd: FormData): Promise<ActionState> {
	await requireAdmin();
	const id = str(fd, "id");
	const name = str(fd, "name");
	if (name.length < 2) return error("Le nom est requis.");
	const website = str(fd, "website") || null;
	const logo = str(fd, "logo") || null;
	const description = str(fd, "description") || null;
	const active = bool(fd, "active");
	try {
		if (id) {
			await prisma.partner.update({
				where: { id },
				data: { name, website, logo, description, active },
			});
			return done("/admin/partners", "Partenaire mis à jour.");
		}
		await prisma.partner.create({
			data: { name, website, logo, description, active },
		});
		return done("/admin/partners", "Partenaire ajouté.");
	} catch {
		return error("Impossible d'enregistrer le partenaire.");
	}
}

export async function deletePartnerAction(fd: FormData) {
	await requireAdmin();
	try {
		await prisma.partner.delete({ where: { id: str(fd, "id") } });
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/partners");
}

// ==========================================================================
// COUPONS / PROMOTIONS
// ==========================================================================

export async function saveCouponAction(_p: ActionState, fd: FormData): Promise<ActionState> {
	await requireAdmin();
	const id = str(fd, "id");
	const code = str(fd, "code").toUpperCase();
	if (code.length < 3) return error("Le code est requis (min. 3 caractères).");
	const percentOff = fd.get("percentOff") ? intVal(fd, "percentOff") : null;
	const amountOff = fd.get("amountOff") ? intCents(fd, "amountOff") : null;
	const productId = str(fd, "productId") || null;
	const serviceTypeRaw = str(fd, "serviceType");
	const serviceType = serviceTypeRaw
		? enumOr(ServiceType, serviceTypeRaw, ServiceType.HOSTING)
		: null;
	const active = bool(fd, "active");
	const startsRaw = str(fd, "startsAt");
	const startsAt = startsRaw ? new Date(startsRaw) : null;
	const expiresRaw = str(fd, "expiresAt");
	const expiresAt = expiresRaw ? new Date(expiresRaw) : null;
	try {
		if (id) {
			await prisma.coupon.update({
				where: { id },
				data: { code, percentOff, amountOff, productId, serviceType, active, startsAt, expiresAt },
			});
			return done("/admin/coupons", "Coupon mis à jour.");
		}
		await prisma.coupon.create({
			data: { code, percentOff, amountOff, productId, serviceType, active, startsAt, expiresAt },
		});
		return done("/admin/coupons", "Coupon créé.");
	} catch {
		return error("Impossible d'enregistrer le coupon (code déjà utilisé ?).");
	}
}

export async function deleteCouponAction(fd: FormData) {
	await requireAdmin();
	try {
		await prisma.coupon.delete({ where: { id: str(fd, "id") } });
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/coupons");
}

// ==========================================================================
// USERS
// ==========================================================================

export async function updateUserRoleAction(fd: FormData) {
	const admin = await requireAdmin();
	const id = str(fd, "id");
	const role = enumOr(Role, str(fd, "role"), Role.CLIENT);
	// Empeche de se retrograder soi-meme accidentellement
	if (id === admin.id && role !== Role.SUPER_ADMIN && role !== Role.ADMIN) {
		revalidatePath("/admin/users");
		return;
	}
	try {
		await prisma.user.update({ where: { id }, data: { role } });
		await audit("update-role", "user", id);
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/users");
}

export async function deleteUserAction(fd: FormData) {
	const admin = await requireAdmin();
	const id = str(fd, "id");
	if (id === admin.id) {
		revalidatePath("/admin/users");
		return;
	}
	try {
		await prisma.user.delete({ where: { id } });
		await audit("delete", "user", id);
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/users");
}

// ==========================================================================
// CLIENTS
// ==========================================================================

export async function updateClientAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	const organizationName = str(fd, "organizationName") || null;
	const taxId = str(fd, "taxId") || null;
	const billingEmail = str(fd, "billingEmail") || null;
	try {
		await prisma.client.update({
			where: { id },
			data: { organizationName, taxId, billingEmail },
		});
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/clients");
}

// ==========================================================================
// ORDERS
// ==========================================================================

export async function updateOrderStatusAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	const status = enumOr(OrderStatus, str(fd, "status"), OrderStatus.PENDING);
	try {
		await prisma.order.update({ where: { id }, data: { status } });
		await audit("update-status", "order", id);
		// Provisioning automatique : si la commande est payee/active et contient
		// un hebergement avec un domaine, on cree le compte SPanel sans intervention.
		if (status === OrderStatus.PAID || status === OrderStatus.ACTIVE) {
			await autoProvisionOrder(id);
		}
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/orders");
}

/**
 * Cree automatiquement l'hebergement pour une commande si :
 * - elle contient au moins un produit de type HOSTING,
 * - un domaine est renseigne dans la config de l'article,
 * - aucun compte d'hebergement n'existe deja pour ce domaine.
 * Best-effort : n'echoue jamais la transaction appelante.
 */
async function autoProvisionOrder(orderId: string) {
	try {
		const order = await prisma.order.findUnique({
			where: { id: orderId },
			include: {
				client: { include: { user: true } },
				items: { include: { product: true } },
			},
		});
		if (!order) return;

		for (const item of order.items) {
			if (item.product?.type !== ServiceType.HOSTING) continue;
			const config = (item.config ?? {}) as Record<string, unknown>;
			const domain = typeof config.domain === "string" ? config.domain.trim() : "";
			if (!domain || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) continue;

			const existing = await prisma.hostingAccount.findFirst({
				where: { clientId: order.clientId, domain },
			});
			if (existing) continue;

			const plan =
				typeof config.plan === "string" && config.plan ? config.plan : item.product.slug;

			const service = await prisma.activeService.create({
				data: {
					clientId: order.clientId,
					type: ServiceType.HOSTING,
					name: `Hébergement ${domain}`,
					domain,
					status: "provisioning",
				},
			});

			await provisionHostingAccount({
				clientId: order.clientId,
				serviceId: service.id,
				domain,
				plan,
				email: order.client.user.email,
			});
		}
	} catch {
		/* best-effort */
	}
}

/**
 * Provisionne un hebergement (compte SPanel) pour la commande.
 * Cree l'ActiveService + le HostingAccount, puis appelle SPanel si configure.
 * Utilisee comme action directe de formulaire.
 */
export async function provisionOrderHostingAction(fd: FormData) {
	await requireAdmin();
	const orderId = str(fd, "orderId");
	const domain = str(fd, "domain");
	const plan = str(fd, "plan") || "default";
	if (!domain || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) {
		revalidatePath("/admin/orders");
		return;
	}
	try {
		const order = await prisma.order.findUnique({
			where: { id: orderId },
			include: { client: { include: { user: true } } },
		});
		if (!order) {
			revalidatePath("/admin/orders");
			return;
		}

		const service = await prisma.activeService.create({
			data: {
				clientId: order.clientId,
				type: ServiceType.HOSTING,
				name: `Hébergement ${domain}`,
				domain,
				status: "provisioning",
			},
		});

		const { provisioned } = await provisionHostingAccount({
			clientId: order.clientId,
			serviceId: service.id,
			domain,
			plan,
			email: order.client.user.email,
		});

		await prisma.order.update({
			where: { id: orderId },
			data: { status: provisioned ? OrderStatus.ACTIVE : OrderStatus.PROVISIONING },
		});
		await audit("provision-hosting", "order", orderId);
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/orders");
}

// ==========================================================================
// INVOICES
// ==========================================================================

export async function updateInvoiceStatusAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	const status = enumOr(InvoiceStatus, str(fd, "status"), InvoiceStatus.DRAFT);
	try {
		await prisma.invoice.update({
			where: { id },
			data: {
				status,
				paidAt: status === InvoiceStatus.PAID ? new Date() : undefined,
			},
		});
		await audit("update-status", "invoice", id);
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/invoices");
}

// ==========================================================================
// SUBSCRIPTIONS
// ==========================================================================

export async function updateSubscriptionStatusAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	const status = str(fd, "status") || "active";
	try {
		await prisma.subscription.update({ where: { id }, data: { status } });
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/subscriptions");
}

// ==========================================================================
// TICKETS (support cote admin)
// ==========================================================================

export async function updateTicketStatusAction(fd: FormData) {
	await requireAdmin();
	const id = str(fd, "id");
	const status = enumOr(TicketStatus, str(fd, "status"), TicketStatus.OPEN);
	try {
		await prisma.ticket.update({ where: { id }, data: { status } });
	} catch {
		/* ignore */
	}
	revalidatePath("/admin/dashboard");
}

// ==========================================================================
// SETTINGS / CONTENT
// ==========================================================================

export async function updateSettingAction(_p: ActionState, fd: FormData): Promise<ActionState> {
	await requireAdmin();
	const key = str(fd, "key");
	if (!key) return error("Clé requise.");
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
		return done("/admin/content", "Paramètre enregistré.");
	} catch {
		return error("Impossible d'enregistrer le paramètre.");
	}
}
