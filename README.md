# HBexium Consulting - Platform

Application Next.js + TypeScript + Prisma pour site vitrine, parcours commande,
espace client et espace admin.

## Stack
- Next.js (App Router)
- TypeScript
- Prisma (MySQL)
- NextAuth/Auth.js
- Tailwind CSS
- Vitest

## Demarrage local

1. Installer les dependances

```bash
npm install
```

2. Preparer l'environnement

```bash
cp .env.example .env
```

3. Initialiser Prisma

```bash
npx prisma generate
npx prisma db push
```

4. (Optionnel) Injecter les donnees de depart

```bash
npm run seed
```

5. Lancer le projet

```bash
npm run dev
```

## Scripts utiles
- `npm run dev` : mode developpement
- `npm run build` : build production
- `npm run start` : demarrage production local
- `npm run lint` : lint
- `npm run typecheck` : verification TypeScript
- `npm run test` : tests unitaires
- `npm run ci` : pipeline locale (typecheck + test + build)

## Variables d'environnement critiques
- `DATABASE_URL`
- `AUTH_SECRET`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL`
- `NEXT_PUBLIC_APP_URL`

Paiements (si actifs):
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `PAYPAL_CLIENT_ID`
- `PAYPAL_CLIENT_SECRET`

SPanel (provisioning auto):
- `SPANEL_API_URL`
- `SPANEL_API_TOKEN`
- `SPANEL_SERVER_HOST`
- `SPANEL_ENC_KEY`

## Endpoints de sante
- `/api/health`
- `/api/ready`

## Prototype CMS retenu (Decap)
Le choix CMS retenu est Decap, en mode prudent et isole.

- Interface CMS: `public/cms/index.html` (accessible via `/cms`)
- Configuration: `public/cms/config.yml`
- Contenus prototype: `content/site/*`, `content/pages/*`
- Documentation prototype: `_cms-prototype/decap/README.md`

Mode local gratuit:

```bash
npm run dev
npx decap-server
```

Puis ouvrir `/cms`.

Important: ce prototype n'est pas encore branche au rendu public principal.

## Scripts de preparation GitHub/CMS
- `bash scripts/phase0-github-baseline.sh`
	- initialise Git local
	- connecte le remote
	- cree un commit baseline
	- cree et pousse un tag baseline
- `bash scripts/phase1-decap-branch.sh`
	- cree/pousse la branche `feat/cms-prototype-decap`
	- commit le prototype Decap isole

## Documentation de preparation GitHub / CMS
Les documents de preservation, migration et rollback sont dans:

- `_github-prep/README.md`
- `_github-prep/BASELINE_REFERENCE.md`
- `_github-prep/MIGRATION_PLAN.md`
- `_github-prep/CMS_READINESS_AUDIT.md`
- `_github-prep/CONTENT_EDIT_MAP.md`
- `_github-prep/CMS_FREE_OPTIONS_COMPARISON.md`
- `_github-prep/ROLLBACK_PLAN.md`

## Securite
- Ne jamais committer `.env`.
- Conserver uniquement des placeholders dans `.env.example`.
- Faire une rotation immediate de toute cle potentiellement exposee.
