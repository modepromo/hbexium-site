"use server";

import { revalidatePath } from "next/cache";
import { TicketPriority } from "@prisma/client";
import { signOut } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getClientIdentity } from "@/server/services/client-portal.service";

export async function signOutAction() {
	await signOut({ redirectTo: "/login" });
}

export type ActionState = { ok: boolean; message: string };

const allowedPriorities = ["LOW", "NORMAL", "HIGH", "URGENT"] as const;

export async function createTicketAction(
	_prev: ActionState,
	formData: FormData
): Promise<ActionState> {
	const identity = await getClientIdentity();
	if (!identity) {
		return { ok: false, message: "Session expirée. Veuillez vous reconnecter." };
	}

	const subject = String(formData.get("subject") ?? "").trim();
	const message = String(formData.get("message") ?? "").trim();
	const priorityRaw = String(formData.get("priority") ?? "NORMAL");
	const priority = (allowedPriorities as readonly string[]).includes(priorityRaw)
		? (priorityRaw as TicketPriority)
		: TicketPriority.NORMAL;

	if (subject.length < 4) {
		return { ok: false, message: "Le sujet doit contenir au moins 4 caractères." };
	}
	if (message.length < 10) {
		return { ok: false, message: "Le message doit contenir au moins 10 caractères." };
	}

	try {
		await prisma.ticket.create({
			data: {
				userId: identity.userId,
				clientId: identity.clientId ?? undefined,
				subject,
				message,
				priority,
			},
		});
		revalidatePath("/client/support");
		return { ok: true, message: "Votre demande a bien été envoyée." };
	} catch {
		return {
			ok: false,
			message: "Impossible d'enregistrer la demande pour le moment.",
		};
	}
}

export async function replyTicketAction(
	_prev: ActionState,
	formData: FormData
): Promise<ActionState> {
	const identity = await getClientIdentity();
	if (!identity) {
		return { ok: false, message: "Session expirée. Veuillez vous reconnecter." };
	}

	const ticketId = String(formData.get("ticketId") ?? "");
	const message = String(formData.get("message") ?? "").trim();

	if (!ticketId) return { ok: false, message: "Ticket introuvable." };
	if (message.length < 2) {
		return { ok: false, message: "Le message est trop court." };
	}

	try {
		const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
		if (!ticket || ticket.userId !== identity.userId) {
			return { ok: false, message: "Accès refusé à ce ticket." };
		}
		await prisma.ticketReply.create({
			data: { ticketId, authorId: identity.userId, message },
		});
		await prisma.ticket.update({
			where: { id: ticketId },
			data: { status: "PENDING" },
		});
		revalidatePath("/client/support");
		return { ok: true, message: "Réponse envoyée." };
	} catch {
		return { ok: false, message: "Impossible d'envoyer la réponse." };
	}
}

export async function markAllNotificationsReadAction() {
	const identity = await getClientIdentity();
	if (!identity) return;

	try {
		await prisma.notification.updateMany({
			where: { userId: identity.userId, read: false },
			data: { read: true },
		});
		revalidatePath("/client/notifications");
		revalidatePath("/client/dashboard");
	} catch {
		// silent: DB unavailable
	}
}

export async function updateProfileAction(
	_prev: ActionState,
	formData: FormData
): Promise<ActionState> {
	const identity = await getClientIdentity();
	if (!identity) {
		return { ok: false, message: "Session expirée. Veuillez vous reconnecter." };
	}

	const name = String(formData.get("name") ?? "").trim();
	const phone = String(formData.get("phone") ?? "").trim();
	const company = String(formData.get("company") ?? "").trim();
	const country = String(formData.get("country") ?? "").trim();
	const address = String(formData.get("address") ?? "").trim();
	const organizationName = String(formData.get("organizationName") ?? "").trim();
	const billingEmail = String(formData.get("billingEmail") ?? "").trim();

	if (name.length < 2) {
		return { ok: false, message: "Le nom doit contenir au moins 2 caractères." };
	}

	try {
		await prisma.user.update({
			where: { id: identity.userId },
			data: {
				name,
				profile: {
					upsert: {
						create: { phone, company, country, address },
						update: { phone, company, country, address },
					},
				},
			},
		});

		if (identity.clientId) {
			await prisma.client.update({
				where: { id: identity.clientId },
				data: {
					organizationName: organizationName || null,
					billingEmail: billingEmail || null,
				},
			});
		}

		revalidatePath("/client/profile");
		return { ok: true, message: "Profil mis à jour avec succès." };
	} catch {
		return { ok: false, message: "Impossible de mettre à jour le profil." };
	}
}

export async function updatePreferencesAction(
	_prev: ActionState,
	formData: FormData
): Promise<ActionState> {
	const identity = await getClientIdentity();
	if (!identity) {
		return { ok: false, message: "Session expirée. Veuillez vous reconnecter." };
	}

	const preferences = {
		emailNotifications: formData.get("emailNotifications") === "on",
		productUpdates: formData.get("productUpdates") === "on",
		securityAlerts: formData.get("securityAlerts") === "on",
	};

	try {
		await prisma.setting.upsert({
			where: { key: `pref:${identity.userId}` },
			create: { key: `pref:${identity.userId}`, value: preferences },
			update: { value: preferences },
		});
		revalidatePath("/client/settings");
		return { ok: true, message: "Préférences enregistrées." };
	} catch {
		return { ok: false, message: "Impossible d'enregistrer les préférences." };
	}
}
