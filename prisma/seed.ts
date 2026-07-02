import { PrismaClient, BillingCycle, ServiceType } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

// --------------------------------------------------------------------------
// Contenu du site (source de verite initiale, synchronisee vers la base)
// --------------------------------------------------------------------------

const services: {
	slug: string;
	title: string;
	summary: string;
	body: string;
	type: ServiceType;
}[] = [
	{
		slug: "hebergement-web-reseller",
		title: "Hebergement Web Reseller",
		summary:
			"Hebergement professionnel sous marque HBexium pour sites web, emails, SSL et sauvegardes.",
		body: "Lancez vos sites sur une infrastructure rapide, securisee et accompagnee par un support local. SSL inclus, emails professionnels, sauvegardes regulieres et migration assistee.",
		type: ServiceType.HOSTING,
	},
	{
		slug: "creation-sites-web-premium",
		title: "Creation de Sites Web Premium",
		summary:
			"Sites vitrines, institutionnels, ONG, PME et e-commerce avec UX haut de gamme.",
		body: "Creez une presence digitale credible, rapide, responsive et optimisee pour convertir. Design sur mesure, SEO technique et performance integree.",
		type: ServiceType.WEBSITE,
	},
	{
		slug: "microsoft-365-ong-entreprises",
		title: "Microsoft 365 pour ONG et Entreprises",
		summary:
			"Installation, configuration, securite, migration et formation Microsoft 365.",
		body: "Centralisez emails, fichiers, reunions et collaboration dans un environnement securise : Outlook, Teams, SharePoint, OneDrive, MFA et gestion des licences.",
		type: ServiceType.MICROSOFT365,
	},
	{
		slug: "odoo-community",
		title: "Odoo Community",
		summary:
			"Installation, personnalisation et maintenance Odoo Community pour digitaliser vos operations.",
		body: "Transformez vos processus internes en systeme de gestion centralise et evolutif : CRM, ventes, inventaire, projets, RH et facturation.",
		type: ServiceType.ODOO,
	},
	{
		slug: "cybersecurite-sauvegarde",
		title: "Cybersecurite & Sauvegarde",
		summary:
			"Audit, protection des comptes, sauvegardes, sensibilisation et plan de reprise.",
		body: "Protegez vos donnees, comptes, emails, sites web et systemes critiques : audit securite, MFA, anti-phishing, sauvegardes et plan de reprise.",
		type: ServiceType.CYBERSECURITY,
	},
	{
		slug: "maintenance-support-it",
		title: "Maintenance & Support IT",
		summary:
			"Support a distance, intervention sur site, gestion du parc et assistance utilisateurs.",
		body: "Un support fiable pour garder vos equipes productives : helpdesk, maintenance preventive, intervention sur site, rapport mensuel et gestion du parc.",
		type: ServiceType.SUPPORT,
	},
];

const faqs: { id: string; question: string; answer: string; order: number }[] = [
	{
		id: "faq-services",
		question: "Quels services propose HBexium ?",
		answer:
			"Hebergement web, creation de sites, Microsoft 365, Odoo, cybersecurite, sauvegarde et support IT, dans une plateforme unifiee.",
		order: 1,
	},
	{
		id: "faq-migration",
		question: "Proposez-vous un accompagnement a la migration ?",
		answer:
			"Oui. Nous prenons en charge la migration de vos sites, emails et donnees avec un plan teste et un temps d'arret minimal.",
		order: 2,
	},
	{
		id: "faq-support",
		question: "Comment fonctionne le support ?",
		answer:
			"Support prioritaire par ticket depuis votre espace client, avec suivi en temps reel et intervention a distance ou sur site selon l'offre.",
		order: 3,
	},
	{
		id: "faq-espace-client",
		question: "Puis-je gerer mes services en ligne ?",
		answer:
			"Oui. Votre espace client centralise commandes, factures, abonnements, hebergements et l'ouverture directe de votre panneau SPanel.",
		order: 4,
	},
	{
		id: "faq-domaine",
		question: "Le domaine est-il inclus dans l'hebergement ?",
		answer:
			"Le domaine peut etre ajoute au devis selon l'extension souhaitee. Nous vous conseillons sur le meilleur choix.",
		order: 5,
	},
	{
		id: "faq-emails",
		question: "Puis-je avoir des emails professionnels ?",
		answer: "Oui, selon le pack choisi, avec configuration et securite incluses.",
		order: 6,
	},
];

const articles: {
	slug: string;
	title: string;
	excerpt: string;
	content: string;
	category: string;
}[] = [
	{
		slug: "choisir-hebergement-web-haiti",
		title: "Comment choisir un hebergement web professionnel en Haiti",
		excerpt:
			"Les criteres techniques et commerciaux pour heberger un site rapide, securise et fiable.",
		content:
			"Choisir un hebergement adapte est determinant pour la performance et la disponibilite de votre site.\n\nPrivilegiez un fournisseur offrant SSL, sauvegardes automatiques, support reactif et une infrastructure surveillee. HBexium vous accompagne du choix du plan a la mise en production.",
		category: "Hosting",
	},
	{
		slug: "securiser-microsoft-365",
		title: "Pourquoi securiser Microsoft 365 des le depart",
		excerpt: "MFA, groupes, permissions, sauvegarde et bonnes pratiques.",
		content:
			"Microsoft 365 concentre emails, fichiers et collaboration : sa securisation est prioritaire.\n\nActivez la MFA, structurez les groupes et permissions, mettez en place une sauvegarde dediee et sensibilisez vos equipes au phishing.",
		category: "Cybersecurite",
	},
	{
		slug: "odoo-community-associations",
		title: "Odoo Community pour associations : cas d'usage",
		excerpt:
			"Centraliser contacts, projets, stocks et facturation avec Odoo Community.",
		content:
			"Odoo Community permet aux associations de centraliser leurs operations sans licence couteuse.\n\nGestion des contacts, suivi des projets, inventaire et facturation dans un seul outil, deploye et maintenu par HBexium.",
		category: "ERP",
	},
];

const testimonials: {
	id: string;
	name: string;
	role: string;
	company: string;
	quote: string;
	rating: number;
}[] = [
	{
		id: "testi-1",
		name: "Marie-Ange Pierre",
		role: "Directrice",
		company: "ONG Espoir Haiti",
		quote:
			"HBexium a migre notre infrastructure Microsoft 365 sans interruption. Equipe reactive et vraiment a l'ecoute.",
		rating: 5,
	},
	{
		id: "testi-2",
		name: "Jean-Robert Louis",
		role: "Gerant",
		company: "Boutique Kreyol",
		quote:
			"Notre site e-commerce est plus rapide et securise. Les ventes ont progresse des le premier mois.",
		rating: 5,
	},
	{
		id: "testi-3",
		name: "Nadege Charles",
		role: "Responsable IT",
		company: "Cabinet Conseil",
		quote:
			"Le support est excellent : reponses claires, interventions rapides et un vrai suivi mensuel.",
		rating: 5,
	},
];

const partners: {
	id: string;
	name: string;
	website: string;
	description: string;
}[] = [
	{
		id: "partner-msft",
		name: "Microsoft 365",
		website: "https://www.microsoft.com/microsoft-365",
		description: "Partenaire productivite et collaboration.",
	},
	{
		id: "partner-scala",
		name: "ScalaHosting / SPanel",
		website: "https://www.scalahosting.com",
		description: "Infrastructure d'hebergement et panneau SPanel.",
	},
	{
		id: "partner-odoo",
		name: "Odoo",
		website: "https://www.odoo.com",
		description: "Solution ERP open source pour la gestion d'entreprise.",
	},
	{
		id: "partner-cf",
		name: "Cloudflare",
		website: "https://www.cloudflare.com",
		description: "Securite, CDN et performance web.",
	},
];

const settings: { key: string; value: unknown }[] = [
	{
		key: "site.tagline",
		value: "Infrastructure numerique premium pour organisations ambitieuses.",
	},
	{ key: "site.contactEmail", value: "contact@hbexium.com" },
	{ key: "site.phone", value: "+509 0000 0000" },
	{ key: "site.address", value: "Port-au-Prince, Haiti" },
	{
		key: "site.socials",
		value: {
			linkedin: "https://www.linkedin.com/company/hbexium",
			facebook: "https://www.facebook.com/hbexium",
		},
	},
	{
		key: "site.promoBanner",
		value: { active: false, text: "" },
	},
];

async function main() {
	// --- Admin ---
	const adminPass = await hash("Admin@123456", 12);
	await prisma.user.upsert({
		where: { email: "admin@hbexium.com" },
		update: {},
		create: {
			email: "admin@hbexium.com",
			name: "HBexium Admin",
			role: "SUPER_ADMIN",
			passwordHash: adminPass,
		},
	});

	// --- Produits + tarifs (tous les plans tarifaires du site) ---
	const products: {
		slug: string;
		name: string;
		amount: number;
		type: ServiceType;
		cycle: BillingCycle;
		featured?: boolean;
	}[] = [
		{ slug: "hosting-starter", name: "HBexium Hosting Starter", amount: 900, type: ServiceType.HOSTING, cycle: BillingCycle.MONTHLY },
		{ slug: "hosting-business", name: "HBexium Hosting Business", amount: 1900, type: ServiceType.HOSTING, cycle: BillingCycle.MONTHLY, featured: true },
		{ slug: "hosting-premium", name: "HBexium Hosting Premium", amount: 3900, type: ServiceType.HOSTING, cycle: BillingCycle.MONTHLY },
		{ slug: "web-pro", name: "Site Web Pro", amount: 120000, type: ServiceType.WEBSITE, cycle: BillingCycle.ONE_TIME },
		{ slug: "m365-pro", name: "Microsoft 365 Pro", amount: 70000, type: ServiceType.MICROSOFT365, cycle: BillingCycle.ONE_TIME },
		{ slug: "odoo-pro", name: "Odoo Gestion Pro", amount: 180000, type: ServiceType.ODOO, cycle: BillingCycle.ONE_TIME },
	];
	for (const p of products) {
		const product = await prisma.product.upsert({
			where: { slug: p.slug },
			update: {
				name: p.name,
				description: p.name,
				type: p.type,
				featured: Boolean(p.featured),
				active: true,
			},
			create: {
				slug: p.slug,
				name: p.name,
				description: p.name,
				type: p.type,
				featured: Boolean(p.featured),
			},
		});
		await prisma.price.upsert({
			where: { id: `${p.slug}-price` },
			update: { amount: p.amount, cycle: p.cycle, active: true },
			create: {
				id: `${p.slug}-price`,
				productId: product.id,
				amount: p.amount,
				cycle: p.cycle,
			},
		});
	}

	// --- Services ---
	for (const s of services) {
		await prisma.service.upsert({
			where: { slug: s.slug },
			update: {
				title: s.title,
				summary: s.summary,
				body: s.body,
				type: s.type,
				active: true,
			},
			create: {
				slug: s.slug,
				title: s.title,
				summary: s.summary,
				body: s.body,
				type: s.type,
				active: true,
			},
		});
	}

	// --- Categories + Articles ---
	for (const a of articles) {
		const categorySlug = a.category
			.toLowerCase()
			.normalize("NFD")
			.replace(/[\u0300-\u036f]/g, "")
			.replace(/[^a-z0-9]+/g, "-")
			.replace(/(^-|-$)/g, "");
		const category = await prisma.category.upsert({
			where: { slug: categorySlug },
			update: {},
			create: { name: a.category, slug: categorySlug },
		});
		await prisma.article.upsert({
			where: { slug: a.slug },
			update: {
				title: a.title,
				excerpt: a.excerpt,
				content: a.content,
				categoryId: category.id,
				published: true,
			},
			create: {
				slug: a.slug,
				title: a.title,
				excerpt: a.excerpt,
				content: a.content,
				categoryId: category.id,
				published: true,
			},
		});
	}

	// --- FAQ ---
	for (const f of faqs) {
		await prisma.fAQ.upsert({
			where: { id: f.id },
			update: { question: f.question, answer: f.answer, order: f.order },
			create: {
				id: f.id,
				question: f.question,
				answer: f.answer,
				order: f.order,
			},
		});
	}

	// --- Temoignages ---
	for (const t of testimonials) {
		await prisma.testimonial.upsert({
			where: { id: t.id },
			update: {
				name: t.name,
				role: t.role,
				company: t.company,
				quote: t.quote,
				rating: t.rating,
				active: true,
			},
			create: {
				id: t.id,
				name: t.name,
				role: t.role,
				company: t.company,
				quote: t.quote,
				rating: t.rating,
				active: true,
			},
		});
	}

	// --- Partenaires ---
	for (const p of partners) {
		await prisma.partner.upsert({
			where: { id: p.id },
			update: {
				name: p.name,
				website: p.website,
				description: p.description,
				active: true,
			},
			create: {
				id: p.id,
				name: p.name,
				website: p.website,
				description: p.description,
				active: true,
			},
		});
	}

	// --- Reglages / contenu ---
	for (const setting of settings) {
		await prisma.setting.upsert({
			where: { key: setting.key },
			update: { value: setting.value as object },
			create: { key: setting.key, value: setting.value as object },
		});
	}

	console.log("Seed termine : admin, produits, services, articles, FAQ, temoignages, partenaires, reglages.");
}

main()
	.catch((e) => {
		console.error(e);
		process.exitCode = 1;
	})
	.finally(() => prisma.$disconnect());

