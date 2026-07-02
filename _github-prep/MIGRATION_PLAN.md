# MIGRATION_PLAN

## Objectif general
Preparer un transfert propre vers GitHub avec baseline restaurable, puis ouvrir une migration progressive vers un CMS Git-based gratuit/open source, sans refonte risquee.

## Principes de migration
- Zero suppression irreversible.
- Modifications par petites tranches.
- Documentation obligatoire avant action structurelle.
- Priorite aux structures paralleles avant modification du code principal.

## Phase 0 - Preservation et GitHub (obligatoire)

### 0.1 Inventaire et hygiene
- Valider les fichiers critiques de build, schema, CI et routes.
- Confirmer .gitignore et .env.example.
- Identifier fichiers locaux non commitables: .env, .next, node_modules, logs.

### 0.2 Preparation du depot
- Initial commit propre (sans secrets).
- Commit dedie documentation de baseline.
- Tag baseline recommande: baseline-2026-07-03

### 0.3 Strategie de branches simple
- main: code stable deployable.
- chore/github-prep: docs et hygiene de depot.
- feat/cms-prototype: prototype isole non branche au site principal.
- feat/content-extraction-step-N: extraction progressive de contenus faible risque.

### 0.4 Strategie de commit initial
1. Commit A - Baseline technique (code existant intact)
2. Commit B - Documentation de preservation (_github-prep)
3. Commit C - Ajustements non destructifs (README / docs seulement)

## Phase 1 - CMS Git-based gratuit (progressif)

### 1.1 Portee initiale (faible risque uniquement)
- Home hero text/CTA
- Blocs solutions
- FAQ marketing
- Mentions footer (tagline, contact)
- Pages placeholder (terms/privacy/cookies/service-status/docs/tutorials)

### 1.2 Format de contenu recommande
- YAML pour champs marketing courts (lisible non-tech)
- Markdown pour pages longues (legal, docs, guides)
- JSON reserve aux structures fortement imbriquees

### 1.3 Integration progressive
- Etape 1: lire le contenu depuis fichiers dans dossier content/
- Etape 2: fallback sur contenu actuel tant que fichier absent
- Etape 3: brancher interface CMS sur ce dossier content/
- Etape 4: tests manuels avant/apres + rollback documente

### 1.4 Definition de done de phase 1
- Aucun changement de route
- Build identique
- Contenus versionnes dans GitHub
- Rollback en 1 commit possible
- Pas de dependance payante obligatoire

## Risques majeurs a eviter
- Couplage direct CMS->DB production des le debut
- Conversion massive de toutes les pages en une fois
- Changement de stack editoriale non reversible
- Dependance cloud proprietaire indispensable
