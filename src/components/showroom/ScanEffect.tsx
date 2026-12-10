import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface ScanEffectProps {
  incomingImage: string;
  incomingAlt: string;
  scanKey: string;
  reducedMotion: boolean;
  onScanComplete: (image: string, alt: string, key: string) => void;
}

/**
 * Exact cubic-bezier(0.65, 0, 0.35, 1) ease solver for GSAP.
 */
function cubicBezierEase(x1: number, y1: number, x2: number, y2: number) {
  return (t: number): number => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    // Newton-Raphson solve for curve parameter u given x(u) = t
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

export const ScanEffect: React.FC<ScanEffectProps> = ({
  incomingImage,
  incomingAlt,
  scanKey,
  reducedMotion,
  onScanComplete,
}) => {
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

    const revealEl = revealRef.current;
    const lineEl = scanLineRef.current;
    const washEl = scanWashRef.current;
    const gridEl = scanGridRef.current;
    if (!revealEl || !lineEl || !washEl || !gridEl) return;

    const state = { progress: 0 };

    const tl = gsap.timeline({
      onComplete: () => {
        onCompleteRef.current(incomingImage, incomingAlt, scanKey);
      },
    });

    gsap.set(revealEl, {
      clipPath: 'inset(0% 0% 100% 0%)',
      scale: 1.016,
    });
    gsap.set(lineEl, { top: '2%', opacity: 0 });
    gsap.set(washEl, { top: '-14%', opacity: 0 });
    gsap.set(gridEl, { opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' });

    tl.to(lineEl, { opacity: 1, duration: 0.12, ease: 'power1.out' }, 0)
      .to(washEl, { opacity: 0.85, duration: 0.16, ease: 'power1.out' }, 0)
      .to(gridEl, { opacity: 0.55, duration: 0.16, ease: 'power1.out' }, 0)
      .to(
        state,
        {
          progress: 100,
          duration: 0.92,
          ease: SCAN_EASE,
          onUpdate: () => {
            const p = state.progress;
            const bottomClip = Math.max(0, 100 - p);
            const bandTop = Math.max(0, p - 18);
            revealEl.style.clipPath = `inset(0% 0% ${bottomClip}% 0%)`;
            lineEl.style.top = `${Math.min(97, Math.max(2, p))}%`;
            washEl.style.top = `${Math.min(86, p - 14)}%`;
            gridEl.style.clipPath = `inset(${bandTop}% 0% ${bottomClip}% 0%)`;
          },
        },
        0.03
      )
      .to(
        revealEl,
        {
          scale: 1,
          duration: 0.34,
          ease: 'power2.out',
        },
        0.64
      )
      .to(
        [lineEl, washEl, gridEl],
        {
          opacity: 0,
          duration: 0.22,
          ease: 'power1.out',
        },
        0.76
      );

    return () => {
      tl.kill();
    };
  }, [incomingImage, incomingAlt, scanKey, reducedMotion]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Progressive top-to-bottom incoming outfit reveal */}
      <div
        ref={revealRef}
        className="absolute inset-0 will-change-transform"
        style={{ clipPath: 'inset(0% 0% 100% 0%)' }}
      >
        <img
          src={incomingImage}
          alt={incomingAlt}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain object-center"
        />
      </div>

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
        className="absolute left-0 right-0 h-[16%]"
        style={{
          background:
            'linear-gradient(to bottom, transparent, rgba(232,213,181,0.34) 72%, rgba(255,255,255,0.45) 100%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Glowing horizontal scan line */}
      <div
        ref={scanLineRef}
        className="absolute left-[10%] right-[10%] h-[2px] rounded-full"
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
