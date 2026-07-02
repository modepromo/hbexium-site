import { prisma } from "@/lib/prisma";
import { serviceCatalog, defaultPosts } from "@/content/defaults";

/**
 * Couche de contenu public.
 * Strategie : lecture en base d'abord, repli sur le contenu par defaut
 * (src/content/defaults.ts) si la base est vide ou indisponible.
 * Ainsi le site reste toujours peuple, et se remplit automatiquement
 * des que l'administrateur cree/publie du contenu.
 */

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
	try {
		return await fn();
	} catch {
		return fallback;
	}
}

// --------------------------------------------------------------------------
// Types normalises
// --------------------------------------------------------------------------

export type PublicService = {
	slug: string;
	title: string;
	summary: string;
	type: string;
};

export type PublicServiceDetail = PublicService & {
	hero: string;
	body: string | null;
	features: string[];
	benefits: string[];
	faqs: { question: string; answer: string }[];
};

export type PublicArticle = {
	slug: string;
	title: string;
	excerpt: string;
	category: string;
	createdAt: Date | null;
};

export type PublicArticleDetail = PublicArticle & {
	content: string;
	author: string;
};

export type PublicFaq = { question: string; answer: string };

export type PublicTestimonial = {
	id: string;
	name: string;
	role: string | null;
	company: string | null;
	quote: string;
	rating: number;
};

export type PublicPartner = {
	id: string;
	name: string;
	website: string | null;
	logo: string | null;
	description: string | null;
};

// --------------------------------------------------------------------------
// Repli (fallback) derive du contenu commercial existant
// --------------------------------------------------------------------------

const fallbackServices: PublicServiceDetail[] = serviceCatalog.map((s) => ({
	slug: s.slug,
	title: s.title,
	summary: s.summary,
	type: String(s.type),
	hero: s.hero,
	body: null,
	features: s.features,
	benefits: s.benefits,
	faqs: s.faqs.map(([question, answer]) => ({ question, answer })),
}));

const fallbackFaqs: PublicFaq[] = [
	{
		question: "Quels services propose HBexium ?",
		answer:
			"Hebergement web, creation de sites, Microsoft 365, Odoo, cybersecurite, sauvegarde et support IT, dans une plateforme unifiee.",
	},
	{
		question: "Proposez-vous un accompagnement a la migration ?",
		answer:
			"Oui. Nous prenons en charge la migration de vos sites, emails et donnees avec un plan teste et un temps d'arret minimal.",
	},
	{
		question: "Comment fonctionne le support ?",
		answer:
			"Support prioritaire par ticket depuis votre espace client, avec suivi en temps reel et intervention a distance ou sur site selon l'offre.",
	},
	{
		question: "Puis-je gerer mes services en ligne ?",
		answer:
			"Oui. Votre espace client centralise commandes, factures, abonnements, hebergements et ouverture directe de votre panneau SPanel.",
	},
	// FAQ specifiques aux services (aplaties)
	...serviceCatalog.flatMap((s) =>
		s.faqs.map(([question, answer]) => ({ question, answer }))
	),
];

const fallbackTestimonials: PublicTestimonial[] = [
	{
		id: "seed-1",
		name: "Marie-Ange Pierre",
		role: "Directrice",
		company: "ONG Espoir Haiti",
		quote:
			"HBexium a migre notre infrastructure Microsoft 365 sans interruption. Equipe reactive et vraiment a l'ecoute.",
		rating: 5,
	},
	{
		id: "seed-2",
		name: "Jean-Robert Louis",
		role: "Gerant",
		company: "Boutique Kreyol",
		quote:
			"Notre site e-commerce est plus rapide et securise. Les ventes ont progresse des le premier mois.",
		rating: 5,
	},
	{
		id: "seed-3",
		name: "Nadege Charles",
		role: "Responsable IT",
		company: "Cabinet Conseil",
		quote:
			"Le support est excellent : reponses claires, interventions rapides et un vrai suivi mensuel.",
		rating: 5,
	},
];

const fallbackPartners: PublicPartner[] = [
	{
		id: "seed-msft",
		name: "Microsoft 365",
		website: "https://www.microsoft.com/microsoft-365",
		logo: null,
		description: "Partenaire productivite et collaboration.",
	},
	{
		id: "seed-scala",
		name: "ScalaHosting / SPanel",
		website: "https://www.scalahosting.com",
		logo: null,
		description: "Infrastructure d'hebergement et panneau SPanel.",
	},
	{
		id: "seed-odoo",
		name: "Odoo",
		website: "https://www.odoo.com",
		logo: null,
		description: "Solution ERP open source pour la gestion d'entreprise.",
	},
	{
		id: "seed-cf",
		name: "Cloudflare",
		website: "https://www.cloudflare.com",
		logo: null,
		description: "Securite, CDN et performance web.",
	},
];

const fallbackArticles: PublicArticleDetail[] = defaultPosts.map((p) => ({
	slug: p.slug,
	title: p.title,
	excerpt: p.excerpt,
	category: p.category,
	createdAt: null,
	author: p.author,
	content: `${p.excerpt}\n\nCet article sera bientot enrichi par l'equipe HBexium. Contactez-nous pour un accompagnement personnalise sur ce sujet.`,
}));

// --------------------------------------------------------------------------
// Services
// --------------------------------------------------------------------------

export async function getPublicServices(): Promise<PublicService[]> {
	const rows = await safe(
		() =>
			prisma.service.findMany({
				where: { active: true },
				orderBy: { createdAt: "asc" },
			}),
		[]
	);
	if (rows.length === 0) {
		return fallbackServices.map(({ slug, title, summary, type }) => ({
			slug,
			title,
			summary,
			type,
		}));
	}
	return rows.map((s) => ({
		slug: s.slug,
		title: s.title,
		summary: s.summary,
		type: String(s.type),
	}));
}

export async function getPublicServiceDetail(
	slug: string
): Promise<PublicServiceDetail | null> {
	const fromDefaults = fallbackServices.find((s) => s.slug === slug) ?? null;

	const row = await safe(
		() =>
			prisma.service.findUnique({
				where: { slug },
				include: { faqs: { orderBy: { order: "asc" } } },
			}),
		null
	);

	if (!row) return fromDefaults;

	return {
		slug: row.slug,
		title: row.title,
		summary: row.summary,
		type: String(row.type),
		hero: row.summary || fromDefaults?.hero || row.title,
		body: row.body ?? null,
		// Les listes riches ne sont pas stockees en base : on complete avec le
		// contenu par defaut correspondant au meme slug s'il existe.
		features: fromDefaults?.features ?? [],
		benefits: fromDefaults?.benefits ?? [],
		faqs:
			row.faqs.length > 0
				? row.faqs.map((f) => ({ question: f.question, answer: f.answer }))
				: (fromDefaults?.faqs ?? []),
	};
}

// --------------------------------------------------------------------------
// Blog
// --------------------------------------------------------------------------

export async function getPublicArticles(): Promise<PublicArticle[]> {
	const rows = await safe(
		() =>
			prisma.article.findMany({
				where: { published: true },
				orderBy: { createdAt: "desc" },
				include: { category: true },
			}),
		[]
	);
	if (rows.length === 0) {
		return fallbackArticles.map(({ slug, title, excerpt, category, createdAt }) => ({
			slug,
			title,
			excerpt,
			category,
			createdAt,
		}));
	}
	return rows.map((a) => ({
		slug: a.slug,
		title: a.title,
		excerpt: a.excerpt,
		category: a.category?.name ?? "Actualites",
		createdAt: a.createdAt,
	}));
}

export async function getPublicArticleDetail(
	slug: string
): Promise<PublicArticleDetail | null> {
	const row = await safe(
		() =>
			prisma.article.findFirst({
				where: { slug, published: true },
				include: { category: true },
			}),
		null
	);
	if (row) {
		return {
			slug: row.slug,
			title: row.title,
			excerpt: row.excerpt,
			category: row.category?.name ?? "Actualites",
			createdAt: row.createdAt,
			content: row.content,
			author: "Equipe HBexium",
		};
	}
	return fallbackArticles.find((a) => a.slug === slug) ?? null;
}

// --------------------------------------------------------------------------
// FAQ
// --------------------------------------------------------------------------

export async function getPublicFaqs(): Promise<PublicFaq[]> {
	const rows = await safe(
		() =>
			prisma.fAQ.findMany({
				orderBy: { order: "asc" },
			}),
		[]
	);
	if (rows.length === 0) return fallbackFaqs;
	return rows.map((f) => ({ question: f.question, answer: f.answer }));
}

// --------------------------------------------------------------------------
// Temoignages
// --------------------------------------------------------------------------

export async function getPublicTestimonials(): Promise<PublicTestimonial[]> {
	const rows = await safe(
		() =>
			prisma.testimonial.findMany({
				where: { active: true },
				orderBy: { name: "asc" },
			}),
		[]
	);
	if (rows.length === 0) return fallbackTestimonials;
	return rows.map((t) => ({
		id: t.id,
		name: t.name,
		role: t.role,
		company: t.company,
		quote: t.quote,
		rating: t.rating,
	}));
}

// --------------------------------------------------------------------------
// Partenaires
// --------------------------------------------------------------------------

export async function getPublicPartners(): Promise<PublicPartner[]> {
	const rows = await safe(
		() =>
			prisma.partner.findMany({
				where: { active: true },
				orderBy: { name: "asc" },
			}),
		[]
	);
	if (rows.length === 0) return fallbackPartners;
	return rows.map((p) => ({
		id: p.id,
		name: p.name,
		website: p.website,
		logo: p.logo,
		description: p.description,
	}));
}

// --------------------------------------------------------------------------
// Reglages (contenu editable)
// --------------------------------------------------------------------------

export type SiteSettings = {
	tagline: string;
	contactEmail: string;
	phone: string;
	address: string;
	socials: Record<string, string>;
};

const defaultSettings: SiteSettings = {
	tagline: "Infrastructure numerique premium pour organisations ambitieuses.",
	contactEmail: "contact@hbexium.com",
	phone: "+509 0000 0000",
	address: "Port-au-Prince, Haiti",
	socials: {},
};

export async function getSiteSettings(): Promise<SiteSettings> {
	const rows = await safe(() => prisma.setting.findMany(), []);
	const map: Record<string, unknown> = {};
	for (const row of rows) map[row.key] = row.value;

	const asString = (key: string, fallback: string) => {
		const v = map[key];
		return typeof v === "string" && v.trim() ? v : fallback;
	};

	let socials = defaultSettings.socials;
	const rawSocials = map["site.socials"];
	if (rawSocials && typeof rawSocials === "object") {
		socials = rawSocials as Record<string, string>;
	}

	return {
		tagline: asString("site.tagline", defaultSettings.tagline),
		contactEmail: asString("site.contactEmail", defaultSettings.contactEmail),
		phone: asString("site.phone", defaultSettings.phone),
		address: asString("site.address", defaultSettings.address),
		socials,
	};
}
