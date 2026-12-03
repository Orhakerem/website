# Guide Kerem HaTeimanim — versions he et fr (brouillon, cycle SEO 2026-12, brief 2)

Ne PAS publier avant le verdict de la baseline du guide anglais (2027-01-04) : publier ces fichiers ajoute des hreflang he/fr à la page anglaise et rebascule ses liens entrants he/fr.

Après le verdict du 04/01/2027, dans UN seul commit :

1. Déplacer `he.mdx` vers `content/blog/he/kerem-hateimanim-neighborhood-guide.mdx` et `fr.mdx` vers `content/blog/fr/kerem-hateimanim-neighborhood-guide.mdx`.
2. Ajouter `kerem-hateimanim-neighborhood-guide` à `FULLY_TRANSLATED_BLOG_SLUGS`.
3. Adapter `src/tests/blog-content.test.ts`, test « English-only legacy guides retain their English URL… » (l. ~222) : il prend ce guide comme exemple de page anglaise seule. Choisir un autre slug réellement anglais seul (ex. `tel-aviv-on-shabbat-what-is-open-getting-around`, à vérifier).
4. Ne pas ajouter le slug à `NEW_POST_SLUGS` tant que l'anglais fait moins de 1 200 mots (1 116 aujourd'hui).
5. Relire les sources datées avant la fusion (Secret Tel Aviv : curl 403, WebFetch 200) et lancer `pnpm test`.

Contrôles faits le 03/12/2026 (méthode du test : `content.trim().split(/\s+/)`) : he 1 250 mots, fr 1 685 ; 6 liens internes chacun ; 8 champs de front matter ; descriptions 108 (he) et 123 (fr) caractères ; image `/blog/kerem-hateimanim-neighborhood-guide.jpg` existante.
Les liens sont écrits sans préfixe de locale (`/blog/...`, `/properties`, `/contact`), comme les autres traductions : `localizeBlogHref` (src/lib/blog.ts) ajoute `/he` ou `/fr` au rendu, et les six pages existent dans les deux locales.
