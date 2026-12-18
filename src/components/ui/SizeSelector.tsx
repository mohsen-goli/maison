import React, { useRef } from 'react';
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
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hasMatchedSelection = sizes.includes(selected);

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (sizes.length <= 1) return;

    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIndex = (index + 1) % sizes.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIndex = (index - 1 + sizes.length) % sizes.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = sizes.length - 1;
    }

    if (nextIndex === null) return;
    e.preventDefault();
    onSelect(sizes[nextIndex]);
    buttonRefs.current[nextIndex]?.focus();
  };

  return (
    <div
      className={cn(
        'flex items-center flex-wrap',
        variant === 'ivory' ? 'gap-2' : 'gap-1.5'
      )}
      role="radiogroup"
      aria-label="Select garment size"
    >
      {sizes.map((size, idx) => {
        const isActive = size === selected;
        const isFocusable = isActive || (!hasMatchedSelection && idx === 0);
        return (
          <button
            key={size}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isActive}
            tabIndex={isFocusable ? 0 : -1}
            onClick={() => onSelect(size)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              'rounded-full text-xs font-semibold tracking-wider transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A77D]',
              variant === 'glass'
                ? 'min-w-[34px] h-[34px] px-2.5'
                : 'min-w-[44px] h-11 px-4',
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
