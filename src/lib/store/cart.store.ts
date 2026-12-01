"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItem } from "@/types";

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  hasHydrated: boolean;
  
  // Actions
  addItem: (item: CartItem) => void;
  addItems: (items: CartItem[]) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  setHasHydrated: (state: boolean) => void;
  
  // Calculs
  getTotalItems: () => number;
  getSubtotalInCents: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      hasHydrated: false,

      addItem: (newItem: CartItem) => {
        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) => item.variantId === newItem.variantId
          );

          if (existingIndex > -1) {
            const currentItem = state.items[existingIndex];
            const updatedItems = [...state.items];
            // Plafonnement strict au stock disponible
            const newQuantity = Math.min(
              currentItem.quantity + newItem.quantity,
              newItem.stockAvailable
            );

            updatedItems[existingIndex] = {
              ...currentItem,
              quantity: newQuantity,
              stockAvailable: newItem.stockAvailable,
            };

            return { items: updatedItems, isOpen: true };
          }

          // Nouvel article dans le panier
          const clampedQuantity = Math.min(
            newItem.quantity,
            newItem.stockAvailable
          );

          return {
            items: [...state.items, { ...newItem, quantity: clampedQuantity }],
            isOpen: true,
          };
        });
      },

      addItems: (newItems: CartItem[]) => {
        set((state) => {
          let updatedItems = [...state.items];
          for (const newItem of newItems) {
            const existingIndex = updatedItems.findIndex(
              (item) => item.variantId === newItem.variantId
            );

            if (existingIndex > -1) {
              const currentItem = updatedItems[existingIndex];
              const newQuantity = Math.min(
                currentItem.quantity + newItem.quantity,
                newItem.stockAvailable
              );
              updatedItems[existingIndex] = {
                ...currentItem,
                quantity: newQuantity,
                stockAvailable: newItem.stockAvailable,
              };
            } else {
              const clampedQuantity = Math.min(
                newItem.quantity,
                newItem.stockAvailable
              );
              if (clampedQuantity > 0) {
                updatedItems.push({
                  ...newItem,
                  quantity: clampedQuantity,
                });
              }
            }
          }
          return { items: updatedItems, isOpen: true };
        });
      },

      removeItem: (variantId: string) => {
        set((state) => ({
          items: state.items.filter((item) => item.variantId !== variantId),
        }));
      },

      updateQuantity: (variantId: string, quantity: number) => {
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter((item) => item.variantId !== variantId),
            };
          }

          return {
            items: state.items.map((item) => {
              if (item.variantId === variantId) {
                const safeQty = Math.min(quantity, item.stockAvailable);
                return { ...item, quantity: safeQty };
              }
              return item;
            }),
          };
        });
      },

      clearCart: () => {
        set({ items: [] });
      },

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
      setHasHydrated: (hasHydrated: boolean) => set({ hasHydrated }),

      getTotalItems: () => {
        const { items } = get();
        return items.reduce((total, item) => total + item.quantity, 0);
      },

      getSubtotalInCents: () => {
        const { items } = get();
        return items.reduce(
          (total, item) => total + item.priceInCents * item.quantity,
          0
        );
      },
    }),
    {
      name: "atelier-senior-cart",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
