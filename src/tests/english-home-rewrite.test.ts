import assert from 'node:assert/strict';
import test from 'node:test';

import nextConfig from '../../next.config.mjs';

test('the English home is mapped before the files, or in-app navigations get HTML on Vercel', async () => {
  const rewrites = await nextConfig.rewrites?.();

  assert.ok(rewrites && !Array.isArray(rewrites));
  assert.ok(rewrites.beforeFiles?.some((rule) => rule.source === '/' && rule.destination === '/en'));
  assert.ok(!rewrites.afterFiles?.some((rule) => rule.source === '/'));
});
