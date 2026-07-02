# Decap CMS Prototype (isole)

## Objectif
Prototype Git-based gratuit et reversible pour edition de contenus simples, sans integration active dans les pages de production.

## Emplacements
- UI CMS: public/cms/index.html
- Config CMS: public/cms/config.yml
- Contenus prototype: content/site/* et content/pages/*

## Mode local gratuit (sans cloud)
1. Lancer le site: npm run dev
2. Lancer Decap local backend dans un 2e terminal:
   npx decap-server
3. Ouvrir: http://localhost:3000/cms

## Pourquoi cette approche est prudente
- Aucun remplacement de route existante
- Aucun changement auth/paiement
- Aucun changement schema DB
- Fichiers de contenu versionnes dans Git
- Rollback simple par revert Git

## Activation progressive (plus tard)
- Lire ces fichiers depuis les composants publics en mode fallback.
- Migrer uniquement des zones a faible risque d'abord.
- Garder fallback actuel jusqu'a validation visuelle.
