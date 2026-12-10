import React from 'react';
import { cn } from '../../lib/utils';
import type { GarmentSize } from '../../types/product';

interface SizeSelectorProps {
  sizes: GarmentSize[];
  selected: GarmentSize;
  onSelect: (size: GarmentSize) => void;
  variant?: 'glass' | 'ivory';
}

export const SizeSelector: React.FC<SizeSelectorProps> = ({
  sizes,
  selected,
  onSelect,
  variant = 'ivory',
}) => {
  return (
    <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Select garment size">
      {sizes.map((size) => {
        const isActive = size === selected;
        return (
          <button
            key={size}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onSelect(size)}
            className={cn(
              'min-w-[34px] h-[34px] px-2.5 rounded-full text-xs font-semibold tracking-wider transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A77D]',
              variant === 'glass'
                ? isActive
                  ? 'bg-white text-[#171310] shadow-sm'
                  : 'bg-white/20 text-white hover:bg-white/35 border border-white/30'
                : isActive
                  ? 'bg-[#211B18] text-[#FAF9F6] shadow-sm'
                  : 'bg-[#FAF9F6] text-[#211B18]/80 hover:bg-[#211B18]/10 border border-[#211B18]/15'
            )}
          >
            {size}
          </button>
        );
      })}
    </div>
  );
};
