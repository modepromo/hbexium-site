import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { canAccessAdmin } from "@/lib/rbac";
import type { Role } from "@prisma/client";

export type AdminSessionUser = {
	id: string;
	name: string;
	email: string;
	role: Role;
};

/**
 * Garde serveur pour toutes les pages/actions admin.
 * Redirige vers /login si non connecte, vers / si connecte sans droits admin.
 */
export async function requireAdmin(): Promise<AdminSessionUser> {
	const session = await auth().catch(() => null);
	const user = session?.user;

	if (!user?.id) {
		redirect("/login?callbackUrl=/admin/dashboard");
	}

	const role = user.role as Role;
	if (!canAccessAdmin(role)) {
		redirect("/");
	}

	return {
		id: user.id,
		name: user.name ?? "Administrateur",
		email: user.email ?? "",
		role,
	};
}

/**
 * Garde reservee aux SUPER_ADMIN pour les operations sensibles
 * (reglages de paiement avances, transactions critiques).
 * Redirige un ADMIN standard vers le tableau de bord.
 */
export async function requireSuperAdmin(): Promise<AdminSessionUser> {
	const admin = await requireAdmin();
	if (admin.role !== "SUPER_ADMIN") {
		redirect("/admin/dashboard");
	}
	return admin;
}
