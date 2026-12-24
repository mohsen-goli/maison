import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getProductVariant } from '../../data/products';
import { formatPrice, shortestCircularOffset, wrapIndex } from '../../lib/utils';
import type { Product } from '../../types/product';
import { ProductImage } from '../products/ProductImage';

interface ProductArcProps {
  products: Product[]; // 4-5 category products -> rendered as 8-10 circular cards
  activeCardIndex: number;
  activeColorName?: string;
  onActiveCardChange: (cardIndex: number) => void;
  onActiveCardSelect?: (product: Product) => boolean;
  shouldPromptTryOn?: (product: Product) => boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

const VISUAL_ANCHORS = [0, 0.5, 1.5, 2.5, 3.5, 4.5, 5];
const DESKTOP_X_STOPS = [0, 0.232, 0.345, 0.428, 0.486, 0.515, 0.525];
const TABLET_X_STOPS = [0, 0.285, 0.39, 0.465, 0.515, 0.54, 0.55];
const MOBILE_X_STOPS = [0, 0.295, 0.415, 0.495, 0.545, 0.57, 0.58];

function interpolateVisualStops(absVisualDelta: number, stops: number[]): number {
  const clamped = Math.min(5, Math.max(0, absVisualDelta));
  for (let idx = 0; idx < VISUAL_ANCHORS.length - 1; idx++) {
    const a0 = VISUAL_ANCHORS[idx];
    const a1 = VISUAL_ANCHORS[idx + 1];
    if (clamped >= a0 && clamped <= a1) {
      const t = (clamped - a0) / (a1 - a0);
      return stops[idx] + (stops[idx + 1] - stops[idx]) * t;
    }
  }
  return stops[stops.length - 1];
}

export const ProductArc: React.FC<ProductArcProps> = ({
  products,
  activeCardIndex,
  activeColorName,
  onActiveCardChange,
  onActiveCardSelect,
  shouldPromptTryOn,
  isMobile,
  reducedMotion,
}) => {
  const navigate = useNavigate();
  const cards = useMemo(() => [...products, ...products], [products]);
  const totalCards = cards.length; // 8 or 10

  const [isDragging, setIsDragging] = useState(false);
  const [viewportWidth, setViewportWidth] = useState<number>(1440);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardElsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const styleCacheRef = useRef<
    Array<{ transform: string; opacity: string; zIndex: string; pointerEvents: string }>
  >([]);

  const targetIndexRef = useRef<number>(activeCardIndex);
  const floatIndexRef = useRef<number>(activeCardIndex);
  const velocityRef = useRef<number>(0);
  const introRef = useRef<number>(reducedMotion ? 1 : 0);
  const isDraggingRef = useRef<boolean>(false);
  const dragStartXRef = useRef<number>(0);
  const dragLastXRef = useRef<number>(0);
  const dragLastTimeRef = useRef<number>(0);
  const dragVelocityPxRef = useRef<number>(0);
  const dragMovedRef = useRef<boolean>(false);
  const lastWheelTimeRef = useRef<number>(0);

  const rafIdRef = useRef<number>(0);
  const isInViewportRef = useRef<boolean>(true);
  const isPageVisibleRef = useRef<boolean>(
    typeof document !== 'undefined' ? document.visibilityState !== 'hidden' : true
  );

  const applyCardTransforms = useCallback(
    (now: number, isSettled: boolean) => {
      const isSmallMobile = viewportWidth < 640;
      const isTablet = viewportWidth >= 640 && viewportWidth < 1024;
      const xStops = isSmallMobile
        ? MOBILE_X_STOPS
        : isTablet
          ? TABLET_X_STOPS
          : DESKTOP_X_STOPS;
      const baseYOffset = isSmallMobile ? -32 : isTablet ? -28 : -26;
      const archLiftMax = isSmallMobile ? 24 : isTablet ? 40 : 56;
      const introEase =
        introRef.current >= 1 ? 1 : 1 - Math.pow(1 - introRef.current, 3);
      const t = now * 0.001;

      for (let i = 0; i < totalCards; i++) {
        const el = cardElsRef.current[i];
        if (!el) continue;

        const rawDelta = shortestCircularOffset(i, floatIndexRef.current, totalCards);
        const absRaw = Math.abs(rawDelta);

        const visualDelta = shortestCircularOffset(
          i,
          floatIndexRef.current - 0.5,
          totalCards
        );
        const absV = Math.abs(visualDelta);
        const sign = visualDelta < 0 ? -1 : 1;

        const xNorm = interpolateVisualStops(absV, xStops);
        const tx = sign * xNorm * viewportWidth * introEase;

        const isCrossingBehindModel = absV < 0.42;
        const isOuterArc = absV > 2.1;

        const activeBoost = absRaw < 0.5 ? (1 - absRaw * 2) * 0.06 : 0;
        const scale = isCrossingBehindModel
          ? 0.72 + (absV / 0.42) * 0.24
          : Math.max(0.48, 0.99 - Math.max(0, absV - 0.5) * 0.13 + activeBoost);

        let tz: number;
        if (isCrossingBehindModel) {
          const crossProgress = absV / 0.42;
          tz = -185 + crossProgress * 225;
        } else if (absV < 1.5) {
          tz = 82 - (absV - 0.5) * 92;
        } else {
          tz = -10 - (absV - 1.5) * 102;
        }

        const archLift =
          -Math.min(1, Math.max(0, (absV - 0.5) / 3)) * archLiftMax;
        const floatY =
          reducedMotion || isSettled
            ? 0
            : Math.sin(t * 1.45 + i * 0.85) * (absV < 1 ? 2.5 : 4);
        const ty = (baseYOffset + archLift) * introEase + floatY;

        const rotateY = -visualDelta * (isSmallMobile ? 13 : 16) * introEase;
        const rotateX = (absV < 1.2 ? 1.5 : -2.5) * introEase;

        let opacity: number;
        if (isCrossingBehindModel) {
          opacity = 0.2 + (absV / 0.42) * 0.72;
        } else if (absV > 3.4) {
          opacity = Math.max(0.18, 0.54 - (absV - 3.4) * 0.22);
        } else if (isOuterArc) {
          opacity = Math.max(0.38, 0.78 - (absV - 2.1) * 0.18);
        } else {
          opacity = Math.min(
            1,
            Math.max(0.8, 0.98 - Math.max(0, absV - 0.5) * 0.1 + activeBoost)
          );
        }

        let zIndex: number;
        if (isCrossingBehindModel) {
          zIndex = 8;
        } else if (absRaw < 0.4) {
          zIndex = 29;
        } else if (absV < 1.4) {
          zIndex = Math.round(28 - absV * 2);
        } else {
          zIndex = Math.round(21 - absV * 3.5);
        }

        const nextTransform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) rotateY(${rotateY.toFixed(2)}deg) rotateX(${rotateX.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        const nextOpacity = opacity.toFixed(3);
        const nextZIndex = String(zIndex);
        const nextPointerEvents = isCrossingBehindModel ? 'none' : 'auto';

        const prev = styleCacheRef.current[i];
        if (!prev || prev.transform !== nextTransform) {
          el.style.transform = nextTransform;
        }
        if (!prev || prev.opacity !== nextOpacity) {
          el.style.opacity = nextOpacity;
        }
        if (!prev || prev.zIndex !== nextZIndex) {
          el.style.zIndex = nextZIndex;
        }
        if (!prev || prev.pointerEvents !== nextPointerEvents) {
          el.style.pointerEvents = nextPointerEvents;
        }
        styleCacheRef.current[i] = {
          transform: nextTransform,
          opacity: nextOpacity,
          zIndex: nextZIndex,
          pointerEvents: nextPointerEvents,
        };
      }
    },
    [reducedMotion, totalCards, viewportWidth]
  );

  const stopLoop = useCallback(() => {
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = 0;
    }
  }, []);

  const startLoop = useCallback(() => {
    if (reducedMotion) {
      introRef.current = 1;
      floatIndexRef.current = targetIndexRef.current;
      velocityRef.current = 0;
      applyCardTransforms(performance.now(), true);
      stopLoop();
      return;
    }

    if (rafIdRef.current || !isInViewportRef.current || !isPageVisibleRef.current) {
      return;
    }

    let lastTime = performance.now();

    const tick = (now: number) => {
      rafIdRef.current = 0;
      if (!isInViewportRef.current || !isPageVisibleRef.current) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (introRef.current < 1) {
        introRef.current = Math.min(1, introRef.current + dt * 1.35);
      }

      if (!isDraggingRef.current) {
        const stiffness = 135;
        const damping = 18;
        const force = (targetIndexRef.current - floatIndexRef.current) * stiffness;
        velocityRef.current += (force - velocityRef.current * damping) * dt;
        floatIndexRef.current += velocityRef.current * dt;
      }

      const settled =
        !isDraggingRef.current &&
        introRef.current >= 1 &&
        Math.abs(targetIndexRef.current - floatIndexRef.current) < 0.0012 &&
        Math.abs(velocityRef.current) < 0.0012;

      if (settled) {
        floatIndexRef.current = targetIndexRef.current;
        velocityRef.current = 0;
        applyCardTransforms(now, true);
        return; // Sleep rAF completely once animation settles
      }

      applyCardTransforms(now, false);
      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
  }, [applyCardTransforms, reducedMotion, stopLoop]);

  useEffect(() => {
    const currentWrapped = wrapIndex(Math.round(targetIndexRef.current), totalCards);
    if (currentWrapped !== activeCardIndex) {
      const delta = shortestCircularOffset(
        activeCardIndex,
        targetIndexRef.current,
        totalCards
      );
      targetIndexRef.current += delta;
    }
    startLoop();
  }, [activeCardIndex, totalCards, startLoop]);

  useEffect(() => {
    const onResize = () => {
      setViewportWidth(window.innerWidth);
      startLoop();
    };
    onResize();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [startLoop]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              isInViewportRef.current = entry ? entry.isIntersecting : true;
              if (isInViewportRef.current && isPageVisibleRef.current) {
                startLoop();
              } else {
                stopLoop();
              }
            },
            { threshold: 0.02 }
          )
        : null;

    observer?.observe(el);

    const onVisibility = () => {
      isPageVisibleRef.current = document.visibilityState !== 'hidden';
      if (isPageVisibleRef.current && isInViewportRef.current) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    startLoop();

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      stopLoop();
    };
  }, [startLoop, stopLoop]);

  const stepBy = useCallback(
    (delta: number) => {
      targetIndexRef.current += delta;
      const wrapped = wrapIndex(Math.round(targetIndexRef.current), totalCards);
      onActiveCardChange(wrapped);
      startLoop();
    },
    [onActiveCardChange, startLoop, totalCards]
  );

  // Keep carousel keyboard navigation scoped to the carousel itself.
  // This prevents arrow keys from hijacking page scrolling or controls elsewhere.
  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;

    const target = e.target;
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        target.closest(
          'input, textarea, select, [contenteditable="true"], [role="radio"], [role="radiogroup"], [role="tab"], [role="tablist"], [role="listbox"]'
        ))
    ) {
      return;
    }

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepBy(1);
    }
  };

  const finishDrag = useCallback(() => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);

    if (dragMovedRef.current) {
      const momentumSteps = -dragVelocityPxRef.current * 1.8;
      const projected = floatIndexRef.current + momentumSteps;
      const snapped = Math.round(projected);
      targetIndexRef.current = snapped;
      onActiveCardChange(wrapIndex(snapped, totalCards));
    }
    startLoop();
  }, [onActiveCardChange, startLoop, totalCards]);

  useEffect(() => {
    const onWindowMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - dragLastXRef.current;
      const totalDx = e.clientX - dragStartXRef.current;
      if (Math.abs(totalDx) > 6) {
        dragMovedRef.current = true;
      }

      const now = performance.now();
      const dt = Math.max(8, now - dragLastTimeRef.current);
      dragVelocityPxRef.current = dx / dt;
      dragLastXRef.current = e.clientX;
      dragLastTimeRef.current = now;

      const sensitivity = viewportWidth < 768 ? 160 : 250;
      floatIndexRef.current -= dx / sensitivity;
      startLoop();
    };

    const onWindowUp = () => {
      finishDrag();
      window.setTimeout(() => {
        dragMovedRef.current = false;
      }, 0);
    };

    window.addEventListener('pointermove', onWindowMove, { passive: true });
    window.addEventListener('pointerup', onWindowUp);
    window.addEventListener('pointercancel', onWindowUp);
    return () => {
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('pointerup', onWindowUp);
      window.removeEventListener('pointercancel', onWindowUp);
    };
  }, [finishDrag, startLoop, viewportWidth]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDraggingRef.current = true;
    setIsDragging(true);
    dragMovedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragLastXRef.current = e.clientX;
    dragLastTimeRef.current = performance.now();
    dragVelocityPxRef.current = 0;
    startLoop();
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);
    if (absX <= absY || absX < 14) return;
    const now = performance.now();
    if (now - lastWheelTimeRef.current < 320) return;
    lastWheelTimeRef.current = now;
    stepBy(e.deltaX > 0 ? 1 : -1);
  };

  const cardWidthStyle =
    viewportWidth < 640
      ? 'clamp(96px, 26vw, 118px)'
      : viewportWidth < 1024
        ? 'clamp(134px, 19vw, 168px)'
        : 'clamp(148px, min(13.4vw, 25vh), 235px)';

  return (
    <div
      ref={stageRef}
      className={`absolute inset-0 z-[15] flex items-center justify-center overflow-hidden touch-pan-y select-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{ perspective: '1300px' }}
      onPointerDown={handlePointerDown}
      onWheel={handleWheel}
      onKeyDown={handleStageKeyDown}
    >
      {/* 3D Carousel Stage */}
      <div
        className="relative w-full h-full flex items-center justify-center pointer-events-none"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {cards.map((product, idx) => {
          const isActive = idx === activeCardIndex;
          const activeVariant =
            isActive && activeColorName
              ? getProductVariant(product, activeColorName)
              : product.variants[0];
          const cardImage = activeVariant.productImage;
          const showWearHint = isActive && Boolean(shouldPromptTryOn?.(product));

          return (
            <button
              key={`${product.id}-slot-${idx}`}
              ref={(el) => {
                cardElsRef.current[idx] = el;
              }}
              type="button"
              aria-label={
                isActive
                  ? showWearHint
                    ? `Wear ${product.name}, ${formatPrice(product.price)} on model`
                    : `${product.name}, ${formatPrice(product.price)} — View product details`
                  : `Try on ${product.name}, ${formatPrice(product.price)}`
              }
              aria-pressed={isActive}
              onClick={(e) => {
                e.stopPropagation();
                if (dragMovedRef.current) return;
                const delta = shortestCircularOffset(
                  idx,
                  targetIndexRef.current,
                  totalCards
                );
                if (Math.abs(delta) > 0.15) {
                  stepBy(Math.round(delta));
                } else if (onActiveCardSelect?.(product)) {
                  return;
                } else {
                  navigate(`/product/${product.slug}`);
                }
              }}
              style={{
                width: cardWidthStyle,
                aspectRatio: '3 / 4.2',
                borderRadius: '22px',
              }}
              className={`absolute maison-glass maison-card-sheen flex flex-col justify-between p-2 md:p-3 text-left transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-white ${
                isDragging ? 'cursor-grabbing' : 'cursor-pointer'
              } ${
                isActive
                  ? 'ring-2 ring-white/90 shadow-[0_24px_60px_rgba(15,12,10,0.48)]'
                  : 'hover:ring-1 hover:ring-white/65'
              }`}
            >
              {/* Product visual occupies ~68% of card height */}
              <div className="relative w-full h-[68%] rounded-[14px] overflow-hidden bg-[#171310]/25 border border-white/25">
                <ProductImage
                  src={cardImage}
                  alt={`${product.name} in ${activeVariant.name}`}
                  silhouette={product.silhouette}
                  colorHex={activeVariant.hex}
                  position={activeVariant.imagePosition ?? product.imagePosition}
                  scale={activeVariant.imageScale ?? product.imageScale}
                  origin={activeVariant.imageOrigin ?? product.imageOrigin}
                  loading="eager"
                  sizes="(max-width: 640px) 130px, (max-width: 1024px) 170px, 240px"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out"
                />

                {isActive && (
                  <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-[#171310]/75 backdrop-blur-xs text-[9px] font-medium tracking-wide text-[#FAF9F6] border border-white/20">
                    {showWearHint ? 'Wear on Model' : 'View Piece →'}
                  </span>
                )}
              </div>

              {/* Product name & price near bottom */}
              <div className="pt-1.5 sm:pt-2 px-0.5 space-y-0.5">
                <p
                  className="text-[11px] sm:text-xs md:text-[13px] font-medium text-white leading-tight truncate"
                  style={{ textShadow: '0 1px 6px rgba(15,12,10,0.65)' }}
                >
                  {product.name}
                </p>
                <p
                  className="text-[10px] md:text-xs font-semibold text-white/95 tabular-nums"
                  style={{ textShadow: '0 1px 6px rgba(15,12,10,0.65)' }}
                >
                  {formatPrice(product.price)}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Desktop / Tablet Previous & Next Arrow Controls positioned clear of tool rail and side cards */}
      {!isMobile && (
        <>
          <button
            type="button"
            aria-label="Previous item"
            onClick={(e) => {
              e.stopPropagation();
              stepBy(-1);
            }}
            className="hidden md:flex items-center justify-center absolute left-[max(72px,calc(50%-min(43vw,520px)))] bottom-[165px] lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2 z-30 w-12 h-12 rounded-full maison-glass text-white hover:bg-white/30 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            aria-label="Next item"
            onClick={(e) => {
              e.stopPropagation();
              stepBy(1);
            }}
            className="hidden md:flex items-center justify-center absolute right-[max(20px,calc(50%-min(43vw,520px)))] bottom-[165px] lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2 z-30 w-12 h-12 rounded-full maison-glass text-white hover:bg-white/30 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}
    </div>
  );
};
