import React, { useEffect, useState } from 'react';
import { getResponsiveSrcSet } from '../../data/assets';
import type { GarmentSilhouette } from '../../types/product';
import { GarmentArtwork } from './GarmentArtwork';

interface ProductImageProps {
  src: string;
  alt: string;
  silhouette: GarmentSilhouette;
  colorHex: string;
  position?: string;
  scale?: number;
  origin?: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  sizes?: string;
  fetchPriority?: 'high' | 'low' | 'auto';
}

/**
 * Renders real product photography immediately on load with responsive WebP srcSet
 * and optional focal zoom (used for trousers, footwear, and accessories).
 * Keeps procedural SVG GarmentArtwork strictly as an empty-image or error fallback.
 */
export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  silhouette,
  colorHex,
  position = '50% 10%',
  scale = 1,
  origin = '50% 50%',
  className = 'w-full h-full object-cover',
  loading = 'lazy',
  sizes = '(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 360px',
  fetchPriority,
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    return (
      <div className="w-full h-full p-3 flex items-center justify-center bg-[#F5F1EA]">
        <GarmentArtwork
          silhouette={silhouette}
          colorHex={colorHex}
          className="w-full h-full"
          showShadow={true}
        />
      </div>
    );
  }

  const srcSet = getResponsiveSrcSet(src);

  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      width={896}
      height={1200}
      referrerPolicy="no-referrer"
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      onError={() => setHasError(true)}
      className={className}
      style={{
        objectPosition: position,
        transform: scale !== 1 ? `scale(${scale})` : undefined,
        transformOrigin: scale !== 1 ? origin : undefined,
      }}
    />
  );
};
