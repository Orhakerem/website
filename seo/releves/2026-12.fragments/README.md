# Fragments du cycle 2026-12 — NON FIGÉS

Cycle interrompu le 03/12/2026 à l'étape 2 (deux refus consécutifs du vérificateur GA4), repris le même jour sur décision du propriétaire.
Ces fichiers sont les sorties des producteurs, conservées pour la reprise. Ils ne sont
pas le relevé `2026-12.yml` : l'étape 4 (intégrité) ne les a pas encore fusionnés.

| Fichier | Étape | Verdict du vérificateur |
|---|---|---|
| `00-sentinelle.yml` | 0 | CONFORME |
| `01-gsc.yml` | 1 | NON CONFORME ×1 — L106 `somme_impr_lignes_nov` et L905 (limites) sans `source:` à ±6 lignes ; chiffres recontrôlés justes |
| `02-ga4.yml` | 2 | NON CONFORME ×2 — 2e motif : /reservation l. 165 « 5 tests probables + 1 douteuse » faux (6 tests probables easy.co.il) ; l'événement douteux du 05/11 entre par /fr, non signalé l. 121 et 157 |
| `03-offsite.yml` | 3 | CONFORME, réserves : ajouter « indicatif » au bloc SERP ; adresse de l'éditeur GBP en minuscules (« hakovshim 35, tel aviv ») à porter en anomalie |

**Reprise du 03/12 :** `01-gsc.yml` corrigé par un producteur neuf → CONFORME (2e vérificateur). `02-ga4.yml` : 3e producteur → NON CONFORME (page de destination absente du détail, règle < 15 s incomplète), 4e producteur → CONFORME. Les fragments ont été fusionnés et figés dans `../2026-12.yml` à l'étape 4.
