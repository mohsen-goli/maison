import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import { ProductImage } from '../components/products/ProductImage';
import { getProductVariant, PRODUCTS } from '../data/products';
import { formatPrice } from '../lib/utils';
import {
  selectCartCount,
  selectCartSubtotal,
  useCartStore,
} from '../store/cart-store';

export const CartPage: React.FC = () => {
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  const count = selectCartCount(items);
  const subtotal = selectCartSubtotal(items);
  const shipping = subtotal >= 250 || subtotal === 0 ? 0 : 18;
  const total = subtotal + shipping;

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F1EA] text-[#211B18]">
      <Header mode="editorial" />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 md:px-10 py-12 md:py-16">
        <div className="pb-8 border-b border-[#211B18]/10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-[#765D4B]">
              Atelier Selection
            </p>
            <h1 className="font-serif text-4xl font-medium text-[#171310]">
              Shopping Bag ({count})
            </h1>
          </div>
          <Link
            to="/collections"
            className="text-xs font-medium uppercase tracking-[0.16em] text-[#765D4B] hover:text-[#171310]"
          >
            Continue Shopping
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="py-24 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-[#FAF9F6] border border-[#211B18]/10 mx-auto flex items-center justify-center text-[#765D4B]">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h2 className="font-serif text-2xl text-[#171310]">
                Your shopping bag is currently empty
              </h2>
              <p className="text-sm text-[#211B18]/65 max-w-md mx-auto">
                Return to the VirtualFit showroom to try pieces on, or browse the complete menswear collection.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Link
                to="/"
                className="px-6 py-3 rounded-full border border-[#211B18]/25 text-xs font-medium tracking-wider text-[#171310] hover:bg-[#211B18]/5 transition-colors"
              >
                Enter Showroom
              </Link>
              <Link
                to="/collections"
                className="px-6 py-3 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs font-medium tracking-wider hover:bg-[#171310] transition-colors"
              >
                Browse Collections
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-10 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 space-y-6">
              {items.map((item) => {
                const product = PRODUCTS.find((p) => p.id === item.productId);
                const variant = product
                  ? getProductVariant(product, item.variantId || item.colorName)
                  : undefined;
                const thumbnailSrc = variant?.productImage ?? item.image ?? '';
                return (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-5 p-5 rounded-2xl bg-[#FAF9F6] border border-[#211B18]/8"
                  >
                    <Link
                      to={`/product/${item.slug}`}
                      className="w-24 h-28 rounded-xl bg-[#F5F1EA] overflow-hidden shrink-0"
                    >
                      <ProductImage
                        src={thumbnailSrc}
                        alt={`${item.name} in ${item.colorName}`}
                        silhouette={product?.silhouette ?? 'crew-tee'}
                        colorHex={item.colorHex}
                        position={variant?.imagePosition ?? product?.imagePosition}
                        scale={variant?.imageScale ?? product?.imageScale}
                        origin={variant?.imageOrigin ?? product?.imageOrigin}
                        sizes="96px"
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <Link
                            to={`/product/${item.slug}`}
                            className="font-serif text-xl font-medium text-[#171310] hover:underline"
                          >
                            {item.name}
                          </Link>
                          <div className="flex items-center gap-2.5 text-xs text-[#211B18]/65 mt-1">
                            <span>Size {item.size}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1.5">
                              <span
                                className="w-3 h-3 rounded-full border border-[#211B18]/20"
                                style={{ backgroundColor: item.colorHex }}
                              />
                              {item.colorName}
                            </span>
                          </div>
                        </div>

                        <span className="text-base font-semibold tabular-nums text-[#171310]">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>

                      <div className="pt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-[#211B18]/15 bg-[#F5F1EA]">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.name}`}
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-2 text-[#211B18]/75 hover:text-[#171310] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.name}`}
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-2 text-[#211B18]/75 hover:text-[#171310] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="inline-flex items-center gap-1.5 text-xs text-[#211B18]/55 hover:text-[#171310] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order Summary */}
            <aside className="lg:col-span-4 p-6 rounded-2xl bg-[#FAF9F6] border border-[#211B18]/10 space-y-5">
              <h2 className="font-serif text-2xl font-medium text-[#171310]">
                Order Summary
              </h2>

              <div className="space-y-3 text-sm pb-5 border-b border-[#211B18]/10">
                <div className="flex justify-between">
                  <span className="text-[#211B18]/70">Subtotal</span>
                  <span className="font-medium tabular-nums">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#211B18]/70">Atelier Dispatch</span>
                  <span className="font-medium tabular-nums">
                    {shipping === 0 ? 'Complimentary' : formatPrice(shipping)}
                  </span>
                </div>
                {subtotal < 250 && (
                  <p className="text-xs text-[#765D4B]">
                    Complimentary courier delivery on orders over $250.
                  </p>
                )}
              </div>

              <div className="flex justify-between items-baseline">
                <span className="text-sm font-semibold text-[#171310]">Total</span>
                <span className="text-xl font-semibold tabular-nums text-[#171310]">
                  {formatPrice(total)}
                </span>
              </div>

              <div className="space-y-2.5 pt-2">
                <Link
                  to="/checkout"
                  className="w-full py-3.5 px-6 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs font-semibold tracking-wider flex items-center justify-center gap-2 hover:bg-[#171310] transition-colors"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/collections"
                  className="w-full py-3 px-6 rounded-full border border-[#211B18]/20 text-xs font-medium tracking-wider text-[#171310] flex items-center justify-center hover:bg-[#211B18]/5 transition-colors"
                >
                  Continue Shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
