import React from 'react';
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
  return (
    <div className="flex items-center gap-2" role="radiogroup" aria-label="Select garment color">
      {colors.map((color) => {
        const isActive = color.name === selectedColorName;
        return (
          <button
            key={color.name}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={color.name}
            title={color.name}
            onClick={() => onSelect(color)}
            className={cn(
              'w-5 h-5 rounded-full transition-transform duration-200 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A77D]',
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
        );
      })}
    </div>
  );
};
