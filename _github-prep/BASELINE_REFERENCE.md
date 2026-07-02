# BASELINE_REFERENCE

## Objet
Ce document fige l'etat de reference du site HBexium avant toute evolution structurelle (GitHub durci, CMS Git-based, extraction de contenus).

## Date de baseline
- Date: 2026-07-03
- Portee: code applicatif Next.js, schema Prisma, admin, client portal, contenus publics, scripts Git

## Invariants a preserver
- Ne pas changer les routes publiques existantes (App Router).
- Ne pas casser les zones admin/client.
- Ne pas supprimer de fichiers critiques sans copie et trace.
- Ne pas introduire de dependance payante obligatoire.
- Ne pas exposer de secrets.

## Fichiers et dossiers critiques
- package manager / build:
  - package.json
  - package-lock.json
  - tsconfig.json
  - next.config.ts
  - tailwind.config.ts
  - postcss.config.mjs
- runtime Next.js:
  - src/app
  - src/components
  - src/lib
  - src/server
  - src/types
- donnees et schema:
  - prisma/schema.prisma
  - prisma/seed.ts
- securite / middleware:
  - src/middleware.ts
  - src/lib/auth.ts
  - src/lib/rbac.ts
  - src/lib/admin-guard.ts
- CI/CD:
  - .github/workflows/ci.yml
- environnement:
  - .env.example
  - .gitignore
- documentation operationnelle:
  - README.md
  - docs/PRODUCTION-CHECKLIST.md

## Baseline fonctionnelle observable
- Site public (pages marketing + pages services).
- Tunnel commande / paiement.
- Espace client.
- Espace admin complet (facturation, tickets, hebergement, contenus, etc.).
- API routes dans src/app/api.

## Reconstructibilite minimale
1. Installer dependances: npm install
2. Copier environnement: cp .env.example .env
3. Generer Prisma: npx prisma generate
4. Synchroniser schema local: npx prisma db push
5. Seed optionnel: npm run seed
6. Lancer: npm run dev

## Garde-fous de preservation
- Tout travail preparatoire doit etre ajoute dans un dossier parallele (_github-prep, _cms-prototype, etc.).
- Les changements structurants doivent passer par branche dediee.
- Toute operation doit etre reversible par revert Git ou rollback de branche.

## Etat des points sensibles
- Fichier .env present localement: ne jamais committer.
- node_modules et .next presents localement: non versionnes.
- Certaines pages publiques sont encore en texte de placeholder: a migrer progressivement vers contenus Git versionnes (Phase 1).
