
import { useEffect, useState } from 'react';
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
  const databaseImage = isGeneratedPlaceholderUrl(imageUrl) ? undefined : imageUrl?.trim();

  // Database image has priority over the local SKU mapping.
  const skuImage = getPlantPhoto(sku);
  const placeholder = createPlantPlaceholder(name, sku, category);
  const productImage = databaseImage || skuImage || placeholder;
  const fallbackImage = databaseImage && skuImage ? skuImage : placeholder;

  const [src, setSrc] = useState(productImage);

  useEffect(() => {
    setSrc(productImage);
  }, [productImage]);

  return (
    <img
      src={src}
      alt={name}
      className={className}
      loading="lazy"
      onError={() => {
        if (src !== fallbackImage) {
          setSrc(fallbackImage);
        } else if (src !== placeholder) {
          setSrc(placeholder);
        }
      }}
    />
  );
}
