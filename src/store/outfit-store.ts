import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { getProductById, getProductVariant, PRODUCTS } from '../data/products';
import type {
  AccessorySlot,
  GarmentSize,
  Product,
  ShowroomCategory,
} from '../types/product';

const memoryFallback = new Map<string, string>();

const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      return window.localStorage.getItem(name);
    } catch {
      return memoryFallback.get(name) ?? null;
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      memoryFallback.set(name, value);
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      memoryFallback.delete(name);
    }
  },
};

export interface OutfitSlotSelection {
  productId: string;
  variantId: string;
  colorName: string;
  colorHex: string;
  size: GarmentSize;
}

interface OutfitState {
  activeCategory: ShowroomCategory;
  lastChangedCategory: ShowroomCategory;
  top: OutfitSlotSelection;
  bottom: OutfitSlotSelection;
  outerwear: OutfitSlotSelection | null;
  lastOuterwear: OutfitSlotSelection;
  footwear: OutfitSlotSelection;
  accessoryFocusProductId: string;
  accessories: Partial<Record<AccessorySlot, OutfitSlotSelection>>;
  selectedColorByProduct: Record<string, string>;
  selectedSizeByProduct: Record<string, GarmentSize>;

  setActiveCategory: (category: ShowroomCategory) => void;
  selectProduct: (category: ShowroomCategory, product: Product) => void;
  removeOuterwear: () => void;
  toggleAccessory: (product: Product, forceWear?: boolean) => void;
  setSlotColor: (
    category: ShowroomCategory,
    colorName: string,
    colorHex: string,
    productIdOverride?: string
  ) => void;
  setSlotSize: (category: ShowroomCategory, size: GarmentSize) => void;
  syncFromProduct: (product: Product) => void;
}

function createInitialSlot(
  productId: string,
  fallbackSize: GarmentSize,
  preferredVariantIndex = 0
): OutfitSlotSelection {
  const product = getProductById(productId) ?? PRODUCTS[0];
  const variant = product.variants[preferredVariantIndex] ?? product.variants[0];
  const size = product.availableSizes.includes(fallbackSize)
    ? fallbackSize
    : product.availableSizes[0];
  return {
    productId: product.id,
    variantId: variant.id,
    colorName: variant.name,
    colorHex: variant.hex,
    size,
  };
}

export function resolveShowroomCategoryForProduct(
  product: Product
): ShowroomCategory {
  if (product.showroomCategory) return product.showroomCategory;
  if (product.category === 'Trousers') return 'Bottoms';
  if (
    product.category === 'Jackets' ||
    product.category === 'Coats' ||
    product.category === 'Sweatshirts' ||
    product.category === 'Hoodies'
  ) {
    return 'Outerwear';
  }
  if (product.category === 'Footwear') return 'Footwear';
  if (product.category === 'Accessories') return 'Accessories';
  return 'Tops';
}

export const useOutfitStore = create<OutfitState>()(
  persist(
    (set, get) => ({
      activeCategory: 'Tops',
      lastChangedCategory: 'Tops',
      top: createInitialSlot('maison-01', 'M', 0), // Essential T-Shirt · Alabaster
      bottom: createInitialSlot('maison-13', 'M', 0), // Relaxed Fit Trousers · Obsidian Black
      outerwear: null,
      lastOuterwear: createInitialSlot('maison-05', 'M'), // Tailored Wool Jacket · Noir Black
      footwear: createInitialSlot('maison-16', '42'),
      accessoryFocusProductId: 'maison-11',
      accessories: {},
      selectedColorByProduct: {},
      selectedSizeByProduct: {},

      setActiveCategory: (activeCategory) => set({ activeCategory }),

      selectProduct: (category, product) => {
        const state = get();
        const savedColorName = state.selectedColorByProduct[product.id];
        const variant = getProductVariant(product, savedColorName);
        const savedSize = state.selectedSizeByProduct[product.id];
        const defaultSize =
          savedSize && product.availableSizes.includes(savedSize)
            ? savedSize
            : product.availableSizes.includes('M')
              ? 'M'
              : product.availableSizes.includes('42')
                ? '42'
                : product.availableSizes[0];

        const nextSlot: OutfitSlotSelection = {
          productId: product.id,
          variantId: variant.id,
          colorName: variant.name,
          colorHex: variant.hex,
          size: defaultSize,
        };

        if (category === 'Tops') {
          set({
            top: nextSlot,
            outerwear: null,
            lastChangedCategory: 'Tops',
          });
        } else if (category === 'Bottoms') {
          set({
            bottom: nextSlot,
            lastChangedCategory: 'Bottoms',
          });
        } else if (category === 'Outerwear') {
          set({
            outerwear: nextSlot,
            lastOuterwear: nextSlot,
            lastChangedCategory: 'Outerwear',
          });
        } else if (category === 'Footwear') {
          // Ordinary product variant selection only: never alters the model image
          set({
            footwear: nextSlot,
          });
        } else {
          const slotKey: AccessorySlot = product.accessorySlot ?? 'belt';
          set({
            accessoryFocusProductId: product.id,
            accessories: {
              ...state.accessories,
              [slotKey]: nextSlot,
            },
            lastChangedCategory: 'Accessories',
          });
        }
      },

      removeOuterwear: () =>
        set({
          outerwear: null,
          lastChangedCategory: 'Tops',
        }),

      toggleAccessory: (product, forceWear) => {
        const state = get();
        const slotKey: AccessorySlot = product.accessorySlot ?? 'belt';
        const currentlyWorn = state.accessories[slotKey];
        const isSameProductWorn = currentlyWorn?.productId === product.id;

        if (!forceWear && isSameProductWorn) {
          const nextAccessories = { ...state.accessories };
          delete nextAccessories[slotKey];
          set({
            accessories: nextAccessories,
            lastChangedCategory: 'Accessories',
          });
          return;
        }

        const savedColorName = state.selectedColorByProduct[product.id];
        const variant = getProductVariant(product, savedColorName);
        const savedSize = state.selectedSizeByProduct[product.id];
        const defaultSize =
          savedSize && product.availableSizes.includes(savedSize)
            ? savedSize
            : product.availableSizes.includes('M')
              ? 'M'
              : product.availableSizes[0];

        set({
          accessoryFocusProductId: product.id,
          accessories: {
            ...state.accessories,
            [slotKey]: {
              productId: product.id,
              variantId: variant.id,
              colorName: variant.name,
              colorHex: variant.hex,
              size: defaultSize,
            },
          },
          lastChangedCategory: 'Accessories',
        });
      },

      setSlotColor: (category, colorName, colorHex, productIdOverride) => {
        const state = get();

        if (category === 'Tops') {
          const product = getProductById(productIdOverride ?? state.top.productId);
          const variant = product ? getProductVariant(product, colorName) : null;
          set({
            top: {
              ...state.top,
              variantId: variant?.id ?? state.top.variantId,
              colorName,
              colorHex,
            },
            outerwear: null,
            selectedColorByProduct: {
              ...state.selectedColorByProduct,
              [state.top.productId]: colorName,
            },
            lastChangedCategory: 'Tops',
          });
        } else if (category === 'Bottoms') {
          const product = getProductById(productIdOverride ?? state.bottom.productId);
          const variant = product ? getProductVariant(product, colorName) : null;
          set({
            bottom: {
              ...state.bottom,
              variantId: variant?.id ?? state.bottom.variantId,
              colorName,
              colorHex,
            },
            selectedColorByProduct: {
              ...state.selectedColorByProduct,
              [state.bottom.productId]: colorName,
            },
            lastChangedCategory: 'Bottoms',
          });
        } else if (category === 'Outerwear') {
          const baseOuter = state.outerwear ?? state.lastOuterwear;
          const product = getProductById(productIdOverride ?? baseOuter.productId);
          const variant = product ? getProductVariant(product, colorName) : null;
          const updated: OutfitSlotSelection = {
            ...baseOuter,
            variantId: variant?.id ?? baseOuter.variantId,
            colorName,
            colorHex,
          };
          set({
            outerwear: updated,
            lastOuterwear: updated,
            selectedColorByProduct: {
              ...state.selectedColorByProduct,
              [baseOuter.productId]: colorName,
            },
            lastChangedCategory: 'Outerwear',
          });
        } else if (category === 'Footwear') {
          // Ordinary footwear variant selection only: never alters model look
          const product = getProductById(productIdOverride ?? state.footwear.productId);
          const variant = product ? getProductVariant(product, colorName) : null;
          set({
            footwear: {
              ...state.footwear,
              variantId: variant?.id ?? state.footwear.variantId,
              colorName,
              colorHex,
            },
            selectedColorByProduct: {
              ...state.selectedColorByProduct,
              [state.footwear.productId]: colorName,
            },
          });
        } else {
          const targetId = productIdOverride ?? state.accessoryFocusProductId;
          const product = getProductById(targetId);
          const slotKey: AccessorySlot = product?.accessorySlot ?? 'belt';
          const existing =
            state.accessories[slotKey] ?? createInitialSlot(targetId, 'M');
          const variant = product ? getProductVariant(product, colorName) : null;
          set({
            accessories: {
              ...state.accessories,
              [slotKey]: {
                ...existing,
                productId: targetId,
                variantId: variant?.id ?? existing.variantId,
                colorName,
                colorHex,
              },
            },
            selectedColorByProduct: {
              ...state.selectedColorByProduct,
              [targetId]: colorName,
            },
            lastChangedCategory: 'Accessories',
          });
        }
      },

      setSlotSize: (category, size) => {
        const state = get();

        if (category === 'Tops') {
          set({
            top: { ...state.top, size },
            selectedSizeByProduct: {
              ...state.selectedSizeByProduct,
              [state.top.productId]: size,
            },
          });
        } else if (category === 'Bottoms') {
          set({
            bottom: { ...state.bottom, size },
            selectedSizeByProduct: {
              ...state.selectedSizeByProduct,
              [state.bottom.productId]: size,
            },
          });
        } else if (category === 'Outerwear') {
          const baseOuter = state.outerwear ?? state.lastOuterwear;
          const updated = { ...baseOuter, size };
          set({
            outerwear: state.outerwear ? updated : null,
            lastOuterwear: updated,
            selectedSizeByProduct: {
              ...state.selectedSizeByProduct,
              [baseOuter.productId]: size,
            },
          });
        } else if (category === 'Footwear') {
          set({
            footwear: { ...state.footwear, size },
            selectedSizeByProduct: {
              ...state.selectedSizeByProduct,
              [state.footwear.productId]: size,
            },
          });
        } else {
          const targetId = state.accessoryFocusProductId;
          const product = getProductById(targetId);
          const slotKey: AccessorySlot = product?.accessorySlot ?? 'belt';
          const existing = state.accessories[slotKey];
          set({
            accessories: existing
              ? {
                  ...state.accessories,
                  [slotKey]: { ...existing, size },
                }
              : state.accessories,
            selectedSizeByProduct: {
              ...state.selectedSizeByProduct,
              [targetId]: size,
            },
          });
        }
      },

      syncFromProduct: (product) => {
        const category = resolveShowroomCategoryForProduct(product);
        set({ activeCategory: category });
        get().selectProduct(category, product);
      },
    }),
    {
      name: 'maison-outfit-storage-v4',
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        top: state.top,
        bottom: state.bottom,
        outerwear: state.outerwear,
        lastOuterwear: state.lastOuterwear,
        footwear: state.footwear,
        accessories: state.accessories,
        accessoryFocusProductId: state.accessoryFocusProductId,
        selectedColorByProduct: state.selectedColorByProduct,
        selectedSizeByProduct: state.selectedSizeByProduct,
      }),
    }
  )
);
