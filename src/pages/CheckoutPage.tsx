import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, FileText, Info } from 'lucide-react';
import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import { ProductImage } from '../components/products/ProductImage';
import { SeoHead } from '../components/seo/SeoHead';
import { getProductVariant, PRODUCTS } from '../data/products';
import { getCheckoutSeo } from '../lib/seo';
import { formatPrice } from '../lib/utils';
import { type CheckoutErrors, validateCheckoutForm } from '../lib/validation';
import { selectCartSubtotal, useCartStore } from '../store/cart-store';
import type { CheckoutFormData } from '../types/cart';

const INITIAL_FORM: CheckoutFormData = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  country: 'Italy',
  shippingMethod: 'standard',
  notes: '',
};

const DELIVERY_PREFERENCES: Array<{
  id: CheckoutFormData['shippingMethod'];
  label: string;
  meta: string;
}> = [
  {
    id: 'standard',
    label: 'Standard Courier',
    meta: 'Demo preference · No fee',
  },
  {
    id: 'express',
    label: 'Express Air',
    meta: 'Demo preference · No fee',
  },
  {
    id: 'atelier',
    label: 'White-Glove Atelier',
    meta: 'Demo preference · No fee',
  },
];

export const CheckoutPage: React.FC = () => {
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const setLastOrderNumber = useCartStore((s) => s.setLastOrderNumber);

  const [form, setForm] = useState<CheckoutFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [demoPreview, setDemoPreview] = useState<{
    previewId: string;
    customerName: string;
    email: string;
    subtotal: number;
    itemCount: number;
    deliveryPreference: string;
    notes?: string;
  } | null>(null);

  const subtotal = selectCartSubtotal(items);

  const updateField = <K extends keyof CheckoutFormData>(
    key: K,
    value: CheckoutFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutForm(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      const firstErrorField = Object.keys(validation)[0];
      if (firstErrorField) {
        const el = document.getElementById(firstErrorField);
        el?.focus();
      }
      return;
    }

    const previewId = `DEMO-${Math.floor(100000 + Math.random() * 900000)}`;
    const totalCount = items.reduce((acc, i) => acc + i.quantity, 0);
    const chosenMethod =
      DELIVERY_PREFERENCES.find((d) => d.id === form.shippingMethod)?.label ??
      'Standard Courier';

    setDemoPreview({
      previewId,
      customerName: form.fullName.trim(),
      email: form.email.trim(),
      subtotal,
      itemCount: totalCount,
      deliveryPreference: chosenMethod,
      notes: form.notes.trim() || undefined,
    });
    setLastOrderNumber(previewId);
    clearCart();
  };

  if (demoPreview) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5F1EA] text-[#211B18]">
        <SeoHead metadata={getCheckoutSeo()} />
        <Header mode="editorial" />
        <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-16 md:py-24">
          <div className="p-8 md:p-12 rounded-3xl bg-[#FAF9F6] border border-[#211B18]/12 text-center space-y-6">
            <div className="w-14 h-14 rounded-full bg-[#211B18] text-[#FAF9F6] mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
            </div>

            <div className="space-y-2.5">
              <p className="text-xs uppercase tracking-[0.2em] text-[#765D4B]">
                Interactive Demo Preview · {demoPreview.previewId}
              </p>
              <h1 className="font-serif text-3xl md:text-4xl font-medium text-[#171310]">
                Demo Checkout Preview Complete
              </h1>
              <p className="text-sm text-[#211B18]/75 max-w-md mx-auto leading-relaxed">
                This simulated preview for {demoPreview.customerName} ({demoPreview.email})
                covers {demoPreview.itemCount}{' '}
                {demoPreview.itemCount === 1 ? 'piece' : 'pieces'}. No real order was
                submitted, no inventory was reserved, and no payment was processed.
              </p>
            </div>

            <div className="py-5 px-6 rounded-2xl bg-[#F5F1EA] border border-[#211B18]/8 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#211B18]/70">Merchandise Subtotal</span>
                <span className="font-semibold text-base tabular-nums text-[#171310]">
                  {formatPrice(demoPreview.subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#211B18]/65">Delivery Preference</span>
                <span className="text-[#171310]">{demoPreview.deliveryPreference}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#211B18]/65">Payment Charged</span>
                <span className="text-[#765D4B] font-medium">$0 (Demo Only)</span>
              </div>
              {demoPreview.notes && (
                <p className="text-xs text-[#211B18]/65 text-left pt-2 border-t border-[#211B18]/8">
                  Note: {demoPreview.notes}
                </p>
              )}
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/"
                className="w-full sm:w-auto px-6 py-3 rounded-full border border-[#211B18]/20 text-xs font-medium tracking-wider text-[#171310] hover:bg-[#211B18]/5"
              >
                Return to Showroom
              </Link>
              <Link
                to="/collections"
                className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs font-medium tracking-wider hover:bg-[#171310]"
              >
                Explore More Pieces
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F1EA] text-[#211B18]">
      <SeoHead metadata={getCheckoutSeo()} />
      <Header mode="editorial" />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 md:px-10 py-10 md:py-16">
        <div className="pb-8 border-b border-[#211B18]/10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-[#765D4B]">
              Interactive Storefront Preview
            </p>
            <h1 className="font-serif text-4xl font-medium text-[#171310]">
              Demo Checkout
            </h1>
          </div>
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#765D4B] hover:text-[#171310] focus-visible:outline-2 focus-visible:outline-[#211B18]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Bag
          </Link>
        </div>

        {/* Clear Demo Experience Banner */}
        <div
          role="note"
          aria-label="Demo Checkout Notice"
          className="mt-8 p-4 sm:p-5 rounded-2xl bg-[#FAF9F6] border border-[#211B18]/15 flex items-start gap-3 text-xs text-[#211B18]/80"
        >
          <Info className="w-4 h-4 text-[#765D4B] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong className="font-semibold text-[#171310]">
              Demo Experience Only:
            </strong>{' '}
            This checkout interface demonstrates client form validation and summary
            presentation. No payment details are collected, no shipping or tax charges
            are calculated, no inventory is reserved, and no real order is submitted.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <p className="font-serif text-2xl text-[#171310]">
              Your shopping bag is empty
            </p>
            <Link
              to="/collections"
              className="inline-block px-6 py-3 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs font-medium tracking-wider"
            >
              Browse Collections
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-8 items-start"
          >
            {/* Customer & Delivery Preference Form */}
            <div className="lg:col-span-7 space-y-8">
              <section className="p-6 md:p-8 rounded-2xl bg-[#FAF9F6] border border-[#211B18]/10 space-y-5">
                <h2 className="font-serif text-2xl font-medium text-[#171310]">
                  Client Details (Demo Input)
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2 space-y-1.5">
                    <label
                      htmlFor="fullName"
                      className="text-xs font-medium text-[#211B18]/80 block"
                    >
                      Full Name
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      value={form.fullName}
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      placeholder="Julian Mercer"
                      className="w-full h-11 px-4 rounded-xl bg-[#F5F1EA] border border-[#211B18]/15 text-sm focus:outline-none focus:border-[#211B18]"
                    />
                    {errors.fullName && (
                      <p id="fullName-error" className="text-xs text-[#8C2F2F]">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="email"
                      className="text-xs font-medium text-[#211B18]/80 block"
                    >
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={form.email}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="client@example.com"
                      className="w-full h-11 px-4 rounded-xl bg-[#F5F1EA] border border-[#211B18]/15 text-sm focus:outline-none focus:border-[#211B18]"
                    />
                    {errors.email && (
                      <p id="email-error" className="text-xs text-[#8C2F2F]">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="phone"
                      className="text-xs font-medium text-[#211B18]/80 block"
                    >
                      Phone Number
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      value={form.phone}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'phone-error' : undefined}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="+39 02 9475 1820"
                      className="w-full h-11 px-4 rounded-xl bg-[#F5F1EA] border border-[#211B18]/15 text-sm focus:outline-none focus:border-[#211B18]"
                    />
                    {errors.phone && (
                      <p id="phone-error" className="text-xs text-[#8C2F2F]">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>
              </section>

              <section className="p-6 md:p-8 rounded-2xl bg-[#FAF9F6] border border-[#211B18]/10 space-y-5">
                <h2 className="font-serif text-2xl font-medium text-[#171310]">
                  Delivery Address (Demo Input)
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2 space-y-1.5">
                    <label
                      htmlFor="address"
                      className="text-xs font-medium text-[#211B18]/80 block"
                    >
                      Street Address
                    </label>
                    <input
                      id="address"
                      type="text"
                      value={form.address}
                      aria-invalid={Boolean(errors.address)}
                      aria-describedby={errors.address ? 'address-error' : undefined}
                      onChange={(e) => updateField('address', e.target.value)}
                      placeholder="Via Brera 28, Suite 4"
                      className="w-full h-11 px-4 rounded-xl bg-[#F5F1EA] border border-[#211B18]/15 text-sm focus:outline-none focus:border-[#211B18]"
                    />
                    {errors.address && (
                      <p id="address-error" className="text-xs text-[#8C2F2F]">
                        {errors.address}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="city"
                      className="text-xs font-medium text-[#211B18]/80 block"
                    >
                      City
                    </label>
                    <input
                      id="city"
                      type="text"
                      value={form.city}
                      aria-invalid={Boolean(errors.city)}
                      aria-describedby={errors.city ? 'city-error' : undefined}
                      onChange={(e) => updateField('city', e.target.value)}
                      placeholder="Milan"
                      className="w-full h-11 px-4 rounded-xl bg-[#F5F1EA] border border-[#211B18]/15 text-sm focus:outline-none focus:border-[#211B18]"
                    />
                    {errors.city && (
                      <p id="city-error" className="text-xs text-[#8C2F2F]">
                        {errors.city}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="postalCode"
                      className="text-xs font-medium text-[#211B18]/80 block"
                    >
                      Postal Code
                    </label>
                    <input
                      id="postalCode"
                      type="text"
                      value={form.postalCode}
                      aria-invalid={Boolean(errors.postalCode)}
                      aria-describedby={errors.postalCode ? 'postalCode-error' : undefined}
                      onChange={(e) => updateField('postalCode', e.target.value)}
                      placeholder="20121"
                      className="w-full h-11 px-4 rounded-xl bg-[#F5F1EA] border border-[#211B18]/15 text-sm focus:outline-none focus:border-[#211B18]"
                    />
                    {errors.postalCode && (
                      <p id="postalCode-error" className="text-xs text-[#8C2F2F]">
                        {errors.postalCode}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2 space-y-1.5">
                    <label
                      htmlFor="country"
                      className="text-xs font-medium text-[#211B18]/80 block"
                    >
                      Country / Region
                    </label>
                    <input
                      id="country"
                      type="text"
                      value={form.country}
                      aria-invalid={Boolean(errors.country)}
                      aria-describedby={errors.country ? 'country-error' : undefined}
                      onChange={(e) => updateField('country', e.target.value)}
                      className="w-full h-11 px-4 rounded-xl bg-[#F5F1EA] border border-[#211B18]/15 text-sm focus:outline-none focus:border-[#211B18]"
                    />
                    {errors.country && (
                      <p id="country-error" className="text-xs text-[#8C2F2F]">
                        {errors.country}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2 space-y-1.5">
                    <label
                      htmlFor="notes"
                      className="text-xs font-medium text-[#211B18]/80 block"
                    >
                      Tailoring or Delivery Notes (Optional)
                    </label>
                    <input
                      id="notes"
                      type="text"
                      value={form.notes}
                      onChange={(e) => updateField('notes', e.target.value)}
                      placeholder="Concierge drop-off or sleeve note"
                      className="w-full h-11 px-4 rounded-xl bg-[#F5F1EA] border border-[#211B18]/15 text-sm focus:outline-none focus:border-[#211B18]"
                    />
                  </div>
                </div>

                {/* Delivery Preference (No fabricated fees) */}
                <fieldset className="pt-2 space-y-2.5">
                  <legend className="text-xs font-medium text-[#211B18]/80">
                    Delivery Preference (Demo Only)
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {DELIVERY_PREFERENCES.map((opt) => {
                      const active = form.shippingMethod === opt.id;
                      return (
                        <label
                          key={opt.id}
                          className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#211B18] ${
                            active
                              ? 'border-[#211B18] bg-[#F5F1EA]'
                              : 'border-[#211B18]/12 hover:border-[#211B18]/35'
                          }`}
                        >
                          <input
                            type="radio"
                            name="shippingMethod"
                            value={opt.id}
                            checked={active}
                            onChange={() => updateField('shippingMethod', opt.id)}
                            className="sr-only"
                          />
                          <span className="block text-xs font-semibold text-[#171310]">
                            {opt.label}
                          </span>
                          <span className="block text-[11px] text-[#765D4B] mt-0.5">
                            {opt.meta}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              </section>
            </div>

            {/* Order Summary Sidebar */}
            <aside className="lg:col-span-5 p-6 md:p-8 rounded-2xl bg-[#FAF9F6] border border-[#211B18]/10 space-y-6 lg:sticky lg:top-28">
              <div className="space-y-1">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#765D4B]">
                  Demo Summary
                </p>
                <h2 className="font-serif text-2xl font-medium text-[#171310]">
                  Selection Summary
                </h2>
              </div>

              <div className="space-y-4 max-h-[320px] overflow-y-auto pr-1">
                {items.map((item) => {
                  const product = PRODUCTS.find((p) => p.id === item.productId);
                  const variant = product
                    ? getProductVariant(product, item.variantId || item.colorName)
                    : undefined;
                  const thumbnailSrc = variant?.productImage ?? item.image ?? '';
                  return (
                    <div key={item.id} className="flex items-center gap-3.5">
                      <div className="w-14 h-16 rounded-xl bg-[#F5F1EA] overflow-hidden shrink-0">
                        <ProductImage
                          src={thumbnailSrc}
                          alt={`${item.name} in ${item.colorName}`}
                          silhouette={product?.silhouette ?? 'crew-tee'}
                          colorHex={item.colorHex}
                          position={variant?.imagePosition ?? product?.imagePosition}
                          scale={variant?.imageScale ?? product?.imageScale}
                          origin={variant?.imageOrigin ?? product?.imageOrigin}
                          sizes="64px"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#171310] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#211B18]/65">
                          Size {item.size} · {item.colorName} × {item.quantity}
                        </p>
                      </div>
                      <span className="text-sm font-medium tabular-nums text-[#171310]">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-[#211B18]/10 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#211B18]/70">Subtotal</span>
                  <span className="tabular-nums">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#211B18]/70">Shipping &amp; Taxes</span>
                  <span className="text-xs text-[#765D4B]">
                    Not calculated (Demo)
                  </span>
                </div>
                <div className="pt-3 border-t border-[#211B18]/10 flex justify-between items-baseline">
                  <span className="font-semibold text-[#171310]">
                    Demo Subtotal
                  </span>
                  <span className="text-xl font-semibold tabular-nums text-[#171310]">
                    {formatPrice(subtotal)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-12 rounded-full bg-[#211B18] text-[#FAF9F6] hover:bg-[#171310] text-xs font-semibold tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211B18]"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Generate Demo Receipt · {formatPrice(subtotal)}</span>
              </button>
            </aside>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
};
