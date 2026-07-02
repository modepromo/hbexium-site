# ROLLBACK_PLAN

## Objectif
Garantir un retour rapide a l'etat initial du site apres toute tentative de preparation GitHub/CMS.

## Strategie generale
- Chaque tranche de changement dans une branche dediee.
- Commits petits et scopes.
- Aucun changement irreversible sans copie de securite.

## Niveau 1 - Rollback Git (prioritaire)
1. Identifier le commit stable precedent.
2. Revenir par revert (historique conserve) plutot que reset destructif.
3. Ouvrir PR de rollback avec justification.

## Niveau 2 - Rollback de branche
- Si une tranche CMS est instable:
  - abandonner la branche feature
  - conserver main intacte
  - reprendre sur une nouvelle branche propre

## Niveau 3 - Rollback de contenu
- Conserver fallback applicatif (contenu actuel en code/DB) tant que la source Git-content n'est pas validee.
- Si le contenu Git casse une page, repasser temporairement sur fallback.

## Niveau 4 - Rollback data (si impact DB)
- Eviter les migrations destructives pendant la phase CMS Git-based.
- Si migration necessaire plus tard:
  - script de rollback explicite
  - sauvegarde prealable
  - test en local avant prod

## Checklist avant merge d'une tranche CMS
- Build OK
- Routes inchangees
- Rendu visuel compare avant/apres
- Validation manuelle des CTA et liens
- Preuve de revert simple (1 commit)

## Politique de securite
- Aucun secret dans les commits.
- .env jamais versionne.
- .env.example maintenu a jour.

## Politique de documentation
Chaque merge de tranche doit mettre a jour:
- CONTENT_EDIT_MAP.md
- MIGRATION_PLAN.md
- Journal de changement (README ou docs)
