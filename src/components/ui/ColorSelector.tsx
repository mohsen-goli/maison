import React, { useRef } from 'react';
import { cn } from '../../lib/utils';
import type { ProductColor } from '../../types/product';

interface ColorSelectorProps {
  colors: ProductColor[];
  selectedColorName: string;
  onSelect: (color: ProductColor) => void;
  ringColor?: 'glass' | 'ivory';
}

export const ColorSelector: React.FC<ColorSelectorProps> = ({
  colors,
  selectedColorName,
  onSelect,
  ringColor = 'ivory',
}) => {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hasMatchedSelection = colors.some((c) => c.name === selectedColorName);

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (colors.length <= 1) return;

    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIndex = (index + 1) % colors.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIndex = (index - 1 + colors.length) % colors.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = colors.length - 1;
    }

    if (nextIndex === null) return;
    e.preventDefault();
    onSelect(colors[nextIndex]);
    buttonRefs.current[nextIndex]?.focus();
  };

  return (
    <div
      className={cn(
        'flex items-center flex-wrap',
        ringColor === 'ivory' ? 'gap-0.5 -ml-2.5' : 'gap-1'
      )}
      role="radiogroup"
      aria-label="Select garment color"
    >
      {colors.map((color, idx) => {
        const isActive = color.name === selectedColorName;
        const isFocusable = isActive || (!hasMatchedSelection && idx === 0);
        return (
          <button
            key={color.name}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isActive}
            tabIndex={isFocusable ? 0 : -1}
            aria-label={color.name}
            title={color.name}
            onClick={() => onSelect(color)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              'rounded-full flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C5A77D]',
              ringColor === 'ivory' ? 'w-11 h-11' : 'w-7 h-7'
            )}
          >
            <span
              className={cn(
                'rounded-full transition-transform duration-200 block',
                ringColor === 'ivory' ? 'w-5 h-5' : 'w-4.5 h-4.5',
                isActive ? 'scale-115' : 'hover:scale-105 opacity-85 hover:opacity-100',
                ringColor === 'glass'
                  ? isActive
                    ? 'ring-2 ring-white ring-offset-2 ring-offset-black/25'
                    : 'ring-1 ring-white/50'
                  : isActive
                    ? 'ring-2 ring-[#211B18] ring-offset-2 ring-offset-[#F5F1EA]'
                    : 'ring-1 ring-[#211B18]/20'
              )}
              style={{ backgroundColor: color.hex }}
            />
          </button>
        );
      })}
    </div>
  );
};
