import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  // On initial mount (when motion is allowed), start empty so the first-load scan reveals the full-body outfit top-to-bottom.
  const [committedImage, setCommittedImage] = useState<string | null>(() =>
    reducedMotion ? outfitImage : null
  );
  const [committedAlt, setCommittedAlt] = useState<string>(outfitAlt);
  const [activeScan, setActiveScan] = useState<{
    image: string;
    alt: string;
    key: string;
  } | null>(() =>
    reducedMotion
      ? null
      : {
          image: outfitImage,
          alt: outfitAlt,
          key: `initial-${scanTriggerId}`,
        }
  );

  const isFirstMount = useRef(true);
  const lastImageRef = useRef<string>(outfitImage);
  const activeScanKeyRef = useRef<string | null>(
    reducedMotion ? null : `initial-${scanTriggerId}`
  );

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
        {/* Base committed full-body garment photograph */}
        {committedImage ? (
          <img
            src={committedImage}
            alt={committedAlt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain object-center"
          />
        ) : (
          <div
            aria-hidden="true"
            className="w-full h-full"
            style={{
              background:
                'radial-gradient(ellipse 42% 48% at 50% 50%, rgba(234,229,220,0.35), rgba(33,27,24,0.18) 75%)',
            }}
          />
        )}

        {/* Active scanning reveal transition for garments & S/M/L/XL size references */}
        {activeScan && (
          <ScanEffect
            key={activeScan.key}
            incomingImage={activeScan.image}
            incomingAlt={activeScan.alt}
            scanKey={activeScan.key}
            reducedMotion={reducedMotion}
            onScanComplete={handleScanComplete}
          />
        )}

        {/* 5-Slot Accessories Layer (watch, sunglasses, belt, bag, cap) */}
        {!activeScan && (
          <AccessoriesOverlay anchors={anchors} accessories={accessories} />
        )}
      </div>
    </div>
  );
};
