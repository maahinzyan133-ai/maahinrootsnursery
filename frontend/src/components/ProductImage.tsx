
import { useEffect, useMemo, useState } from 'react';
import {
  createPlantPlaceholder,
  getPlantPhoto,
  isGeneratedPlaceholderUrl,
} from '@/lib/plant-photos';

type Props = {
  imageUrl: string | null;
  name: string;
  sku: string;
  category: string;
  className?: string;
};

export function ProductImage({
  imageUrl,
  name,
  sku,
  category,
  className = '',
}: Props) {
  const candidates = useMemo(() => {
    const rawImageUrl = imageUrl?.trim();
    const isGeneratedFallback =
      rawImageUrl?.startsWith('data:image/svg+xml') ||
      rawImageUrl === '/plant-placeholder.webp';
    const skuImage = isGeneratedFallback ? undefined : getPlantPhoto(sku);
    const databaseImage = isGeneratedPlaceholderUrl(imageUrl)
      ? undefined
      : rawImageUrl;
    const fallbackImage = createPlantPlaceholder(name, sku, category);

    return [
      ...new Set(
        [databaseImage, skuImage, fallbackImage]
          .filter((value): value is string => Boolean(value))
      ),
    ];
  }, [sku, name, category, imageUrl]);

  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    setImageIndex(0);
  }, [sku, imageUrl]);

  const src = candidates[imageIndex] || '/plant-placeholder.webp';

  return (
    <img
      src={src}
      alt={name}
      className={className}
      loading="lazy"
      onError={() => {
        setImageIndex((current) =>
          Math.min(current + 1, candidates.length - 1)
        );
      }}
    />
  );
}
