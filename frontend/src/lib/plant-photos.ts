
const PHOTO_IDS: Record<string, number> = {
  'QTN-001': 22863428,
  'QTN-002': 3854759,
  'QTN-003': 9412363,
  'QTN-004': 10651639,
  'QTN-005': 32425127,
  'QTN-006': 32425124,
  'QTN-007': 36314009,
  'QTN-008': 38692697,
  'QTN-009': 13851886,
  'QTN-010': 5978610,
  'QTN-011': 16397431,
  'QTN-012': 15147917,
  'QTN-013': 7370046,
  'QTN-014': 9413775,
  'QTN-015': 7663987,
  'QTN-016': 28796781,
  'QTN-017': 11731691,
  'QTN-018': 30800552,
  'QTN-019': 6816491,
  'QTN-020': 10965507,
  'QTN-021': 29268312,
  'QTN-022': 2424413,
  'QTN-023': 36520167,
  'QTN-024': 10981730,
  'QTN-025': 13677856,
  'QTN-026': 33952257,
  'QTN-027': 39812611,
  'QTN-028': 8302476,
  'QTN-029': 30122834,
  'QTN-030': 28520727,
  'QTN-031': 36551202,
  'QTN-032': 38467663,
  'QTN-033': 39410955,
  'QTN-034': 32932422,
  'QTN-035': 10351679,
  'QTN-036': 12010795,
  'QTN-037': 36506737,
  'QTN-038': 9148253,
  'QTN-039': 38706502,
  'QTN-040': 14240837,
  'QTN-041': 27202526,
  'QTN-042': 13748213,
  'QTN-043': 34190490,
  'QTN-044': 34403941,
  'QTN-045': 34126979,
  'QTN-046': 7423010,
  'QTN-047': 34439027,
  'QTN-048': 28463178,
  'QTN-049': 39428458,
  'QTN-050': 38569786,
  'QTN-051': 14304140,
  'QTN-052': 14447313,
  'QTN-053': 34299353,
  'QTN-054': 34299375,
  'QTN-055': 37098564,
  'QTN-056': 15268400,
  'QTN-057': 40717424,
  'QTN-058': 33702615,
  'QTN-059': 27965195,
  'QTN-060': 36449805,
  'QTN-061': 12453845,
  'QTN-062': 13938152,
  'QTN-063': 11190440,
  'QTN-064': 14555192,
  'QTN-065': 4160345,
  'QTN-066': 12349129,
  'QTN-067': 10595960,
  'QTN-068': 13862022,
  'QTN-069': 4094238,
  'QTN-070': 13237737,
  'QTN-071': 12265219,
  'QTN-072': 9119631,
  'QTN-073': 34208175,
  'QTN-074': 32088920,
  'QTN-075': 12810440,
  'QTN-076': 29238136,
  'QTN-077': 18933492,
  'QTN-078': 12253509,
  'QTN-079': 36772888,
  'QTN-080': 33578798,
  'QTN-081': 36920258,
  'QTN-082': 21751846,
  'QTN-083': 9390627,
  'QTN-084': 34181400,
  'QTN-085': 36028119,
  'QTN-086': 39589424,
  'QTN-087': 28676989,
  'QTN-088': 11669555,
  'QTN-089': 20987903,
  'QTN-090': 12639142,
  'QTN-091': 28884216,
  'QTN-092': 12985589,
  'QTN-093': 8668726,
  'QTN-094': 2351813,
  'QTN-095': 7457203,
  'QTN-096': 35536889,
  'QTN-097': 37050363,
  'QTN-098': 13666672,
  'QTN-099': 11654274,
  'QTN-100': 16543179,
  'FRT-005': 3187119,
};

const PHOTO_URLS: Record<string, string> = {
  'FRU-001': 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=900&q=80',
  'FRU-002': 'https://images.unsplash.com/photo-1622955658214-d05c1c6fcf84?auto=format&fit=crop&w=900&q=80',
  'FRU-003': 'https://images.unsplash.com/photo-1732472581875-89ff83f18439?auto=format&fit=crop&w=900&q=80',
  'FRU-004': 'https://images.unsplash.com/photo-1620036924477-c3d6e9ce36fc?auto=format&fit=crop&w=900&q=80',
  'FRU-005': 'https://images.unsplash.com/photo-1633349202776-39545fa23de7?auto=format&fit=crop&w=900&q=80',
  'FRU-006': 'https://images.unsplash.com/photo-1663315110779-ffaa2fde4f0b?auto=format&fit=crop&w=900&q=80',
  'FRU-007': 'https://images.unsplash.com/photo-1717106678334-bd2047ab250b?auto=format&fit=crop&w=900&q=80',
  'FRU-008': 'https://images.unsplash.com/photo-1597714026720-8f74c62310ba?auto=format&fit=crop&w=900&q=80',
  'FRU-009': 'https://images.unsplash.com/photo-1757366471921-1549d75b1b63?auto=format&fit=crop&w=900&q=80',
  'FRU-010': 'https://images.unsplash.com/photo-1631641482600-b3448b29d17a?auto=format&fit=crop&w=900&q=80',
  'FRU-011': 'https://images.unsplash.com/photo-1664183237682-1987fa120fd2?auto=format&fit=crop&w=900&q=80',
  'FRU-012': 'https://images.unsplash.com/photo-1705335834319-92a152363ea1?auto=format&fit=crop&w=900&q=80',
  'FRU-013': 'https://images.unsplash.com/photo-1714040292671-14e9722d1a09?auto=format&fit=crop&w=900&q=80',
  'FRU-014': 'https://images.unsplash.com/photo-1562753205-f8d7672e5eaa?auto=format&fit=crop&w=900&q=80',
  'FRU-015': 'https://images.unsplash.com/photo-1788284017758-6e5073046795?auto=format&fit=crop&w=900&q=80',
  'FRU-016': 'https://images.unsplash.com/photo-1585138774489-caf6e48633b5?auto=format&fit=crop&w=900&q=80',
  'FRU-017': 'https://images.unsplash.com/photo-1514517315590-0ea51442327c?auto=format&fit=crop&w=900&q=80',
  'FRU-018': 'https://images.unsplash.com/photo-1671769194818-8ef02e30211b?auto=format&fit=crop&w=900&q=80',
  'FRU-019': 'https://images.unsplash.com/photo-1676993842546-ff9b61c68abc?auto=format&fit=crop&w=900&q=80',
  'FRU-020': 'https://images.unsplash.com/photo-1758614308581-9d699ac82a11?auto=format&fit=crop&w=900&q=80',
  'FRU-021': 'https://images.unsplash.com/photo-1765292745873-8cb43eeefa77?auto=format&fit=crop&w=900&q=80',
  'FRU-022': 'https://images.unsplash.com/photo-1619371221580-37010721fff3?auto=format&fit=crop&w=900&q=80',
  'FRU-023': 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=900&q=80',
  'FRU-024': 'https://images.unsplash.com/photo-1660418056478-66fa71ceb526?auto=format&fit=crop&w=900&q=80',
  'FRU-025': 'https://images.unsplash.com/photo-1537191072641-5e19cc173c6a?auto=format&fit=crop&w=900&q=80',
    // Indoor Plants
  'IND-001': 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=900&q=80',
  'IND-002': 'https://images.unsplash.com/photo-1593691509543-c55fb32e5cee?auto=format&fit=crop&w=900&q=80',
  'IND-003': 'https://images.unsplash.com/photo-1593482892290-f54927ae2b77?auto=format&fit=crop&w=900&q=80',
  'IND-004': 'https://images.unsplash.com/photo-1593691509543-c55fb32e5cee?auto=format&fit=crop&w=900&q=80',
};

export function getPlantPhoto(sku: string, _name = ''): string | undefined {
  const photoUrl = PHOTO_URLS[sku];
  if (photoUrl) return photoUrl;

  const photoId = PHOTO_IDS[sku];

  if (photoId) {
    return `https://images.pexels.com/photos/${photoId}/pexels-photo-${photoId}.jpeg?auto=compress&cs=tinysrgb&w=900`;
  }

  return undefined;
}

/**
 * Some old database rows were populated with LoremFlickr URLs. Those URLs are
 * random and can return the same unrelated photo for many different products.
 * Treat them as missing and use the stable SKU photo mapping instead.
 */
export function isGeneratedPlaceholderUrl(value: string | null | undefined): boolean {
  if (!value) return true;

  const trimmed = value.trim();
  if (
    trimmed.startsWith('data:image/svg+xml') ||
    trimmed === '/plant-placeholder.webp'
  ) return true;

  try {
    const url = new URL(trimmed);
    const host = url.hostname.toLowerCase();
    return (
      host === 'loremflickr.com' ||
      host.endsWith('.loremflickr.com') ||
      host === 'lorempixel.com' ||
      host === 'placehold.co' ||
      host === 'via.placeholder.com'
    );
  } catch {
    return false;
  }
}

function imageSourceKey(value: string): string {
  try {
    const url = new URL(value);
    return `${url.origin}${url.pathname}`.toLowerCase();
  } catch {
    return value.trim();
  }
}

export function getUniquePlantImages<T extends {
  sku: string;
  name: string;
  category: string;
  image_url: string | null;
}>(products: T[]): T[] {
  const usedImageSources = new Set<string>();

  return products.map((product) => {
    const databaseImage = isGeneratedPlaceholderUrl(product.image_url)
      ? undefined
      : product.image_url?.trim();
    const skuImage = getPlantPhoto(product.sku);
    const candidates = [databaseImage, skuImage].filter(
      (value): value is string => Boolean(value)
    );

    // Prefer a real database photo, then the curated SKU-specific photo.
    const uniqueImage = candidates.find((candidate) => {
      const key = imageSourceKey(candidate);
      return !usedImageSources.has(key);
    });

    if (uniqueImage) {
      usedImageSources.add(imageSourceKey(uniqueImage));
      return { ...product, image_url: uniqueImage };
    }

    // Never reuse a photo for a different product. A labeled fallback is
    // preferable to displaying an unrelated or duplicated plant photograph.
    return {
      ...product,
      image_url: createPlantPlaceholder(product.name, product.sku, product.category),
    };
  });
}

export function createPlantPlaceholder(
  name: string,
  sku: string,
  category: string
): string {
  const hash = [...sku].reduce(
    (value, char) => (value * 31 + char.charCodeAt(0)) >>> 0,
    7
  );

  const hue = hash % 360;

  const escapeXml = (value: string) =>
    value.replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&apos;',
    })[char] ?? char);

  const safeName = escapeXml(name);
  const safeCategory = escapeXml(category);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="hsl(${hue} 45% 92%)"/><stop offset="1" stop-color="hsl(${(hue + 55) % 360} 45% 82%)"/></linearGradient></defs><rect width="900" height="900" fill="url(#bg)"/><circle cx="450" cy="340" r="180" fill="hsl(${hue} 40% 72%)" opacity=".45"/><path d="M450 560c-12-145 15-270 108-360-4 107-20 174-108 360Zm0 0c-13-129-83-211-174-253 28 99 68 168 174 253Z" fill="hsl(${hue} 42% 42%)"/><path d="M450 560v-300" stroke="hsl(${hue} 42% 32%)" stroke-width="14" stroke-linecap="round"/><text x="450" y="660" text-anchor="middle" fill="#183b2b" font-family="Arial,sans-serif" font-size="34" font-weight="700">${safeName}</text><text x="450" y="710" text-anchor="middle" fill="#426451" font-family="Arial,sans-serif" font-size="22">${safeCategory} · ${escapeXml(sku)}</text></svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
