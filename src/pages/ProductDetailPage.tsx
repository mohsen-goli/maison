import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import { ProductCard } from '../components/products/ProductCard';
import { ProductImage } from '../components/products/ProductImage';
import { SizeGuideModal } from '../components/products/SizeGuideModal';
import { SeoHead } from '../components/seo/SeoHead';
import { ColorSelector } from '../components/ui/ColorSelector';
import { SizeSelector } from '../components/ui/SizeSelector';
import { ASSET_MANIFEST } from '../data/assets';
import { getProductBySlug, getRelatedProducts } from '../data/products';
import { getProductSeo, getSiteOrigin } from '../lib/seo';
import { formatPrice } from '../lib/utils';
import { useCartStore } from '../store/cart-store';
import { useWishlistStore } from '../store/wishlist-store';
import type { GarmentSize, Product, ProductColorVariant } from '../types/product';
import { NotFoundPage } from './NotFoundPage';

interface GalleryImageMeta {
  alt: string;
  thumbnailAlt: string;
  position?: string;
  scale?: number;
  origin?: string;
}

function getGalleryImageMeta(
  src: string,
  idx: number,
  product: Product,
  selectedColor: ProductColorVariant,
  isStudioArtworkOnly: boolean,
  isRepresentativePreview: boolean,
  photographedVariant?: ProductColorVariant
): GalleryImageMeta {
  if (src === ASSET_MANIFEST.showroom.architecturalInterior) {
    return {
      alt: 'MAISON Milanese travertine atelier showroom interior',
      thumbnailAlt: 'MAISON atelier showroom interior thumbnail',
      position: '50% 50%',
      scale: 1,
      origin: undefined,
    };
  }

  if (idx === 0) {
    return {
      alt: isStudioArtworkOnly
        ? `${product.name} in ${selectedColor.name} studio architectural illustration`
        : isRepresentativePreview && photographedVariant
          ? `${product.name} in ${selectedColor.name} (representative studio preview shown in ${photographedVariant.name})`
          : `${product.name} in ${selectedColor.name} view 1`,
      thumbnailAlt: `${product.name} in ${selectedColor.name} thumbnail 1`,
      position: selectedColor.imagePosition ?? product.imagePosition,
      scale: selectedColor.imageScale ?? product.imageScale,
      origin: selectedColor.imageOrigin ?? product.imageOrigin,
    };
  }

  const hasFocalCrop = Boolean(product.imageScale && product.imageScale !== 1);
  return {
    alt: `${product.name} in ${selectedColor.name} studio view ${idx + 1}`,
    thumbnailAlt: `${product.name} studio thumbnail ${idx + 1}`,
    position: hasFocalCrop ? (product.imagePosition ?? '50% 10%') : '50% 18%',
    scale: hasFocalCrop ? product.imageScale : 1,
    origin: hasFocalCrop ? product.imageOrigin : undefined,
  };
}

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
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const primaryVariantImage = selectedColor.productImage;
  const gallery = useMemo(
    () =>
      Array.from(
        new Set([primaryVariantImage, ...product.galleryImages])
      ).filter((src, idx) => idx === 0 || Boolean(src)),
    [primaryVariantImage, product.galleryImages]
  );
  const safeImageIdx = Math.min(selectedImageIdx, Math.max(0, gallery.length - 1));
  const activeGalleryImage = gallery[safeImageIdx] ?? primaryVariantImage;

  const isStudioArtworkOnly = !activeGalleryImage;
  const isRepresentativePreview =
    safeImageIdx === 0 &&
    !selectedColor.hasVerifiedModelImage &&
    Boolean(activeGalleryImage);
  const photographedVariant =
    !selectedColor.hasVerifiedModelImage && primaryVariantImage
      ? product.variants.find(
          (v) => v.hasVerifiedModelImage && v.productImage === primaryVariantImage
        )
      : undefined;

  const addItem = useCartStore((s) => s.addItem);
  const wishlistIds = useWishlistStore((s) => s.ids);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);

  const isSaved = wishlistIds.includes(product.id);
  const related = useMemo(() => getRelatedProducts(product, 3), [product]);
  const isShowroomItem = typeof product.showroomOrder === 'number';

  const canAddToBag =
    product.availableSizes.includes(selectedSize) &&
    product.variants.some((v) => v.id === selectedColor.id) &&
    quantity >= 1;

  useEffect(() => {
    if (!addedFeedback) return;
    const id = window.setTimeout(() => setAddedFeedback(false), 1800);
    return () => window.clearTimeout(id);
  }, [addedFeedback]);

  const handleStepImage = (delta: number) => {
    if (gallery.length <= 1) return;
    setSelectedImageIdx((prev) => (prev + delta + gallery.length) % gallery.length);
  };

  const handleGalleryKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (gallery.length <= 1) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleStepImage(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleStepImage(-1);
    }
  };

  const handleAdd = () => {
    if (!canAddToBag) return;
    addItem(product, selectedSize, selectedColor.name, selectedColor.hex, quantity);
    setAddedFeedback(true);
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 md:px-10 py-8 sm:py-10 md:py-16">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <Link
          to="/collections"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#765D4B] hover:text-[#171310] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#211B18] rounded-sm w-fit"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to Collections
        </Link>

        <nav aria-label="Breadcrumb" className="text-xs text-[#211B18]/65">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link to="/" className="hover:text-[#171310] transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                to="/collections"
                className="hover:text-[#171310] transition-colors"
              >
                Collections
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                to={`/collections?category=${encodeURIComponent(product.category)}`}
                className="hover:text-[#171310] transition-colors"
              >
                {product.category}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-[#171310] font-medium truncate max-w-[200px]">
              {product.name}
            </li>
          </ol>
        </nav>
      </div>

      {/* Sticky Gallery Left + Contiguous Purchase Module Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-start">
        {/* Gallery */}
        <div
          className="lg:col-span-7 space-y-4 lg:sticky lg:top-28 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#211B18]"
          aria-label={`${product.name} image gallery`}
          tabIndex={gallery.length > 1 ? 0 : undefined}
          onKeyDown={handleGalleryKeyDown}
        >
          {(() => {
            const heroMeta = getGalleryImageMeta(
              activeGalleryImage,
              safeImageIdx,
              product,
              selectedColor,
              isStudioArtworkOnly,
              isRepresentativePreview,
              photographedVariant
            );
            return (
              <div className="aspect-[4/4.6] rounded-2xl bg-[#FAF9F6] border border-[#211B18]/10 overflow-hidden relative flex items-center justify-center">
                <ProductImage
                  src={activeGalleryImage}
                  alt={heroMeta.alt}
                  silhouette={product.silhouette}
                  colorHex={selectedColor.hex}
                  position={heroMeta.position}
                  scale={heroMeta.scale}
                  origin={heroMeta.origin}
                  loading="eager"
                  fetchPriority="high"
                  sizes="(max-width: 1023px) 94vw, 55vw"
                  className="w-full h-full object-cover"
                />

                {isStudioArtworkOnly && (
                  <div className="pointer-events-none absolute bottom-3.5 left-3.5 right-3.5 sm:right-auto max-w-full px-3 py-1.5 rounded-full bg-[#FAF9F6]/94 border border-[#211B18]/12 text-[11px] font-medium text-[#211B18]/85 shadow-xs truncate">
                    Atelier architectural illustration · Studio photo pending
                  </div>
                )}

                {isRepresentativePreview && (
                  <div className="pointer-events-none absolute bottom-3.5 left-3.5 right-3.5 sm:right-auto max-w-full px-3 py-1.5 rounded-full bg-[#FAF9F6]/94 border border-[#211B18]/12 text-[11px] font-medium text-[#211B18]/85 shadow-xs truncate">
                    Representative studio preview
                    {photographedVariant ? ` · Shown in ${photographedVariant.name}` : ''}
                  </div>
                )}

                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStepImage(-1)}
                      aria-label="Previous gallery image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#FAF9F6]/90 border border-[#211B18]/15 text-[#171310] flex items-center justify-center hover:bg-white transition-colors shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18]"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepImage(1)}
                      aria-label="Next gallery image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#FAF9F6]/90 border border-[#211B18]/15 text-[#171310] flex items-center justify-center hover:bg-white transition-colors shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18]"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <span
                      aria-live="polite"
                      className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-[#FAF9F6]/90 border border-[#211B18]/12 text-[11px] font-medium tabular-nums text-[#171310]"
                    >
                      {safeImageIdx + 1} / {gallery.length}
                    </span>
                  </>
                )}
              </div>
            );
          })()}

          {/* Gallery Thumbnail Navigation */}
          {gallery.length > 1 && (
            <div
              className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1"
              role="group"
              aria-label="Gallery thumbnails"
            >
              {gallery.map((imgSrc, idx) => {
                const active = safeImageIdx === idx;
                const thumbMeta = getGalleryImageMeta(
                  imgSrc,
                  idx,
                  product,
                  selectedColor,
                  !imgSrc,
                  idx === 0 && !selectedColor.hasVerifiedModelImage && Boolean(imgSrc),
                  photographedVariant
                );
                return (
                  <button
                    key={`${imgSrc}-${idx}`}
                    type="button"
                    aria-label={`View ${product.name} angle ${idx + 1} of ${gallery.length}`}
                    aria-current={active ? 'true' : undefined}
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden border transition-all cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211B18] ${
                      active
                        ? 'border-[#211B18] ring-1 ring-[#211B18]'
                        : 'border-[#211B18]/15 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ProductImage
                      src={imgSrc}
                      alt={thumbMeta.thumbnailAlt}
                      silhouette={product.silhouette}
                      colorHex={selectedColor.hex}
                      position={thumbMeta.position}
                      scale={thumbMeta.scale}
                      origin={thumbMeta.origin}
                      loading="lazy"
                      sizes="96px"
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Contiguous Purchase Module */}
        <div className="lg:col-span-5 space-y-6 sm:space-y-7">
          <div className="space-y-3 pb-6 border-b border-[#211B18]/10">
            <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#765D4B]">
              <span>{product.collection}</span>
              <span aria-hidden="true">·</span>
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>Demo: {product.stockStatus}</span>
            </div>

            <h1 className="font-serif text-3xl md:text-4xl font-medium text-[#171310] leading-tight [text-wrap:balance]">
              {product.name}
            </h1>

            <p className="text-sm text-[#211B18]/70">{product.subtitle}</p>
            <p className="text-xs text-[#765D4B] leading-relaxed">
              Portfolio demo · Product details, prices and availability are illustrative.
              No real purchases or personalized fitting are offered.
            </p>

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
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="uppercase tracking-[0.14em] text-[#765D4B]">
                Color
              </span>
              <span className="font-medium text-[#171310]">
                {selectedColor.name}
                {selectedColor.hasVerifiedModelImage
                  ? ' · Photographed'
                  : primaryVariantImage
                    ? ' · Swatch preview'
                    : ''}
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
              <p className="text-xs leading-relaxed text-[#765D4B]">
                Studio photography is currently shown in{' '}
                {photographedVariant?.name ?? 'our signature shade'}; the{' '}
                {selectedColor.name} swatch reflects the selected garment dye.
              </p>
            )}
          </div>

          {/* Size Selection + Size Guide Trigger */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="uppercase tracking-[0.14em] text-[#765D4B]">
                  Size
                </span>
                <span className="font-medium text-[#171310]">{selectedSize}</span>
              </div>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 -mr-3 rounded-full text-xs font-medium text-[#765D4B] hover:text-[#171310] hover:bg-[#211B18]/6 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18]"
              >
                <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="underline underline-offset-4">Size Guide</span>
              </button>
            </div>
            <SizeSelector
              sizes={product.availableSizes}
              selected={selectedSize}
              onSelect={setSelectedSize}
              variant="ivory"
            />
            <p className="text-xs text-[#211B18]/65">{product.fitNote}</p>
          </div>

          {/* Quantity Stepper + Primary Add to Bag + Wishlist */}
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3">
              <div
                className="inline-flex items-center h-12 rounded-full border border-[#211B18]/18 bg-[#FAF9F6] px-0.5 shrink-0"
                role="group"
                aria-label="Quantity"
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="w-11 h-11 rounded-full flex items-center justify-center text-[#211B18]/80 hover:text-[#171310] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18]"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span
                  aria-live="polite"
                  className="w-6 text-center text-xs font-semibold tabular-nums text-[#171310]"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  disabled={quantity >= 10}
                  aria-label="Increase quantity"
                  className="w-11 h-11 rounded-full flex items-center justify-center text-[#211B18]/80 hover:text-[#171310] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18]"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={!canAddToBag}
                onClick={handleAdd}
                className="flex-1 min-w-[180px] h-12 px-5 rounded-full bg-[#211B18] text-[#FAF9F6] hover:bg-[#171310] disabled:opacity-45 disabled:cursor-not-allowed text-xs font-semibold tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211B18]"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Shopping Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      Add to Bag · {formatPrice(product.price * quantity)}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={isSaved ? 'Remove from saved' : 'Save piece'}
                aria-pressed={isSaved}
                className="w-12 h-12 rounded-full border border-[#211B18]/20 bg-[#FAF9F6] flex items-center justify-center hover:border-[#211B18] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211B18]"
              >
                <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#211B18]' : ''}`} />
              </button>
            </div>

            <div aria-live="polite" className="sr-only">
              {addedFeedback
                ? `Added ${quantity} ${product.name}, size ${selectedSize}, ${selectedColor.name}, to your shopping bag.`
                : ''}
            </div>
          </div>

          {/* Virtual Try-On Entry Point */}
          <Link
            to={
              isShowroomItem
                ? `/?tryOn=${product.slug}&color=${encodeURIComponent(selectedColor.name)}`
                : '/'
            }
            className="flex items-center justify-between gap-3 px-5 py-3.5 rounded-2xl bg-[#FAF9F6] border border-[#211B18]/12 hover:border-[#211B18]/35 transition-colors focus-visible:outline-2 focus-visible:outline-[#211B18]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Sparkles className="w-4 h-4 text-[#765D4B] shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#171310] truncate">
                  {isShowroomItem
                    ? `Try ${product.name} in VirtualFit`
                    : 'Explore VirtualFit Spatial Showroom'}
                </p>
                <p className="text-[11px] text-[#211B18]/65 truncate">
                  {isShowroomItem
                    ? 'Open the spatial showroom with this garment pre-selected'
                    : 'Preview core atelier essentials on our studio model'}
                </p>
              </div>
            </div>
            <span className="text-xs font-medium text-[#765D4B] whitespace-nowrap shrink-0">
              Enter →
            </span>
          </Link>

          {/* Structured Product Information (Verified Catalog Fields Only) */}
          <section
            aria-label="Garment specifications"
            className="pt-5 border-t border-[#211B18]/10"
          >
            <dl className="divide-y divide-[#211B18]/8 text-xs">
              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
                <dt className="uppercase tracking-[0.14em] text-[#765D4B]">
                  Composition
                </dt>
                <dd className="sm:col-span-2 text-[#211B18]/85 leading-relaxed">
                  {product.material}
                </dd>
              </div>

              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
                <dt className="uppercase tracking-[0.14em] text-[#765D4B]">
                  Care
                </dt>
                <dd className="sm:col-span-2 text-[#211B18]/85 leading-relaxed">
                  {product.careNote}
                </dd>
              </div>

              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
                <dt className="uppercase tracking-[0.14em] text-[#765D4B]">
                  Fit &amp; Block
                </dt>
                <dd className="sm:col-span-2 text-[#211B18]/85 leading-relaxed">
                  {product.fitNote}
                </dd>
              </div>

              <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
                <dt className="uppercase tracking-[0.14em] text-[#765D4B]">
                  Reference
                </dt>
                <dd className="sm:col-span-2 text-[#211B18]/85 tabular-nums">
                  {product.id.toUpperCase()}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      {/* Related Products */}
      <section className="mt-20 md:mt-24 pt-12 md:pt-14 border-t border-[#211B18]/10">
        <div className="flex items-baseline justify-between mb-10">
          <h2 className="font-serif text-2xl md:text-3xl font-medium text-[#171310]">
            Pair With
          </h2>
          <Link
            to="/collections"
            className="text-xs font-medium uppercase tracking-[0.16em] text-[#765D4B] hover:text-[#171310] focus-visible:outline-2 focus-visible:outline-[#211B18]"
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

      <SizeGuideModal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        product={product}
        selectedSize={selectedSize}
        onSelectSize={setSelectedSize}
      />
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
    return <NotFoundPage isProductNotFound />;
  }

  const productSeo = getProductSeo(product, getSiteOrigin());

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F1EA] text-[#211B18]">
      <SeoHead metadata={productSeo} />
      <Header mode="editorial" />
      <ProductDetailBody key={product.id} product={product} />
      <Footer />
    </div>
  );
};
