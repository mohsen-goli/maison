import React, { useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Info, Ruler, X } from 'lucide-react';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { GarmentSize, Product } from '../../types/product';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  selectedSize: GarmentSize;
  onSelectSize: (size: GarmentSize) => void;
}

interface PlaceholderMeasurementConfig {
  heading: string;
  columns: string[];
  hasMeasuredData: boolean;
  verifiedRows?: Array<{ size: string; values: string[] }>;
}

function getMeasurementTemplate(product: Product): PlaceholderMeasurementConfig {
  if (product.category === 'Footwear') {
    return {
      heading: 'Footwear Sizing Template (Pending Atelier Specs)',
      columns: ['EU Size', 'Foot Length (cm)', 'Last / Width'],
      hasMeasuredData: false,
    };
  }

  if (product.category === 'Trousers') {
    return {
      heading: 'Trouser Measurements Template (Pending Atelier Specs)',
      columns: ['Size', 'Waist (cm)', 'Front Rise (cm)', 'Inseam (cm)'],
      hasMeasuredData: false,
    };
  }

  if (product.category === 'Accessories') {
    if (product.accessorySlot === 'belt') {
      return {
        heading: 'Verified Belt Fit Specs (from Product Fit Note)',
        columns: ['Size', 'Waist Fit', 'Strap Width'],
        hasMeasuredData: true,
        verifiedRows: [
          { size: 'S', values: ['30" (approx. 76 cm)', '30 mm'] },
          { size: 'M', values: ['32" (approx. 81 cm)', '30 mm'] },
          { size: 'L', values: ['34" (approx. 86 cm)', '30 mm'] },
          { size: 'XL', values: ['36" (approx. 91 cm)', '30 mm'] },
        ],
      };
    }
    if (product.accessorySlot === 'cap') {
      return {
        heading: 'Verified Headwear Specs (from Product Fit Note)',
        columns: ['Size', 'Head Circumference', 'Adjustment'],
        hasMeasuredData: true,
        verifiedRows: [
          { size: 'S', values: ['56 cm', 'Leather back strap'] },
          { size: 'M', values: ['58 cm', 'Leather back strap'] },
          { size: 'L', values: ['60 cm', 'Leather back strap'] },
          { size: 'XL', values: ['61 cm', 'Leather back strap'] },
        ],
      };
    }
    if (product.accessorySlot === 'watch') {
      return {
        heading: 'Verified Timepiece Dimensions (from Product Fit Note)',
        columns: ['Case Diameter', 'Case Profile', 'Wrist Fit Range'],
        hasMeasuredData: true,
        verifiedRows: [
          { size: 'S – XL', values: ['38 mm', '6.8 mm', '155 mm – 195 mm'] },
        ],
      };
    }
    if (product.accessorySlot === 'bag') {
      return {
        heading: 'Verified Carry Dimensions (from Product Fit Note)',
        columns: ['Dimensions (H × W × D)', 'Compliance'],
        hasMeasuredData: true,
        verifiedRows: [
          { size: 'One Size', values: ['42 cm × 36 cm × 15 cm', 'Cabin carry-on compliant'] },
        ],
      };
    }
    if (product.accessorySlot === 'sunglasses') {
      return {
        heading: 'Verified Frame Dimensions (from Product Fit Note)',
        columns: ['Lens Width', 'Temple Fit'],
        hasMeasuredData: true,
        verifiedRows: [
          { size: 'One Size', values: ['51 mm', 'Balanced mid-wide temple'] },
        ],
      };
    }
  }

  return {
    heading: 'Garment Sizing & Fit Scope',
    columns: ['Size', 'Chest (cm)', 'Shoulder (cm)', 'Length (cm)'],
    hasMeasuredData: false,
  };
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({
  isOpen,
  onClose,
  product,
  selectedSize,
  onSelectSize,
}) => {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useDialogA11y({
    isOpen,
    onClose,
    containerRef,
    initialFocusRef: closeButtonRef,
  });

  const template = getMeasurementTemplate(product);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#171310]/60 backdrop-blur-xs"
          />

          <motion.div
            ref={containerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="size-guide-title"
            tabIndex={-1}
            initial={reducedMotion ? false : { opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 8, scale: 0.98 }}
            transition={{
              duration: reducedMotion ? 0.01 : 0.22,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10 w-full max-w-xl rounded-3xl bg-[#FAF9F6] text-[#211B18] shadow-2xl border border-[#211B18]/12 overflow-hidden flex flex-col max-h-[88vh]"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#211B18]/10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <Ruler className="w-4 h-4 text-[#765D4B] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#765D4B]">
                    Size &amp; Fit Reference
                  </p>
                  <h2
                    id="size-guide-title"
                    className="font-serif text-xl sm:text-2xl font-medium text-[#171310] truncate"
                  >
                    {product.name}
                  </h2>
                </div>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close size guide"
                className="w-11 h-11 rounded-full hover:bg-[#211B18]/8 flex items-center justify-center text-[#211B18] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#211B18]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Verified Fit Note */}
              <div className="p-4 rounded-2xl bg-[#F5F1EA] border border-[#211B18]/10 space-y-1.5">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#765D4B] font-medium">
                  Atelier Fit Note
                </p>
                <p className="text-sm text-[#171310] leading-relaxed">
                  {product.fitNote}
                </p>
                <p className="text-xs text-[#211B18]/65">
                  Offered sizes: {product.availableSizes.join(' · ')}
                </p>
              </div>

              {/* Quick Size Picker inside Guide */}
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.14em] text-[#765D4B]">
                  Select Your Size
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.availableSizes.map((sz) => {
                    const active = sz === selectedSize;
                    return (
                      <button
                        key={sz}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onSelectSize(sz)}
                        className={`min-w-[44px] h-11 px-4 rounded-full text-xs font-semibold tracking-wider transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18] ${
                          active
                            ? 'bg-[#211B18] text-[#FAF9F6]'
                            : 'bg-[#F5F1EA] text-[#171310] hover:bg-[#211B18]/10 border border-[#211B18]/12'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Measurements Table (verified specs only) or Atelier Specification Notice */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs uppercase tracking-[0.14em] text-[#765D4B] font-medium">
                    {template.hasMeasuredData ? template.heading : 'Atelier Specification Reference'}
                  </h3>
                </div>

                {template.hasMeasuredData && template.verifiedRows ? (
                  <div className="overflow-x-auto rounded-2xl border border-[#211B18]/12 bg-white/70">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[#211B18]/10 bg-[#F5F1EA]/70 text-[#765D4B]">
                          {product.accessorySlot === 'watch' ? (
                            <>
                              <th scope="col" className="py-3 px-4 font-semibold uppercase tracking-[0.1em] whitespace-nowrap">
                                Wrist Size
                              </th>
                              {template.columns.map((col) => (
                                <th
                                  key={col}
                                  scope="col"
                                  className="py-3 px-4 font-semibold uppercase tracking-[0.1em] whitespace-nowrap"
                                >
                                  {col}
                                </th>
                              ))}
                            </>
                          ) : product.accessorySlot === 'bag' || product.accessorySlot === 'sunglasses' ? (
                            <>
                              <th scope="col" className="py-3 px-4 font-semibold uppercase tracking-[0.1em] whitespace-nowrap">
                                Size
                              </th>
                              {template.columns.map((col) => (
                                <th
                                  key={col}
                                  scope="col"
                                  className="py-3 px-4 font-semibold uppercase tracking-[0.1em] whitespace-nowrap"
                                >
                                  {col}
                                </th>
                              ))}
                            </>
                          ) : (
                            template.columns.map((col) => (
                              <th
                                key={col}
                                scope="col"
                                className="py-3 px-4 font-semibold uppercase tracking-[0.1em] whitespace-nowrap"
                              >
                                {col}
                              </th>
                            ))
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#211B18]/8 tabular-nums">
                        {template.verifiedRows.map((row) => {
                          const isSelected =
                            row.size === selectedSize ||
                            (product.accessorySlot === 'watch' && row.size === 'S – XL');
                          return (
                            <tr
                              key={row.size}
                              className={
                                isSelected ? 'bg-[#F5F1EA]/90 font-semibold' : ''
                              }
                            >
                              <td className="py-3 px-4 text-[#171310] font-semibold whitespace-nowrap">
                                {row.size}
                              </td>
                              {row.values.map((val, i) => (
                                <td
                                  key={`${row.size}-${i}`}
                                  className="py-3 px-4 text-[#211B18]/80 whitespace-nowrap"
                                >
                                  {val}
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-white/75 border border-[#211B18]/12 space-y-3 text-xs text-[#211B18]/80">
                    <div className="flex items-start gap-2.5">
                      <Info className="w-4 h-4 text-[#765D4B] shrink-0 mt-0.5" aria-hidden="true" />
                      <p className="leading-relaxed">
                        Detailed flat-garment centimeter charts are not published for this showcase piece. Use the confirmed atelier fit note above when selecting your size.
                      </p>
                    </div>
                    <div className="pt-2.5 border-t border-[#211B18]/10 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.12em] text-[#765D4B]">
                          Tracked Pattern Axes
                        </p>
                        <p className="mt-0.5 font-medium text-[#171310]">
                          {template.columns.slice(1).join(' · ')}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.12em] text-[#765D4B]">
                          Selected Run
                        </p>
                        <p className="mt-0.5 font-medium text-[#171310] tabular-nums">
                          Size {selectedSize} of {product.availableSizes.join(' / ')}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-[#211B18]/10 bg-[#F5F1EA] flex items-center justify-end">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs font-semibold tracking-wider hover:bg-[#171310] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18]"
              >
                Done · Size {selectedSize}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
