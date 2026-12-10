import React from 'react';
import type { LookAnchors } from '../../data/outfitLooks';
import type { OutfitSlotSelection } from '../../store/outfit-store';
import type { AccessorySlot } from '../../types/product';

function adjustHexBrightness(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

interface AccessoriesOverlayProps {
  anchors: LookAnchors;
  accessories: Partial<Record<AccessorySlot, OutfitSlotSelection>>;
}

export const AccessoriesOverlay: React.FC<AccessoriesOverlayProps> = ({
  anchors,
  accessories,
}) => {
  const cap = accessories.cap;
  const sunglasses = accessories.sunglasses;
  const belt = accessories.belt;
  const watch = accessories.watch;
  const bag = accessories.bag;

  return (
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
      {/* 1. Cashmere Atelier Cap (Head) */}
      {cap && (
        <div
          className="absolute transition-all duration-300"
          style={{
            left: '50%',
            top: `${anchors.headTopY - 0.8}%`,
            width: '13.4%',
            transform: 'translate(-50%, 0)',
          }}
        >
          <svg viewBox="0 0 140 86" fill="none" className="w-full h-auto drop-shadow-[0_6px_8px_rgba(12,10,8,0.45)]">
            <path
              d="M22 52 C22 20 44 6 70 6 C96 6 118 20 118 52 Z"
              fill={cap.colorHex}
              stroke="rgba(16,12,10,0.45)"
              strokeWidth="1.5"
            />
            <path d="M70 6 C64 22 61 36 60 52" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
            <path d="M70 6 C76 22 79 36 80 52" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
            {/* Curved front visor */}
            <path
              d="M22 50 C44 42 96 42 118 50 C123 59 116 68 98 67 C80 63 60 63 42 67 C24 68 17 59 22 50 Z"
              fill={adjustHexBrightness(cap.colorHex, 0.85)}
              stroke="rgba(16,12,10,0.45)"
              strokeWidth="1.4"
            />
            <line x1="63" y1="30" x2="77" y2="30" stroke="#C5A77D" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      )}

      {/* 2. Acetate Architectural Sunglasses (Eyes) */}
      {sunglasses && (
        <div
          className="absolute transition-all duration-300"
          style={{
            left: '50%',
            top: `${anchors.eyeY}%`,
            width: '11.4%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <svg viewBox="0 0 120 44" fill="none" className="w-full h-auto drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)]">
            {/* Bridge & temples */}
            <path d="M51 15 C56 12 64 12 69 15 L68 20 C64 18 56 18 52 20 Z" fill={sunglasses.colorHex} />
            <line x1="4" y1="15" x2="12" y2="15" stroke={sunglasses.colorHex} strokeWidth="3.5" />
            <line x1="108" y1="15" x2="116" y2="15" stroke={sunglasses.colorHex} strokeWidth="3.5" />
            {/* Left lens */}
            <rect
              x="10"
              y="10"
              width="42"
              height="27"
              rx="10"
              fill="#171412"
              fillOpacity="0.88"
              stroke={sunglasses.colorHex}
              strokeWidth="4.2"
            />
            {/* Right lens */}
            <rect
              x="68"
              y="10"
              width="42"
              height="27"
              rx="10"
              fill="#171412"
              fillOpacity="0.88"
              stroke={sunglasses.colorHex}
              strokeWidth="4.2"
            />
            <path d="M18 14 L29 31 M76 14 L87 31" stroke="rgba(255,255,255,0.28)" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="15" cy="14" r="1.3" fill="#C5A77D" />
            <circle cx="105" cy="14" r="1.3" fill="#C5A77D" />
          </svg>
        </div>
      )}

      {/* 3. Full-Grain Bridle Belt (Waist — visible when waistband is uncovered) */}
      {belt && anchors.beltVisible && (
        <div
          className="absolute transition-all duration-300"
          style={{
            left: '50%',
            top: `${anchors.waistY}%`,
            width: '21.8%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <svg viewBox="0 0 220 34" fill="none" className="w-full h-auto drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]">
            <path
              d="M6 12 Q110 20 214 12 L214 25 Q110 33 6 25 Z"
              fill={belt.colorHex}
              stroke="rgba(16,12,10,0.55)"
              strokeWidth="1.2"
            />
            <rect x="40" y="13" width="8" height="14" rx="1.5" fill={adjustHexBrightness(belt.colorHex, 0.8)} />
            <rect x="172" y="13" width="8" height="14" rx="1.5" fill={adjustHexBrightness(belt.colorHex, 0.8)} />
            <rect
              x="96"
              y="11"
              width="24"
              height="16"
              rx="2.5"
              fill="none"
              stroke="#D2B486"
              strokeWidth="3.5"
            />
            <line x1="97" y1="19" x2="108" y2="19" stroke="#D2B486" strokeWidth="2.2" />
          </svg>
        </div>
      )}

      {/* 4. Atelier Dress Watch (Left Wrist — viewer right side) */}
      {watch && (
        <div
          className="absolute transition-all duration-300"
          style={{
            left: `${anchors.wristX}%`,
            top: `${anchors.wristY}%`,
            width: '5.4%',
            transform: 'translate(-50%, -50%) rotate(-12deg)',
          }}
        >
          <svg viewBox="0 0 60 60" fill="none" className="w-full h-auto drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)]">
            <rect x="6" y="21" width="48" height="16" rx="5" fill={watch.colorHex} stroke="rgba(16,12,10,0.5)" strokeWidth="1.4" />
            <circle cx="30" cy="29" r="12" fill="#D8CEBE" stroke="#9B825D" strokeWidth="2" />
            <circle cx="30" cy="29" r="9.2" fill="#FAF9F6" />
            <line x1="30" y1="29" x2="30" y2="22" stroke="#171310" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="30" y1="29" x2="35" y2="27" stroke="#171310" strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="30" cy="29" r="1.4" fill="#C5A77D" />
          </svg>
        </div>
      )}

      {/* 5. Calfskin Weekender Tote (Right Hand — viewer left side) */}
      {bag && (
        <div
          className="absolute transition-all duration-300"
          style={{
            left: `${anchors.bagX}%`,
            top: `${anchors.bagY}%`,
            width: '17.5%',
            transform: 'translate(-50%, 0)',
          }}
        >
          <svg viewBox="0 0 180 230" fill="none" className="w-full h-auto drop-shadow-[0_14px_18px_rgba(12,10,8,0.46)]">
            <path
              d="M66 64 C66 16 114 16 114 64"
              stroke={bag.colorHex}
              strokeWidth="10"
              strokeLinecap="round"
            />
            <path
              d="M66 64 C66 16 114 16 114 64"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M28 70 C28 63 34 58 44 58 L136 58 C146 58 152 63 152 70 L158 198 C158 207 151 214 140 214 L40 214 C29 214 22 207 22 198 Z"
              fill={bag.colorHex}
              stroke="rgba(16,12,10,0.45)"
              strokeWidth="1.8"
            />
            <path d="M52 60 L48 212 M128 60 L132 212" stroke="rgba(255,255,255,0.12)" strokeWidth="1.4" />
            <rect x="81" y="57" width="18" height="32" rx="3" fill={adjustHexBrightness(bag.colorHex, 0.78)} />
            <circle cx="90" cy="80" r="2.5" fill="#C5A77D" />
          </svg>
        </div>
      )}
    </div>
  );
};
