/*
 * Writes the resized WebP and AVIF copies of every picture shown through next/image into
 * public/_img/ (git-ignored), so no image is ever transformed by the host.
 *
 *   node scripts/build-images.mjs          before next build / next dev
 *   node scripts/build-images.mjs --check  after next build: every /_img URL in
 *                                          the prerendered pages has both files
 *
 * Pages only name the .webp: next.config.mjs serves the .avif twin to the
 * browsers that accept it.
 */
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');
const OUTPUT = path.join(PUBLIC, '_img');
const CACHE = path.join(ROOT, '.next', 'cache', 'img-variants');
/** Bump when the processing below changes. */
const PIPELINE = 2;
const FORMATS = ['webp', 'avif'];
/*
 * Calibrated on what Vercel's optimizer served in production, about half the weight
 * of Next's own settings (quality - 15). Effort 3 keeps a cold build short.
 */
const AVIF_QUALITY_OFFSET = 35;
const AVIF_EFFORT = 3;

/** Pictures named in the sources but never given to next/image. */
const NOT_NEXT_IMAGE = [
  /^\/_img/, // the variants themselves (image-loader.ts)
  /^\/favicon\//, // <link rel="icon">
  /^\/videos\//, // <video poster>
  /^\/studio\/3d\//, // textures of the 3D tour
  /^\/studio\/visite-3d-/, // plain <picture> poster
  /^\/og-image\.jpg$/, // social previews
  /^\/joseph-atia\.jpg$/, // structured data only
  /^\/placeholder\.jpg$/, // fallback of RoomGallery, no such file
];

const LITERAL = /(?:['"`]|\]\(|^image:[ \t]*)(\/[^'"`()\n]*?\.(?:jpe?g|png|webp|avif|gif))(?=['"`)\s?]|$)/gim;

/** Root-relative picture paths written in a source file. */
export function findImagePaths(text) {
  return [...text.matchAll(LITERAL)]
    .map((match) => match[1])
    .filter((src) => !src.startsWith('//') && !NOT_NEXT_IMAGE.some((pattern) => pattern.test(src)));
}

async function listFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });
  return entries.filter((e) => e.isFile()).map((e) => path.join(e.parentPath ?? e.path, e.name));
}

export async function referencedImages() {
  const files = [...(await listFiles(path.join(ROOT, 'src'))), ...(await listFiles(path.join(ROOT, 'content')))]
    .filter((file) => /\.(tsx?|mdx?)$/.test(file) && !/\.test\.tsx?$/.test(file));
  const images = new Set();
  for (const file of files) {
    for (const src of findImagePaths(await readFile(file, 'utf8'))) {
      if (src.includes('${')) {
        throw new Error(`${path.relative(ROOT, file)}: image path built at run time (${src}), write it in full`);
      }
      images.add(src);
    }
  }
  return [...images].sort();
}

async function exists(file) {
  return stat(file).then(() => true, () => false);
}

async function build() {
  const started = Date.now();
  const config = JSON.parse(await readFile(path.join(ROOT, 'src/lib/image-config.json'), 'utf8'));
  const widths = [...config.imageSizes, ...config.deviceSizes];
  const images = await referencedImages();

  const missing = [];
  for (const src of images) {
    if (!(await exists(path.join(PUBLIC, src)))) missing.push(src);
  }
  if (missing.length) {
    throw new Error(`pictures referenced in the sources but absent from public/:\n  ${missing.join('\n  ')}`);
  }

  await mkdir(CACHE, { recursive: true });
  await rm(OUTPUT, { recursive: true, force: true });

  const encoded = new Map(); // cache key -> promise of the cache file
  const jobs = [];
  for (const src of images) {
    const source = await readFile(path.join(PUBLIC, src));
    const digest = createHash('sha256').update(source).digest('hex');
    const meta = await sharp(source).metadata();
    // EXIF orientations 5 to 8 swap width and height.
    const sourceWidth = (meta.orientation ?? 1) >= 5 ? meta.height : meta.width;
    for (const quality of [config.defaultQuality, ...(config.extraQualities[src] ?? [])]) {
      const suffix = quality === config.defaultQuality ? '' : `-q${quality}`;
      for (const width of widths) {
        for (const format of FORMATS) {
          const name = `${src}-${width}${suffix}.${format}`;
          jobs.push({ source, digest, quality, format, width: Math.min(width, sourceWidth), name });
        }
      }
    }
  }

  let fresh = 0;
  function encode({ source, digest, quality, width, format }) {
    const key = createHash('sha256')
      .update(JSON.stringify([PIPELINE, sharp.versions, digest, width, quality, format]))
      .digest('hex');
    if (!encoded.has(key)) {
      const file = path.join(CACHE, `${key}.${format}`);
      encoded.set(key, (async () => {
        if (await exists(file)) return file;
        // Same steps as Next's optimizer: EXIF rotation, never upscaled,
        // colours converted to sRGB, metadata dropped.
        const resized = sharp(source, { sequentialRead: true })
          .rotate()
          .resize(width, undefined, { withoutEnlargement: true });
        const data = await (format === 'avif'
          ? resized.avif({
              quality: Math.max(quality - AVIF_QUALITY_OFFSET, 0),
              effort: AVIF_EFFORT,
              chromaSubsampling: '4:2:0',
            })
          : resized.webp({ quality })
        ).toBuffer();
        await writeFile(`${file}.tmp`, data);
        await rename(`${file}.tmp`, file);
        fresh += 1;
        return file;
      })());
    }
    return encoded.get(key);
  }

  let next = 0;
  let bytes = 0;
  await Promise.all(
    Array.from({ length: os.availableParallelism() }, async () => {
      while (next < jobs.length) {
        const job = jobs[next++];
        const file = await encode(job);
        const target = path.join(OUTPUT, job.name);
        await mkdir(path.dirname(target), { recursive: true });
        await copyFile(file, target);
        const { size } = await stat(target);
        bytes += size;
      }
    }),
  );

  // Drop the cache entries of pictures that are gone.
  for (const name of await readdir(CACHE)) {
    if (!encoded.has(name.split('.')[0])) await rm(path.join(CACHE, name), { force: true });
  }

  console.log(
    `[images] ${images.length} pictures, ${jobs.length} files (${(bytes / 1e6).toFixed(1)} MB) in public/_img, ` +
      `${fresh} encoded, ${((Date.now() - started) / 1000).toFixed(1)} s`,
  );
}

async function check() {
  const pages = (await listFiles(path.join(ROOT, '.next', 'server', 'app'))).filter((f) => /\.(html|rsc)$/.test(f));
  const urls = new Set();
  for (const page of pages) {
    const text = await readFile(page, 'utf8');
    if (text.includes('/_next/image')) throw new Error(`${path.relative(ROOT, page)} still points to /_next/image`);
    // Only our own files: an absolute 45beach.com URL has a letter before /_img.
    for (const [url] of text.matchAll(/(?<![\w.])\/_img\/[^\s"',\\&<>)]+\.webp/g)) urls.add(url);
  }
  const missing = [];
  for (const url of urls) {
    const file = path.join(PUBLIC, decodeURIComponent(url)).replace(/\.webp$/, '');
    for (const format of FORMATS) {
      if (!(await exists(`${file}.${format}`))) missing.push(`${url} (${format})`);
    }
  }
  if (missing.length) {
    throw new Error(`pages ask for image variants that were not built:\n  ${missing.join('\n  ')}`);
  }
  console.log(`[images] ${urls.size} /_img URLs found in ${pages.length} prerendered files, all present in ${FORMATS.join(' and ')}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  (process.argv.includes('--check') ? check() : build()).catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
