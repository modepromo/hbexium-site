import { z } from "zod";
import { auth } from "@/lib/auth";
import { fail, ok } from "@/lib/api-response";
import { captureError } from "@/lib/monitoring";
import { createStripeCheckoutSession } from "@/server/services/stripe.service";

const stripeCheckoutSchema = z.object({
	priceId: z.string().min(3),
	orderId: z.string().min(3).optional(),
	mode: z.enum(["payment", "subscription"]).optional(),
});

export async function POST(req: Request) {
	const session = await auth();

	if (!session?.user?.id) {
		return fail("Authentication required", 401, "UNAUTHORIZED");
	}

	try {
		const body = await req.json();
		const parsed = stripeCheckoutSchema.safeParse(body);

		if (!parsed.success) {
			return fail("Invalid checkout payload", 422, "VALIDATION_ERROR");
		}

		const checkoutSession = await createStripeCheckoutSession({
			priceId: parsed.data.priceId,
			orderId: parsed.data.orderId,
			customerEmail: session.user.email ?? undefined,
			mode: parsed.data.mode,
		});

		return ok({ id: checkoutSession.id, url: checkoutSession.url });
	} catch (error) {
		captureError(error, {
			route: "api/payments/stripe/checkout",
			actorId: session.user.id,
		});
		return fail("Unable to create checkout session", 500, "CHECKOUT_ERROR");
	}
}