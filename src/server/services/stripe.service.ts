import Stripe from "stripe";

export function isStripeConfigured(): boolean {
	return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function stripeClient(): Stripe {
	if (!process.env.STRIPE_SECRET_KEY) {
		throw new Error("STRIPE_SECRET_KEY missing");
	}
	return new Stripe(process.env.STRIPE_SECRET_KEY);
}

function appUrl(): string {
	return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

/**
 * Session Checkout basee sur un Price Stripe existant (abonnement recurrent).
 * Conservee pour la compatibilite ascendante.
 */
export async function createStripeCheckoutSession(input: {
	priceId: string;
	orderId?: string;
	customerEmail?: string;
	mode?: "payment" | "subscription";
}) {
	const stripe = stripeClient();
	return stripe.checkout.sessions.create({
		mode: input.mode ?? "subscription",
		customer_email: input.customerEmail,
		line_items: [{ price: input.priceId, quantity: 1 }],
		metadata: { orderId: input.orderId ?? "manual" },
		success_url: `${appUrl()}/order/confirmation?session_id={CHECKOUT_SESSION_ID}`,
		cancel_url: `${appUrl()}/order/cart`,
		allow_promotion_codes: true,
	});
}

/**
 * Session Checkout pour une commande HBexium (montants dynamiques).
 * - Cree les line_items a partir des articles de la commande (prix plein).
 * - Applique la remise calculee en interne via un coupon Stripe ephemere
 *   (amount_off, duration once) pour conserver l'itemisation et la tracabilite.
 */
export async function createOrderCheckoutSession(input: {
	orderId: string;
	customerEmail?: string;
	currency: string;
	items: { name: string; unitAmountCents: number; quantity: number }[];
	discountCents: number;
	couponCode?: string;
}) {
	const stripe = stripeClient();
	const currency = input.currency.toLowerCase();

	const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
		input.items.map((item) => ({
			quantity: item.quantity,
			price_data: {
				currency,
				unit_amount: item.unitAmountCents,
				product_data: { name: item.name },
			},
		}));

	const params: Stripe.Checkout.SessionCreateParams = {
		mode: "payment",
		customer_email: input.customerEmail,
		line_items: lineItems,
		metadata: { orderId: input.orderId },
		success_url: `${appUrl()}/order/confirmation?session_id={CHECKOUT_SESSION_ID}&order=${input.orderId}`,
		cancel_url: `${appUrl()}/order/checkout?canceled=1`,
	};

	if (input.discountCents > 0) {
		const coupon = await stripe.coupons.create({
			amount_off: input.discountCents,
			currency,
			duration: "once",
			name: input.couponCode ? `Code ${input.couponCode}` : "Remise HBexium",
		});
		params.discounts = [{ coupon: coupon.id }];
	}

	return stripe.checkout.sessions.create(params);
}
