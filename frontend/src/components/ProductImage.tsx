import { useEffect, useState } from 'react';
import { Sprout } from 'lucide-react';
import { getPlantPhoto } from '@/lib/plant-photos';

type Props = {
  imageUrl: string | null;
  name: string;
  sku: string;
  category: string;
  className?: string;
};

export function ProductImage({ imageUrl, name, sku, category, className = '' }: Props) {
  const productImage = getPlantPhoto(sku) ?? imageUrl;
  const [src, setSrc] = useState(productImage ?? '');

  useEffect(() => {
    setSrc(productImage ?? '');
  }, [productImage]);

  if (!src) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-gradient-to-br from-leaf-100 via-sun-50 to-coral-50 text-leaf-600`}
        role="img"
        aria-label={`Image unavailable for ${name}`}
      >
        <div className="flex flex-col items-center gap-2 p-4 text-center">
          <Sprout className="h-10 w-10" />
          <span className="text-xs font-600">{category}</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      className={className}
      onError={() => setSrc('')}
    />
  );
}
