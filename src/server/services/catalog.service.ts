import { prisma } from "@/lib/prisma";
import { pricingPlans } from "@/content/defaults";
import type { ServiceType } from "@prisma/client";

/**
 * Resolution d'un article achetable a partir d'un slug de plan.
 * Strategie : produit en base d'abord (avec son prix), sinon repli sur le
 * catalogue tarifaire par defaut (src/content/defaults.ts).
 */

export type CheckoutItem = {
	slug: string;
	name: string;
	description: string;
	unitAmountCents: number;
	currency: string;
	cycleLabel: string;
	productId: string | null;
	serviceType: ServiceType | null;
};

function inferType(slug: string): ServiceType | null {
	if (slug.startsWith("hosting")) return "HOSTING";
	if (slug.startsWith("web")) return "WEBSITE";
	if (slug.startsWith("m365")) return "MICROSOFT365";
	if (slug.startsWith("odoo")) return "ODOO";
	return null;
}

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
	try {
		return await fn();
	} catch {
		return fallback;
	}
}

export async function resolveCheckoutItem(
	slug: string
): Promise<CheckoutItem | null> {
	// 1) Produit en base
	const product = await safe(
		() =>
			prisma.product.findUnique({
				where: { slug },
				include: {
					prices: { where: { active: true }, orderBy: { amount: "asc" } },
				},
			}),
		null
	);

	if (product) {
		const price = product.prices[0];
		if (price) {
			return {
				slug: product.slug,
				name: product.name,
				description: product.description,
				unitAmountCents: price.amount,
				currency: price.currency,
				cycleLabel:
					price.cycle === "MONTHLY"
						? "mois"
						: price.cycle === "YEARLY"
							? "an"
							: "unique",
				productId: product.id,
				serviceType: product.type,
			};
		}
	}

	// 2) Repli sur le catalogue tarifaire par defaut
	const plan = pricingPlans.find((p) => p.slug === slug);
	if (!plan) return null;

	return {
		slug: plan.slug,
		name: plan.name,
		description: plan.description,
		unitAmountCents: Math.round(plan.price * 100),
		currency: "USD",
		cycleLabel: plan.cycle,
		productId: product?.id ?? null,
		serviceType: inferType(plan.slug),
	};
}
