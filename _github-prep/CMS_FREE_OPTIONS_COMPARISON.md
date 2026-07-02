# CMS_FREE_OPTIONS_COMPARISON

## Perimetre
Comparatif limite aux options Git-based gratuites ou open source utilisables gratuitement, avec contenu stocke dans le repo GitHub et sans base de donnees obligatoire.

## Tableau comparatif

| Solution | Gratuite pour ce besoin | Open source | GitHub | Contenu dans repo | DB obligatoire | Facile non-tech | Risque maintenance | Cloud externe obligatoire | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| Decap CMS | Oui | Oui | Oui | Oui | Non | Moyen | Faible a moyen | Non (si auth GitHub auto-hebergee) | Recommande principal |
| Static CMS | Oui | Oui (projet communautaire) | Oui | Oui | Non | Moyen | Moyen | Non en theorie | Bonne alternative |
| Pages CMS | Gratuit sur usage standard | Pas toujours clair selon mode usage | Oui | Oui | Non | Eleve (UX simple) | Moyen | Oui (service heberge) | Alternative pragmatique, moins souveraine |
| TinaCMS (self-host limite) | Partiellement | Oui (core) | Oui | Oui | Non | Moyen | Moyen a eleve | Souvent oui pour workflow complet | Non prioritaire |
| Front Matter CMS (VS Code) | Oui | Oui | Oui | Oui | Non | Faible pour non-tech hors VS Code | Faible | Non | Option technique interne |

## Analyse detaillee

### 1) Decap CMS
- Points forts:
  - Open source mature et largement utilise.
  - Edition de contenu Git-based (markdown/yaml/json).
  - Fonctionne avec GitHub sans base de donnees.
  - Peut etre heberge dans le meme projet (admin statique).
- Contraintes:
  - Auth GitHub a configurer proprement (OAuth ou proxy auth).
  - UX correcte mais moins moderne que certains SaaS.
- Risque cout:
  - Faible si auto-heberge et sans service tiers payant.

### 2) Static CMS
- Points forts:
  - Meme philosophie Git-based, sans DB obligatoire.
  - Gratuit et orientee contenu statique.
- Contraintes:
  - Ecosysteme et maturite peuvent varier selon la version retenue.
  - Documentation parfois moins stable que Decap.
- Risque cout:
  - Faible.

### 3) Pages CMS
- Points forts:
  - Tres simple pour contributors non techniques.
  - Edition directe via interface web connectee a GitHub.
- Contraintes:
  - Dependance a un service heberge externe.
  - Souverainete et perennite plus sensibles (service tiers).
- Risque cout:
  - Bas aujourd'hui, mais depend de la politique produit du service.

### 4) TinaCMS (evaluation secondaire)
- Points forts:
  - Experience editoriale avancee.
  - Peut fonctionner en mode Git local sur certains usages.
- Contraintes:
  - Le workflow complet le plus confortable passe souvent par Tina Cloud.
  - Peut introduire une dependance service/cloud non souhaitable.
- Risque cout:
  - Moyen a eleve selon l'evolution du besoin.

## Classement prudent (objectif: gratuit + reversible)
1. Decap CMS
2. Static CMS
3. Pages CMS
4. TinaCMS (non prioritaire)

## Recommandation de gouvernance
- Choisir Decap CMS pour le pilote.
- Garder une porte de sortie: contenu en markdown/yaml standard, sans format proprietaire.
- Eviter toute fonctionnalite liee a un service cloud non indispensable.
