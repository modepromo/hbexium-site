import { prisma } from "@/lib/prisma";
import { captureError, logEvent } from "@/lib/monitoring";
import { provisionHostingAccount } from "@/server/services/spanel.service";
import { ServiceType } from "@prisma/client";

/**
 * Traite une commande dont le paiement est confirme :
 *  1. Marque la commande PAID (puis PROVISIONING/ACTIVE selon provisioning).
 *  2. Enregistre / met a jour le paiement.
 *  3. Cree la facture payee si absente.
 *  4. Provisionne les hebergements (SPanel) des articles avec un domaine.
 * Idempotent : ne recree pas la facture ni les comptes deja existants.
 */
export async function fulfillPaidOrder(input: {
	orderId: string;
	paymentReference?: string;
	provider?: string;
	amountPaidCents?: number;
}) {
	const { orderId } = input;
	try {
		const order = await prisma.order.findUnique({
			where: { id: orderId },
			include: {
				client: { include: { user: true } },
				items: { include: { product: true } },
				invoice: true,
			},
		});
		if (!order) return;

		// Deja traitee : on ne refait rien.
		if (order.status === "PAID" || order.status === "ACTIVE") {
			return;
		}

		// 1) Paiement
		if (input.paymentReference) {
			const existing = await prisma.payment.findFirst({
				where: { orderId, reference: input.paymentReference },
			});
			if (existing) {
				await prisma.payment.update({
					where: { id: existing.id },
					data: { status: "PAID" },
				});
			} else {
				await prisma.payment.create({
					data: {
						orderId,
						provider: input.provider ?? "stripe",
						status: "PAID",
						amount: input.amountPaidCents ?? order.total,
						currency: order.currency,
						reference: input.paymentReference,
					},
				});
			}
		}

		// 2) Statut commande
		await prisma.order.update({
			where: { id: orderId },
			data: { status: "PAID" },
		});

		// 3) Facture payee
		if (!order.invoice) {
			const number = `INV-${Date.now().toString(36).toUpperCase()}`;
			await prisma.invoice.create({
				data: {
					clientId: order.clientId,
					orderId,
					number,
					status: "PAID",
					subtotal: order.subtotal,
					total: order.total,
					paidAt: new Date(),
					items: {
						create: order.items.map((it) => ({
							description: it.product?.name ?? "Article",
							quantity: it.quantity,
							unitPrice: it.unitPrice,
							total: it.total,
						})),
					},
				},
			});
		} else if (order.invoice.status !== "PAID") {
			await prisma.invoice.update({
				where: { id: order.invoice.id },
				data: { status: "PAID", paidAt: new Date() },
			});
		}

		// 4) Provisioning hebergement
		let provisionedAny = false;
		for (const item of order.items) {
			if (item.product?.type !== ServiceType.HOSTING) continue;
			const config = (item.config ?? {}) as Record<string, unknown>;
			const domain =
				typeof config.domain === "string" ? config.domain.trim() : "";
			if (!domain || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) continue;

			const existing = await prisma.hostingAccount.findFirst({
				where: { clientId: order.clientId, domain },
			});
			if (existing) {
				provisionedAny = true;
				continue;
			}

			const service = await prisma.activeService.create({
				data: {
					clientId: order.clientId,
					type: ServiceType.HOSTING,
					name: `Hebergement ${domain}`,
					domain,
					status: "provisioning",
				},
			});
			await provisionHostingAccount({
				clientId: order.clientId,
				serviceId: service.id,
				domain,
				plan:
					typeof config.plan === "string" && config.plan
						? config.plan
						: item.product.slug,
				email: order.client.user.email,
			});
			provisionedAny = true;
		}

		if (provisionedAny) {
			await prisma.order.update({
				where: { id: orderId },
				data: { status: "PROVISIONING" },
			});
		}

		// Notification client
		await prisma.notification.create({
			data: {
				userId: order.client.user.id,
				title: "Paiement confirme",
				body: `Votre commande #${orderId.slice(-8)} est confirmee. Merci !`,
			},
		});

		logEvent("order_fulfilled", { orderId, provisionedAny });
	} catch (error) {
		captureError(error, { route: "order-fulfillment", orderId });
	}
}
