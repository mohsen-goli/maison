import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Sparkles } from 'lucide-react';
import { formatPrice } from '../../lib/utils';
import { useCartStore } from '../../store/cart-store';
import { useWishlistStore } from '../../store/wishlist-store';
import type { Product } from '../../types/product';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const [selectedColor, setSelectedColor] = useState(product.variants[0]);

  const addItem = useCartStore((s) => s.addItem);
  const wishlistIds = useWishlistStore((s) => s.ids);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const preferredSize = useWishlistStore((s) => s.preferredSize);

  const isSaved = wishlistIds.includes(product.id);
  const quickAddSize = product.availableSizes.includes(preferredSize)
    ? preferredSize
    : product.availableSizes.includes('42')
      ? '42'
      : product.availableSizes[0];

  const activeImage = selectedColor.productImage;

  return (
    <article className="group flex flex-col">
      {/* Visual Frame: Always renders actual product photography immediately on load */}
      <div className="relative aspect-[3/4] rounded-2xl bg-[#FAF9F6] border border-[#211B18]/8 overflow-hidden transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_18px_40px_rgba(33,27,24,0.10)]">
        <Link
          to={`/product/${product.slug}`}
          aria-label={`View ${product.name}`}
          className="block w-full h-full relative overflow-hidden"
        >
          <div className="w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.035]">
            <ProductImage
              src={activeImage}
              alt={`${product.name} in ${selectedColor.name}`}
              silhouette={product.silhouette}
              colorHex={selectedColor.hex}
              position={product.imagePosition}
              scale={product.imageScale}
              origin={product.imageOrigin}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171310]/18 via-transparent to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          />
        </Link>

        {/* Quiet Wishlist Toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isSaved ? `Remove ${product.name} from favorites` : `Save ${product.name} to favorites`}
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[#FAF9F6]/90 border border-[#211B18]/10 flex items-center justify-center text-[#211B18] hover:bg-white transition-colors cursor-pointer"
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#211B18]' : ''}`} />
        </button>

        {/* Quick Add on Hover */}
        <button
          type="button"
          onClick={() =>
            addItem(
              product,
              quickAddSize,
              selectedColor.name,
              selectedColor.hex,
              1
            )
          }
          className="absolute bottom-3.5 left-3.5 right-3.5 py-2.5 px-4 rounded-full bg-[#211B18]/92 text-[#FAF9F6] text-xs font-medium tracking-wider opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Quick Add · {quickAddSize}</span>
        </button>
      </div>

      {/* Unboxed Clean Editorial Metadata */}
      <div className="pt-4 space-y-2">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-[#765D4B]">
          <span>
            {product.category} <span aria-hidden="true">·</span> {product.stockStatus}
          </span>
          {typeof product.showroomOrder === 'number' && (
            <Link
              to={`/?tryOn=${product.slug}`}
              className="inline-flex items-center gap-1 text-[#211B18]/70 hover:text-[#171310]"
            >
              <Sparkles className="w-3 h-3" />
              Try On
            </Link>
          )}
        </div>

        <div className="flex items-baseline justify-between gap-3">
          <Link
            to={`/product/${product.slug}`}
            className="text-base font-semibold text-[#171310] hover:underline truncate"
          >
            {product.name}
          </Link>
          <div className="flex items-baseline gap-2 shrink-0 tabular-nums">
            {product.originalPrice && (
              <span className="text-xs text-[#211B18]/45 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
            <span className="text-[15px] font-medium text-[#171310]">
              {formatPrice(product.price)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 pt-0.5">
          {product.variants.map((variant) => {
            const active = variant.id === selectedColor.id;
            return (
              <button
                key={variant.id}
                type="button"
                aria-label={`Select ${variant.name} for ${product.name}`}
                onClick={() => setSelectedColor(variant)}
                className={`w-3.5 h-3.5 rounded-full transition-transform cursor-pointer ${
                  active
                    ? 'ring-1 ring-[#211B18] ring-offset-2 ring-offset-[#F5F1EA] scale-110'
                    : 'ring-1 ring-[#211B18]/20 opacity-80 hover:opacity-100'
                }`}
                style={{ backgroundColor: variant.hex }}
              />
            );
          })}
        </div>
      </div>
    </article>
  );
};
