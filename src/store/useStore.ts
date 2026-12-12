import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CurrencyCode = "INR" | "USD" | "GBP" | "EUR" | "AED";

export const CURRENCY_CONFIG: Record<
  CurrencyCode,
  { symbol: string; rate: number; label: string }
> = {
  INR: { symbol: "₹", rate: 1, label: "INR (₹)" },
  USD: { symbol: "$", rate: 0.012, label: "USD ($)" },
  GBP: { symbol: "£", rate: 0.0095, label: "GBP (£)" },
  EUR: { symbol: "€", rate: 0.011, label: "EUR (€)" },
  AED: { symbol: "AED ", rate: 0.044, label: "AED" },
};

export function formatPrice(inrAmount: number, currency: CurrencyCode): string {
  const num = Number(inrAmount) || 0;
  const { symbol, rate } = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.INR;

  if (currency === "INR") {
    return `${symbol}${Math.round(num).toLocaleString("en-IN")}`;
  }

  const converted = num * rate;
  return `${symbol}${converted.toFixed(2)}`;
}

interface TrovellaStore {
  cart: any[];
  wishlist: number[];
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  addToCart: (product: any) => { ok: boolean; message?: string };
  updateQuantity: (id: number, delta: number, maxStock?: number) => { ok: boolean; message?: string };
  removeFromCart: (id: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: number) => void;
}

export const useStore = create<TrovellaStore>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      currency: "INR",

      setCurrency: (currency) => set({ currency }),

      addToCart: (product) => {
        const currentStock = Number(
          product.stock ?? (product.is_in_stock !== false ? 10 : 0)
        );

        if (product.is_in_stock === false || currentStock <= 0) {
          return {
            ok: false,
            message: "Sorry, this jewellery piece is currently Out of Stock.",
          };
        }

        const existing = get().cart.find((item) => item.id === product.id);
        if (existing) {
          if (existing.quantity >= currentStock) {
            return {
              ok: false,
              message: `Only ${currentStock} items available in stock!`,
            };
          }
          set({
            cart: get().cart.map((item) =>
              item.id === product.id
                ? { ...item, quantity: item.quantity + 1 }
                : item
            ),
          });
          return { ok: true };
        }

        set({ cart: [...get().cart, { ...product, quantity: 1 }] });
        return { ok: true };
      },

      updateQuantity: (id, delta, maxStock = 10) => {
        const target = get().cart.find((item) => item.id === id);
        if (!target) return { ok: true };

        const newQty = target.quantity + delta;
        if (delta > 0 && newQty > maxStock) {
          return {
            ok: false,
            message: `Only ${maxStock} items available in stock!`,
          };
        }

        if (newQty <= 0) {
          set({ cart: get().cart.filter((item) => item.id !== id) });
        } else {
          set({
            cart: get().cart.map((item) =>
              item.id === id ? { ...item, quantity: newQty } : item
            ),
          });
        }
        return { ok: true };
      },

      removeFromCart: (id) =>
        set({ cart: get().cart.filter((item) => item.id !== id) }),

      clearCart: () => set({ cart: [] }),

      toggleWishlist: (productId) => {
        const current = get().wishlist;
        if (current.includes(productId)) {
          set({ wishlist: current.filter((id) => id !== productId) });
        } else {
          set({ wishlist: [...current, productId] });
        }
      },
    }),
    {
      name: "trovella-store-v1",
    }
  )
);
