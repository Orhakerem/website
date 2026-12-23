# Images du site

Les photos affichées avec `next/image` sont redimensionnées à l'avance. Vercel ne transforme plus rien.

- `pnpm build` et `pnpm dev` lancent `scripts/build-images.mjs`, qui écrit les copies WebP et AVIF de **tous** les JPEG, PNG et WebP de `public/` dans `public/_img/` (non versionné, cache dans `.next/cache/img-variants`).
- Adresse d'une copie : `/_img/<chemin avec extension>-<largeur>.webp`.
- Les pages ne citent que le `.webp`. Si le navigateur accepte l'AVIF (en-tête `Accept`), une réécriture de `next.config.mjs` sert le fichier `.avif` du même nom, avec `Vary: Accept`. Ni middleware ni fonction.
- L'AVIF est réglé sur le poids de ce que servait l'optimiseur de Vercel (qualité - 33, effort 3 : `scripts/build-images.mjs`). Changer ces réglages : augmenter aussi `PIPELINE`.
- Premier build sans cache : quelques minutes (encodage AVIF). Ensuite, moins d'une seconde.
- Réglages (largeurs, qualités) : `src/lib/image-config.json`.

## Anciennes adresses

`/_next/image?url=…&w=…` (pages restées ouvertes, images indexées par les moteurs) renvoie la copie statique : photos de ce site seulement, quelle que soit la qualité demandée. 16, 32 et 48 px donnent la copie de 64 px. Une largeur que l'ancien site ne demandait pas, un autre hôte ou un fichier absent : 404.

## Ajouter une photo

1. Déposer l'original dans `public/` (le plus grand possible, 2560 px suffisent, jamais agrandi). Ses copies sont créées quelle que soit la façon d'écrire son chemin dans le code.
2. Relancer `pnpm dev` (ou `node scripts/build-images.mjs`).
3. Qualité différente de 75 (`quality={60}`) : l'ajouter à `extraQualities`, sinon la copie à 75 est servie.

Le build échoue si un chemin **écrit en entier** (code ou MDX) ne correspond à aucun fichier, ou si un nom contient `?` ou `#`. Un chemin assemblé à l'exécution (`'/studio/' + nom`) n'est pas vérifié : un nom erroné donne une image absente.

Les SVG, GIF et AVIF sont servis tels quels.

## Remplacer une photo

Donner un **nouveau nom** au fichier et mettre à jour le code : les copies restent 31 jours en cache chez les visiteurs.

## Photos de 45beach.com

Le site demande `https://www.45beach.com/_img/...` (largeurs du site 45Beach). Si la copie n'existe pas, l'original s'affiche. Aucun autre hôte distant n'est redimensionné.

## Retour arrière

1. **Tout de suite** : Vercel, projet du site, Deployments, dernier déploiement d'avant ce changement, « Instant Rollback ».
2. **Ensuite, dans git** (sinon le prochain déploiement le ramène), sur la branche déployée, puis redéployer. Commandes essayées sur cette branche ; elles supposent une fusion sans « squash ».

   Seulement les images (la correction de l'accueil anglais, dans le même fichier, part avec) :

   ```sh
   git revert --no-commit $(git log --no-merges --format=%H -E --grep='^[a-z]+\((images|routing)\)' c575907..HEAD)
   git commit -m "revert: static image variants"
   ```

   Seulement les pages statiques et les disponibilités :

   ```sh
   git revert --no-commit $(git log --no-merges --format=%H -E --grep='^[a-z]+\((availability|pages|calendar)\)' c575907..HEAD)
   git commit -m "revert: static booking pages"
   ```

   Tout, si rien d'autre n'a été ajouté depuis `c575907` :

   ```sh
   git revert --no-commit $(git log --no-merges --format=%H c575907..HEAD)
   git commit -m "revert: vercel quota work"
   ```

   Ne jamais annuler un seul de ces commits. Surtout pas `f1c8bbe` sans `1993152` : les pages montreraient des nuits réservées comme libres.

Un fichier absent sous `/_img` (404) peut rester en mémoire 31 jours dans un navigateur, même une fois le fichier revenu.
