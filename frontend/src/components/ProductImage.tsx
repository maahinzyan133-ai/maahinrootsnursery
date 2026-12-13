import { useEffect, useState } from 'react';
import { Sprout } from 'lucide-react';

type Props = {
  imageUrl: string | null;
  name: string;
  category: string;
  className?: string;
};

const CATEGORY_IMAGES: Record<string, string> = {
  'Indoor Plants': 'https://images.pexels.com/photos/10467813/pexels-photo-10467813.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'Air Purifying Plants': 'https://images.pexels.com/photos/10467813/pexels-photo-10467813.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'Flowering Plants': 'https://images.pexels.com/photos/8881571/pexels-photo-8881571.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'Fruit Plants': 'https://images.pexels.com/photos/32845569/pexels-photo-32845569.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'Outdoor Plants': 'https://images.pexels.com/photos/12305726/pexels-photo-12305726.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'Hanging Plants': 'https://images.pexels.com/photos/5352687/pexels-photo-5352687.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'Palms & Landscaping': 'https://images.pexels.com/photos/29414867/pexels-photo-29414867.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'Groundcovers & Hedges': 'https://images.pexels.com/photos/12305726/pexels-photo-12305726.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'Medicinal Plants': 'https://images.pexels.com/photos/12448627/pexels-photo-12448627.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
};

const DEFAULT_IMAGE = CATEGORY_IMAGES['Indoor Plants'];

export function ProductImage({ imageUrl, name, category, className = '' }: Props) {
  const fallbackImage = CATEGORY_IMAGES[category] ?? DEFAULT_IMAGE;
  const [src, setSrc] = useState(imageUrl || fallbackImage);
  const [usingFallback, setUsingFallback] = useState(!imageUrl);

  useEffect(() => {
    setSrc(imageUrl || fallbackImage);
    setUsingFallback(!imageUrl);
  }, [imageUrl, fallbackImage]);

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
      alt={usingFallback ? `Representative image for ${category}` : name}
      className={className}
      onError={() => {
        if (!usingFallback) {
          setSrc(fallbackImage);
          setUsingFallback(true);
        } else {
          setSrc('');
        }
      }}
    />
  );
}
