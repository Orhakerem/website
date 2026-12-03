# Brouillon reporté — restaurants yéménites de Kerem HaTeimanim

Reporté au cycle 2026-12 par décision du propriétaire (05/11/2026), après trois refus
consécutifs du vérificateur à l'étape 9 du cycle 2026-11. Non publié.

**Cause structurelle :** les sources (Times of Israel 2012, Time Out Israel 2016 et 2018)
décrivent des adresses d'il y a 8 à 14 ans, et le texte glisse sans cesse vers le présent.
Le brief exigeait des adresses « toujours actives », ce qui n'a jamais été vérifié.

**Avant toute reprise :** vérifier quelles adresses existent encore (Shimon / King of
Soups au 28 Yehya Kapah, Yisrael's, Zion, Medina, Shlomo & Doron au 29 Yishkon, Anat's,
Café Yom Tov au 30 Yom Tov), si possible avec une source datée de 2025-2026. Puis :

Motifs du dernier refus, à traiter :
- l. 28 : « less heavy than visitors expect » contredit le TOI (« hearty comfort food ») ;
- l. 30 : le service (« arrives plain; you season it yourself ») n'est pas sourcé ;
- l. 76 : façades décrites au présent sans source ;
- l. 12, 22, 28, 82 : présents sans source sur la restauration actuelle ;
- l. 52-54 : trois adresses de Time Out 2016 citées sans vérification ;
- l. 20 : « daughter of its late founder » → « daughter of the late Shimon ».

## Vérification des adresses — cycle 2026-12, étape 8 (03/12/2026)

Règle (registre `article-restaurants-reprise`) : reprise seulement si au moins 4 des 7 adresses
sont confirmées encore ouvertes par une source datée 2025-2026. URL contrôlées le 03/12/2026 (curl ; WebFetch pour Secret Tel Aviv, qui répond 403 à curl).

| Adresse | Statut | Source datée 2025-2026 |
|---|---|---|
| Shimon / King of Soups, 28 Yehya Kapah | **confirmée** | Secret Tel Aviv, « Best Soups in Tel Aviv 2026 », publié début décembre 2026, « Posted 8 hours ago » lu le 03/12 (https://www.secrettelaviv.com/magazine/blog/toptens/best-soups-in-tel-aviv-2026 ; 403 à curl, 200 via WebFetch le 03/12) : Yehya Kapah St 28, tenu par Yonit Saada ; aussi telavivguides.com, Elias Neumann, 20/09/2026 (200) |
| Shlomo & Doron, 29 Yishkon | **confirmée** | Secret Tel Aviv, « Best Hummus in Tel Aviv 2026 », Jonny Stark, mis à jour le 06/10/2026 (https://www.secrettelaviv.com/magazine/blog/toptens/best-hummus-in-tel-aviv ; 403 à curl, 200 via WebFetch le 03/12) : Yishkon 29 ; Gilles Pudlowski, 06/04/2025 (https://www.gillespudlowski.com/395803/restaurants/tel-aviv-la-collection-de-houmous-de-shlomo-doron, 200) : Yishkon St 29, 7h-15h, fermé le samedi |
| Café Yom Tov, 30 Yom Tov | **confirmé ouvert, adresse non confirmée** | REST magazine, 24/05/2026 (https://www.rest.co.il/magazine/foodnews/31135/, 200) et telavivguides.com, Elias Neumann, 20/09/2026 (https://www.telavivguides.com/city/tel-aviv/articles/tasting-your-way-through-carmel-market-in-september, 200) : ouvert, sans numéro de rue ; une liste Time Out Tel Aviv non datée donne « Yom Tov 17 », la fiche 2015 donnait le 30 |
| Yisrael's | non confirmée | aucune source 2025-2026 trouvée (EN, HE) |
| Zion | non confirmée | aucune source 2025-2026 trouvée (EN, HE) |
| Medina | non confirmée | aucune source 2025-2026 trouvée (EN, HE) |
| Anat's Kitchen | non confirmée | sources trouvées non datées ou anciennes (itraveltelaviv, HappyCow), aucune 2025-2026 |

**Décision : 2 sur 7 confirmées avec leur adresse (Shimon, Shlomo & Doron) ; Café Yom Tov est ouvert mais
son numéro n'est pas confirmé ; même en le comptant, 3 < 4 : sous le seuil de 4. Le sujet « restaurants yéménites de Kerem HaTeimanim »
passe en écartés** (à reporter dans seo/prochain-cycle.yml, liste `ecartes`, et à clore dans le
registre). Le brouillon reste rangé ici, non publié. Ne pas le reformuler en article « cuisine
yéménite » pour contourner la règle : même terrain, et la demande gsc reste quasi nulle
(relevé 2026-12, gsc `requetes` : `kerem hateimanim restaurants` 1 impression en octobre, 0 en novembre).
