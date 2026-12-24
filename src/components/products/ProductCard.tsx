import React, { memo, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, ShoppingBag, Sparkles } from 'lucide-react';
import { getColorFamilyIdForVariantName } from '../../lib/catalog-filters';
import { formatPrice } from '../../lib/utils';
import { useCartStore } from '../../store/cart-store';
import { useWishlistStore } from '../../store/wishlist-store';
import type { Product } from '../../types/product';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  activeColorFamilies?: string[];
  priority?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = memo(({
  product,
  activeColorFamilies,
  priority = false,
}) => {
  const [selectedColor, setSelectedColor] = useState(product.variants[0]);
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef<number | null>(null);
  const swatchRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!activeColorFamilies || activeColorFamilies.length === 0) return;
    const currentMatches = activeColorFamilies.includes(
      getColorFamilyIdForVariantName(selectedColor.name)
    );
    if (!currentMatches) {
      const matched = product.variants.find((v) =>
        activeColorFamilies.includes(getColorFamilyIdForVariantName(v.name))
      );
      if (matched) setSelectedColor(matched);
    }
  }, [activeColorFamilies, product.variants, selectedColor.name]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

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
  const isRepresentativePreview =
    !selectedColor.hasVerifiedModelImage && Boolean(activeImage);
  const photographedVariant = isRepresentativePreview
    ? product.variants.find(
        (v) => v.hasVerifiedModelImage && v.productImage === activeImage
      )
    : undefined;

  const handleQuickAdd = () => {
    addItem(
      product,
      quickAddSize,
      selectedColor.name,
      selectedColor.hex,
      1
    );
    setJustAdded(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="group flex flex-col">
      {/* Visual Frame: Always renders actual product photography or clean studio artwork */}
      <div className="relative aspect-[3/4] rounded-2xl bg-[#FAF9F6] border border-[#211B18]/8 overflow-hidden transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_18px_40px_rgba(33,27,24,0.10)]">
        <Link
          to={`/product/${product.slug}`}
          aria-label={product.name}
          className="block w-full h-full relative overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#211B18] rounded-2xl"
        >
          <div className="w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.035]">
            <ProductImage
              src={activeImage}
              alt={
                isRepresentativePreview && photographedVariant
                  ? `${product.name} in ${selectedColor.name} (representative studio preview shown in ${photographedVariant.name})`
                  : `${product.name} in ${selectedColor.name}`
              }
              silhouette={product.silhouette}
              colorHex={selectedColor.hex}
              position={selectedColor.imagePosition ?? product.imagePosition}
              scale={selectedColor.imageScale ?? product.imageScale}
              origin={selectedColor.imageOrigin ?? product.imageOrigin}
              loading={priority ? 'eager' : 'lazy'}
              fetchPriority={priority ? 'high' : undefined}
              sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 31vw"
              className="w-full h-full object-cover"
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171310]/18 via-transparent to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          />
        </Link>

        {/* Representative Preview Label when selected color uses another shade's photo */}
        {isRepresentativePreview && (
          <span className="pointer-events-none absolute top-3.5 left-3.5 max-w-[calc(100%-64px)] truncate px-2.5 py-1 rounded-full bg-[#FAF9F6]/92 border border-[#211B18]/12 text-[10px] font-medium tracking-wide text-[#211B18]/85 shadow-xs">
            {photographedVariant
              ? `Shown in ${photographedVariant.name}`
              : 'Preview shade'}
          </span>
        )}

        {/* Quiet Wishlist Toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isSaved ? `Remove ${product.name} from favorites` : `Save ${product.name} to favorites`}
          aria-pressed={isSaved}
          className="absolute top-3 right-3 w-11 h-11 rounded-full bg-[#FAF9F6]/90 border border-[#211B18]/10 flex items-center justify-center text-[#211B18] hover:bg-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211B18]"
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#211B18]' : ''}`} />
        </button>

        {/* Quick Add: Always accessible on touch devices/tablets, hover/focus reveal on hover-capable devices */}
        <button
          type="button"
          onClick={handleQuickAdd}
          className="absolute bottom-3 left-3 right-3 py-2 sm:py-2.5 px-4 rounded-full bg-[#211B18]/92 text-[#FAF9F6] text-xs font-medium tracking-wider opacity-100 translate-y-0 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-focus-within:translate-y-0 focus-visible:opacity-100 focus-visible:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {justAdded ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Added · {quickAddSize}</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Quick Add · {quickAddSize}</span>
            </>
          )}
        </button>
      </div>

      {/* Unboxed Clean Editorial Metadata */}
      <div className="pt-4 space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-[#765D4B]">
          <span>
            {product.category} <span aria-hidden="true">·</span> Demo: {product.stockStatus}
          </span>
          {typeof product.showroomOrder === 'number' && (
            <Link
              to={`/?tryOn=${product.slug}&color=${encodeURIComponent(selectedColor.name)}`}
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
            aria-label={product.name}
            className="text-base font-semibold text-[#171310] hover:underline truncate"
          >
            {product.name}
          </Link>
          <div className="flex items-baseline gap-2 shrink-0 tabular-nums">
            {product.originalPrice && (
              <span className="text-xs text-[#211B18]/70 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
            <span className="text-[15px] font-medium text-[#171310]">
              {formatPrice(product.price)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div
            className="flex items-center gap-0 -ml-2"
            role="radiogroup"
            aria-label={`${product.name} colors`}
          >
            {product.variants.map((variant, idx) => {
              const active = variant.id === selectedColor.id;
              return (
                <button
                  key={variant.id}
                  ref={(el) => {
                    swatchRefs.current[idx] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  tabIndex={active ? 0 : -1}
                  aria-label={`Select ${variant.name} for ${product.name}`}
                  title={variant.name}
                  onClick={() => setSelectedColor(variant)}
                  onKeyDown={(e) => {
                    const variants = product.variants;
                    if (variants.length <= 1) return;
                    let nextIdx: number | null = null;
                    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                      nextIdx = (idx + 1) % variants.length;
                    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                      nextIdx = (idx - 1 + variants.length) % variants.length;
                    } else if (e.key === 'Home') {
                      nextIdx = 0;
                    } else if (e.key === 'End') {
                      nextIdx = variants.length - 1;
                    }
                    if (nextIdx === null) return;
                    e.preventDefault();
                    setSelectedColor(variants[nextIdx]);
                    swatchRefs.current[nextIdx]?.focus();
                  }}
                  className="w-12 h-12 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#211B18]"
                >
                  <span
                    className={`w-3.5 h-3.5 rounded-full transition-transform ${
                      active
                        ? 'ring-1 ring-[#211B18] ring-offset-2 ring-offset-[#F5F1EA] scale-110'
                        : 'ring-1 ring-[#211B18]/20 opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: variant.hex }}
                  />
                </button>
              );
            })}
          </div>
          <span className="text-[11px] text-[#211B18]/75 truncate">
            {selectedColor.name}
          </span>
        </div>
      </div>
    </article>
  );
});

ProductCard.displayName = 'ProductCard';

