const SITE_ORIGIN = 'https://maahinrootsnursary.in';

const STATIC_PATHS = [
  ['/', 'weekly', '1.0'],
  ['/shop', 'daily', '0.9'],
  ['/about', 'weekly', '0.7'],
  ['/contact', 'yearly', '0.6'],
  ['/blog', 'weekly', '0.7'],
  ['/plant-care', 'monthly', '0.6'],
  ['/privacy', 'yearly', '0.3'],
  ['/terms', 'yearly', '0.3'],
  ['/shipping', 'yearly', '0.3'],
  ['/returns', 'yearly', '0.3'],
];

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function sitemapEntry(url, changefreq, priority) {
  return [
    '  <url>',
    `    <loc>${escapeXml(url)}</loc>`,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    '  </url>',
  ].join('\n');
}

export function buildSitemapXml(productIds) {
  const entries = STATIC_PATHS.map(([pathname, changefreq, priority]) => (
    sitemapEntry(new URL(pathname, SITE_ORIGIN).href, changefreq, priority)
  ));
  for (const productId of productIds) {
    const productUrl = new URL('/shop', SITE_ORIGIN);
    productUrl.searchParams.set('product', String(productId));
    entries.push(sitemapEntry(productUrl.href, 'daily', '0.8'));
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
}
