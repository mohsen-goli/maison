import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import { getProductVariant } from '../data/products';
import type { CartItem } from '../types/cart';
import type { GarmentSize, Product } from '../types/product';

const MAX_CART_QUANTITY = 10;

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

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
  lastOrderNumber: string | null;
  hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (
    product: Product,
    size: GarmentSize,
    colorName: string,
    colorHex: string,
    quantity?: number
  ) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  setLastOrderNumber: (orderNumber: string) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,
      lastOrderNumber: null,
      hasHydrated: false,
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      toggleDrawer: () => set((s) => ({ isDrawerOpen: !s.isDrawerOpen })),
      addItem: (product, size, colorName, colorHex, quantity = 1) => {
        const safeQuantity = Number.isFinite(quantity)
          ? Math.min(MAX_CART_QUANTITY, Math.max(1, Math.floor(quantity)))
          : 1;
        const variant = getProductVariant(product, colorName);
        const key = `${product.id}__${size}__${variant.id}`;
        const existing = get().items.find((item) => item.id === key);
        if (existing) {
          set({
            items: get().items.map((item) =>
              item.id === key
                ? { ...item, quantity: Math.min(MAX_CART_QUANTITY, item.quantity + safeQuantity) }
                : item
            ),
            isDrawerOpen: true,
          });
        } else {
          const newItem: CartItem = {
            id: key,
            productId: product.id,
            slug: product.slug,
            category: product.category,
            variantId: variant.id,
            name: product.name,
            price: product.price,
            size,
            colorName: variant.name || colorName,
            colorHex: variant.hex || colorHex,
            quantity: safeQuantity,
            image: variant.productImage,
          };
          set({
            items: [...get().items, newItem],
            isDrawerOpen: true,
          });
        }
      },
      removeItem: (id) =>
        set({
          items: get().items.filter((item) => item.id !== id),
        }),
      updateQuantity: (id, quantity) => {
        if (!Number.isFinite(quantity) || quantity <= 0) {
          set({ items: get().items.filter((item) => item.id !== id) });
          return;
        }
        const safeQuantity = Math.min(MAX_CART_QUANTITY, Math.floor(quantity));
        if (safeQuantity <= 0) {
          set({ items: get().items.filter((item) => item.id !== id) });
          return;
        }
        set({
          items: get().items.map((item) =>
            item.id === id ? { ...item, quantity: safeQuantity } : item
          ),
        });
      },
      clearCart: () => set({ items: [] }),
      setLastOrderNumber: (orderNumber) => set({ lastOrderNumber: orderNumber }),
    }),
    {
      name: 'maison-cart-storage',
      storage: createJSONStorage(() => safeStorage),
      skipHydration: true,
      partialize: (state) => ({
        items: state.items,
        lastOrderNumber: state.lastOrderNumber,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export function selectCartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function selectCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
