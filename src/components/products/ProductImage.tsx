import React, { useEffect, useState } from 'react';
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
}

/**
 * Renders real product photography immediately on load with optional focal zoom
 * (used for trousers, footwear, and accessories within full-body studio looks).
 * Keeps procedural SVG GarmentArtwork strictly as an error fallback.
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
  loading = 'eager',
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

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={loading}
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
