import { z } from "zod";
import { auth } from "@/lib/auth";
import { fail, ok } from "@/lib/api-response";
import { captureError } from "@/lib/monitoring";
import { capturePayPalOrder } from "@/server/services/paypal.service";

const captureSchema = z.object({
	paypalOrderId: z.string().min(3),
});

export async function POST(req: Request) {
	const session = await auth();

	if (!session?.user?.id) {
		return fail("Authentication required", 401, "UNAUTHORIZED");
	}

	try {
		const body = await req.json();
		const parsed = captureSchema.safeParse(body);

		if (!parsed.success) {
			return fail("Invalid PayPal capture payload", 422, "VALIDATION_ERROR");
		}

		return ok(await capturePayPalOrder(parsed.data.paypalOrderId));
	} catch (error) {
		captureError(error, {
			route: "api/payments/paypal/capture",
			actorId: session.user.id,
		});
		return fail("Unable to capture PayPal order", 500, "PAYPAL_CAPTURE_ERROR");
	}
}