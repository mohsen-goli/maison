import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { getProductVariant, PRODUCTS } from '../../data/products';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { formatPrice } from '../../lib/utils';
import {
  selectCartCount,
  selectCartSubtotal,
  useCartStore,
} from '../../store/cart-store';
import { ProductImage } from '../products/ProductImage';

export const CartDrawer: React.FC = () => {
  const items = useCartStore((s) => s.items);
  const isOpen = useCartStore((s) => s.isDrawerOpen);
  const closeDrawer = useCartStore((s) => s.closeDrawer);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  const reducedMotion = useReducedMotion();
  const drawerRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [statusMessage, setStatusMessage] = useState('');

  useDialogA11y({
    isOpen,
    onClose: closeDrawer,
    containerRef: drawerRef,
    initialFocusRef: closeBtnRef,
  });

  useEffect(() => {
    if (!statusMessage) return;
    const id = window.setTimeout(() => setStatusMessage(''), 2200);
    return () => window.clearTimeout(id);
  }, [statusMessage]);

  const count = selectCartCount(items);
  const subtotal = selectCartSubtotal(items);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-[#171310]/55 backdrop-blur-xs"
          />

          <motion.aside
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Bag"
            tabIndex={-1}
            initial={reducedMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={reducedMotion ? undefined : { x: '100%' }}
            transition={
              reducedMotion
                ? { duration: 0.01 }
                : { type: 'spring', stiffness: 360, damping: 36 }
            }
            className="relative z-10 w-full max-w-md bg-[#FAF9F6] text-[#211B18] h-full flex flex-col shadow-2xl border-l border-[#211B18]/10"
          >
            <div className="px-6 py-5 border-b border-[#211B18]/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[#765D4B]" aria-hidden="true" />
                <h2 className="font-serif text-xl font-semibold tracking-wide text-[#171310] tabular-nums">
                  Shopping Bag ({count})
                </h2>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeDrawer}
                aria-label="Close shopping bag"
                className="w-11 h-11 rounded-full hover:bg-[#211B18]/8 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {statusMessage && (
              <div
                role="status"
                aria-live="polite"
                className="px-6 py-2.5 bg-[#F5F1EA] border-b border-[#211B18]/10 text-xs font-medium text-[#765D4B]"
              >
                {statusMessage}
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-[#F5F1EA] flex items-center justify-center text-[#765D4B]">
                    <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-serif text-xl text-[#171310]">Your bag is empty</p>
                    <p className="text-sm text-[#211B18]/65 max-w-xs">
                      Explore the spatial showroom or browse our tailored collections to add pieces.
                    </p>
                  </div>
                  <Link
                    to="/collections"
                    onClick={closeDrawer}
                    className="px-5 py-2.5 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs font-medium tracking-wider hover:bg-[#171310] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211B18]"
                  >
                    Browse Collections
                  </Link>
                </div>
              ) : (
                items.map((item) => {
                  const product = PRODUCTS.find((p) => p.id === item.productId);
                  const variant = product
                    ? getProductVariant(product, item.variantId || item.colorName)
                    : undefined;
                  const thumbnailSrc = variant?.productImage ?? item.image ?? '';
                  return (
                    <div
                      key={item.id}
                      className="flex gap-4 pb-5 border-b border-[#211B18]/10 last:border-b-0"
                    >
                      <Link
                        to={`/product/${item.slug}`}
                        aria-label={item.name}
                        onClick={closeDrawer}
                        className="w-20 h-24 rounded-xl bg-[#F5F1EA] border border-[#211B18]/8 overflow-hidden shrink-0 focus-visible:outline-2 focus-visible:outline-[#211B18]"
                      >
                        <ProductImage
                          src={thumbnailSrc}
                          alt={`${item.name} in ${item.colorName}`}
                          silhouette={product?.silhouette ?? 'crew-tee'}
                          colorHex={item.colorHex}
                          position={variant?.imagePosition ?? product?.imagePosition}
                          scale={variant?.imageScale ?? product?.imageScale}
                          origin={variant?.imageOrigin ?? product?.imageOrigin}
                          sizes="80px"
                          className="w-full h-full object-cover"
                        />
                      </Link>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/product/${item.slug}`}
                              aria-label={item.name}
                              onClick={closeDrawer}
                              className="font-medium text-sm text-[#171310] hover:underline truncate focus-visible:outline-2 focus-visible:outline-[#211B18]"
                            >
                              {item.name}
                            </Link>
                            <span className="text-sm font-medium tabular-nums text-[#171310] shrink-0">
                              {formatPrice(item.price * item.quantity)}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-xs text-[#211B18]/65">
                            <span>Size {item.size}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1.5">
                              <span
                                aria-hidden="true"
                                className="w-2.5 h-2.5 rounded-full border border-[#211B18]/20"
                                style={{ backgroundColor: item.colorHex }}
                              />
                              {item.colorName}
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-[#211B18]/15 bg-[#F5F1EA]">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.name}`}
                              onClick={() => {
                                const nextQty = item.quantity - 1;
                                updateQuantity(item.id, nextQty);
                                setStatusMessage(
                                  nextQty <= 0
                                    ? `Removed ${item.name} from bag.`
                                    : `Updated ${item.name} quantity to ${nextQty}.`
                                );
                              }}
                              className="w-12 h-12 rounded-full flex items-center justify-center hover:text-[#171310] text-[#211B18]/75 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18]"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-1.5 text-xs font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.name}`}
                              onClick={() => {
                                const nextQty = item.quantity + 1;
                                updateQuantity(item.id, nextQty);
                                setStatusMessage(
                                  `Updated ${item.name} quantity to ${nextQty}.`
                                );
                              }}
                              className="w-12 h-12 rounded-full flex items-center justify-center hover:text-[#171310] text-[#211B18]/75 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            aria-label={`Remove ${item.name}`}
                            onClick={() => {
                              removeItem(item.id);
                              setStatusMessage(`Removed ${item.name} from bag.`);
                            }}
                            className="w-12 h-12 rounded-full flex items-center justify-center text-[#211B18]/75 hover:text-[#171310] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-[#211B18]/10 bg-[#F5F1EA] space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#211B18]/75">Subtotal</span>
                  <span className="font-semibold text-base tabular-nums text-[#171310]">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <p className="text-xs text-[#211B18]/65">
                  Demo shopping bag — shipping, taxes, and payment are not charged.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/cart"
                    onClick={closeDrawer}
                    className="py-3 px-4 rounded-full border border-[#211B18]/25 text-center text-xs font-medium tracking-wider text-[#171310] hover:bg-[#211B18]/5 transition-colors focus-visible:outline-2 focus-visible:outline-[#211B18]"
                  >
                    View Bag
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={closeDrawer}
                    className="py-3 px-4 rounded-full bg-[#211B18] text-center text-xs font-medium tracking-wider text-[#FAF9F6] hover:bg-[#171310] transition-colors focus-visible:outline-2 focus-visible:outline-[#211B18]"
                  >
                    Demo Checkout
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
