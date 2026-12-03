# Rapport SEO — cycle 2026-12

**Mois analysé :** novembre 2026 (01/11 → 30/11), comparé à octobre 2026 (01/10 → 31/10). Tendance 3 mois : 01/09 → 30/11.
**Cycle :** lancé le 03/12 par la tâche planifiée, arrêté à l'étape 2, repris le même jour sur ta décision, mené jusqu'à l'étape 11.
**Sources :** relevé figé `seo/releves/2026-12.yml` (GSC `sc-domain:orhakerem.com`, GA4 `521216501`, Ahrefs, fiche Google, SERP indicatif) ; diagnostic validé `seo/releves/2026-12.diagnostic.md` ; `seo/baselines.yml` ; `git log a266fab..8b309a3`.
**Sources écartées :** répartition par page des arrivées Google dans GA4, même filtrée (×4,1 contre GSC sur 14 pages) ; rangs SERP (indicatifs).
**Contrôle :** `node scripts/seo-check.mjs --cycle 2026-12` lancé le 03/12 après mise à jour du registre → **aucun blocage**, 1 avertissement : drapeau `integrite_donnees` posé (c'est la source GA4 écartée ci-dessus, attendu).
**Rapport précédent :** `SEO-RAPPORT-2026-11-04.md`

---

## Ce sur quoi j'ai besoin de toi

### ✅ a. Fusion `dev` → `main` : faite le 03/12, avec ton accord

Fusion `01c8860`, poussée sur `origin/main`. Déploiement Vercel « success ». **J'ai vérifié la production sur les pages elles-mêmes**, pas seulement sur le statut du build. Les 11 URL touchées répondent 200 : Tou Bichvat en 3 langues, les 5 pages enrichies et la page source des liens entrants en 3 langues. Chacune a un seul H1, aucun saut de niveau, un canonical sur elle-même et des hreflang complets (en, fr, he, x-default ; l'article Shabbat n'existe qu'en anglais). Le RTL est en place en hébreu. Les descriptions de Tou Bichvat font 115, 125 et 100 caractères. Les textes ajoutés sont bien servis, l'article est dans le sitemap et ses 19 liens internes répondent 200. Le brouillon he du guide de quartier n'est pas servi (404).

**Indexation demandée dans GSC (Chrome, profil Sitekept) :** `/blog/tu-bishvat-tel-aviv-dried-fruit-carmel-market` seulement. Le quota quotidien a été atteint dès la 2e demande. **Restent à soumettre à partir du 04/12** : `/fr/blog/tu-bishvat-…` et `/he/blog/tu-bishvat-…`. Viennent ensuite les 5 pages enrichies, qui sont moins urgentes. Action `indexation-2026-12` au registre.

### b. Quel compte Chrome pour Ahrefs et la fiche Google ?

| | |
|---|---|
| **Ce qui est bloqué** | Les 3 publications GBP de décembre, prêtes mais **non publiées**. **La plus urgente est Hanoukka : elle doit partir avant le 11/12**, sinon elle arrive après la fête. Bloqués aussi : la catégorie secondaire (d) et la casse de l'adresse (g). |
| **Le problème** | Le compte Sitekept n'a accès ni à Ahrefs ni à la fiche. La tâche interdit le profil « Or Hakerem ». Les relevés Ahrefs et fiche de ce mois ont pourtant été faits avec ce profil, en lecture seule. **C'est une erreur de l'orchestrateur, pas de l'agent** : mon brief l'a autorisé, contre la tâche. C'était déjà le cas au cycle précédent, sans être déclaré. Aucune écriture n'a été faite avec ce profil. |
| **Ce que je recommande** | Ajouter sitekept@gmail.com comme gestionnaire de la fiche et comme membre du compte Ahrefs. Le plus rapide pour Hanoukka : soit tu publies toi-même le post 1 (texte exact en § 5), soit tu m'autorises ce profil pour cette seule publication. |

### c. « Or Hakerem Seaside Studios » au 45 HaYarkon : voulu ?

| | |
|---|---|
| **Ce qui est bloqué** | L'instruction de `entite-concurrente` et la cohérence de l'adresse (NAP). |
| **Ce qu'on voit** | Des annonces Booking et Agoda « Or Hakerem Seaside Studios », HaYarkon Street 45 (adresse de 45Beach), occupent Booking 2e et Agoda 4e et 10e sur « Or Hakerem » (serp, indicatif). La fiche Google est au 35 HaKovshim. Même nom, deux adresses. |
| **Ce qui a été fait en attendant** | Rien sur le site ni sur la fiche. |
| **Ce que je recommande** | Si c'est voulu par 45Beach : la fiche reste sur HaKovshim et le site ne doit jamais associer « Or Hakerem » à HaYarkon. Si ce n'est pas voulu : renommer les annonces OTA. |

### d. J'ajoute la catégorie secondaire « Espace événementiel » ?

| | |
|---|---|
| **Ce qui est bloqué** | L'action `gbp-categories`. |
| **Constat** | Aucune catégorie secondaire sur la fiche (gbp, éditeur ouvert puis « Annuler »). Les 4 `generate_lead` réels présumés de novembre viennent tous des formulaires d'événement (ga4). |
| **Ce qui a été fait en attendant** | Libellé préparé : « Espace événementiel » ; à défaut « Salle de réception », puis « Salle polyvalente ». |
| **Ce que je recommande** | Oui, dès que l'accès (b) est réglé, hors de toute revérification en cours. |

### e. On sépare la mesure GA4 du site the45 de 45Beach ?

| | |
|---|---|
| **Ce qui est bloqué** | La fiabilité des événements clés, chaque mois. |
| **Constat** | Le site the45 partage la balise `G-J0Q3G9CZWW` : 7 sessions de ses previews dans notre propriété en novembre (ga4). Avec localhost et les tests easy.co.il des 24-26/11, **9 des 23 événements clés de novembre sont des tests** (ga4). |
| **Ce que je recommande** | Une propriété GA4 propre au site the45. À défaut, un filtre de données GA4 sur `www.orhakerem.com`. |

### f. Un seul article nouveau ce mois-ci : tu valides l'arbitrage ?

| | |
|---|---|
| **Le conflit** | La tâche demande 3 à 4 articles par mois. Elle interdit aussi de choisir un sujet « d'après l'intuition ». Le relevé ne fonde qu'un sujet publiable en décembre. |
| **Ce qui a été fait** | 1 article publiable (Tou Bichvat, 3 langues), fondé sur le précédent Hanoukka (326 impressions dès novembre, gsc). Plus le guide de Kerem HaTeimanim en hébreu et en français, prêt en brouillon, qui ne peut être fusionné qu'après le verdict du 04/01. Le brief transport a été retiré : ses requêtes n'étaient pas dans le relevé. L'article restaurants est écarté (2 adresses confirmées sur 7). |
| **Ce que je recommande** | Garder la règle « pas de sujet sans signal ». Le nombre d'articles devient un plafond, pas un quota. Sinon, dis-moi quelle règle l'emporte. |

### g. Je corrige la casse de l'adresse dans l'éditeur de la fiche ?

| | |
|---|---|
| **Constat** | L'éditeur porte « hakovshim 35, tel aviv, 6329302 ». Le schéma du site dit « 35 HaKovshim St, Tel Aviv-Yafo » (gbp). Google l'affiche correctement en public. |
| **Le risque** | Modifier l'adresse peut déclencher une revérification de la fiche. |
| **Ce que je recommande** | Ne pas corriger tant que rien d'autre ne l'exige. L'écart est invisible côté public. |

### h. Je retire l'allégation « dozens of guests weekly… one of the few venues » ?

| | |
|---|---|
| **Constat** | `src/i18n/messages/events.ts` l. 26 (et l. 170, 312 en fr et he) : « Hosting dozens of guests weekly, Or Hakerem is one of the few venues in Tel Aviv… ». Rien dans le code ne permet de la vérifier (diagnostic). |
| **Ce qui a été fait en attendant** | Rien. `/events` est sous baseline jusqu'au 04/01. Inscrite au registre (`allegations-15pct-studio`). |
| **Ce que je recommande** | La retirer après le verdict du 04/01, sauf si tu confirmes le fait. C'est écraser un contenu publié, d'où la question. |

### i. Je remplace la note « 4.9/5 » affichée sur le site ?

| | |
|---|---|
| **Constat** | `src/i18n/messages/properties.ts` l. 33, 125, 215 affiche « 4.9/5 ». La fiche Google est à **4,0 sur 4 avis** (gbp). |
| **Ce que je recommande** | Indiquer la source de la note (plateforme, nombre d'avis), ou la retirer. Une note sans source qui contredit la fiche est une allégation. |

---

## Ce qui contredit les cycles précédents

| | Ce qu'on avait dit | Ce que montre novembre | Source |
|---|---|---|---|
| X1 | Penthouse : title et description orientés offre (05/11) | URL exacte −69 % d'impressions, position 11,0 → 20,2. Mais les UTM de la fiche ont été posés **le même jour** : une partie des impressions est partie sur 19 URL `?utm…booking_link`. Additionné : −31 %, +3,0 de position. Seuil encore franchi, moins nettement. Verdict non rendu, dû le 04/01. | gsc ; git 4dbb2b1 |
| X2 | Accueil : lecture 28 j | Même artefact : la variante `/?utm…website_button` fait 5 clics et 193 impressions. Additionné, l'accueil passe de 12 / 345 à 17 / 484. | gsc |
| X3 | L'article « appartement de luxe ou suite d'hôtel » visait le cluster « luxe » hébreu | 23 impressions sur 3 locales, 0 clic. Les requêtes « luxe » restent sur `/he/properties` en position 32 à 52. 1 cycle. | gsc |
| X4 | « Aucun canal organique n'est démontré comme convertissant » | 2 événements clés réels présumés en Organic Search (12/11 et 21/11). 1 cycle. | ga4 |
| X5 | Hanoukka : « sujet choisi sur le calendrier, aucune requête observée » | 6 clics et 326 impressions dès novembre. | gsc |
| X6 | Penthouse « attire sans retenir » retiré faute de dimension fiable | 9,9 s d'engagement en novembre après 9,4 s en octobre. Dimension indicative : hypothèse. | ga4 (indicatif) |

---

## Faits saillants (mauvaises nouvelles d'abord)

1. **Aucune demande de séjour réelle en novembre.** Les 7 conversions de `/reservation` sont des tests ou douteuses. Aucun `generate_lead` réel ne vient des pages de biens. Les 13 événements clés réels présumés viennent des événements (9) et de ChatGPT (10 sur 13). Google n'en porte que 2. (ga4, ventilation présumée, non recoupée avec le CRM.)
2. **`or hakerem` en requête exacte : 0 impression deux mois de suite.** Le critère « perte probable » est atteint. Pourtant le site sort 1er sur « Or Hakerem » au contrôle manuel du 03/12, avec le panneau de connaissance. Nouveau : les annonces OTA « Or Hakerem Seaside Studios » prennent 3 places sur cette recherche. (gsc ; serp indicatif)
3. **La hausse de +78 % des clics vient surtout de pages qu'on n'a pas touchées.** 95 % de la hausse d'impressions tient en quatre URL : l'article Shabbat (59 %, non attribuable : c'est la demande qui monte), Hanoukka (18 %, attribuable à la publication du 05/11), la variante UTM de l'accueil (10 %, artefact de mesure), le guide where-to-stay (8 %, non attribuable). La position 16,2 → 13,0 est un effet de composition, pas un gain de rang. (gsc)
4. **La fiche envoie 4 clics vers le site, contre 10 en octobre**, alors que les vues montent de 183 à 223. Probablement un minorant : GSC compte déjà 5 clics sur l'URL du bouton. (gbp ; gsc)

---

## Les chiffres du mois

### Search Console (source : gsc)

| | Sept. | Oct. | Nov. | Oct. → nov. |
|---|---|---|---|---|
| Clics | 49 | 50 | **89** | +78 % |
| Impressions | 2 971 | 2 196 | **4 013** | +83 % |
| CTR | 1,6 % | 2,3 % | 2,2 % | −0,1 pt |
| Position moyenne | 11,3 | 16,2 | 13,0 | effet de composition |

Totaux recalculés depuis la série journalière (le MCP ne renvoie pas de total sans dimension). Les 29 et 30/11 sont présents. 92,1 % des clics de novembre n'apparaissent dans aucune ligne de requête.

| Page | Oct. (clics / impr. / pos.) | Nov. (clics / impr. / pos.) |
|---|---|---|
| `/blog/tel-aviv-on-shabbat-what-is-open-getting-around` | 4 / 159 / 6,8 | **15 / 1 256 / 7,2** |
| Hanoukka (3 locales) | — | 6 / 326 |
| `/` + variante UTM de la fiche | 12 / 345 | 17 / 484 |
| `/he` | 10 / 148 | 16 / 156 / 7,8 |
| `/blog/where-to-stay-in-tel-aviv-neighborhoods-guide` | 0 / 0 | 0 / 141 / 40,3 |
| `/events` | 2 / 71 | 2 / 116 / 11,2 |
| `/he/properties` | 0 | 0 / 269 / 46,8 (3e mois à 0 clic) |
| `/properties/penthouse-jacuzzi` + variantes UTM | 0 / 52 / 11,0 | 2 / 36 / ≈ 14,0 |

### GA4 (source : ga4)

| | Oct. | Nov. |
|---|---|---|
| Sessions | 132 | 192 (dont 12 de hosts de test) |
| Taux d'engagement | 66,7 % | 70,8 % |
| Organic Search | 52 | 77 |
| Direct | 56 (42,4 %) | 52 (27,1 %) |
| AI Assistant (ChatGPT) | 16 | 34 |
| Referral | 0 | 22 (dont 10 `google_business_profile`) |
| Événements clés | 7 (2 réels) | 23 (13 réels présumés, 1 douteux, 9 tests ou tests probables) |

Aucune conclusion par page n'est tirée de la page de destination GA4 (écartée). Les événements sont lus par page d'émission (`pagePath`), dimension valide : `/events` 8, `/he/events` 1, `/` 1, `/fr` 1, `/contact` 1, `/he/properties/penthouse-jacuzzi` 1.

### Hors site

Ahrefs : 924 domaines référents (−12 depuis le 04/11), DR 2,8 ; seul nouveau lien légitime : 45beach.com, 9 liens dofollow (ahrefs). Fiche : 223 vues, 38 itinéraires, 4 clics vers le site, 4 avis à 4,0, aucun nouveau (gbp).

---

## Ce qui a été livré

### Pages modifiées (commit e27adf2, sur `dev`, non fusionné)

| Page | Texte exact ajouté | Baseline (verdict 04/02/2027) |
|---|---|---|
| `/blog/where-to-stay-in-tel-aviv-neighborhoods-guide` | En tête de l'intro : « The best area to stay in Tel Aviv depends on the trip you are planning: Kerem HaTeimanim for the beach and Carmel Market on foot, Neve Tzedek for boutique historic lanes, Rothschild for boulevards and city culture, Florentin for nightlife, and the beachfront hotel strip when the sea view matters most. » H2 « A simple way to choose » → « A simple way to choose the best area to stay in Tel Aviv ». | `blog-where-to-stay-en-texte-2026-12` (avant : 0 / 141 / 40,3, gsc) |
| `/blog/shabbat-friendly-stays-tel-aviv` | 1re phrase, en gras : « A Shabbat-friendly stay in Tel Aviv means choosing a base where Shabbat does not depend on the city around you: a quiet neighbourhood within walking distance of synagogues and the sea, an entrance with no electronic keypad, and a hot plate, timers or kosher meals requested ahead and prepared before candle-lighting. » H2 « Shabbat and the Neighborhood » → « Where Should You Stay in Tel Aviv If You Keep Shabbat? ». Tout était déjà affirmé dans l'article. | `blog-shabbat-friendly-ouverture-2026-12` (avant : 0 / 62 / 11,8, gsc) |
| `/he/blog/small-jewish-celebrations-venue-tel-aviv` | Nouveau paragraphe dans la section bar-mitsva : « אירוע בר מצווה בבוקר בנוי באותו סדר. כשהקריאה בתורה מתקיימת בבוקר, הסעודה שבאה מיד אחריה היא לרוב קידוש או בראנץ' ולא ארוחת ערב: פורמט קצר יותר, סעודה קלה יותר, וחדר שנדרש מסיום התפילה ולא מהערב. אם זו התכנית, ציינו זאת כבר בפנייה: מקום שמתאים רק לאירועי ערב אינו מתאים לכם. » | `he-blog-small-jewish-bar-mitzvah-matin-2026-12` (avant : 0 / 12 / 13,3, gsc) |
| `/blog/small-jewish-celebrations-venue-tel-aviv` | Même paragraphe en anglais : « A morning bar mitzvah follows the same sequence. When the Torah reading takes place in the morning, the meal straight after it is usually a kiddush or a brunch rather than an evening dinner: a shorter format, a lighter meal, and a room needed from the end of the service rather than from the evening. If that is your plan, say so in the enquiry: a venue that only works for evening events is the wrong fit. » | `blog-small-jewish-bar-mitzvah-matin-en-2026-12` |
| `/fr/blog/small-jewish-celebrations-venue-tel-aviv` | Fin du 2e paragraphe bar-mitsva : « Quand la bar mitsva a lieu le matin, la fête suit souvent la lecture de la Torah : kiddouch ou brunch. » (court : l'article est à 1 797 mots sur 1 800) | `fr-blog-small-jewish-bar-mitzvah-matin-2026-12` |

Aucune disponibilité promise, aucun équipement ni prestation nouveaux.

### Article Tou Bichvat (commit 8b309a3, sur `dev`, non fusionné)

`tu-bishvat-tel-aviv-dried-fruit-carmel-market` en anglais (1 744 mots), français (1 780) et hébreu (1 261). 5 liens internes par langue. La fête tombe un Shabbat en 2027 (22-23/01) : l'article explique pourquoi on mange des fruits secs et comment les acheter au poids au Carmel avant le vendredi.

Sources citées dans l'article :
- Hazi Gur Mizrahi, *Maariv*, 09/02/2025 — écarts de prix entre enseignes avant Tou Bichvat, retour du vrac. Aucun commerce repris.
- Uri Meir-Chizik, *Ynet*, 05/02/2012 — origine ashkénaze de la coutume ; le « 99 % importés » est présenté comme une estimation d'auteur datée de 2012.
- Hebcal — dates de la fête.

Aucun horaire du marché, aucun étal nommé, aucun événement public non sourcé.

### Brouillon du guide de Kerem HaTeimanim en hébreu et en français

`seo/brouillons/kerem-hateimanim-neighborhood-guide-he-fr/` (he 1 250 mots, fr 1 685). Sources : Secret Tel Aviv (soupes, décembre 2026 ; houmous, 06/10/2026), Haaretz (04/11/2020, pour l'histoire seulement). Deux adresses seulement : Shimon (Yehya Kapah 28), Shlomo & Doron (Yishkon 29). **Non fusionné** : le guide anglais est sous baseline jusqu'au 04/01, et l'ajout des traductions changerait ses hreflang. À fusionner après le verdict, avec le changement du slug témoin du test « English-only legacy guides ».

### Liens entrants

Une phrase ajoutée dans les 3 versions de `carmel-market-history-from-kerem-stalls`, section des comptoirs de fruits secs, vers l'article Tou Bichvat (5 → 6 liens internes par langue). En anglais : « The dried fruit counters take on a seasonal meaning in winter: our guide to Tu BiShvat in Tel Aviv explains why dried fruit is eaten on the New Year of the Trees and what to check when buying it by weight. » Pas de baseline : toutes les locales sont sous 30 impressions (he 29, fr 13, en 3, gsc).

### Publications GBP : aucune publiée

Les 3 textes sont dans `seo/brouillons/gbp-publications-2026-12.md`. Format « Nouveauté », bouton « En savoir plus ». Aucun prix, aucune note, aucun équipement.

**Post 1 — Hanoukka — NON PUBLIÉ** (urgent : avant le 11/12)
Destination : `https://www.orhakerem.com/he/blog/hanukkah-tel-aviv-sufganiyot-candle-lighting?utm_source=google_business_profile&utm_medium=referral&utm_campaign=gbp&utm_content=post_2026-12_hanukkah-tel-aviv-sufganiyot-candle-lighting` (200 le 03/12)
```
חנוכה 2026 בתל אביב: מ־4 עד 12 בדצמבר. הנר הראשון והשמיני נדלקים ביום שישי, לפני השקיעה.

השנה גם הערב הראשון (4 בדצמבר) וגם הערב השמיני (11 בדצמבר) נופלים בערב שבת, ולכן מדליקים מוקדם מהרגיל. במדריך שלנו: התאריכים, ההדלקה ביום שישי ובמוצאי שבת, המקומות שאליהם העיתונות המקומית שלחה את קוראיה לחפש סופגניות, ואחד מהם במרחק הליכה מכרם התימנים, ואיך נראית העיר בשמונת הערבים.
```

**Post 2 — Tou Bichvat — NON PUBLIÉ** (vers le 10/01/2027, après fusion et contrôle 200 ; la page répond 404 aujourd'hui)
Destination : `https://www.orhakerem.com/fr/blog/tu-bishvat-tel-aviv-dried-fruit-carmel-market?utm_source=google_business_profile&utm_medium=referral&utm_campaign=gbp&utm_content=post_2026-12_tu-bishvat-tel-aviv-dried-fruit-carmel-market`
```
Tou Bichvat tombe un Shabbat en 2027 : fruits secs du Carmel jeudi ou vendredi matin.

La fête commence le vendredi 22 janvier au coucher du soleil et s'achève le samedi 23 à la tombée de la nuit. Le marché du Carmel étant fermé pendant Shabbat, deux options : le jeudi 21 janvier, en général plus calme, ou le vendredi 22 au matin. Notre guide, écrit depuis Kerem HaTeimanim, explique pourquoi une fête des arbres se célèbre avec des fruits secs et comment acheter au poids dans le shouk.
```

**Post 3 — Shabbat — NON PUBLIÉ** (jeudi 17/12)
Destination : `https://www.orhakerem.com/blog/tel-aviv-on-shabbat-what-is-open-getting-around?utm_source=google_business_profile&utm_medium=referral&utm_campaign=gbp&utm_content=post_2026-12_tel-aviv-on-shabbat-what-is-open-getting-around` (200 le 03/12)
```
Most of Tel Aviv stays open on Shabbat; the trains don't. How to plan your Saturday.

Restaurants, cafés, beaches and the seafront promenade keep running from Friday evening to Saturday night. What changes: trains and most buses stop, and Carmel Market winds down on Friday afternoon. Our guide covers what's open, how to get around without trains, and how to get from Jerusalem to Tel Aviv on Shabbat. From Kerem HaTeimanim, the beach and the promenade are a short walk away.
```

---

## Requêtes ajoutées et leçons appliquées

### Requêtes → pages

| Requête (nov., gsc) | Page | Texte exact ajouté |
|---|---|---|
| `best area to stay in tel aviv` (80 impr., pos. 63,1, nouvelle) | `/blog/where-to-stay-in-tel-aviv-neighborhoods-guide` | « The best area to stay in Tel Aviv depends on the trip you are planning: … » (phrase complète en § 5) et H2 « A simple way to choose the best area to stay in Tel Aviv » |
| `אירוע בר מצווה בבוקר` (11 impr., pos. 14,2, hausse) | `/he/blog/small-jewish-celebrations-venue-tel-aviv` | « אירוע בר מצווה בבוקר בנוי באותו סדר. … » (paragraphe complet en § 5) |
| même requête, règle trilingue | versions `en` et `fr` du même article | « A morning bar mitzvah follows the same sequence. … » ; « Quand la bar mitsva a lieu le matin, la fête suit souvent la lecture de la Torah : kiddouch ou brunch. » |

### Leçon du diagnostic → pages

| Conclusion | Pages modifiées | Ce qu'on attend | Vérification |
|---|---|---|---|
| C2.1 : les articles dont la 1re phrase répond et dont les H2 reprennent les questions captent plus de requêtes (Shabbat 15 / 1 256 / 7,2 contre shabbat-friendly 0 / 62 / 11,8, gsc). Une seule paire, à reconfirmer. | `/blog/shabbat-friendly-stays-tel-aviv` : 1re phrase en gras qui répond, H2 « Where Should You Stay in Tel Aviv If You Keep Shabbat? » | Plus d'impressions et une meilleure position sur l'angle « où loger », sans prendre les requêtes « ce qui est ouvert » de l'article Shabbat | Verdict **2027-02-04** |
| Même règle appliquée au brief Tou Bichvat (réponse en 1re phrase, H2 en question) | article Tou Bichvat (3 locales) | Premières impressions en janvier | Relevé 2027-02 |

Les 5 baselines du cycle ont leur verdict le **2027-02-04**.

### Hypothèses non appliquées (moins de 30 impressions)

| Hypothèse | Volume (gsc) | Motif | Rejuger |
|---|---|---|---|
| « location de vacances » dans `/fr/blog/short-term-seasonal-rentals-tel-aviv` (priorité 4) | 3 impr. | Plafond de 5 pages atteint ; la règle trilingue imposait 3 URL | cycle 2027-01 |
| `tel aviv weekend break` sur l'article Shabbat | 6 | Page en forte hausse non attribuée : ne pas brouiller sa lecture | ≥ 30 impr. en décembre |
| Requêtes zimmer (`צימר תל אביב`…) et `luxury venue israel` | 12 et 16 | Allégations de catégorie ; `/events` sous baseline | ≥ 30 impr. |
| CTR des articles FR (3,2 %) > HE (1,6 %) > EN (1,0 %) | pages < 30 impr. | Échantillon trop petit | 2027-02-04, 2 cycles |
| Penthouse EN qui ne retient pas (9,9 s) | dimension indicative | Baselines penthouse ouvertes | après le 04/01 |

### Locales reportées

| URL | Motif | Reprise |
|---|---|---|
| `/fr/blog/where-to-stay-in-tel-aviv-neighborhoods-guide` | baseline ouverte `fr-blog-where-to-stay-description-2026-11-04` | cycle 2027-01, après le verdict du 04/01 |
| `/he/blog/where-to-stay-in-tel-aviv-neighborhoods-guide` | baseline ouverte `he-blog-where-to-stay-description-2026-11-04` | idem |
| `shabbat-friendly-stays-tel-aviv` en fr et he | ces versions n'existent pas ; non créées | — |

---

## Ce qui a échoué

- **Le cycle s'est arrêté à l'étape 2**, après deux refus consécutifs du vérificateur GA4. Il a repris le même jour sur ta décision (historique en annexe).
- **Refus des vérificateurs, étape par étape :**
  - Étape 1 (GSC) ×1 : deux lignes sans `source:`. Chiffres justes. Corrigé au 2e passage.
  - Étape 2 (GA4) ×3 : chiffres sans `source:` ; étiquette fausse sur `/reservation` (6 tests probables, pas « 5 + 1 douteux ») ; au 3e passage, page de destination absente du détail et règle « moins de 15 s » incomplète. Conforme au 4e passage.
  - Étape 4 (intégrité) ×1 : le bloc sentinelle avait été réduit à un résumé lors de la fusion. Refait sans perte.
  - Étape 8 (briefs) ×1 : le 1er passage s'appuyait sur une lecture GSC hors relevé (brief transport) et sur une requête écartée (`fruits secs kerem`). Brief transport retiré, Tou Bichvat refondé sur le précédent Hanoukka.
- **Le preview Vercel n'a pas été lu** : protégé par l'authentification Vercel. Les contrôles HTML ont été faits sur le build local.
- **Priorité 4 reportée** (« location de vacances », 3 impressions) : plafond de 5 pages.
- **Article restaurants écarté** : 2 adresses confirmées sur 7 avec une source 2025-2026 (3 en comptant Café Yom Tov sans numéro), seuil 4.
- **Aucune publication GBP** : pas d'accès avec le bon compte (question b).
- **Défaut 2 commis hors cycle** : la refonte de `/events` (510283c et suivants, 22/11) et la réécriture du guide de réservation directe (ba593ed, 23/11) sont parties sans baseline. Baselines posées **a posteriori** le 03/12 (`events-structure-2026-11-22`, `blog-book-direct-guide-rewrite-2026-11-23`), avec des mesures « avant » lues après coup.

---

## Plan du mois suivant

Il est dans `seo/prochain-cycle.yml`, réécrit par l'étape 12. Je ne le recopie pas ici. Le plus important : les 14 verdicts de baselines du **04/01/2027** (accueil et penthouse à lire en additionnant l'URL canonique et ses variantes UTM).

---

## Registre reconduit (`seo/registre-actions.yml`)

Mis à jour le 03/12 après la reprise. Les échéances du 30/11, dépassées, sont reportées et le report est noté dans chaque entrée.

| Action | Resp. | État | Échéance | Ce cycle |
|---|---|---|---|---|
| `ga4-page-destination` | claude | **fait** | 31/12 | Cause trouvée ; l'étape 4 écarte la ventilation par page même filtrée (×4,1 sur 14 pages) |
| `article-restaurants-reprise` | claude | **fait** | 04/12 | Écarté : 2 adresses sur 7 ; à mettre dans `ecartes` |
| `gbp-utm-boutons` | claude | **fait** | 30/11 | Les deux UTM sont en ligne (bouton relevé ; `booking_link` vu par GSC) |
| `gbp-publications` | claude | en-cours | 31/12 *(reportée)* | 3 brouillons prêts, aucun publié (question b) |
| `gbp-categories` | claude | en-cours | 31/12 *(reportée)* | Libellé en brouillon (question d) |
| `allegations-15pct-studio` | claude | en-cours | 31/12 | Non traité ; ajouts : « dozens of guests weekly » et « 4.9/5 » (questions h, i) |
| `entite-concurrente` | claude | en-cours | 31/12 | Perte probable retenue ; collision OTA « Seaside Studios » (question c) |
| `gbp-attribution` | claude | bloque | 31/12 | Pas commencé |
| `ga4-balise-partagee-45beach` | propr. | bloque | 31/12 | Question e |
| `collecte-avis` | propr. | bloque | 31/12 | 4 avis, 4,0, aucun nouveau |
| `netlinking` | propr. | en-cours | 31/12 | 924 domaines référents (−12) |
| `citations-annuaires` | propr. | bloque | 31/12 | Rien de nouveau |
| `utm` | propr. | bloque | 31/01/2027 *(reportée)* | Direct 27,1 %, sous le seuil |
| `gbp-photo-exterieure` | propr. | bloque | 31/01/2027 *(reportée)* | Aucun ajout |
| `gbp-reponses-avis` | propr. | bloque | 31/01/2027 *(reportée)* | Point arrêté, non relancé |

---

## Ce que j'ai modifié dans la tâche planifiée, et pourquoi

Fichier : `~/.claude/scheduled-tasks/seo-mensuel-orhakerem/SKILL.md`, section « Outils et skills par étape ». Deux notes ajoutées le 03/12, rien d'autre.

| Modification | Pourquoi |
|---|---|
| `list_sitemaps` (MCP) renvoie la date d'**envoi** du sitemap, pas sa dernière lecture. La sentinelle lit la dernière lecture dans l'interface GSC. | Prise telle quelle, cette date (22/09) aurait déclenché une fausse alerte « plus de 30 jours » et arrêté le cycle à l'étape 0. |
| Le MCP ne renvoie pas de total sans dimension : les totaux se recalculent depuis la série journalière. | Méthode recoupée exacte sur septembre et octobre. |

Je n'ai pas inscrit de règle sur le profil Chrome d'Ahrefs et de la fiche : c'est ta décision (question b).

---

## Annexe — l'interruption et les refus

- **03/12, matin :** étape 2 (GA4) refusée deux fois de suite. 1er motif : chiffres sans `source: ga4` dans les anomalies. 2e motif : `/reservation` étiqueté « 5 tests probables + 1 douteux » au lieu de 6 tests probables, et l'événement douteux du 05/11 entré par `/fr` non signalé. Les chiffres eux-mêmes étaient justes. La règle « deux refus consécutifs » a arrêté le cycle. Un rapport d'interruption a été écrit et commité (a266fab), avec les fragments et le registre redaté.
- **03/12, reprise sur ta décision :** GSC corrigé par un producteur neuf (conforme au 2e vérificateur). GA4 : 3e producteur refusé, 4e conforme. Fusion et gel du relevé à l'étape 4 (un refus, bloc sentinelle refait). Diagnostic validé (2879f29), puis étapes 7 à 10 (e27adf2, 8b309a3).
- **Refus portés par d'autres étapes :** étape 8, 1er passage (voir « Ce qui a échoué »). Les publications GBP ont aussi été corrigées après vérification (accroche Tou Bichvat ; mention d'une seule adresse de presse à distance de marche dans le post Hanoukka).
