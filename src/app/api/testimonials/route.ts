import { ok, fail } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

export async function GET() {
	try {
		const items = await prisma.testimonial.findMany({
			where: { active: true },
			orderBy: { name: "asc" },
		});
		return ok({ resource: "testimonials", items });
	} catch {
		return ok({ resource: "testimonials", items: [] });
	}
}

export async function POST(req: Request) {
	const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
	if (!body) return fail("Corps de requete invalide.", 400);

	const name = String(body.name ?? "").trim();
	const quote = String(body.quote ?? "").trim();
	const role = String(body.role ?? "").trim() || null;
	const company = String(body.company ?? "").trim() || null;
	const ratingRaw = Number.parseInt(String(body.rating ?? "5"), 10);
	const rating = Number.isFinite(ratingRaw)
		? Math.min(5, Math.max(1, ratingRaw))
		: 5;

	if (name.length < 2) return fail("Le nom est requis.", 422);
	if (quote.length < 10)
		return fail("Le temoignage doit contenir au moins 10 caracteres.", 422);
	if (name.length > 120 || quote.length > 2000)
		return fail("Contenu trop long.", 422);

	try {
		// Cree en attente de moderation (active: false) : l'admin valide avant
		// publication sur le site.
		const created = await prisma.testimonial.create({
			data: { name, quote, role, company, rating, active: false },
		});
		return ok(
			{ resource: "testimonials", id: created.id, status: "pending" },
			{ status: 201 }
		);
	} catch {
		return fail("Impossible d'enregistrer le temoignage.", 500, "SERVER_ERROR");
	}
}
