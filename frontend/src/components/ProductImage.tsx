import { useEffect, useState } from 'react';
import { createPlantPlaceholder, getPlantPhoto } from '@/lib/plant-photos';

type Props = {
  imageUrl: string | null;
  name: string;
  sku: string;
  category: string;
  className?: string;
};

export function ProductImage({ imageUrl, name, sku, category, className = '' }: Props) {
  const mappedPhoto = getPlantPhoto(sku, name);
  const productImage = imageUrl?.startsWith('data:image/svg+xml,')
    ? imageUrl
    : mappedPhoto ?? imageUrl ?? createPlantPlaceholder(name, sku, category);
  const [src, setSrc] = useState(productImage ?? '');

  useEffect(() => {
    setSrc(productImage ?? '');
  }, [productImage]);

  return (
    <img
      src={src || createPlantPlaceholder(name, sku, category)}
      alt={name}
      className={className}
      onError={() => setSrc('')}
    />
  );
}
