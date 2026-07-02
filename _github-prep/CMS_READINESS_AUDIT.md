# CMS_READINESS_AUDIT

## Cadre
Audit de preparation a un CMS Git-based gratuit/open source, sans activation immediate dans le site principal.

## Etat actuel

### Atouts
- Stack moderne: Next.js + TypeScript + Prisma.
- Zone admin deja existante pour plusieurs contenus (blog, FAQ, temoignages, partenaires, settings).
- Fallback de contenu deja en place via src/content/defaults.ts.
- CI GitHub deja presente.

### Points a surveiller
- Une partie du contenu public est en dur dans des composants/pages.
- Plusieurs pages publiques sont encore des placeholders.
- Le contenu est actuellement mixte: base de donnees + fichiers source.
- Pas encore de dossier content/ dedie a une edition Git-based par non-tech.

## Compatibilite avec un CMS Git-based
- Compatible globalement: Oui.
- Condition: extraire progressivement le contenu faible risque vers des fichiers versionnes.
- Condition: garder fallback actuel pour rollback rapide.

## Niveaux de readiness
- Structure technique: Bon
- Process de versioning: Bon (GitHub ready)
- Separation code/contenu: Moyen
- Exploitabilite non-tech immediate: Faible a moyen
- Risque de migration progressive: Moyen, maitrisable par tranches

## Actions prealables recommandees (sans risque)
1. Creer content/ avec schema simple (yaml/md).
2. Creer conventions de nommage et validation minimale.
3. Mapper chaque page a une source de contenu.
4. Commencer par 2 a 3 pages faible risque.
5. Garder fallback et tester visuellement avant merge.

## Conclusion
Le projet est pret pour une integration CMS Git-based graduelle. L'approche la plus sure est une migration de contenu par tranches, en conservant les mecanismes actuels tant que chaque tranche n'est pas validee.
