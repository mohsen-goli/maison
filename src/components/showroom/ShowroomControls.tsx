import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Compass, Heart, ShoppingBag, User } from 'lucide-react';
import { SHOWROOM_CATEGORIES } from '../../data/products';
import { formatPrice } from '../../lib/utils';
import { selectCartCount, useCartStore } from '../../store/cart-store';
import { useOutfitStore } from '../../store/outfit-store';
import { useWishlistStore } from '../../store/wishlist-store';
import type {
  GarmentSize,
  Product,
  ProductColorVariant,
  ShowroomCategory,
} from '../../types/product';
import { ProductImage } from '../products/ProductImage';
import { ColorSelector } from '../ui/ColorSelector';
import { SizeSelector } from '../ui/SizeSelector';

interface ShowroomControlsProps {
  activeProduct: Product;
  activeCategory: ShowroomCategory;
  selectedVariant: ProductColorVariant;
  selectedSize: GarmentSize;
  beltVisibleOnModel: boolean;
  onCategoryChange: (category: ShowroomCategory) => void;
  onColorChange: (variant: ProductColorVariant) => void;
  onSizeChange: (size: GarmentSize) => void;
  reducedMotion: boolean;
  onExploreClick: () => void;
}

export const ShowroomControls: React.FC<ShowroomControlsProps> = ({
  activeProduct,
  activeCategory,
  selectedVariant,
  selectedSize,
  beltVisibleOnModel,
  onCategoryChange,
  onColorChange,
  onSizeChange,
  reducedMotion,
  onExploreClick,
}) => {
  const [justAdded, setJustAdded] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const cartItems = useCartStore((s) => s.items);
  const cartCount = selectCartCount(cartItems);

  const activeToolPanel = useWishlistStore((s) => s.activeToolPanel);
  const setActiveToolPanel = useWishlistStore((s) => s.setActiveToolPanel);
  const wishlistIds = useWishlistStore((s) => s.ids);

  const topSlot = useOutfitStore((s) => s.top);
  const bottomSlot = useOutfitStore((s) => s.bottom);
  const outerwearSlot = useOutfitStore((s) => s.outerwear);
  const footwearSlot = useOutfitStore((s) => s.footwear);
  const accessories = useOutfitStore((s) => s.accessories);
  const selectProduct = useOutfitStore((s) => s.selectProduct);
  const removeOuterwear = useOutfitStore((s) => s.removeOuterwear);
  const toggleAccessory = useOutfitStore((s) => s.toggleAccessory);

  const wornAccessoriesList = Object.values(accessories).filter(Boolean);
  const activeAccessorySlot = activeProduct.accessorySlot;
  const isCurrentAccessoryWorn = Boolean(
    activeAccessorySlot &&
      accessories[activeAccessorySlot]?.productId === activeProduct.id
  );

  useEffect(() => {
    if (!justAdded) return;
    const id = window.setTimeout(() => setJustAdded(false), 1400);
    return () => window.clearTimeout(id);
  }, [justAdded]);

  const handleAddToBag = () => {
    addItem(
      activeProduct,
      selectedSize,
      selectedVariant.name,
      selectedVariant.hex,
      1
    );
    setJustAdded(true);
  };

  const rollTransition = reducedMotion
    ? { duration: 0.01 }
    : { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const };

  const thumbnailSrc = selectedVariant.productImage;

  const outfitSlotsSummary: Record<
    ShowroomCategory,
    { hex: string; detail: string }
  > = {
    Tops: {
      hex: topSlot.colorHex,
      detail: topSlot.colorName,
    },
    Bottoms: {
      hex: bottomSlot.colorHex,
      detail: bottomSlot.colorName,
    },
    Outerwear: {
      hex: outerwearSlot?.colorHex ?? '#524943',
      detail: outerwearSlot ? outerwearSlot.colorName : 'Optional',
    },
    Footwear: {
      hex: footwearSlot.colorHex,
      detail: footwearSlot.colorName,
    },
    Accessories: {
      hex: wornAccessoriesList[0]?.colorHex ?? '#C5A77D',
      detail:
        wornAccessoriesList.length > 0
          ? `${wornAccessoriesList.length} active`
          : 'Add piece',
    },
  };

  const showMissingColorNotice =
    (activeCategory === 'Tops' ||
      activeCategory === 'Bottoms' ||
      activeCategory === 'Outerwear') &&
    !selectedVariant.hasVerifiedModelImage;

  const showHiddenBeltNotice =
    activeCategory === 'Accessories' &&
    activeAccessorySlot === 'belt' &&
    isCurrentAccessoryWorn &&
    !beltVisibleOnModel;

  return (
    <>
      {/* Left Floating Tool Rail */}
      <aside
        aria-label="Showroom Quick Tools"
        className="absolute left-3 top-[74px] sm:top-[76px] md:top-1/2 md:-translate-y-1/2 md:left-6 z-30 flex flex-row md:flex-col items-center gap-2 md:gap-2.5"
      >
        <button
          type="button"
          onClick={onExploreClick}
          title="Explore Editorial"
          aria-label="Explore collection below"
          className="w-9 h-9 md:w-10 md:h-10 rounded-full maison-glass text-white/90 hover:bg-white hover:text-[#171310] flex items-center justify-center transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
        >
          <Compass className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={openDrawer}
          title="Shopping Bag"
          aria-label={`Open shopping bag (${cartCount} items)`}
          className="relative w-9 h-9 md:w-10 md:h-10 rounded-full maison-glass text-white/90 hover:bg-white hover:text-[#171310] flex items-center justify-center transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
        >
          <ShoppingBag className="w-4 h-4" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-white text-[#171310] text-[10px] font-bold tabular-nums flex items-center justify-center shadow">
              {cartCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() =>
            setActiveToolPanel(
              activeToolPanel === 'favorites' ? 'none' : 'favorites'
            )
          }
          title="Favorites"
          aria-label="Open saved favorites"
          aria-pressed={activeToolPanel === 'favorites'}
          className={`relative w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-white ${
            activeToolPanel === 'favorites'
              ? 'bg-white/90 text-[#171310] shadow-md'
              : 'maison-glass text-white/90 hover:bg-white hover:text-[#171310]'
          }`}
        >
          <Heart className="w-4 h-4" />
          {wishlistIds.length > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#C5A77D] text-[#171310] text-[10px] font-bold tabular-nums flex items-center justify-center">
              {wishlistIds.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() =>
            setActiveToolPanel(
              activeToolPanel === 'profile' ? 'none' : 'profile'
            )
          }
          title="Atelier Profile"
          aria-label="Open atelier client profile"
          aria-pressed={activeToolPanel === 'profile'}
          className={`w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-white ${
            activeToolPanel === 'profile'
              ? 'bg-white/90 text-[#171310] shadow-md'
              : 'maison-glass text-white/90 hover:bg-white hover:text-[#171310]'
          }`}
        >
          <User className="w-4 h-4" />
        </button>
      </aside>

      {/* Bottom Center 5-Category Outfit Switcher + Floating Shopping Card */}
      <motion.section
        aria-label="Selected Garment & Complete Outfit Controls"
        initial={reducedMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
        className="absolute bottom-2.5 md:bottom-5 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2"
        style={{ width: 'min(920px, calc(100vw - 12px))' }}
      >
        {/* 5 Categories: Tops / Bottoms / Outerwear / Footwear / Accessories */}
        <div
          role="tablist"
          aria-label="Outfit garment category"
          className="maison-glass rounded-full p-0.5 sm:p-1 inline-flex items-center justify-center gap-0.5 sm:gap-1 max-w-full"
        >
          {SHOWROOM_CATEGORIES.map((category) => {
            const slot = outfitSlotsSummary[category];
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCategoryChange(category)}
                className={`px-[5px] sm:px-3.5 py-1.5 rounded-full text-[10px] sm:text-xs font-medium tracking-normal sm:tracking-wide inline-flex items-center gap-1 sm:gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#171310] shadow-sm font-semibold'
                    : 'text-white/90 hover:text-white hover:bg-white/12'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 sm:w-2.5 sm:h-2.5 rounded-full border border-black/20 shrink-0"
                  style={{ backgroundColor: slot.hex }}
                />
                <span>{category}</span>
                <span
                  className={`hidden xl:inline text-[10px] truncate max-w-[74px] ${
                    active ? 'text-[#211B18]/65' : 'text-white/70'
                  }`}
                >
                  · {slot.detail}
                </span>
              </button>
            );
          })}
        </div>

        {/* Main Floating Product Shopping Panel */}
        <div className="w-full max-w-[760px] mx-auto maison-glass rounded-[22px] md:rounded-[26px] p-2.5 sm:p-3 md:p-4 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3.5">
            {/* Left cluster: thumbnail + rolling name, price & active color + mobile Add button */}
            <div className="flex items-center justify-between gap-2.5 sm:gap-3 min-w-0">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <Link
                  to={`/product/${activeProduct.slug}`}
                  aria-label={`View details for ${activeProduct.name}`}
                  className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-white/18 border border-white/35 flex items-center justify-center shrink-0 overflow-hidden hover:bg-white/25 transition-colors focus-visible:outline-2 focus-visible:outline-white"
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${activeProduct.id}-${selectedVariant.id}`}
                      initial={reducedMotion ? false : { opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reducedMotion ? undefined : { opacity: 0, scale: 0.95 }}
                      transition={
                        reducedMotion
                          ? { duration: 0.01 }
                          : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
                      }
                      className="w-full h-full"
                    >
                      <ProductImage
                        src={thumbnailSrc}
                        alt={`${activeProduct.name} in ${selectedVariant.name}`}
                        silhouette={activeProduct.silhouette}
                        colorHex={selectedVariant.hex}
                        position={selectedVariant.imagePosition ?? activeProduct.imagePosition}
                        scale={selectedVariant.imageScale ?? activeProduct.imageScale}
                        origin={selectedVariant.imageOrigin ?? activeProduct.imageOrigin}
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                  </AnimatePresence>
                </Link>

                <div className="min-w-0 space-y-0.5">
                  <div className="overflow-x-hidden min-h-[1.35rem] sm:min-h-[1.6rem]">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeProduct.name}
                        initial={reducedMotion ? false : { y: 14, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={reducedMotion ? undefined : { y: -14, opacity: 0 }}
                        transition={rollTransition}
                      >
                        <Link
                          to={`/product/${activeProduct.slug}`}
                          className="text-sm md:text-base font-semibold leading-snug tracking-tight text-white hover:underline block truncate"
                          style={{ textShadow: '0 1px 6px rgba(23,19,16,0.45)' }}
                        >
                          {activeProduct.name}
                        </Link>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="overflow-x-hidden min-h-[1.25rem]">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={`${activeProduct.id}-price`}
                          initial={reducedMotion ? false : { y: 12, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={reducedMotion ? undefined : { y: -12, opacity: 0 }}
                          transition={rollTransition}
                          className="text-xs md:text-sm font-medium leading-snug tabular-nums text-white/95 block"
                        >
                          {formatPrice(activeProduct.price)}
                        </motion.span>
                      </AnimatePresence>
                    </div>

                    <span className="text-white/40 text-xs" aria-hidden="true">
                      ·
                    </span>

                    <div className="overflow-x-hidden min-h-[1.25rem]">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={`${activeProduct.id}-${selectedVariant.id}`}
                          initial={reducedMotion ? false : { y: 12, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={reducedMotion ? undefined : { y: -12, opacity: 0 }}
                          transition={rollTransition}
                          className="text-xs leading-snug text-white/90 block truncate max-w-[125px] sm:max-w-[140px]"
                        >
                          {selectedVariant.name}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </div>

              {/* Compact Add button on narrow mobile screens (< sm) */}
              <button
                type="button"
                onClick={handleAddToBag}
                className="sm:hidden h-9 px-3.5 rounded-full bg-white text-[#171310] hover:bg-[#F5F1EA] active:scale-[0.98] text-xs font-semibold tracking-wide inline-flex items-center gap-1.5 shadow-md transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                {justAdded ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Added
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Add
                  </>
                )}
              </button>
            </div>

            {/* Right cluster: Size selector, Color dots, Desktop Add to Bag */}
            <div className="flex items-center justify-between sm:justify-end gap-2.5 sm:gap-3">
              <div className="flex items-center justify-between sm:justify-start w-full sm:w-auto gap-3">
                <div className="flex items-center sm:flex-col sm:items-start gap-2 sm:gap-1">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-white/75 leading-none">
                    Size
                  </span>
                  <SizeSelector
                    sizes={activeProduct.availableSizes}
                    selected={selectedSize}
                    onSelect={onSizeChange}
                    variant="glass"
                  />
                </div>

                <div className="flex items-center sm:flex-col sm:items-start gap-2 sm:gap-1.5 pl-1">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-white/75 leading-none hidden sm:inline">
                    Color
                  </span>
                  <ColorSelector
                    colors={activeProduct.variants}
                    selectedColorName={selectedVariant.name}
                    onSelect={(color) => {
                      const matched =
                        activeProduct.variants.find((v) => v.name === color.name) ??
                        activeProduct.variants[0];
                      onColorChange(matched);
                    }}
                    ringColor="glass"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddToBag}
                className="hidden sm:inline-flex h-10 px-5 rounded-full bg-white text-[#171310] hover:bg-[#F5F1EA] active:scale-[0.98] text-xs font-semibold tracking-wider items-center gap-1.5 shadow-md transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {justAdded ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Added
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Add to Bag
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Clean Contextual Bar (Outerwear wear/remove, Accessory toggle, or missing shade disclosure) */}
          {(showMissingColorNotice ||
            showHiddenBeltNotice ||
            activeCategory === 'Outerwear' ||
            activeCategory === 'Accessories') && (
            <div className="mt-2.5 pt-2 border-t border-white/15 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-[11px] text-white/80">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {showMissingColorNotice && (
                  <span>
                    {selectedVariant.name} swatch selected · Studio model photo not available for this shade
                  </span>
                )}
                {showHiddenBeltNotice && (
                  <span>
                    Belt is tucked beneath untucked knitwear · Switch to a shirt or tee to display buckle
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 ml-auto">
                {activeCategory === 'Outerwear' && (
                  <button
                    type="button"
                    onClick={() =>
                      outerwearSlot !== null
                        ? removeOuterwear()
                        : selectProduct('Outerwear', activeProduct)
                    }
                    className="underline underline-offset-2 text-white/90 hover:text-white cursor-pointer"
                  >
                    {outerwearSlot !== null
                      ? `Take Off ${activeProduct.name}`
                      : `Wear ${activeProduct.name} on Model`}
                  </button>
                )}

                {activeCategory === 'Accessories' && activeAccessorySlot && (
                  <button
                    type="button"
                    onClick={() => toggleAccessory(activeProduct)}
                    className="underline underline-offset-2 text-[#E8D5B5] hover:text-white cursor-pointer"
                  >
                    {isCurrentAccessoryWorn
                      ? `Remove ${activeProduct.name} from Model`
                      : `Wear ${activeProduct.name} on Model`}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </motion.section>
    </>
  );
};
