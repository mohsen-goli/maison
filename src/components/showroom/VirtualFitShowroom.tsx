import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ASSET_MANIFEST, getResponsiveSrcSet } from '../../data/assets';
import { resolveOutfitVisual } from '../../data/outfitLooks';
import {
  getProductBySlug,
  getProductVariant,
  getShowroomProductsForCategory,
  PRODUCTS,
} from '../../data/products';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { wrapIndex } from '../../lib/utils';
import {
  resolveShowroomCategoryForProduct,
  useOutfitStore,
} from '../../store/outfit-store';
import type { ShowroomCategory } from '../../types/product';
import { Header } from '../layout/Header';
import { ModelStage } from './ModelStage';
import { ProductArc } from './ProductArc';
import { ShowroomControls } from './ShowroomControls';
import { ToolPanelsDrawer } from './ToolPanelsDrawer';

const AmbientCanvasStage = lazy(() => import('./AmbientCanvasStage'));

class CanvasStageErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface VirtualFitShowroomProps {
  onExploreClick: () => void;
}

export const VirtualFitShowroom: React.FC<VirtualFitShowroomProps> = ({
  onExploreClick,
}) => {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const reducedMotion = useReducedMotion();
  const [searchParams] = useSearchParams();

  const activeCategory = useOutfitStore((s) => s.activeCategory);
  const lastChangedCategory = useOutfitStore((s) => s.lastChangedCategory);
  const topSlot = useOutfitStore((s) => s.top);
  const bottomSlot = useOutfitStore((s) => s.bottom);
  const outerwearSlot = useOutfitStore((s) => s.outerwear);
  const lastOuterwear = useOutfitStore((s) => s.lastOuterwear);
  const footwearSlot = useOutfitStore((s) => s.footwear);
  const accessoryFocusProductId = useOutfitStore((s) => s.accessoryFocusProductId);
  const accessories = useOutfitStore((s) => s.accessories);
  const selectedColorByProduct = useOutfitStore((s) => s.selectedColorByProduct);
  const selectedSizeByProduct = useOutfitStore((s) => s.selectedSizeByProduct);

  const setActiveCategory = useOutfitStore((s) => s.setActiveCategory);
  const selectProduct = useOutfitStore((s) => s.selectProduct);
  const setSlotColor = useOutfitStore((s) => s.setSlotColor);
  const setSlotSize = useOutfitStore((s) => s.setSlotSize);
  const syncFromProduct = useOutfitStore((s) => s.syncFromProduct);

  const [isClientMounted, setIsClientMounted] = useState(false);

  useEffect(() => {
    setIsClientMounted(true);
  }, []);

  // Per-category circular ring card indices across all 5 categories
  const [cardIndexByCategory, setCardIndexByCategory] = useState<
    Record<ShowroomCategory, number>
  >({
    Tops: 0,
    Bottoms: 0,
    Outerwear: 0,
    Footwear: 0,
    Accessories: 0,
  });

  // Ref-driven DOM parallax (zero React re-renders on pointermove)
  const bgLayerRef = useRef<HTMLDivElement | null>(null);
  const brandLayerRef = useRef<HTMLSpanElement | null>(null);
  const modelLayerRef = useRef<HTMLDivElement | null>(null);
  const preloadedUrlsRef = useRef<Set<string>>(new Set());

  // Sync ?tryOn= query parameter (and optional ?color=) if navigated onto "/" with a specific item
  useEffect(() => {
    const tryOnSlug = searchParams.get('tryOn');
    if (!tryOnSlug) return;
    const targetProduct = getProductBySlug(tryOnSlug);
    if (!targetProduct) return;

    const category = resolveShowroomCategoryForProduct(targetProduct);
    const catProducts = getShowroomProductsForCategory(category);
    const idx = catProducts.findIndex((p) => p.id === targetProduct.id);
    if (idx !== -1) {
      syncFromProduct(targetProduct);
      const tryColor = searchParams.get('color');
      if (tryColor) {
        const matchedVariant = targetProduct.variants.find(
          (v) => v.name === tryColor || v.id === tryColor
        );
        if (matchedVariant) {
          setSlotColor(category, matchedVariant.name, matchedVariant.hex, targetProduct.id);
        }
      }
      setCardIndexByCategory((prev) => ({ ...prev, [category]: idx }));
    }
  }, [searchParams, setSlotColor, syncFromProduct]);

  const categoryProducts = useMemo(
    () => getShowroomProductsForCategory(activeCategory),
    [activeCategory]
  );

  const activeCardIndex = cardIndexByCategory[activeCategory] ?? 0;

  const activeCategoryProductId =
    activeCategory === 'Tops'
      ? topSlot.productId
      : activeCategory === 'Bottoms'
        ? bottomSlot.productId
        : activeCategory === 'Outerwear'
          ? (outerwearSlot ?? lastOuterwear).productId
          : activeCategory === 'Footwear'
            ? footwearSlot.productId
            : accessoryFocusProductId;

  const activeProduct =
    categoryProducts.find((p) => p.id === activeCategoryProductId) ??
    categoryProducts[wrapIndex(activeCardIndex, categoryProducts.length)] ??
    PRODUCTS[0];

  const activeAccessorySlot = activeProduct.accessorySlot
    ? accessories[activeProduct.accessorySlot]
    : undefined;

  const activeColorName =
    activeCategory === 'Tops'
      ? topSlot.colorName
      : activeCategory === 'Bottoms'
        ? bottomSlot.colorName
        : activeCategory === 'Outerwear'
          ? (outerwearSlot ?? lastOuterwear).colorName
          : activeCategory === 'Footwear'
            ? footwearSlot.colorName
            : activeAccessorySlot?.productId === activeProduct.id
              ? activeAccessorySlot.colorName
              : selectedColorByProduct[activeProduct.id];

  const selectedVariant = getProductVariant(activeProduct, activeColorName);

  const rawSelectedSize =
    activeCategory === 'Tops'
      ? topSlot.size
      : activeCategory === 'Bottoms'
        ? bottomSlot.size
        : activeCategory === 'Outerwear'
          ? (outerwearSlot ?? lastOuterwear).size
          : activeCategory === 'Footwear'
            ? footwearSlot.size
            : activeAccessorySlot?.productId === activeProduct.id
              ? activeAccessorySlot.size
              : selectedSizeByProduct[activeProduct.id] ?? 'M';

  const selectedSize = activeProduct.availableSizes.includes(rawSelectedSize)
    ? rawSelectedSize
    : activeProduct.availableSizes[0];

  // Resolve full-body studio model image cleanly (Footwear and S/M/L/XL sizes never alter the model)
  const resolvedOutfit = useMemo(
    () =>
      resolveOutfitVisual(
        {
          topId: topSlot.productId,
          topColor: topSlot.colorName,
          outerwearId: outerwearSlot?.productId ?? null,
          outerwearColor: outerwearSlot?.colorName ?? null,
          trousersId: bottomSlot.productId,
          trousersColor: bottomSlot.colorName,
        },
        lastChangedCategory
      ),
    [topSlot, outerwearSlot, bottomSlot, lastChangedCategory]
  );

  // Preload only current + immediately adjacent card looks on interaction
  useEffect(() => {
    const preloadUrl = (url?: string) => {
      if (!url || preloadedUrlsRef.current.has(url)) return;
      preloadedUrlsRef.current.add(url);
      const img = new Image();
      img.src = url;
    };

    preloadUrl(resolvedOutfit.look.image);

    if (
      activeCategory === 'Tops' ||
      activeCategory === 'Bottoms' ||
      activeCategory === 'Outerwear'
    ) {
      const len = categoryProducts.length;
      if (len > 1) {
        const prevProduct = categoryProducts[wrapIndex(activeCardIndex - 1, len)];
        const nextProduct = categoryProducts[wrapIndex(activeCardIndex + 1, len)];

        for (const neighbor of [prevProduct, nextProduct]) {
          if (!neighbor) continue;
          const neighborVariant = getProductVariant(
            neighbor,
            selectedColorByProduct[neighbor.id]
          );
          const candidate = resolveOutfitVisual(
            {
              topId: activeCategory === 'Tops' ? neighbor.id : topSlot.productId,
              topColor:
                activeCategory === 'Tops' ? neighborVariant.name : topSlot.colorName,
              outerwearId:
                activeCategory === 'Outerwear'
                  ? neighbor.id
                  : outerwearSlot?.productId ?? null,
              outerwearColor:
                activeCategory === 'Outerwear'
                  ? neighborVariant.name
                  : outerwearSlot?.colorName ?? null,
              trousersId:
                activeCategory === 'Bottoms' ? neighbor.id : bottomSlot.productId,
              trousersColor:
                activeCategory === 'Bottoms'
                  ? neighborVariant.name
                  : bottomSlot.colorName,
            },
            activeCategory
          );
          preloadUrl(candidate.look.image);
        }
      }
    }
  }, [
    activeCardIndex,
    activeCategory,
    bottomSlot,
    categoryProducts,
    outerwearSlot,
    resolvedOutfit.look.image,
    selectedColorByProduct,
    topSlot,
  ]);

  // Opportunistically preload remaining lookbook images only during idle time
  useEffect(() => {
    const queue = Object.values(ASSET_MANIFEST.models).filter(
      (url) => !preloadedUrlsRef.current.has(url)
    );
    if (queue.length === 0) return;

    let cancelled = false;
    let idleHandle: number | null = null;
    let timerHandle: number | null = null;
    let cursor = 0;

    const preloadNextBatch = (deadline?: { timeRemaining: () => number }) => {
      if (cancelled) return;
      while (
        cursor < queue.length &&
        (!deadline || deadline.timeRemaining() > 8)
      ) {
        const url = queue[cursor++];
        if (!preloadedUrlsRef.current.has(url)) {
          preloadedUrlsRef.current.add(url);
          const img = new Image();
          img.src = url;
        }
        if (!deadline) break;
      }

      if (cursor < queue.length) {
        scheduleNext();
      }
    };

    const scheduleNext = () => {
      if (cancelled) return;
      const win = window as Window & {
        requestIdleCallback?: (
          cb: (deadline: { timeRemaining: () => number }) => void,
          opts?: { timeout: number }
        ) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof win.requestIdleCallback === 'function') {
        idleHandle = win.requestIdleCallback(preloadNextBatch, { timeout: 3000 });
      } else {
        timerHandle = window.setTimeout(() => preloadNextBatch(), 600);
      }
    };

    // Wait briefly after initial hero paint before starting opportunistic idle prefetch
    timerHandle = window.setTimeout(scheduleNext, 1800);

    return () => {
      cancelled = true;
      if (timerHandle !== null) window.clearTimeout(timerHandle);
      const win = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (idleHandle !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleHandle);
      }
    };
  }, []);

  const handleActiveCardChange = useCallback(
    (cardIndex: number) => {
      const totalCards = categoryProducts.length * 2;
      const wrappedCard = wrapIndex(cardIndex, totalCards);
      const product = categoryProducts[wrappedCard % categoryProducts.length];
      setCardIndexByCategory((prev) => ({
        ...prev,
        [activeCategory]: wrappedCard,
      }));
      if (product) {
        selectProduct(activeCategory, product);
      }
    },
    [activeCategory, categoryProducts, selectProduct]
  );

  const handleCategoryChange = useCallback(
    (nextCategory: ShowroomCategory) => {
      setActiveCategory(nextCategory);
      const list = getShowroomProductsForCategory(nextCategory);
      const targetId =
        nextCategory === 'Tops'
          ? topSlot.productId
          : nextCategory === 'Bottoms'
            ? bottomSlot.productId
            : nextCategory === 'Outerwear'
              ? (outerwearSlot ?? lastOuterwear).productId
              : nextCategory === 'Footwear'
                ? footwearSlot.productId
                : accessoryFocusProductId;
      const idx = list.findIndex((p) => p.id === targetId);
      if (idx !== -1) {
        setCardIndexByCategory((prev) => ({ ...prev, [nextCategory]: idx }));
      }
      if (nextCategory === 'Outerwear' && activeCategory !== 'Outerwear' && !outerwearSlot) {
        const targetOuter = list.find((p) => p.id === targetId) ?? list[0];
        if (targetOuter) {
          selectProduct('Outerwear', targetOuter);
        }
      }
    },
    [
      accessoryFocusProductId,
      activeCategory,
      bottomSlot.productId,
      footwearSlot.productId,
      lastOuterwear,
      outerwearSlot,
      selectProduct,
      setActiveCategory,
      topSlot.productId,
    ]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (reducedMotion) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;

      if (bgLayerRef.current) {
        bgLayerRef.current.style.transform = `translate3d(${(nx * -14).toFixed(2)}px, ${(ny * -8).toFixed(2)}px, 0) scale(1.04)`;
      }
      if (brandLayerRef.current) {
        brandLayerRef.current.style.transform = `translate3d(${(nx * -7).toFixed(2)}px, 0, 0)`;
      }
      if (modelLayerRef.current) {
        modelLayerRef.current.style.transform = `translate3d(${(nx * -5).toFixed(2)}px, ${(ny * -3).toFixed(2)}px, 0)`;
      }
    },
    [reducedMotion]
  );

  const handleSelectShowroomProductById = useCallback(
    (productId: string) => {
      const targetProduct = PRODUCTS.find((p) => p.id === productId);
      if (!targetProduct) return;
      const category = resolveShowroomCategoryForProduct(targetProduct);
      const list = getShowroomProductsForCategory(category);
      const idx = list.findIndex((p) => p.id === productId);
      if (idx !== -1) {
        syncFromProduct(targetProduct);
        setCardIndexByCategory((prev) => ({ ...prev, [category]: idx }));
      }
    },
    [syncFromProduct]
  );

  return (
    <section
      aria-label="MAISON VirtualFit Spatial Showroom"
      onPointerMove={handlePointerMove}
      className="relative w-full h-[100svh] min-h-[660px] max-h-[1080px] overflow-hidden bg-[#211B18]"
    >
      {/* Layer 1: Architectural Showroom Background with Ref-Driven Pointer Parallax */}
      <div
        ref={bgLayerRef}
        aria-hidden="true"
        className="absolute inset-[-3%] z-0 transition-transform duration-200 ease-out will-change-transform"
        style={{ transform: 'translate3d(0px, 0px, 0) scale(1.04)' }}
      >
        <img
          src={ASSET_MANIFEST.showroom.architecturalInterior}
          srcSet={getResponsiveSrcSet(ASSET_MANIFEST.showroom.architecturalInterior)}
          sizes="100vw"
          width={1376}
          height={768}
          alt=""
          referrerPolicy="no-referrer"
          decoding="async"
          className="w-full h-full object-cover object-center blur-[2px] brightness-[0.88] contrast-[1.03]"
        />
      </div>

      {/* Layer 2: Background Lighting & Espresso Atmospheric Scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 70% 65% at 50% 44%, rgba(245,241,234,0.18) 0%, rgba(33,27,24,0.44) 68%, rgba(23,19,16,0.78) 100%)',
        }}
      />

      {/* Layer 2B: Dynamically imported Canvas 2D ambient stage (client-only for clean SSR hydration) */}
      {isClientMounted && (
        <CanvasStageErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <AmbientCanvasStage
              activeIndex={activeCardIndex}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        </CanvasStageErrorBoundary>
      )}

      {/* Layer 3: Oversized Architectural MAISON Backdrop Typography */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[4] flex items-center justify-center pointer-events-none select-none overflow-hidden pb-20"
      >
        <span
          ref={brandLayerRef}
          className="font-serif font-medium uppercase tracking-[0.2em] text-[#FAF9F6]/22 whitespace-nowrap transition-transform duration-200 ease-out will-change-transform"
          style={{ fontSize: 'clamp(4.5rem, 18vw, 17.5rem)' }}
        >
          MAISON
        </span>
      </div>

      {/* Layer 4: Glass Navigation Controls */}
      <Header mode="glass" />
      <p className="absolute top-16 sm:top-20 inset-x-4 z-20 text-center text-xs text-white pointer-events-none">
        Interactive portfolio concept · No real purchases or live inventory
      </p>

      {/* Layer 5 & 6: Full-Body Central Male Model + Layered Accessories + Flanking 3D Category Carousel */}
      <div className="relative z-10 w-full h-full flex items-center justify-center pt-12 pb-[195px] sm:pb-[172px] md:pb-[180px]">
        <ModelStage
          outfitImage={resolvedOutfit.look.image}
          outfitAlt={`Male fashion model wearing ${resolvedOutfit.look.label}`}
          scanTriggerId={resolvedOutfit.look.id}
          anchors={resolvedOutfit.look.anchors}
          accessories={accessories}
          reducedMotion={reducedMotion}
          parallaxRef={modelLayerRef}
        />

        <ProductArc
          key={activeCategory}
          products={categoryProducts}
          activeCardIndex={activeCardIndex}
          activeColorName={selectedVariant.name}
          onActiveCardChange={handleActiveCardChange}
          shouldPromptTryOn={() => activeCategory === 'Outerwear' && !outerwearSlot}
          onActiveCardSelect={(product) => {
            if (activeCategory === 'Outerwear' && !outerwearSlot) {
              selectProduct('Outerwear', product);
              return true;
            }
            return false;
          }}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
        />
      </div>

      {/* Layer 9: Left Tool Rail + 5-Category Outfit Switcher + Floating Shopping Card */}
      <ShowroomControls
        activeProduct={activeProduct}
        activeCategory={activeCategory}
        selectedVariant={selectedVariant}
        selectedSize={selectedSize}
        beltVisibleOnModel={resolvedOutfit.look.anchors.beltVisible}
        onCategoryChange={handleCategoryChange}
        onColorChange={(variant) =>
          setSlotColor(activeCategory, variant.name, variant.hex, activeProduct.id)
        }
        onSizeChange={(size) => setSlotSize(activeCategory, size)}
        reducedMotion={reducedMotion}
        onExploreClick={onExploreClick}
      />

      {/* Left-Rail Tool Drawers (Favorites & Profile) */}
      <ToolPanelsDrawer
        onSelectShowroomProduct={handleSelectShowroomProductById}
      />
    </section>
  );
};
