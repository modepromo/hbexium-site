"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { captureError, logEvent } from "@/lib/monitoring";
import { resolveCheckoutItem } from "@/server/services/catalog.service";
import { validateCoupon } from "@/server/services/coupon.service";
import {
	isStripeConfigured,
	createOrderCheckoutSession,
} from "@/server/services/stripe.service";

export type CouponPreview = {
	checked: boolean;
	valid: boolean;
	message: string;
	discountCents: number;
	code: string;
};

const emptyPreview: CouponPreview = {
	checked: false,
	valid: false,
	message: "",
	discountCents: 0,
	code: "",
};

/**
 * Previsualisation d'un code promo (affichage cote client).
 * La remise est TOUJOURS revalidee cote serveur au moment de la commande.
 */
export async function previewCouponAction(
	_prev: CouponPreview,
	fd: FormData
): Promise<CouponPreview> {
	const code = String(fd.get("couponCode") ?? "").trim();
	const slug = String(fd.get("slug") ?? "").trim();
	if (!code) return { ...emptyPreview, checked: true, message: "Saisissez un code." };

	const item = await resolveCheckoutItem(slug);
	if (!item)
		return { ...emptyPreview, checked: true, message: "Article introuvable." };

	const result = await validateCoupon(code, {
		productId: item.productId,
		serviceType: item.serviceType,
		amountCents: item.unitAmountCents,
	});

	if (!result.valid) {
		return {
			checked: true,
			valid: false,
			message: result.reason ?? "Code invalide.",
			discountCents: 0,
			code,
		};
	}

	return {
		checked: true,
		valid: true,
		message: `Code applique : -${(result.discountCents / 100).toFixed(2)} ${item.currency}.`,
		discountCents: result.discountCents,
		code: code.toUpperCase(),
	};
}

/**
 * Cree la commande puis lance le paiement.
 * - Stripe configure + mode stripe : redirige vers Stripe Checkout.
 * - Sinon : mode manuel, facture creee, redirection vers la confirmation.
 */
export async function placeOrderAction(fd: FormData) {
	const slug = String(fd.get("slug") ?? "").trim();
	const couponCode = String(fd.get("couponCode") ?? "").trim();
	const domain = String(fd.get("domain") ?? "").trim().toLowerCase();

	const session = await auth().catch(() => null);
	if (!session?.user?.id) {
		redirect(`/login?callbackUrl=/order/checkout?plan=${encodeURIComponent(slug)}`);
	}
	const user = session!.user!;

	const item = await resolveCheckoutItem(slug);
	if (!item) {
		redirect("/pricing");
	}
	const resolved = item!;

	// Client rattache a l'utilisateur (cree si absent).
	let clientId: string;
	try {
		const client = await prisma.client.upsert({
			where: { userId: user.id },
			update: {},
			create: { userId: user.id, billingEmail: user.email ?? undefined },
		});
		clientId = client.id;
	} catch (error) {
		captureError(error, { route: "order/placeOrder", step: "client" });
		redirect(`/order/checkout?plan=${encodeURIComponent(slug)}&error=client`);
	}

	// Calcul montants + revalidation coupon cote serveur.
	const subtotal = resolved.unitAmountCents;
	let discount = 0;
	let couponId: string | null = null;
	if (couponCode) {
		const check = await validateCoupon(couponCode, {
			productId: resolved.productId,
			serviceType: resolved.serviceType,
			amountCents: subtotal,
		});
		if (check.valid && check.coupon) {
			discount = check.discountCents;
			couponId = check.coupon.id;
		}
	}
	const total = Math.max(0, subtotal - discount);

	// Creation de la commande + article.
	let orderId: string;
	try {
		const order = await prisma.order.create({
			data: {
				clientId,
				status: "PENDING",
				subtotal,
				discount,
				total,
				currency: resolved.currency,
				couponId,
				items: resolved.productId
					? {
							create: {
								productId: resolved.productId,
								quantity: 1,
								unitPrice: subtotal,
								total,
								config: domain ? { domain } : undefined,
							},
						}
					: undefined,
			},
		});
		orderId = order.id;
	} catch (error) {
		captureError(error, { route: "order/placeOrder", step: "order" });
		redirect(`/order/checkout?plan=${encodeURIComponent(slug)}&error=order`);
	}

	logEvent("order_created", { orderId, total, discount, slug });

	// Choix du mode de paiement.
	const useStripe = await shouldUseStripe();

	if (useStripe) {
		try {
			const checkout = await createOrderCheckoutSession({
				orderId,
				customerEmail: user.email ?? undefined,
				currency: resolved.currency,
				items: [
					{ name: resolved.name, unitAmountCents: subtotal, quantity: 1 },
				],
				discountCents: discount,
				couponCode: couponCode || undefined,
			});
			if (checkout.url) {
				await prisma.payment.create({
					data: {
						orderId,
						provider: "stripe",
						status: "PENDING",
						amount: total,
						currency: resolved.currency,
						reference: checkout.id,
					},
				});
				redirect(checkout.url);
			}
		} catch (error) {
			// redirect() leve une exception interne : on la relance.
			if (isRedirectError(error)) throw error;
			captureError(error, { route: "order/placeOrder", step: "stripe" });
			// On bascule en mode manuel en cas d'echec Stripe.
		}
	}

	// Mode manuel : facture a regler.
	await createManualInvoice(orderId, clientId, resolved.name, total, resolved.currency);
	redirect(`/order/confirmation?order=${orderId}&manual=1`);
}

async function shouldUseStripe(): Promise<boolean> {
	if (!isStripeConfigured()) return false;
	try {
		const settings = await prisma.setting.findMany({
			where: { key: { in: ["payments.mode", "payments.stripe.enabled"] } },
		});
		const modeSetting = settings.find((s) => s.key === "payments.mode");
		const enabledSetting = settings.find((s) => s.key === "payments.stripe.enabled");
		const mode = typeof modeSetting?.value === "string" ? modeSetting.value : "stripe";
		// Desactive explicitement par un super-admin ?
		if (enabledSetting && enabledSetting.value === false) return false;
		return mode !== "manual";
	} catch {
		return true;
	}
}

async function createManualInvoice(
	orderId: string,
	clientId: string,
	description: string,
	total: number,
	currency: string
) {
	try {
		const number = `INV-${Date.now().toString(36).toUpperCase()}`;
		await prisma.invoice.create({
			data: {
				clientId,
				orderId,
				number,
				status: "SENT",
				subtotal: total,
				total,
				currency,
				dueAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
				items: {
					create: {
						description,
						quantity: 1,
						unitPrice: total,
						total,
					},
				},
			},
		});
		revalidatePath("/client/invoices");
	} catch (error) {
		captureError(error, { route: "order/createManualInvoice" });
	}
}

// next/navigation redirect() leve une erreur dediee qu'il faut laisser remonter.
function isRedirectError(error: unknown): boolean {
	return (
		typeof error === "object" &&
		error !== null &&
		"digest" in error &&
		typeof (error as { digest?: unknown }).digest === "string" &&
		(error as { digest: string }).digest.startsWith("NEXT_REDIRECT")
	);
}
