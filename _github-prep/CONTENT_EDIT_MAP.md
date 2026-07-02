# CONTENT_EDIT_MAP

## But
Identifier les contenus pouvant devenir editables sans code, classer le risque, et separer ce qui doit rester technique.

## Legende de risque
- Faible: remplacement de textes/CTA sans impact logique.
- Moyen: impact de structure de page ou de templates repetes.
- Eleve: impact sur logique metier, auth, paiements, donnees clientes.

## Cartographie

| Zone | Fichier(s) actuel(s) | Type de contenu | Cible future | Risque | Notes |
|---|---|---|---|---|---|
| Hero home | src/components/sections/hero.tsx | Titre, sous-titre, CTA, trust points | content/site/home.yaml | Faible | Commencer ici |
| Home sections marketing | src/app/page.tsx | Blocs texte, stats, FAQ courte, CTA | content/site/home.yaml + content/site/faq-home.yaml | Moyen | Plusieurs sections en dur |
| About | src/app/about/page.tsx | Titre, paragraphes, cartes valeurs | content/pages/about.md | Faible | Bonne candidate markdown |
| Contact (labels, placeholders) | src/app/contact/page.tsx | Labels formulaire, texte intro, CTA | content/pages/contact.yaml | Moyen | Ne pas toucher endpoint /api/contact |
| Solutions | src/app/solutions/page.tsx | Intro + cartes solution | content/pages/solutions.yaml | Faible | Donnees deja proches de defaults |
| Pricing marketing | src/app/pricing/page.tsx + src/content/defaults.ts | Textes + labels plan | content/pricing/plans.yaml | Moyen | Laisser prix transactionnels en base |
| Services publics | src/app/services/page.tsx + public-content.service.ts | Intro + cards | content/pages/services.yaml | Moyen | Coexistence avec DB/fallback |
| FAQ publique | src/app/faq/page.tsx + DB | Questions/reponses | content/faq/public.yaml | Moyen | DB actuelle deja editable admin |
| Blog listing/header | src/app/blog/page.tsx | Intro, labels | content/pages/blog.yaml | Faible | Articles restent en DB (phase initiale) |
| Temoignages listing/header | src/app/testimonials/page.tsx | Intro, aide, CTA | content/pages/testimonials.yaml | Faible | Entries deja en DB |
| Partenaires listing/header | src/app/partners/page.tsx | Intro + CTA partenariat | content/pages/partners.yaml | Faible | Entries deja en DB |
| Footer meta | src/components/layout/site-footer.tsx + settings DB | Tagline, email, tel, address | content/site/footer.yaml | Moyen | Arbitrer DB vs Git source unique |
| Header nav labels | src/components/layout/site-header.tsx | Libelles menu | content/site/navigation.yaml | Faible | Aucun impact URL |
| Pages placeholder legal/docs | src/app/terms/page.tsx, src/app/privacy/page.tsx, src/app/cookies/page.tsx, src/app/docs/page.tsx, src/app/tutorials/page.tsx, src/app/knowledge-base/page.tsx | Contenu long + sections | content/legal/*.md + content/docs/*.md | Faible | Priorite forte pour CMS |

## A garder non-editable (technique)
- Auth et RBAC: src/lib/auth.ts, src/lib/rbac.ts, src/lib/admin-guard.ts
- Paiements et webhooks: src/app/api/payments, src/app/api/webhooks, src/app/order/actions.ts
- Schema Prisma et logique transactionnelle: prisma/schema.prisma, src/server/services/*
- Middleware et securite headers: src/middleware.ts, next.config.ts
- Flux admin billing/tickets/hosting et logique metier associee

## Ordre de conversion recommande (safe)
1. Pages placeholder legal/docs/tutorials/knowledge-base
2. Hero + CTA home + sections statiques
3. Navigation/footer labels
4. About/solutions/contact copy
5. FAQ/blog/testimonials headers
6. Eventuellement articles complets en markdown (plus tard)

## Regle de migration
Toujours conserver un fallback applicatif tant que la nouvelle source de contenu n'est pas validee en preproduction.
