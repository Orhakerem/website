import type { ImageLoaderProps } from 'next/image';

import config from './image-config.json';

const BEACH45_ORIGIN = 'https://www.45beach.com';
/** Widths 45beach.com generates, which differ from ours. */
const BEACH45_WIDTHS = [128, 384, 640, 828, 1080, 1280, 1600, 2000];

/**
 * Every next/image URL points to a file written ahead of time, so the host never
 * transforms an image: ours by scripts/build-images.mjs, 45Beach's by its own build.
 */
export default function imageLoader({ src, width, quality }: ImageLoaderProps): string {
  if (src.endsWith('.svg')) return src;

  if (src.startsWith(`${BEACH45_ORIGIN}/`)) {
    const size = BEACH45_WIDTHS.find((w) => w >= width) ?? BEACH45_WIDTHS[BEACH45_WIDTHS.length - 1];
    // `pathname` comes out percent-encoded already.
    return `${BEACH45_ORIGIN}/_img${new URL(src).pathname}-${size}.webp`;
  }

  if (!src.startsWith('/') || src.startsWith('//')) return src;

  // A raw space would cut the srcset entry in two.
  const path = src.split('/').map(encodeURIComponent).join('/');
  const suffix = quality && quality !== config.defaultQuality ? `-q${quality}` : '';
  return `/_img${path}-${width}${suffix}.webp`;
}
