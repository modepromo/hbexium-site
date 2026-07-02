import { z } from "zod";
import { auth } from "@/lib/auth";
import { fail, ok } from "@/lib/api-response";
import { captureError } from "@/lib/monitoring";
import { prisma } from "@/lib/prisma";
import { canAccessAdmin } from "@/lib/rbac";
import { createPayPalOrder } from "@/server/services/paypal.service";

const createPayPalOrderSchema = z.object({
	orderId: z.string().min(3),
	currency: z.string().length(3).optional(),
});

export async function POST(req: Request) {
	const session = await auth();

	if (!session?.user?.id) {
		return fail("Authentication required", 401, "UNAUTHORIZED");
	}

	try {
		const body = await req.json();
		const parsed = createPayPalOrderSchema.safeParse(body);

		if (!parsed.success) {
			return fail("Invalid PayPal order payload", 422, "VALIDATION_ERROR");
		}

		const order = await prisma.order.findUnique({
			where: { id: parsed.data.orderId },
			select: {
				id: true,
				total: true,
				currency: true,
				client: {
					select: {
						userId: true,
					},
				},
			},
		});

		if (!order) {
			return fail("Order not found", 404, "NOT_FOUND");
		}

		const isOwner = order.client.userId === session.user.id;
		if (!isOwner && !canAccessAdmin(session.user.role)) {
			return fail("Access denied", 403, "FORBIDDEN");
		}

		const payload = await createPayPalOrder({
			amount: order.total,
			currency: parsed.data.currency ?? order.currency,
			orderId: order.id,
		});

		return ok(payload, { status: 201 });
	} catch (error) {
		captureError(error, {
			route: "api/payments/paypal/create-order",
			actorId: session.user.id,
		});
		return fail("Unable to create PayPal order", 500, "PAYPAL_ORDER_ERROR");
	}
}