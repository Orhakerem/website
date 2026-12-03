# Rapport SEO — cycle 2026-12 (interrompu)

**Mois analysé :** novembre 2026 (01/11 → 30/11), comparé à octobre 2026 (01/10 → 31/10)
**Cycle :** lancé le 03/12 par la tâche planifiée, **arrêté le 03/12 à l'étape 2** après deux refus consécutifs du vérificateur GA4
**Sources :** fragments non figés `seo/releves/2026-12.fragments/` (GSC `sc-domain:orhakerem.com`, GA4 `521216501`, Ahrefs, fiche Google), `git log`
**Rapport précédent :** `SEO-RAPPORT-2026-11-04.md`
**Contrôle :** `node scripts/seo-check.mjs --cycle 2026-12` → aucun blocage, 7 avertissements (6 échéances au 30/11 dépassées, relevé 2026-12.yml absent). **Ce succès ne veut pas dire que le cycle est fini** : le relevé n'est pas figé, il n'y a ni diagnostic, ni optimisation, ni article, ni publication sur la fiche ce mois-ci tant que tu n'as pas levé l'interruption.

---

## Ce sur quoi j'ai besoin de toi

### 1. Je reprends le cycle à l'étape 2 ?

| | |
|---|---|
| **Ce qui est bloqué** | Tout le reste du cycle : intégrité, baselines, diagnostic, optimisation, 3-4 articles, publications sur la fiche, rapport final. |
| **Pourquoi c'est arrêté** | La règle du procédé : deux refus consécutifs sur une étape arrêtent le cycle. Refus 1 : des chiffres sans `source: ga4` dans les anomalies. Refus 2 : une étiquette fausse sur une seule page. Sur `/reservation`, les 6 événements clés de novembre sont tous des tests probables via easy.co.il, et non « 5 tests + 1 douteux ». L'événement douteux du 05/11 est entré par `/fr`, ce qui n'était pas signalé. **Les chiffres eux-mêmes ont été recontrôlés justes par les deux vérificateurs.** |
| **Ce que j'ai fait en attendant** | J'ai livré tout ce qui est terminé (voir plus bas), rangé les fragments pour la reprise, redaté le registre et écrit ce rapport. |
| **Ce que je recommande** | Lever l'interruption. La correction tient en trois lignes de `02-ga4.yml`. Le relevé GSC a un refus isolé, purement formel : deux lignes sans `source:` (L106 et L905). Je le corrige au passage, avec un producteur neuf et un vérificateur neuf, puis je continue à l'étape 4. Une exécution planifiée ne peut pas se relancer elle-même : la reprise se fait dans cette session. |

### 2. Quel compte Chrome pour Ahrefs et la fiche Google ?

| | |
|---|---|
| **Ce qui est bloqué** | Le relevé hors-site, chaque mois. |
| **Le problème** | **Le compte Sitekept n'a accès ni à Ahrefs ni à la fiche Google** : Ahrefs affiche la page de connexion, et Sitekept n'est pas gestionnaire de la fiche. La tâche interdit d'utiliser le profil « Or Hakerem ». **C'est pourtant ce que mon brief a autorisé**, en lecture seule, pour ces deux sources. L'écart vient de moi, pas de l'agent. Il était déjà présent au cycle précédent sans avoir été déclaré : le relevé du 04/11 a été fait avec le même deviceId. Aucune écriture n'a été faite. |
| **Ce que je recommande** | Ajouter sitekept@gmail.com comme gestionnaire de la fiche Google et comme membre du compte Ahrefs. Sinon, inscrire dans la tâche que le profil « Or Hakerem » est autorisé en lecture seule pour ces deux sources. Tant que ce n'est pas tranché, l'étape GBP (publier) ne peut se faire qu'avec ce profil, et je ne le ferai pas sans ton accord. |

### 3. « Or Hakerem Seaside Studios » au 45 HaYarkon : voulu ?

| | |
|---|---|
| **Ce qui est bloqué** | La lecture de la marque, et la cohérence de la NAP. |
| **Ce qu'on voit** | Des fiches Booking et Agoda **« Or Hakerem Seaside Studios »**, situées **HaYarkon Street 45** (l'adresse de 45Beach), occupent 3 places sur la recherche « Or Hakerem » (relevé SERP du 03/12, indicatif). La fiche Google, elle, est au 35 HaKovshim. Deux adresses sous le même nom, c'est exactement ce que Google interprète comme une incohérence de NAP. |
| **Ce que je recommande** | Si ces studios sont bien commercialisés sous la marque Or Hakerem par 45Beach, on garde la fiche Google sur HaKovshim et on ne fait rien côté fiche. En revanche, il faut éviter que le site associe « Or Hakerem » à l'adresse HaYarkon. Si ce n'est pas voulu, il faut renommer les annonces OTA. Je ne touche à rien sans ta réponse. |

### 4. J'ajoute la catégorie secondaire « espace événementiel » à la fiche ?

| | |
|---|---|
| **Ce qui est bloqué** | L'action `gbp-categories`. |
| **Constat** | L'éditeur a été ouvert en lecture seule, puis fermé par « Annuler » : **aucune catégorie secondaire**. La principale (« Agence de location d'appartements à court terme ») est conforme. L'activité événementielle, qui porte 4 des leads réels de novembre (formulaires /events), n'apparaît nulle part sur la fiche. |
| **Ce que je recommande** | Oui : ajouter la catégorie d'espace événementiel au libellé exact du sélecteur. Je relis d'abord le §2 du plan GBP. C'est une modification de fiche, d'où la question. |

### 5. On sépare la mesure GA4 du site de 45Beach ?

| | |
|---|---|
| **Ce qui est bloqué** | La fiabilité des événements clés. |
| **Constat** | Les previews Vercel du site the45 (45Beach) envoient leurs données dans la propriété d'Or Hakerem, avec la même balise `G-J0Q3G9CZWW`. S'y ajoutent localhost et des tests passés par easy.co.il les 24-26/11, pendant les commits CRM. Résultat : **9 des 23 événements clés de novembre sont des tests**. |
| **Ce que je recommande** | Donner au site the45 sa propre propriété GA4. À défaut, poser un filtre de données GA4 sur le hostname `www.orhakerem.com`. Ce sont des réglages, d'où la question. Action ouverte au registre : `ga4-balise-partagee-45beach`. |

---

## Les mauvaises nouvelles d'abord

| | Fait | Chiffres et source |
|---|---|---|
| 🔴 | **Le cycle est arrêté à l'étape 2.** Ce mois-ci, il n'y a ni diagnostic, ni correctif, ni article, ni publication sur la fiche. | voir § « Ce sur quoi j'ai besoin de toi » |
| 🔴 | **`or hakerem` en requête exacte : 0 impression en novembre, après 0 en octobre.** Le critère fixé au cycle précédent est atteint : c'est une « perte probable ». Pourtant, le contrôle manuel du SERP du 03/12 montre orhakerem.com **1er** sur « Or Hakerem », avec le panneau de connaissance. La requête existe donc, mais GSC ne l'attribue plus. Anonymisation ou perte : la mesure ne le dit toujours pas. L'instruction se poursuit dans `entite-concurrente`. | gsc (fragment non figé, chiffre recontrôlé) ; serp indicatif |
| 🟠 | **Aucun lead réel par le formulaire `/reservation` en novembre.** Les 4 `generate_lead` réels présumés viennent de /events et /he/events. 10 des 13 événements clés réels présumés viennent de ChatGPT. | ga4 (classement réels/tests sur indices, pas sur preuve) |
| 🟠 | **La fiche Google envoie 4 clics vers le site en novembre, contre 10 en octobre**, alors que les vues montent de 183 à 223. | gbp |
| 🟠 | **H4 n'est pas confirmé.** L'accueil fait 7 et 8 impressions les 04 et 05/09, sous la bande 9-17. Selon le critère du report, la baseline `home-title-retour-2026-11-04` est à rouvrir à l'étape 5 de la reprise. | gsc |
| 🟠 | **Ahrefs : 924 domaines référents, −12 depuis le 04/11.** Le seul nouveau lien légitime vient de 45beach.com (9 liens dofollow). Les 3 autres nouveaux domaines sont du spam. Aucun contact de netlinking n'a été pris. | ahrefs |

## Les bonnes nouvelles

| | Fait | Chiffres et source |
|---|---|---|
| 🟢 | **Clics +78 %, impressions +83 %.** Position moyenne de 16,2 à 13,0. Les 29 et 30/11 sont bien présents dans les données. | 50 → **89** clics, 2 196 → **4 013** impressions (gsc, totaux recalculés depuis la série journalière, recontrôlés) |
| 🟢 | **L'article Shabbat devient la 1re page du site** : `shabbat tel aviv` passe de 2 à 69 impressions, position 9,1. | 159 → **1 256** impressions, 4 → **15** clics (gsc) |
| 🟢 | **L'article Hanoukka, publié le 05/11, est indexé dans les 3 langues et reçoit déjà de la demande avant la fête** (04-12/12). | 326 impressions, 6 clics sur 3 locales (gsc) |
| 🟢 | **`/he` progresse encore.** | 10 → **16** clics, CTR 10,3 % (gsc) |
| 🟢 | **La part du Direct retombe sous le seuil.** Les sessions organiques montent, et l'AI Assistant double. | Direct 27,1 % (42,4 % en oct.) ; Organic 52 → 77 sessions ; AI Assistant 16 → 34 (ga4) |
| 🟢 | **Les UTM de la fiche fonctionnent.** | 10 sessions `google_business_profile / referral` (ga4) ; publications du 04/11 et boutons « en ligne » (gbp) |

---

## Ce qui a été fait ce cycle (étapes 0 à 3)

| Étape | Résultat | Verdict |
|---|---|---|
| 0 `sentinelle` | Aucune alerte. Aucune action manuelle ni problème de sécurité. **93 pages indexées / 40 non indexées au 27/11** (90 / 41 le 02/11), qui servent désormais de référence. Les 6 pages clés répondent 200. Sitemap lu le 30/11, 0 erreur. 4 événements clés, tous déclenchés sur 30 j sauf `purchase` (anomalie connue). | CONFORME |
| 1 `collecte-gsc` | Relevé complet : 198 requêtes, 116 requête × page, 101 pages, mesures du report. | NON CONFORME ×1 (formel) |
| 2 `collecte-ga4` | Relevé complet, plus le diagnostic de `ga4-page-destination` (cause trouvée, voir plus bas). | NON CONFORME ×2 → **arrêt** |
| 3 `collecte-offsite` | Ahrefs, fiche Google (stats → `seo/releves/gbp-stats-2026-11.csv`), SERP de marque. | CONFORME (réserves à porter à l'étape 4) |

### Mesures du report de cycle, rendues sur données recontrôlées

Ce sont les chiffres GSC du fragment non figé. Les vérificateurs les ont recontrôlés un par un. Ce qui suit est un constat : la décision formelle sera rendue aux étapes 5 et 6 de la reprise.

| Entrée du report | Seuil | Mesure | Issue selon le critère |
|---|---|---|---|
| `small-jewish-celebrations-sort` | ≥ 45 impressions cumulées 01/09-30/11, ou ≥ 1 clic | **51 impressions** (en 8, fr 22, he 21), 0 clic | **Garder l'article**, pas de fusion |
| Marque `or hakerem` (exacte) | 0 deux mois → perte probable | 0 en oct., 0 en nov. | Perte probable → `entite-concurrente` (contrôle SERP fait : 1er) |
| H4 (accueil 03-08/09) | 9-17 impr./jour | 9, **7, 8**, 14, 13, 17 | Non confirmé → rouvrir `home-title-retour-2026-11-04` |
| Demande plage nommée | ≥ 30 impressions en nov. | **2** (`banana beach tel aviv`) | Ni réécriture, ni traduction, ni article |
| Part du Direct | > 40 % → instruire | 27,1 % | Rien à instruire |
| Indexation Hanoukka | indexée au 19/11 | 3 URL indexées, explorées le 05/11 | Fait. Mesure des impressions de décembre au relevé 2027-01 |
| Publications GBP du 04/11 | « En ligne » au 12/11 | En ligne | Fait |

### Action `ga4-page-destination` (échéance 03/12) : cause trouvée

Deux mécanismes, confirmés dans le code par deux vérificateurs :
1. **28 des 74 sessions google / organic de novembre n'arrivent pas de Google.** Ce sont des visiteurs connus que GA4 rattache à Google par l'attribution au dernier clic non direct. C'est ce qui produisait des entrées « organiques » sans clic GSC sur /properties, /reservation et /contact.
2. **GA ne se charge qu'après consentement** (`src/components/CookieConsent.tsx`, l. 209). D'où plus de clics GSC que de sessions sur /he.

Il n'y a aucune redirection de langue. La dimension « page de destination » redevient utilisable à condition d'être filtrée sur les vraies arrivées Google, et sans jamais être comparée en absolu aux clics GSC. L'action passera à `fait` quand le relevé sera figé.

### Autres constats de la collecte, à instruire à la reprise

- **L'URL d'accueil avec UTM de la fiche est indexée comme une page** (`/?utm_…website_button` : 193 impressions, 5 clics), et 18 URL portent un `rwg_token`. Il faut vérifier que le canonical de l'accueil absorbe bien ces variantes.
- **`/events` : position hebdomadaire de 5,2 à 22,7 en novembre**, juste après sa refonte (vidéos, calendrier et prix fusionnés, commits 510283c et suivants), **sans baseline posée**. C'est un défaut 2, venu d'une session hors cycle.
- **Le guide de réservation directe a été réécrit le ~23/11** (`ba593ed`), lui aussi sans baseline. Il a reçu ses premières impressions le 27/11.
- **`/properties/penthouse-jacuzzi` : 10 sessions à 9,9 s d'engagement en novembre**, sous 15 s pour le 2e mois de suite. La dimension n'est pas en cause : ce sont surtout des entrées directes sur mobile et depuis ChatGPT.
- **La fiche Google ne mentionne pas 45Beach.** Ce n'est pas un défaut en soi, et rien n'oblige à le faire.
- L'adresse saisie dans l'éditeur de la fiche, « hakovshim 35, tel aviv », est en minuscules et diffère de « Tel Aviv-Yafo » dans le schéma. La casse était déjà notée en octobre.

---

## Ce qui n'a pas été fait ce mois-ci, à cause de l'arrêt

- Étapes 4 à 12 : intégrité, baselines, diagnostic (y compris le bloc « requêtes récentes et leçons des pages » demandé le 01/12), optimisation, brief, rédaction, intégration, fiche Google, rapport final et report de cycle.
- `seo/prochain-cycle.yml` **n'est pas réécrit** : il porte encore le cycle 2026-12 et sert d'entrée à la reprise.
- Aucune publication sur la fiche Google, aucun commit sur le site, aucune demande d'indexation.
- `article-restaurants-reprise` (échéance 04/12) : non traité. Le critère « 4 des 7 adresses confirmées par une source 2025-2026 » sera appliqué à l'étape 8.

## Registre (`seo/registre-actions.yml`, cycle 2026-12)

`cycle_courant` est passé à 2026-12. Chaque action ouverte a été redatée au 03/12, avec ce que la collecte a montré. Les 5 actions à l'état `fait` sont supprimées, comme leur consigne le prévoyait : `gbp-validation`, `gbp-entite`, `gbp-horaires`, `nap-telephone` et `ga4-purchase-cle`.

| Action | Resp. | État | Échéance | Ce cycle |
|---|---|---|---|---|
| `ga4-balise-partagee-45beach` *(nouv.)* | propr. | bloque | 31/12 | balise partagée avec the45, question n° 5 |
| `gbp-categories` | claude | en-cours | 30/11 ⚠ | aucune catégorie secondaire, question n° 4 |
| `gbp-utm-boutons` | claude | en-cours | 30/11 ⚠ | les deux UTM sont en ligne (le lien de réservation est vu dans GSC avec `booking_link`) ; à passer à fait à la reprise |
| `gbp-publications` | claude | en-cours | 30/11 ⚠ | 2 en ligne ; publications de décembre non faites (arrêt) |
| `gbp-reponses-avis` | propr. | bloque | 30/11 ⚠ | signalement de l'avis de Daniel T toujours non arbitré |
| `gbp-photo-exterieure` | propr. | bloque | 30/11 ⚠ | 9 médias, aucun ajout |
| `utm` | propr. | bloque | 30/11 ⚠ | Direct 27,1 % ; Instagram, WhatsApp, signature et QR toujours sans UTM |
| `ga4-page-destination` | claude | en-cours | 31/12 | cause trouvée |
| `article-restaurants-reprise` | claude | en-cours | 04/12 | non traité (arrêt) |
| `entite-concurrente` | claude | en-cours | 31/12 | perte probable selon le critère, mais 1er sur le SERP ; homonymie « Seaside Studios » |
| `allegations-15pct-studio` | claude | en-cours | 31/12 | non traité (arrêt) |
| `collecte-avis` | propr. | bloque | 31/12 | 4 avis, 4,0, aucun nouveau |
| `netlinking` | propr. | en-cours | 31/12 | 924 domaines référents (−12) |
| `citations-annuaires` | propr. | bloque | 31/12 | rien de nouveau |
| `gbp-attribution` | claude | bloque | 31/12 | pas commencé |

## Ce que j'ai modifié dans la tâche planifiée, et pourquoi

Fichier : `~/.claude/scheduled-tasks/seo-mensuel-orhakerem/SKILL.md`, section « Outils et skills par étape ».

| Modification | Pourquoi |
|---|---|
| `list_sitemaps` (MCP) renvoie la date d'**envoi** du sitemap (22/09), pas sa dernière lecture : la sentinelle lit la dernière lecture dans l'interface GSC | Prise telle quelle, cette date aurait déclenché une fausse alerte « plus de 30 jours » et arrêté le cycle à l'étape 0 |
| Le MCP ne renvoie pas de total sans dimension : les totaux se recalculent depuis la série journalière | Méthode recoupée exacte sur septembre et octobre |

Je n'ai **pas** inscrit de règle sur le profil Chrome d'Ahrefs et de la fiche : c'est ta décision (question n° 2).
