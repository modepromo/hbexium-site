import { prisma } from "@/lib/prisma";
import type { ServiceType } from "@prisma/client";

/**
 * Service de validation et d'application des coupons / promotions.
 * Regles de ciblage :
 *  - global        : aucun produit ni type -> s'applique a tout le panier.
 *  - produit       : productId defini -> s'applique uniquement si l'article correspond.
 *  - type de service : serviceType defini -> s'applique aux articles de ce type
 *                       (permet les "reductions pour les services").
 */

export type CouponContext = {
	/** Produit achete (si connu). */
	productId?: string | null;
	/** Type de service de l'article (HOSTING, WEBSITE, ...). */
	serviceType?: ServiceType | null;
	/** Montant sur lequel calculer la remise, en centimes. */
	amountCents: number;
};

export type CouponResult = {
	valid: boolean;
	discountCents: number;
	reason?: string;
	coupon?: {
		id: string;
		code: string;
		percentOff: number | null;
		amountOff: number | null;
		productId: string | null;
		serviceType: ServiceType | null;
	};
};

function computeDiscount(
	amountCents: number,
	percentOff: number | null,
	amountOff: number | null
): number {
	let discount = 0;
	if (percentOff && percentOff > 0) {
		discount = Math.round((amountCents * percentOff) / 100);
	} else if (amountOff && amountOff > 0) {
		discount = amountOff;
	}
	// La remise ne peut jamais depasser le montant.
	return Math.max(0, Math.min(discount, amountCents));
}

export async function validateCoupon(
	rawCode: string,
	ctx: CouponContext
): Promise<CouponResult> {
	const code = rawCode.trim().toUpperCase();
	if (!code) return { valid: false, discountCents: 0, reason: "Code manquant." };
	if (ctx.amountCents <= 0)
		return { valid: false, discountCents: 0, reason: "Montant invalide." };

	let coupon;
	try {
		coupon = await prisma.coupon.findUnique({ where: { code } });
	} catch {
		return {
			valid: false,
			discountCents: 0,
			reason: "Service indisponible, reessayez.",
		};
	}

	if (!coupon)
		return { valid: false, discountCents: 0, reason: "Code promo introuvable." };
	if (!coupon.active)
		return { valid: false, discountCents: 0, reason: "Ce code n'est plus actif." };
	if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now())
		return { valid: false, discountCents: 0, reason: "Ce code a expire." };

	// Verification du ciblage.
	if (coupon.productId && coupon.productId !== ctx.productId) {
		return {
			valid: false,
			discountCents: 0,
			reason: "Ce code ne s'applique pas a cet article.",
		};
	}
	if (coupon.serviceType && coupon.serviceType !== ctx.serviceType) {
		return {
			valid: false,
			discountCents: 0,
			reason: "Ce code ne s'applique pas a ce type de service.",
		};
	}

	const discountCents = computeDiscount(
		ctx.amountCents,
		coupon.percentOff,
		coupon.amountOff
	);
	if (discountCents <= 0) {
		return {
			valid: false,
			discountCents: 0,
			reason: "Ce code n'offre aucune reduction applicable.",
		};
	}

	return {
		valid: true,
		discountCents,
		coupon: {
			id: coupon.id,
			code: coupon.code,
			percentOff: coupon.percentOff,
			amountOff: coupon.amountOff,
			productId: coupon.productId,
			serviceType: coupon.serviceType,
		},
	};
}
