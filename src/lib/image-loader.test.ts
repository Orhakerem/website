import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { describe, it } from 'node:test';

import { findImagePaths, referencedImages } from '../../scripts/build-images.mjs';
import config from './image-config.json';
import imageLoader from './image-loader';

describe('imageLoader', () => {
  it('points to the static variant, keeping the extension', () => {
    assert.equal(imageLoader({ src: '/studio/a.jpg', width: 640 }), '/_img/studio/a.jpg-640.webp');
    assert.equal(imageLoader({ src: '/studio/a.png', width: 640 }), '/_img/studio/a.png-640.webp');
    assert.equal(imageLoader({ src: '/a.jpg', width: 640, quality: 75 }), '/_img/a.jpg-640.webp');
    assert.equal(imageLoader({ src: '/a.jpg', width: 640, quality: 60 }), '/_img/a.jpg-640-q60.webp');
  });

  it('encodes spaces, which would break a srcset', () => {
    assert.equal(
      imageLoader({ src: '/penthouse/chaises hautes 1.JPG', width: 96 }),
      '/_img/penthouse/chaises%20hautes%201.JPG-96.webp',
    );
  });

  it('takes the first 45Beach width that is large enough', () => {
    const src = 'https://www.45beach.com/apartments/studio-9/00.jpg';
    const at = (width: number) => imageLoader({ src, width });
    assert.equal(at(96), 'https://www.45beach.com/_img/apartments/studio-9/00.jpg-128.webp');
    assert.equal(at(256), 'https://www.45beach.com/_img/apartments/studio-9/00.jpg-384.webp');
    assert.equal(at(640), 'https://www.45beach.com/_img/apartments/studio-9/00.jpg-640.webp');
    assert.equal(at(3840), 'https://www.45beach.com/_img/apartments/studio-9/00.jpg-2000.webp');
  });

  it('leaves SVG files and other hosts alone', () => {
    assert.equal(imageLoader({ src: '/logo/google.svg', width: 256 }), '/logo/google.svg');
    assert.equal(imageLoader({ src: 'https://example.com/a.jpg', width: 256 }), 'https://example.com/a.jpg');
  });
});

describe('build-images', () => {
  it('finds paths in code, frontmatter and Markdown', () => {
    assert.deepEqual(
      findImagePaths(`src="/a.jpg" image: '/b c.JPG'\nimage: /d.png\n![x](/e.webp)\n\`\${SITE_URL}/og.jpg\` '/favicon/f.png'`),
      ['/a.jpg', '/b c.JPG', '/d.png', '/e.webp'],
    );
  });

  it('every referenced picture and quality override exists in public/', async () => {
    const images: string[] = await referencedImages();
    assert.ok(images.length > 50);
    for (const src of [...images, ...Object.keys(config.extraQualities)]) {
      assert.ok(existsSync(`public${src}`), src);
    }
  });
});
