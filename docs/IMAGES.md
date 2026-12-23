# Images du site

Les photos affichées avec `next/image` sont redimensionnées à l'avance. Vercel ne transforme plus rien (`/_next/image` répond 404).

- `pnpm build` et `pnpm dev` lancent `scripts/build-images.mjs`, qui écrit les copies WebP et AVIF dans `public/_img/` (non versionné, cache dans `.next/cache/img-variants`).
- Adresse d'une copie : `/_img/<chemin avec extension>-<largeur>.webp`.
- Les pages ne citent que le `.webp`. Si le navigateur accepte l'AVIF (en-tête `Accept`), une réécriture de `next.config.mjs` sert le fichier `.avif` du même nom, avec `Vary: Accept`. Ni middleware ni fonction.
- L'AVIF est réglé sur le poids de ce que servait l'optimiseur de Vercel (qualité - 33, effort 3 : `scripts/build-images.mjs`). Changer ces réglages : augmenter aussi `PIPELINE`.
- Premier build sans cache : quelques minutes (encodage AVIF). Ensuite, moins d'une seconde.
- Réglages (largeurs, qualités) : `src/lib/image-config.json`.

## Ajouter une photo

1. Déposer l'original dans `public/` (le plus grand possible, 2560 px suffisent, jamais agrandi).
2. Écrire son chemin en entier dans le code ou le MDX (`'/studio/ma-photo.jpg'`). Un chemin assemblé à l'exécution n'est pas détecté et fait échouer le build.
3. Relancer `pnpm dev` (ou `node scripts/build-images.mjs`).
4. Qualité différente de 75 (`quality={60}`) : l'ajouter à `extraQualities`.

## Remplacer une photo

Donner un **nouveau nom** au fichier et mettre à jour le code : les copies restent 31 jours en cache chez les visiteurs.

## Photos de 45beach.com

Le site demande `https://www.45beach.com/_img/...` (largeurs du site 45Beach). Si la copie n'existe pas, l'original s'affiche. Aucun autre hôte distant n'est redimensionné.

## Retour arrière

`git revert` du commit, puis redéployer : l'optimiseur de Next reprend, rien d'autre à défaire.
