# GBP — brouillons du cycle 2026-12 (préparation seulement)

Rédigé le 03/12/2026 par l'agent `google-business`. **Rien n'a été publié ; la fiche
n'a pas été ouverte.** Accès bloqué : sitekept@gmail.com n'est pas gestionnaire de la
fiche (relevé `offsite.gbp.acces`), et le profil Chrome « Or Hakerem » est interdit par la
tâche planifiée. Question posée au propriétaire.

Sources lues : `docs/google-business-profile-publication-plan.md` (en entier),
`docs/utm-links.md`, `seo/releves/2026-12.yml` (`offsite.gbp` + demande GSC), articles
`content/blog/{,fr/,he/}…mdx`.

Règles appliquées à chaque brouillon (plan §1, §9, §14) : format « Nouveauté » (Update),
une seule langue, accroche dans les 90 premiers caractères, aucun téléphone ni e-mail,
aucun prix, remise, note, capacité, garantie ni équipement ; uniquement des faits tirés
de l'article de destination. Bouton « En savoir plus » (`LEARN_MORE`). Pas d'image
imposée : si une image est jointe, reprendre l'image de l'article (JPG/PNG, ≥ 720 px).

---

## Post 1 — Hanoukka (PRIORITÉ : Hanoukka 2026 = 04 → 12/12)

| Champ | Valeur |
|---|---|
| Type | Nouveauté (Update) |
| Langue | **hébreu** |
| Pourquoi l'hébreu | requêtes GSC de novembre `חנוכה בתל אביב` 26 impr. (1 clic, pos. 17) + `חופשת חנוכה בתל אביב` 10 impr., toutes vers `/he/blog/…` ; page HE 97 impr. Public de la fiche = recherche locale en Israël. Les deux posts de novembre étaient EN + HE ; l'EN sera porté par le post 3. *Alternative si le propriétaire préfère le volume : page EN 208 impr. en novembre.* |
| Article | `hanukkah-tel-aviv-sufganiyot-candle-lighting` (en production depuis le 05/11) |
| Bouton | En savoir plus |
| URL | `https://www.orhakerem.com/he/blog/hanukkah-tel-aviv-sufganiyot-candle-lighting?utm_source=google_business_profile&utm_medium=referral&utm_campaign=gbp&utm_content=post_2026-12_hanukkah-tel-aviv-sufganiyot-candle-lighting` |
| Contrôle prod | `curl -L` le 03/12 : **200**, 0 redirection |
| Date recommandée | **dès que l'accès est tranché, idéalement jeu. 03/12 ou ven. 04/12 avant midi** (la première bougie s'allume ven. 04/12 avant le coucher du soleil). Encore utile jusqu'au jeu. 10/12. **À abandonner après le 11/12** (le post arriverait après la fête). |

**Texte exact :**

```
חנוכה 2026 בתל אביב: מ־4 עד 12 בדצמבר. הנר הראשון והשמיני נדלקים ביום שישי, לפני השקיעה.

השנה גם הערב הראשון (4 בדצמבר) וגם הערב השמיני (11 בדצמבר) נופלים בערב שבת, ולכן מדליקים מוקדם מהרגיל. במדריך שלנו: התאריכים, ההדלקה ביום שישי ובמוצאי שבת, המקומות שאליהם העיתונות המקומית שלחה את קוראיה לחפש סופגניות, ואחד מהם במרחק הליכה מכרם התימנים, ואיך נראית העיר בשמונת הערבים.
```

Accroche (avant le premier saut de ligne) : 88 caractères.
Faits adossés à l'article HE : dates Hebcal 04–12/12, 1er et 8e soirs un vendredi
(04 et 11/12), allumage avant le coucher du soleil le vendredi, sources de presse locale
(Time Out Israel, Ynet), marche depuis Kerem HaTeimanim.

---

## Post 2 — Tou Bichvat

| Champ | Valeur |
|---|---|
| Type | Nouveauté (Update) |
| Langue | **français** |
| Pourquoi le français | aucune demande GSC encore (article publié le 03/12) ; le français complète la rotation du mois (HE Hanoukka, EN Shabbat) et la version FR existe (`content/blog/fr/…`). |
| Article | `tu-bishvat-tel-aviv-dried-fruit-carmel-market` (sur `dev`, commit `8b309a3` ; **pas encore sur `main`**) |
| Bouton | En savoir plus |
| URL | `https://www.orhakerem.com/fr/blog/tu-bishvat-tel-aviv-dried-fruit-carmel-market?utm_source=google_business_profile&utm_medium=referral&utm_campaign=gbp&utm_content=post_2026-12_tu-bishvat-tel-aviv-dried-fruit-carmel-market` |
| Contrôle prod | `curl -L` le 03/12 : **404 — attendu**, l'article n'est pas fusionné (`origin/main` = `7d8bf00`). **Ne répondra 200 qu'après la fusion `dev` → `main`.** Re-curler avant publication ; ne pas publier sur un 404. (EN `/blog/…` : 404 aussi.) |
| Date recommandée | **après fusion et contrôle 200, vers le dim. 10/01/2027** (12 jours avant la fête, ven. 22/01). Fenêtre utile : 03/01 → 20/01/2027. Si le cycle de décembre doit le porter, au plus tôt le lun. 28/12, une fois Hanoukka passé. |

**Texte exact :**

```
Tou Bichvat tombe un Shabbat en 2027 : fruits secs du Carmel jeudi ou vendredi matin.

La fête commence le vendredi 22 janvier au coucher du soleil et s'achève le samedi 23 à la tombée de la nuit. Le marché du Carmel étant fermé pendant Shabbat, deux options : le jeudi 21 janvier, en général plus calme, ou le vendredi 22 au matin. Notre guide, écrit depuis Kerem HaTeimanim, explique pourquoi une fête des arbres se célèbre avec des fruits secs et comment acheter au poids dans le shouk.
```

Accroche : 85 caractères (corrigée le 03/12 après le vérificateur : l'article propose aussi le vendredi matin).
Faits adossés à l'article FR : dates Hebcal 22–23/01/2027, marché fermé pendant Shabbat,
jeudi 21 / vendredi 22 au matin, vente au poids. Aucun prix, aucun étal nommé (l'article
n'en nomme pas non plus).

---

## Post 3 — Shabbat (article existant avec demande)

| Champ | Valeur |
|---|---|
| Type | Nouveauté (Update) |
| Langue | **anglais** |
| Pourquoi | `shabbat tel aviv` 69 impr. en novembre (pos. 9,1, 0 clic, tag hausse), `how to get from jerusalem to tel aviv on shabbat` 19 impr., `what to do in tel aviv on shabbat` 14 impr., `shabbat in tel aviv` 8 impr. — toutes vers la page EN. |
| Article | `tel-aviv-on-shabbat-what-is-open-getting-around` |
| Bouton | En savoir plus |
| URL | `https://www.orhakerem.com/blog/tel-aviv-on-shabbat-what-is-open-getting-around?utm_source=google_business_profile&utm_medium=referral&utm_campaign=gbp&utm_content=post_2026-12_tel-aviv-on-shabbat-what-is-open-getting-around` |
| Contrôle prod | `curl -L` le 03/12 : **200**, 0 redirection |
| Date recommandée | **jeu. 17/12/2026** (cadence bimensuelle du plan §9, une semaine après la fin de Hanoukka, et un jeudi, veille de Shabbat). |

**Texte exact :**

```
Most of Tel Aviv stays open on Shabbat; the trains don't. How to plan your Saturday.

Restaurants, cafés, beaches and the seafront promenade keep running from Friday evening to Saturday night. What changes: trains and most buses stop, and Carmel Market winds down on Friday afternoon. Our guide covers what's open, how to get around without trains, and how to get from Jerusalem to Tel Aviv on Shabbat. From Kerem HaTeimanim, the beach and the promenade are a short walk away.
```

Accroche : 84 caractères.
Faits adossés à l'article EN. Volontairement **omis** : la mention « concierge can help
organize a transfer » (service tiers, hors périmètre vérifiable) et l'eruv (statut
variable selon l'article lui-même).

---

## Contrôle §14 (allégations interdites) — les trois textes

Aucune occurrence de : 4,9/5, note, étoiles, Booking, « certifiés », 24/7, « sous 24 h »,
garantie, 15 %, « moins cher », 80 invités, 4 500 ₪ ni aucun prix, remise, capacité,
équipement (jacuzzi, terrasse, etc.), « studio », cachère, « depuis 2024 ». Aucun numéro
de téléphone, e-mail ou identifiant social. Pas de mention de 45Beach (décision de
contenu hors de ce cycle).

---

## Avis

D'après `offsite.gbp.avis` (relevé du 03/12) : **4 avis, note 4,0, 0 nouvel avis en
novembre, `sans_reponse_hors_daniel_t: 0`.** Les trois avis positifs (Yoann M., Julian
Levit, adi ziv) ont été répondus le 27/10. **Aucun avis sans réponse à traiter ce cycle.**
(Le seul avis de l'onglet « Sans réponse » est exclu par décision arrêtée ; rien n'est
proposé à son sujet.)

## Catégorie secondaire « espace événementiel »

État : `categories_secondaires: []` ; principale = « Agence de location d'appartements à
court terme » (conforme au §4). Le §2 du plan identifie l'entité éligible comme
**« l'espace événementiel »**, et le §4 prévoit en secondaire « la catégorie d'espace
événementiel trouvée dans le sélecteur ».

Libellé à taper dans le sélecteur (interface FR) : **« Espace événementiel »**
(équivalent EN *Event venue*). Si le sélecteur ne le propose pas tel quel, essayer dans
l'ordre « Salle de réception », puis « Salle polyvalente », et relever le libellé exact
retenu. Ne pas choisir de catégorie-mot-clé (fête, anniversaire, traiteur, conciergerie,
tourisme). **Non posée** : à faire par un gestionnaire de la fiche. Rappel §15 : ne
modifier aucune catégorie si une revérification est en cours.

Seconde secondaire prévue par le §4 (pour mémoire, non demandée ici) : *Serviced
apartment* / location saisonnière.

## NAP

| Champ | Fiche (relevé 03/12) | `src/lib/business-schema.ts` (`BUSINESS_NAP`) | Cohérent |
|---|---|---|---|
| Nom | Or Hakerem | `BUSINESS_NAME = 'Or Hakerem'` | oui |
| Adresse publique | HaKovshim St 35, Tel Aviv-Yafo, 6329302 | `35 HaKovshim St` / `Tel Aviv-Yafo` / `6329302` / `IL` | oui (ordre numéro/voie rendu par Google) |
| Téléphone | 058-577-8891 | `+972585778891` | oui |
| Site | orhakerem.com (bouton tagué `website_button`) | `SITE_URL` | oui |

**Écart à corriger (déjà noté en octobre, toujours présent)** : dans l'**éditeur** de la
fiche, l'adresse est saisie **« hakovshim 35, tel aviv, 6329302 »** : minuscules, et
localité « tel aviv » au lieu de « Tel Aviv-Yafo ». Google la rend correctement casée en
public, d'où `nap_coherente: true`, qui ne vaut que pour l'adresse publique.
Correction proposée à la prochaine session gestionnaire : saisir `35 HaKovshim St`,
`Tel Aviv-Yafo`, `6329302`. **Attention (§15)** : modifier l'adresse peut déclencher une
revérification ; à faire hors de toute procédure en cours, et en connaissance de cause,
puisque l'écart n'a aucun effet visible côté public.

Hors fiche (pour information) : `telephoneFr` et l'e-mail du schéma sont absents de la
fiche, ce qui est conforme (le téléphone de premier niveau reste l'israélien).

## À faire dès que l'accès est tranché

1. Post 1 (Hanoukka HE) — immédiatement, avant le 04/12 midi si possible.
2. Post 3 (Shabbat EN) — 17/12.
3. Post 2 (Tou Bichvat FR) — après fusion `dev` → `main` et curl 200, vers le 10/01/2027.
4. Catégorie secondaire « Espace événementiel » (relever le libellé exact).
5. Adresse de l'éditeur : décision du propriétaire, vu le risque de revérification.
6. Au rapport mensuel : libellé exact, URL et date de chaque élément publié (§1).


## Photos

Reportées : l'étape photos (docs/agents-seo.md, étape GBP, point 3) n'est pas faite ce cycle, faute d'accès à la fiche. La photo de l'enseigne reste à prendre sur place (registre `gbp-photo-exterieure`).

*Corrections du 03/12 après vérification : accroche du post 2 (jeudi ou vendredi matin) ; post 1 : une seule adresse de presse est à distance de marche (Dalal), le texte le dit désormais.*
