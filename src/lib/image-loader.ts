import type { ImageLoaderProps } from 'next/image';

import config from './image-config.json';

const BEACH45_ORIGIN = 'https://www.45beach.com';
/** Widths 45beach.com generates, which differ from ours. */
const BEACH45_WIDTHS = [128, 384, 640, 828, 1080, 1280, 1600, 2000];

/** The formats scripts/build-images.mjs resizes; anything else is served as is. */
const RASTER = new RegExp(`\\.(${config.extensions.join('|')})$`, 'i');
const EXTRA_QUALITIES: Record<string, number[]> = config.extraQualities;

/** Markdown hands over `a%20b.jpg` for the file `a b.jpg`. */
function decode(segment: string) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment; // a lone "%" in a file name
  }
}

/**
 * Every next/image URL points to a file written ahead of time, so the host never
 * transforms an image: ours by scripts/build-images.mjs, 45Beach's by its own build.
 */
export default function imageLoader({ src, width, quality }: ImageLoaderProps): string {
  if (src.startsWith(`${BEACH45_ORIGIN}/`)) {
    const { pathname } = new URL(src); // comes out percent-encoded already
    if (!RASTER.test(pathname)) return src;
    const size = BEACH45_WIDTHS.find((w) => w >= width) ?? BEACH45_WIDTHS[BEACH45_WIDTHS.length - 1];
    return `${BEACH45_ORIGIN}/_img${pathname}-${size}.webp`;
  }

  if (!src.startsWith('/') || src.startsWith('//')) return src;

  const file = src.split('?')[0].split('/').map(decode).join('/');
  if (!RASTER.test(file)) return src;

  // A quality that is not built gets the default file rather than a 404.
  const suffix = quality && EXTRA_QUALITIES[file]?.includes(quality) ? `-q${quality}` : '';
  // encodeURI exactly: Next 14 finds a public file under that form only, so `( ) '`
  // must stay as they are. It also encodes the space that would cut a srcset entry.
  return `/_img${encodeURI(file)}-${width}${suffix}.webp`;
}
