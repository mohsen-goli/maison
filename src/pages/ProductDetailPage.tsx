import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Heart, ShoppingBag, Sparkles } from 'lucide-react';
import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import { ProductCard } from '../components/products/ProductCard';
import { ProductImage } from '../components/products/ProductImage';
import { ColorSelector } from '../components/ui/ColorSelector';
import { SizeSelector } from '../components/ui/SizeSelector';
import { getProductBySlug, getRelatedProducts } from '../data/products';
import { formatPrice } from '../lib/utils';
import { useCartStore } from '../store/cart-store';
import { useWishlistStore } from '../store/wishlist-store';
import type { GarmentSize, Product } from '../types/product';

const ProductDetailBody: React.FC<{ product: Product }> = ({ product }) => {
  const preferredSize = useWishlistStore((s) => s.preferredSize);
  const [selectedSize, setSelectedSize] = useState<GarmentSize>(() =>
    product.availableSizes.includes(preferredSize)
      ? preferredSize
      : product.availableSizes.includes('42')
        ? '42'
        : product.availableSizes[0]
  );
  const [selectedColor, setSelectedColor] = useState(product.variants[0]);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const primaryVariantImage = selectedColor.productImage;
  const gallery = Array.from(
    new Set([primaryVariantImage, ...product.galleryImages])
  ).filter((src, idx) => idx === 0 || Boolean(src));
  const activeGalleryImage = gallery[selectedImageIdx] ?? primaryVariantImage;

  const isRepresentativePreview =
    selectedImageIdx === 0 &&
    !selectedColor.hasVerifiedModelImage &&
    Boolean(activeGalleryImage);
  const photographedVariant = !selectedColor.hasVerifiedModelImage && primaryVariantImage
    ? product.variants.find(
        (v) => v.hasVerifiedModelImage && v.productImage === primaryVariantImage
      )
    : undefined;

  const addItem = useCartStore((s) => s.addItem);
  const wishlistIds = useWishlistStore((s) => s.ids);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);

  const isSaved = wishlistIds.includes(product.id);
  const related = getRelatedProducts(product, 3);
  const isShowroomItem = typeof product.showroomOrder === 'number';

  useEffect(() => {
    if (!addedFeedback) return;
    const id = window.setTimeout(() => setAddedFeedback(false), 1600);
    return () => window.clearTimeout(id);
  }, [addedFeedback]);

  const handleAdd = () => {
    addItem(product, selectedSize, selectedColor.name, selectedColor.hex, 1);
    setAddedFeedback(true);
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-6 md:px-10 py-10 md:py-16">
      <div className="mb-8">
        <Link
          to="/collections"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#765D4B] hover:text-[#171310] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Collections
        </Link>
      </div>

      {/* Sticky Gallery Left + Contiguous Purchase Module Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-28">
          <div className="aspect-[4/4.6] rounded-2xl bg-[#FAF9F6] border border-[#211B18]/10 overflow-hidden relative flex items-center justify-center">
            <ProductImage
              src={activeGalleryImage}
              alt={
                isRepresentativePreview && photographedVariant
                  ? `${product.name} in ${selectedColor.name} (representative studio preview shown in ${photographedVariant.name})`
                  : `${product.name} in ${selectedColor.name} view ${selectedImageIdx + 1}`
              }
              silhouette={product.silhouette}
              colorHex={selectedColor.hex}
              position={
                selectedImageIdx === 0
                  ? (selectedColor.imagePosition ?? product.imagePosition)
                  : '50% 45%'
              }
              scale={
                selectedImageIdx === 0
                  ? (selectedColor.imageScale ?? product.imageScale)
                  : 1
              }
              origin={
                selectedImageIdx === 0
                  ? (selectedColor.imageOrigin ?? product.imageOrigin)
                  : undefined
              }
              fetchPriority="high"
              sizes="(max-width: 1023px) 94vw, 55vw"
              className="w-full h-full object-cover"
            />

            {isRepresentativePreview && (
              <div className="pointer-events-none absolute bottom-3.5 left-3.5 right-3.5 sm:right-auto max-w-full px-3 py-1.5 rounded-full bg-[#FAF9F6]/94 border border-[#211B18]/12 text-[11px] font-medium text-[#211B18]/85 shadow-xs truncate">
                Representative studio preview
                {photographedVariant ? ` · Shown in ${photographedVariant.name}` : ''}
              </div>
            )}
          </div>

          {/* Gallery View Switcher */}
          {gallery.length > 1 && (
            <div className="flex items-center gap-3">
              {gallery.map((imgSrc, idx) => (
                <button
                  key={`${imgSrc}-${idx}`}
                  type="button"
                  aria-label={`View ${product.name} angle ${idx + 1}`}
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`w-20 h-24 rounded-xl overflow-hidden border transition-all cursor-pointer ${
                    selectedImageIdx === idx
                      ? 'border-[#211B18] ring-1 ring-[#211B18]'
                      : 'border-[#211B18]/15 opacity-75 hover:opacity-100'
                  }`}
                >
                  <ProductImage
                    src={imgSrc}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    silhouette={product.silhouette}
                    colorHex={selectedColor.hex}
                    position={
                      idx === 0
                        ? (selectedColor.imagePosition ?? product.imagePosition)
                        : '50% 45%'
                    }
                    scale={
                      idx === 0
                        ? (selectedColor.imageScale ?? product.imageScale)
                        : 1
                    }
                    origin={
                      idx === 0
                        ? (selectedColor.imageOrigin ?? product.imageOrigin)
                        : undefined
                    }
                    loading="lazy"
                    sizes="96px"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Contiguous Purchase Module */}
        <div className="lg:col-span-5 space-y-7">
          <div className="space-y-3 pb-6 border-b border-[#211B18]/10">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#765D4B]">
              <span>{product.collection}</span>
              <span aria-hidden="true">·</span>
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.stockStatus}</span>
            </div>

            <h1 className="font-serif text-3xl md:text-4xl font-medium text-[#171310] leading-tight">
              {product.name}
            </h1>

            <p className="text-sm text-[#211B18]/65">{product.subtitle}</p>

            <div className="flex items-baseline gap-3 pt-1 tabular-nums">
              <span className="text-2xl font-semibold text-[#171310]">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-[#211B18]/45 line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>
          </div>

          <p className="text-[15px] leading-relaxed text-[#211B18]/80">
            {product.description}
          </p>

          {/* Color Selection */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-[0.14em] text-[#765D4B]">
                Color
              </span>
              <span className="font-medium text-[#171310]">
                {selectedColor.name}
              </span>
            </div>
            <ColorSelector
              colors={product.variants}
              selectedColorName={selectedColor.name}
              onSelect={(color) => {
                const matched =
                  product.variants.find((v) => v.name === color.name) ??
                  product.variants[0];
                setSelectedColor(matched);
                setSelectedImageIdx(0);
              }}
              ringColor="ivory"
            />
            {!selectedColor.hasVerifiedModelImage && Boolean(primaryVariantImage) && (
              <p className="text-[11px] leading-relaxed text-[#765D4B]">
                Studio photography is currently shown in{' '}
                {photographedVariant?.name ?? 'our signature shade'}; the {selectedColor.name} swatch indicates the finished garment dye.
              </p>
            )}
          </div>

          {/* Size Selection */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-[0.14em] text-[#765D4B]">
                Size
              </span>
              <span className="text-[#211B18]/65">{product.fitNote}</span>
            </div>
            <SizeSelector
              sizes={product.availableSizes}
              selected={selectedSize}
              onSelect={setSelectedSize}
              variant="ivory"
            />
          </div>

          {/* Primary Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 h-12 px-6 rounded-full bg-[#211B18] text-[#FAF9F6] hover:bg-[#171310] text-xs font-semibold tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211B18]"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  Added to Shopping Bag
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  Add to Bag · {formatPrice(product.price)}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={isSaved ? 'Remove from saved' : 'Save piece'}
              className="w-12 h-12 rounded-full border border-[#211B18]/20 bg-[#FAF9F6] flex items-center justify-center hover:border-[#211B18] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211B18]"
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#211B18]' : ''}`} />
            </button>
          </div>

          {/* Virtual Try-On Entry Point */}
          <Link
            to={
              isShowroomItem
                ? `/?tryOn=${product.slug}&color=${encodeURIComponent(selectedColor.name)}`
                : '/'
            }
            className="flex items-center justify-between px-5 py-3.5 rounded-2xl bg-[#FAF9F6] border border-[#211B18]/12 hover:border-[#211B18]/35 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Sparkles className="w-4 h-4 text-[#765D4B]" />
              <div>
                <p className="text-xs font-semibold text-[#171310]">
                  {isShowroomItem
                    ? `Try ${product.name} in VirtualFit`
                    : 'Explore VirtualFit Spatial Showroom'}
                </p>
                <p className="text-[11px] text-[#211B18]/60">
                  {isShowroomItem
                    ? 'Launch the 3D showroom with this garment pre-selected'
                    : 'Preview core atelier essentials on our studio model'}
                </p>
              </div>
            </div>
            <span className="text-xs font-medium text-[#765D4B]">Enter →</span>
          </Link>

          {/* Textile & Care Specification */}
          <div className="pt-4 border-t border-[#211B18]/10 space-y-3 text-xs">
            <div>
              <p className="uppercase tracking-[0.14em] text-[#765D4B] mb-1">
                Composition
              </p>
              <p className="text-[#211B18]/80">{product.material}</p>
            </div>
            <div>
              <p className="uppercase tracking-[0.14em] text-[#765D4B] mb-1">
                Care
              </p>
              <p className="text-[#211B18]/80">{product.careNote}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      <section className="mt-24 pt-14 border-t border-[#211B18]/10">
        <div className="flex items-baseline justify-between mb-10">
          <h2 className="font-serif text-2xl md:text-3xl font-medium text-[#171310]">
            Pair With
          </h2>
          <Link
            to="/collections"
            className="text-xs font-medium uppercase tracking-[0.16em] text-[#765D4B] hover:text-[#171310]"
          >
            All Pieces
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {related.map((rel) => (
            <ProductCard key={rel.id} product={rel} />
          ))}
        </div>
      </section>
    </main>
  );
};

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const product = slug ? getProductBySlug(slug) : undefined;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug]);

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5F1EA] text-[#211B18]">
        <Header mode="editorial" />
        <main className="flex-1 max-w-3xl mx-auto px-6 py-24 text-center space-y-5">
          <h1 className="font-serif text-4xl text-[#171310]">Garment Not Found</h1>
          <p className="text-sm text-[#211B18]/70">
            The requested piece is no longer in the active seasonal archive.
          </p>
          <Link
            to="/collections"
            className="inline-block px-6 py-3 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs font-medium tracking-wider"
          >
            Return to Collections
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F1EA] text-[#211B18]">
      <Header mode="editorial" />
      <ProductDetailBody key={product.id} product={product} />
      <Footer />
    </div>
  );
};
