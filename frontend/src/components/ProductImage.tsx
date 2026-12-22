
import { useEffect, useState } from 'react';
import {
  createPlantPlaceholder,
  getPlantPhoto,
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
  const databaseImage = imageUrl?.trim();

  // Database image has priority over the local SKU mapping.
  const productImage =
    databaseImage ||
    getPlantPhoto(sku) ||
    createPlantPlaceholder(name, sku, category);

  const placeholder = createPlantPlaceholder(name, sku, category);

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
        if (src !== placeholder) {
          setSrc(placeholder);
        }
      }}
    />
  );
}
