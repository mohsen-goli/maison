import React, { useCallback, useEffect, useRef, useState } from 'react';
import { getResponsiveSrcSet } from '../../data/assets';
import type { LookAnchors } from '../../data/outfitLooks';
import type { OutfitSlotSelection } from '../../store/outfit-store';
import type { AccessorySlot } from '../../types/product';
import { ScanEffect } from './ScanEffect';
import { AccessoriesOverlay } from './VirtualFitLayers';

interface ModelStageProps {
  outfitImage: string;
  outfitAlt: string;
  scanTriggerId: string;
  anchors: LookAnchors;
  accessories: Partial<Record<AccessorySlot, OutfitSlotSelection>>;
  reducedMotion: boolean;
  parallaxRef?: React.RefObject<HTMLDivElement | null>;
}

export const ModelStage: React.FC<ModelStageProps> = ({
  outfitImage,
  outfitAlt,
  scanTriggerId,
  anchors,
  accessories,
  reducedMotion,
  parallaxRef,
}) => {
  // Always render the initial hero model immediately so LCP is never blocked by a clipPath reveal.
  const [committedImage, setCommittedImage] = useState<string>(outfitImage);
  const [committedAlt, setCommittedAlt] = useState<string>(outfitAlt);
  const [imageError, setImageError] = useState<boolean>(false);
  const [activeScan, setActiveScan] = useState<{
    image: string;
    alt: string;
    key: string;
    overlayOnly: boolean;
  } | null>(() =>
    reducedMotion
      ? null
      : {
          image: outfitImage,
          alt: outfitAlt,
          key: `initial-${scanTriggerId}`,
          overlayOnly: true,
        }
  );

  const isFirstMount = useRef(true);
  const lastImageRef = useRef<string>(outfitImage);
  const activeScanKeyRef = useRef<string | null>(
    reducedMotion ? null : `initial-${scanTriggerId}`
  );

  useEffect(() => {
    setImageError(false);
  }, [committedImage]);

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    if (reducedMotion) {
      lastImageRef.current = outfitImage;
      activeScanKeyRef.current = null;
      setCommittedImage(outfitImage);
      setCommittedAlt(outfitAlt);
      setActiveScan(null);
      return;
    }

    // Only run the scan animation when the underlying model photograph changes
    if (lastImageRef.current === outfitImage) {
      setCommittedAlt(outfitAlt);
      return;
    }

    lastImageRef.current = outfitImage;
    const nextKey = `${scanTriggerId}-${Date.now()}`;
    activeScanKeyRef.current = nextKey;
    setActiveScan({
      image: outfitImage,
      alt: outfitAlt,
      key: nextKey,
      overlayOnly: false,
    });
  }, [outfitImage, outfitAlt, scanTriggerId, reducedMotion]);

  const handleScanComplete = useCallback(
    (image: string, alt: string, key: string) => {
      if (activeScanKeyRef.current && activeScanKeyRef.current !== key) {
        return;
      }
      activeScanKeyRef.current = null;
      setCommittedImage(image);
      setCommittedAlt(alt);
      setActiveScan(null);
    },
    []
  );

  const committedSrcSet = getResponsiveSrcSet(committedImage);

  return (
    <div
      ref={parallaxRef}
      className="relative z-[24] flex items-center justify-center pointer-events-none select-none will-change-transform"
      style={{
        width: 'min(52vw, 430px)',
        minWidth: '210px',
        height: 'min(68vh, 575px)',
      }}
    >
      {/* Subtle studio aura halo behind the model */}
      <div
        aria-hidden="true"
        className="absolute inset-x-[14%] top-[6%] bottom-[6%] rounded-full blur-3xl opacity-45"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(250,248,244,0.68), rgba(197,167,125,0.18) 62%, transparent 82%)',
        }}
      />

      {/* Full-body 3:4 studio portrait frame */}
      <div
        className="relative aspect-[3/4] h-full max-w-full overflow-hidden rounded-[26px]"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 49% 52% at 50% 50%, #000 72%, rgba(0,0,0,0.88) 84%, rgba(0,0,0,0.28) 95%, transparent 100%)',
          maskImage:
            'radial-gradient(ellipse 49% 52% at 50% 50%, #000 72%, rgba(0,0,0,0.88) 84%, rgba(0,0,0,0.28) 95%, transparent 100%)',
        }}
      >
        {/* Ambient placeholder surface behind model to prevent layout shift */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 42% 48% at 50% 50%, rgba(234,229,220,0.24), rgba(33,27,24,0.14) 75%)',
          }}
        />

        {/* Base committed full-body garment photograph (immediately visible on load) */}
        {!imageError ? (
          <img
            src={committedImage}
            srcSet={committedSrcSet}
            sizes="(max-width: 767px) 52vw, 430px"
            width={896}
            height={1200}
            alt={committedAlt}
            referrerPolicy="no-referrer"
            fetchPriority="high"
            decoding="sync"
            onError={() => setImageError(true)}
            className="relative w-full h-full object-contain object-center"
          />
        ) : (
          <div className="relative w-full h-full flex items-center justify-center text-center px-6">
            <span className="font-serif text-sm tracking-[0.2em] uppercase text-[#FAF9F6]/70">
              MAISON Studio Look
            </span>
          </div>
        )}

        {/* Non-blocking intro light sweep on initial load; full reveal transition when switching outfits */}
        {activeScan && (
          <ScanEffect
            key={activeScan.key}
            incomingImage={activeScan.image}
            incomingAlt={activeScan.alt}
            scanKey={activeScan.key}
            reducedMotion={reducedMotion}
            overlayOnly={activeScan.overlayOnly}
            onScanComplete={handleScanComplete}
          />
        )}

        {/* 5-Slot Accessories Layer (visible immediately during intro sweep; held until outfit swap completes) */}
        {(!activeScan || activeScan.overlayOnly) && (
          <AccessoriesOverlay anchors={anchors} accessories={accessories} />
        )}
      </div>
    </div>
  );
};
