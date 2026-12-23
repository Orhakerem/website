import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { describe, it } from 'node:test';

import { findImagePaths, findVariantUrls, publicImages, referencedImages } from '../../scripts/build-images.mjs';
import config from './image-config.json';
import imageLoader from './image-loader';

describe('imageLoader', () => {
  const at = (src: string, quality?: number) => imageLoader({ src, width: 640, quality });

  it('points to the static variant, keeping the extension', () => {
    assert.equal(at('/studio/a.jpg'), '/_img/studio/a.jpg-640.webp');
    assert.equal(at('/studio/a.PNG'), '/_img/studio/a.PNG-640.webp');
    assert.equal(at('/a.jpg', 75), '/_img/a.jpg-640.webp');
    assert.equal(at('/hero-poster.webp', 60), '/_img/hero-poster.webp-640-q60.webp');
  });

  it('falls back to the default file for a quality that is not built', () => {
    assert.equal(at('/a.jpg', 90), '/_img/a.jpg-640.webp');
  });

  it('writes names the way Next 14 looks public files up: encodeURI', () => {
    assert.equal(at("/a/l'été (1), b&c.jpg"), "/_img/a/l'%C3%A9t%C3%A9%20(1),%20b&c.jpg-640.webp");
  });

  it('does not encode twice the path Markdown already encoded', () => {
    assert.equal(at('/blog/a%20(2).png'), '/_img/blog/a%20(2).png-640.webp');
    assert.equal(at('/blog/100%.png'), '/_img/blog/100%25.png-640.webp');
  });

  it('drops a cache-busting query', () => {
    assert.equal(at('/a.jpg?v=2'), '/_img/a.jpg-640.webp');
  });

  it('takes the first 45Beach width that is large enough', () => {
    const src = 'https://www.45beach.com/apartments/studio-9/00.jpg';
    const remote = (width: number) => imageLoader({ src, width });
    assert.equal(remote(96), 'https://www.45beach.com/_img/apartments/studio-9/00.jpg-128.webp');
    assert.equal(remote(256), 'https://www.45beach.com/_img/apartments/studio-9/00.jpg-384.webp');
    assert.equal(remote(640), 'https://www.45beach.com/_img/apartments/studio-9/00.jpg-640.webp');
    assert.equal(remote(3840), 'https://www.45beach.com/_img/apartments/studio-9/00.jpg-2000.webp');
  });

  it('serves as is what is not built: other formats and other hosts', () => {
    for (const src of ['/logo/google.svg', '/a.gif', '/a.avif', '/no-extension', 'https://example.com/a.jpg']) {
      assert.equal(at(src), src);
    }
  });
});

describe('build-images', () => {
  it('reads quoted paths up to their closing quote', () => {
    assert.deepEqual(
      findImagePaths(`a('/b c (1).JPG'); x="/l'entree.jpg"; y='/l\\'ete.png'; z=\`/d".webp\``),
      ['/b c (1).JPG', "/l'entree.jpg", "/l'ete.png", '/d".webp'],
    );
  });

  it('finds paths in frontmatter and Markdown', () => {
    assert.deepEqual(
      findImagePaths('image: /blog/a (2).png\n![x](/a(1).jpg)\n![y](</b c.png> "t")\n![z](/d%20e.webp)').sort(),
      ['/a(1).jpg', '/b c.png', '/blog/a (2).png', '/d e.webp'],
    );
  });

  it('ignores what is not a fixed public picture', () => {
    assert.deepEqual(findImagePaths("`${SITE_URL}/og.jpg` `/a/${n}.jpg` '/placeholder.jpg' '/a.svg' '//x/y.jpg'"), []);
  });

  it('reads the variant URLs of a page back, whatever the name holds', () => {
    assert.deepEqual(
      findVariantUrls(
        `<img src="/_img/l&#x27;a%20(1),b&amp;c.jpg-640.webp" srcSet="/_img/a.jpg-96-q60.webp 96w, https://www.45beach.com/_img/x.jpg-128.webp 128w">`,
      ),
      ["/_img/l'a%20(1),b&c.jpg-640.webp", '/_img/a.jpg-96-q60.webp'],
    );
  });

  it('builds every picture of public/, so a path assembled at run time has its files', async () => {
    const all: string[] = await publicImages();
    const referenced: string[] = await referencedImages();
    assert.ok(referenced.length > 50);
    for (const src of [...referenced, ...Object.keys(config.extraQualities), '/penthouse/15-douche.jpg']) {
      assert.ok(all.includes(src) && existsSync(`public${src}`), src);
    }
    assert.ok(all.includes('/videos/events/family-ceremony.webp'));
    assert.ok(!all.some((src) => src.startsWith('/_img/') || src.endsWith('.svg')));
  });
});
