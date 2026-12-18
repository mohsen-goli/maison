import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import type { GarmentSize } from '../types/product';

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

interface WishlistState {
  ids: string[];
  preferredSize: GarmentSize;
  activeToolPanel: 'none' | 'favorites' | 'profile';
  toggleWishlist: (productId: string) => void;
  setPreferredSize: (size: GarmentSize) => void;
  setActiveToolPanel: (panel: 'none' | 'favorites' | 'profile') => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      preferredSize: 'M',
      activeToolPanel: 'none',
      toggleWishlist: (productId) => {
        const exists = get().ids.includes(productId);
        set({
          ids: exists
            ? get().ids.filter((id) => id !== productId)
            : [...get().ids, productId],
        });
      },
      setPreferredSize: (preferredSize) => set({ preferredSize }),
      setActiveToolPanel: (activeToolPanel) => set({ activeToolPanel }),
    }),
    {
      name: 'maison-wishlist-storage',
      storage: createJSONStorage(() => safeStorage),
      skipHydration: true,
      partialize: (state) => ({
        ids: state.ids,
        preferredSize: state.preferredSize,
      }),
    }
  )
);
