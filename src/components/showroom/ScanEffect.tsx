import React, { useEffect, useRef } from 'react';
import { getResponsiveSrcSet } from '../../data/assets';

interface ScanEffectProps {
  incomingImage: string;
  incomingAlt: string;
  scanKey: string;
  reducedMotion: boolean;
  overlayOnly?: boolean;
  onScanComplete: (image: string, alt: string, key: string) => void;
}

/**
 * Exact cubic-bezier(0.65, 0, 0.35, 1) ease solver.
 */
function cubicBezierEase(x1: number, y1: number, x2: number, y2: number) {
  return (t: number): number => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let u = t;
    for (let i = 0; i < 6; i++) {
      const inv = 1 - u;
      const x = 3 * inv * inv * u * x1 + 3 * inv * u * u * x2 + u * u * u;
      const dx =
        3 * inv * inv * x1 +
        6 * inv * u * (x2 - x1) +
        3 * u * u * (1 - x2);
      if (Math.abs(dx) < 1e-5) break;
      u = Math.min(1, Math.max(0, u - (x - t) / dx));
    }
    const inv = 1 - u;
    return 3 * inv * inv * u * y1 + 3 * inv * u * u * y2 + u * u * u;
  };
}

const SCAN_EASE = cubicBezierEase(0.65, 0, 0.35, 1);
const TOTAL_DURATION_MS = 980;
const SWEEP_START_MS = 30;
const SWEEP_DURATION_MS = 920;
const FADE_OUT_START_MS = 760;
const FADE_OUT_DURATION_MS = 220;

export const ScanEffect: React.FC<ScanEffectProps> = ({
  incomingImage,
  incomingAlt,
  scanKey,
  reducedMotion,
  overlayOnly = false,
  onScanComplete,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const revealRef = useRef<HTMLDivElement | null>(null);
  const scanLineRef = useRef<HTMLDivElement | null>(null);
  const scanWashRef = useRef<HTMLDivElement | null>(null);
  const scanGridRef = useRef<HTMLDivElement | null>(null);
  const onCompleteRef = useRef(onScanComplete);

  useEffect(() => {
    onCompleteRef.current = onScanComplete;
  }, [onScanComplete]);

  useEffect(() => {
    if (reducedMotion) {
      onCompleteRef.current(incomingImage, incomingAlt, scanKey);
      return;
    }

    const stageEl = stageRef.current;
    const revealEl = revealRef.current;
    const lineEl = scanLineRef.current;
    const washEl = scanWashRef.current;
    const gridEl = scanGridRef.current;
    if (!stageEl || !lineEl || !washEl || !gridEl || (!overlayOnly && !revealEl)) {
      onCompleteRef.current(incomingImage, incomingAlt, scanKey);
      return;
    }

    if (revealEl && !overlayOnly) {
      revealEl.style.clipPath = 'inset(0% 0% 100% 0%)';
      revealEl.style.transform = 'scale(1.016)';
    }
    lineEl.style.transform = 'translate3d(0, 0px, 0)';
    lineEl.style.opacity = '0';
    washEl.style.transform = 'translate3d(0, -14%, 0)';
    washEl.style.opacity = '0';
    gridEl.style.opacity = '0';
    gridEl.style.clipPath = 'inset(0% 0% 100% 0%)';

    let rafId = 0;
    let startTime = 0;
    let cancelled = false;

    const tick = (now: number) => {
      if (cancelled) return;
      if (!startTime) startTime = now;
      const elapsed = now - startTime;

      const sweepT = Math.min(
        1,
        Math.max(0, (elapsed - SWEEP_START_MS) / SWEEP_DURATION_MS)
      );
      const p = SCAN_EASE(sweepT) * 100;
      const bottomClip = Math.max(0, 100 - p);
      const bandTop = Math.max(0, p - 18);

      if (revealEl && !overlayOnly) {
        revealEl.style.clipPath = `inset(0% 0% ${bottomClip.toFixed(2)}% 0%)`;
        const settleT = Math.min(1, Math.max(0, (elapsed - 640) / 340));
        const settleEase = 1 - Math.pow(1 - settleT, 2);
        const scale = 1.016 - settleEase * 0.016;
        revealEl.style.transform = `scale(${scale.toFixed(4)})`;
      }

      const stageH = stageEl.clientHeight || 575;
      const lineY = (Math.min(97, Math.max(2, p)) / 100) * stageH;
      const washY = (Math.min(86, p - 14) / 100) * stageH;
      lineEl.style.transform = `translate3d(0, ${lineY.toFixed(1)}px, 0)`;
      washEl.style.transform = `translate3d(0, ${washY.toFixed(1)}px, 0)`;
      gridEl.style.clipPath = `inset(${bandTop.toFixed(2)}% 0% ${bottomClip.toFixed(2)}% 0%)`;

      // Fade-in then fade-out envelope for scan guides
      let guideAlpha = 1;
      if (elapsed < 160) {
        guideAlpha = Math.min(1, elapsed / 140);
      } else if (elapsed > FADE_OUT_START_MS) {
        guideAlpha = Math.max(
          0,
          1 - (elapsed - FADE_OUT_START_MS) / FADE_OUT_DURATION_MS
        );
      }

      lineEl.style.opacity = guideAlpha.toFixed(3);
      washEl.style.opacity = (0.85 * guideAlpha).toFixed(3);
      gridEl.style.opacity = (0.55 * guideAlpha).toFixed(3);

      if (elapsed >= TOTAL_DURATION_MS) {
        onCompleteRef.current(incomingImage, incomingAlt, scanKey);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [incomingImage, incomingAlt, scanKey, reducedMotion, overlayOnly]);

  const srcSet = getResponsiveSrcSet(incomingImage);

  return (
    <div ref={stageRef} className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Progressive top-to-bottom incoming outfit reveal (skipped on initial non-blocking sweep) */}
      {!overlayOnly && (
        <div
          ref={revealRef}
          className="absolute inset-0 will-change-transform"
          style={{ clipPath: 'inset(0% 0% 100% 0%)' }}
        >
          <img
            src={incomingImage}
            srcSet={srcSet}
            sizes="(max-width: 767px) 52vw, 430px"
            width={896}
            height={1200}
            alt={incomingAlt}
            referrerPolicy="no-referrer"
            decoding="async"
            onError={() => onCompleteRef.current(incomingImage, incomingAlt, scanKey)}
            className="w-full h-full object-contain object-center"
          />
        </div>
      )}

      {/* Subtle horizontal scan grid */}
      <div
        ref={scanGridRef}
        className="absolute inset-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, rgba(250,249,246,0.22) 0px, rgba(250,249,246,0.22) 1px, transparent 1px, transparent 12px)',
          mixBlendMode: 'soft-light',
        }}
      />

      {/* Soft champagne light wash trailing the scan */}
      <div
        ref={scanWashRef}
        className="absolute top-0 left-0 right-0 h-[16%] will-change-transform"
        style={{
          background:
            'linear-gradient(to bottom, transparent, rgba(232,213,181,0.34) 72%, rgba(255,255,255,0.45) 100%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Glowing horizontal scan line */}
      <div
        ref={scanLineRef}
        className="absolute top-0 left-[10%] right-[10%] h-[2px] rounded-full will-change-transform"
        style={{
          background:
            'linear-gradient(90deg, transparent, rgba(255,252,245,0.95) 20%, #FFFFFF 50%, rgba(255,252,245,0.95) 80%, transparent)',
          boxShadow:
            '0 0 18px 3px rgba(255, 248, 232, 0.72), 0 0 36px 8px rgba(197, 167, 125, 0.45)',
        }}
      />
    </div>
  );
};
