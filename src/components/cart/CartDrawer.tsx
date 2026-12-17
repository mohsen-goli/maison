import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { getProductVariant, PRODUCTS } from '../../data/products';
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

  const count = selectCartCount(items);
  const subtotal = selectCartSubtotal(items);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeDrawer]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-[#171310]/55 backdrop-blur-xs"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Bag"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            className="relative z-10 w-full max-w-md bg-[#FAF9F6] text-[#211B18] h-full flex flex-col shadow-2xl border-l border-[#211B18]/10"
          >
            <div className="px-6 py-5 border-b border-[#211B18]/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[#765D4B]" />
                <h2 className="font-serif text-xl font-semibold tracking-wide text-[#171310]">
                  Shopping Bag ({count})
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close shopping bag"
                className="p-2 rounded-full hover:bg-[#211B18]/8 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-[#F5F1EA] flex items-center justify-center text-[#765D4B]">
                    <ShoppingBag className="w-6 h-6" />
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
                    className="px-5 py-2.5 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs font-medium tracking-wider hover:bg-[#171310] transition-colors"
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
                        onClick={closeDrawer}
                        className="w-20 h-24 rounded-xl bg-[#F5F1EA] border border-[#211B18]/8 overflow-hidden shrink-0"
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
                              onClick={closeDrawer}
                              className="font-medium text-sm text-[#171310] hover:underline truncate"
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
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-1.5 hover:text-[#171310] text-[#211B18]/70 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.name}`}
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-1.5 hover:text-[#171310] text-[#211B18]/70 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            aria-label={`Remove ${item.name}`}
                            onClick={() => removeItem(item.id)}
                            className="p-1.5 text-[#211B18]/45 hover:text-[#171310] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
                <p className="text-xs text-[#211B18]/60">
                  Complimentary atelier garment bag &amp; shipping calculated at checkout.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/cart"
                    onClick={closeDrawer}
                    className="py-3 px-4 rounded-full border border-[#211B18]/25 text-center text-xs font-medium tracking-wider text-[#171310] hover:bg-[#211B18]/5 transition-colors"
                  >
                    View Bag
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={closeDrawer}
                    className="py-3 px-4 rounded-full bg-[#211B18] text-center text-xs font-medium tracking-wider text-[#FAF9F6] hover:bg-[#171310] transition-colors"
                  >
                    Checkout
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
