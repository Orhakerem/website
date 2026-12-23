import assert from 'node:assert/strict';
import test from 'node:test';

import nextConfig from '../../next.config.mjs';

/** Where an address of the former optimizer goes, as Next applies `has`; null: 404. */
async function resolve(url: string, w: number) {
  const rewrites = await nextConfig.rewrites?.();
  assert.ok(rewrites && !Array.isArray(rewrites));
  const query: Record<string, string> = { url, w: String(w) };

  for (const rule of rewrites.beforeFiles ?? []) {
    if (rule.source !== '/_next/image') continue;
    const matches = (rule.has ?? []).map((condition) =>
      query[condition.key ?? '']?.match(new RegExp(`^${condition.value}$`)),
    );
    if (matches.every(Boolean)) {
      const groups = Object.assign({}, ...matches.map((match) => match?.groups));
      return rule.destination.replace(/:(file|w)/g, (_, name: string) => groups[name]);
    }
  }

  return null;
}

test('old optimizer addresses go to the static copies of our own pictures', async () => {
  assert.equal(await resolve('/penthouse/a 1.JPG', 640), '/_img/penthouse/a 1.JPG-640.webp');
  assert.equal(await resolve('/a.webp', 48), '/_img/a.webp-64.webp');
});

test('other widths, other hosts and other files stay a 404', async () => {
  assert.equal(await resolve('/a.jpg', 1280), null);
  for (const url of ['https://www.45beach.com/a.jpg', '//evil.example/a.jpg', '/_img/a.jpg', '/a.svg']) {
    assert.equal(await resolve(url, 640), null, url);
  }
});

test('they come before the AVIF rule, which then applies to them', async () => {
  const rewrites = await nextConfig.rewrites?.();
  assert.ok(rewrites && !Array.isArray(rewrites));
  const sources = (rewrites.beforeFiles ?? []).map((rule) => rule.source);
  assert.ok(sources.lastIndexOf('/_next/image') < sources.findIndex((source) => source.startsWith('/_img/')));
});
