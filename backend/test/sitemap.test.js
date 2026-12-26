import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSitemapXml } from '../utils/sitemap.js';

test('sitemap includes public pages and shareable URLs for eligible products', () => {
  const sitemap = buildSitemapXml([7, 'plant-8']);

  assert.match(sitemap, /https:\/\/maahinrootsnursary\.in\/shop\?product=7/);
  assert.match(sitemap, /https:\/\/maahinrootsnursary\.in\/shop\?product=plant-8/);
  assert.match(sitemap, /https:\/\/maahinrootsnursary\.in\/plant-care/);
  assert.match(sitemap, /<priority>0\.8<\/priority>/);
});

test('sitemap safely escapes product identifiers in XML URLs', () => {
  const sitemap = buildSitemapXml(['a&b']);

  assert.match(sitemap, /product=a%26b/);
  assert.doesNotMatch(sitemap, /product=a&amp;b/);
});
