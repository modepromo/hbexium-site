import { fail, ok } from "@/lib/api-response";
import { captureError, logEvent } from "@/lib/monitoring";
import { prisma } from "@/lib/prisma";
import { stripeClient } from "@/server/services/stripe.service";
import { fulfillPaidOrder } from "@/server/services/order-fulfillment.service";
import type Stripe from "stripe";

export async function POST(req: Request) {
	try {
		const signature = req.headers.get("stripe-signature");
		const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

		if (!signature || !webhookSecret) {
			return fail("Missing signature", 400, "WEBHOOK_SIGNATURE_MISSING");
		}

		const rawBody = await req.text();
		const event = stripeClient().webhooks.constructEvent(
			rawBody,
			signature,
			webhookSecret
		);

		const alreadyProcessed = await prisma.auditLog.findFirst({
			where: {
				entity: "stripe_webhook",
				entityId: event.id,
			},
			select: {
				id: true,
			},
		});

		if (alreadyProcessed) {
			return ok({ received: true, duplicate: true, type: event.type });
		}

		await prisma.auditLog.create({
			data: {
				action: "stripe_webhook_received",
				entity: "stripe_webhook",
				entityId: event.id,
				metadata: {
					type: event.type,
				},
			},
		});

		// Traitement metier des evenements de paiement.
		if (
			event.type === "checkout.session.completed" ||
			event.type === "checkout.session.async_payment_succeeded"
		) {
			const session = event.data.object as Stripe.Checkout.Session;
			const orderId = session.metadata?.orderId;
			if (
				orderId &&
				orderId !== "manual" &&
				(session.payment_status === "paid" || session.status === "complete")
			) {
				await fulfillPaidOrder({
					orderId,
					provider: "stripe",
					paymentReference:
						typeof session.payment_intent === "string"
							? session.payment_intent
							: session.id,
					amountPaidCents: session.amount_total ?? undefined,
				});
			}
		}

		logEvent("stripe_webhook_processed", {
			eventId: event.id,
			type: event.type,
		});

		return ok({ received: true, type: event.type });
	} catch (error) {
		captureError(error, {
			route: "api/webhooks/stripe",
		});
		return fail("Invalid webhook payload", 400, "WEBHOOK_ERROR");
	}
}