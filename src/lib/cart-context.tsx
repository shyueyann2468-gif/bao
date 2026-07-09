"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { MENU, MenuItem } from "@/data/menu";

export type CartLine = {
  id: string;
  quantity: number;
};

type CartContextValue = {
  lines: CartLine[];
  addItem: (id: string, quantity?: number) => void;
  removeItem: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  clear: () => void;
  itemCount: number;
  subtotal: number;
  itemsWithDetails: { item: MenuItem; quantity: number; lineTotal: number }[];
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "bao-house-cart";
const EMPTY_LINES: CartLine[] = [];

type Listener = () => void;

function createCartStore() {
  let lines: CartLine[] = EMPTY_LINES;
  let listeners: Listener[] = [];
  let loadedFromStorage = false;

  function loadOnce() {
    if (loadedFromStorage || typeof window === "undefined") return;
    loadedFromStorage = true;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) lines = JSON.parse(raw);
    } catch {
      // ignore corrupt storage
    }
  }

  function persist() {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }

  function setLines(next: CartLine[]) {
    lines = next;
    persist();
    for (const listener of listeners) listener();
  }

  return {
    subscribe(listener: Listener) {
      listeners.push(listener);
      return () => {
        listeners = listeners.filter((l) => l !== listener);
      };
    },
    getSnapshot() {
      loadOnce();
      return lines;
    },
    getServerSnapshot() {
      return EMPTY_LINES;
    },
    setLines,
    getLines() {
      return lines;
    },
  };
}

const cartStore = createCartStore();

export function CartProvider({ children }: { children: React.ReactNode }) {
  const lines = useSyncExternalStore(
    cartStore.subscribe,
    cartStore.getSnapshot,
    cartStore.getServerSnapshot
  );

  const addItem = useCallback((id: string, quantity = 1) => {
    const current = cartStore.getLines();
    const existing = current.find((l) => l.id === id);
    const next = existing
      ? current.map((l) => (l.id === id ? { ...l, quantity: l.quantity + quantity } : l))
      : [...current, { id, quantity }];
    cartStore.setLines(next);
  }, []);

  const removeItem = useCallback((id: string) => {
    cartStore.setLines(cartStore.getLines().filter((l) => l.id !== id));
  }, []);

  const setQuantity = useCallback((id: string, quantity: number) => {
    const current = cartStore.getLines();
    if (quantity <= 0) {
      cartStore.setLines(current.filter((l) => l.id !== id));
      return;
    }
    cartStore.setLines(current.map((l) => (l.id === id ? { ...l, quantity } : l)));
  }, []);

  const clear = useCallback(() => cartStore.setLines([]), []);

  const itemsWithDetails = useMemo(
    () =>
      lines
        .map((line) => {
          const item = MENU.find((m) => m.id === line.id);
          if (!item) return null;
          return {
            item,
            quantity: line.quantity,
            lineTotal: item.price * line.quantity,
          };
        })
        .filter((x): x is { item: MenuItem; quantity: number; lineTotal: number } => x !== null),
    [lines]
  );

  const itemCount = useMemo(
    () => lines.reduce((sum, l) => sum + l.quantity, 0),
    [lines]
  );

  const subtotal = useMemo(
    () => itemsWithDetails.reduce((sum, l) => sum + l.lineTotal, 0),
    [itemsWithDetails]
  );

  const value: CartContextValue = {
    lines,
    addItem,
    removeItem,
    setQuantity,
    clear,
    itemCount,
    subtotal,
    itemsWithDetails,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
