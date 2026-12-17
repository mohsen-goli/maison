import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, Ruler, Sparkles, User, X } from 'lucide-react';
import { PRODUCTS } from '../../data/products';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { formatPrice } from '../../lib/utils';
import { useWishlistStore } from '../../store/wishlist-store';
import type { GarmentSize } from '../../types/product';
import { ProductImage } from '../products/ProductImage';

interface ToolPanelsDrawerProps {
  onSelectShowroomProduct?: (productId: string) => void;
}

const SIZES: GarmentSize[] = ['S', 'M', 'L', 'XL'];

export const ToolPanelsDrawer: React.FC<ToolPanelsDrawerProps> = ({
  onSelectShowroomProduct,
}) => {
  const activePanel = useWishlistStore((s) => s.activeToolPanel);
  const setActivePanel = useWishlistStore((s) => s.setActiveToolPanel);
  const wishlistIds = useWishlistStore((s) => s.ids);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const preferredSize = useWishlistStore((s) => s.preferredSize);
  const setPreferredSize = useWishlistStore((s) => s.setPreferredSize);

  const reducedMotion = useReducedMotion();
  const drawerRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useDialogA11y({
    isOpen: activePanel !== 'none',
    onClose: () => setActivePanel('none'),
    containerRef: drawerRef,
    initialFocusRef: closeBtnRef,
  });

  const savedProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  return (
    <AnimatePresence>
      {activePanel !== 'none' && (
        <div className="fixed inset-0 z-50 flex justify-start">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
            onClick={() => setActivePanel('none')}
            className="fixed inset-0 bg-[#171310]/55 backdrop-blur-xs"
          />

          <motion.aside
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={activePanel === 'favorites' ? 'Saved Favorites' : 'Client Profile'}
            tabIndex={-1}
            initial={reducedMotion ? false : { x: '-100%' }}
            animate={{ x: 0 }}
            exit={reducedMotion ? undefined : { x: '-100%' }}
            transition={
              reducedMotion
                ? { duration: 0.01 }
                : { type: 'spring', stiffness: 360, damping: 36 }
            }
            className="relative z-10 w-full max-w-sm bg-[#FAF9F6] text-[#211B18] h-full flex flex-col shadow-2xl border-r border-[#211B18]/10"
          >
            <div className="px-6 py-5 border-b border-[#211B18]/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {activePanel === 'favorites' ? (
                  <Heart className="w-4 h-4 text-[#765D4B]" aria-hidden="true" />
                ) : (
                  <User className="w-4 h-4 text-[#765D4B]" aria-hidden="true" />
                )}
                <h2 className="font-serif text-xl font-semibold text-[#171310]">
                  {activePanel === 'favorites' ? 'Saved Pieces' : 'Atelier Profile'}
                </h2>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setActivePanel('none')}
                aria-label="Close panel"
                className="w-9 h-9 rounded-full hover:bg-[#211B18]/8 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activePanel === 'favorites' ? (
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                {savedProducts.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <p className="font-serif text-xl text-[#171310]">No saved pieces yet</p>
                    <p className="text-sm text-[#211B18]/65">
                      Tap the heart on any garment to curate your private wardrobe.
                    </p>
                  </div>
                ) : (
                  savedProducts.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-3.5 pb-4 border-b border-[#211B18]/10"
                    >
                      <div className="w-16 h-20 rounded-xl bg-[#F5F1EA] overflow-hidden shrink-0">
                        <ProductImage
                          src={product.image}
                          alt={product.name}
                          silhouette={product.silhouette}
                          colorHex={product.primaryColorHex}
                          position={product.imagePosition}
                          scale={product.imageScale}
                          origin={product.imageOrigin}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/product/${product.slug}`}
                          onClick={() => setActivePanel('none')}
                          className="text-sm font-medium text-[#171310] hover:underline block truncate"
                        >
                          {product.name}
                        </Link>
                        <p className="text-xs text-[#211B18]/65 tabular-nums mt-0.5">
                          {formatPrice(product.price)}
                        </p>
                        <div className="flex items-center gap-3 mt-2">
                          {typeof product.showroomOrder === 'number' && onSelectShowroomProduct && (
                            <button
                              type="button"
                              onClick={() => {
                                onSelectShowroomProduct(product.id);
                                setActivePanel('none');
                              }}
                              className="text-xs font-medium text-[#765D4B] hover:text-[#171310] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3" />
                              Try On
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => toggleWishlist(product.id)}
                            className="text-xs text-[#211B18]/50 hover:text-[#171310] cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                <div className="p-4 rounded-2xl bg-[#F5F1EA] border border-[#211B18]/10 space-y-1">
                  <p className="text-xs uppercase tracking-[0.16em] text-[#765D4B]">
                    Client Preferences
                  </p>
                  <p className="font-serif text-lg text-[#171310]">
                    VirtualFit Sizing &amp; Tailoring
                  </p>
                  <p className="text-xs text-[#211B18]/65 leading-relaxed">
                    Your preferred size pre-fills quick-add controls across the catalog and product pages.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#171310]">
                    <Ruler className="w-3.5 h-3.5 text-[#765D4B]" />
                    <span>Default Tailoring Size</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {SIZES.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setPreferredSize(sz)}
                        className={`py-2.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          preferredSize === sz
                            ? 'bg-[#211B18] text-[#FAF9F6]'
                            : 'bg-[#F5F1EA] text-[#211B18] hover:bg-[#211B18]/10'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#211B18]/10 space-y-2">
                  <Link
                    to="/collections"
                    onClick={() => setActivePanel('none')}
                    className="block w-full py-3 px-4 rounded-full bg-[#211B18] text-[#FAF9F6] text-center text-xs font-medium tracking-wider hover:bg-[#171310] transition-colors"
                  >
                    Explore Full Catalog
                  </Link>
                  <Link
                    to="/story"
                    onClick={() => setActivePanel('none')}
                    className="block w-full py-3 px-4 rounded-full border border-[#211B18]/20 text-center text-xs font-medium tracking-wider text-[#171310] hover:bg-[#211B18]/5 transition-colors"
                  >
                    Read Atelier Story
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
