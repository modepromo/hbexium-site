import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canAccessAdmin } from "@/lib/rbac";
import { createSpanelSsoUrl } from "@/server/services/spanel.service";
import type { Role } from "@prisma/client";

/**
 * SSO 1 clic vers le SPanel du client.
 * GET /api/hosting/:id/sso
 * - Verifie la session
 * - Verifie que le compte d'hebergement appartient bien au client (ou admin)
 * - Genere une URL de session SPanel a usage unique cote serveur
 * - Redirige le client, deja connecte, vers son panneau
 */
export async function GET(
	req: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	const { id } = await params;
	const session = await auth().catch(() => null);
	const user = session?.user;

	if (!user?.id) {
		const url = new URL("/login", req.url);
		url.searchParams.set("callbackUrl", `/api/hosting/${id}/sso`);
		return NextResponse.redirect(url);
	}

	const account = await prisma.hostingAccount
		.findUnique({ where: { id }, include: { client: true } })
		.catch(() => null);

	const backToServices = new URL("/client/services", req.url);

	if (!account) {
		backToServices.searchParams.set("spanel", "notfound");
		return NextResponse.redirect(backToServices);
	}

	// RBAC : le compte doit appartenir au client connecte, sauf admin/staff
	const isOwner = account.client?.userId === user.id;
	if (!isOwner && !canAccessAdmin(user.role as Role)) {
		return new NextResponse("Accès refusé", { status: 403 });
	}

	const result = await createSpanelSsoUrl(id);

	if (!result.ok) {
		backToServices.searchParams.set("spanel", result.reason);
		return NextResponse.redirect(backToServices);
	}

	return NextResponse.redirect(result.url);
}
