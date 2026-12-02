"use client";

import { useCallback, useMemo, useState } from "react";
import { addToCart, clearCart, setCartQuantity } from "@/lib/actions";
import type { CartItem, DemoState, Lang } from "@/lib/types";
import type { CartApi } from "./MenuView";

/** In-memory cart for previews (landing page, design editor) — never touches real data. */
export function usePreviewCart(): CartApi {
  const [items, setItems] = useState<CartItem[]>([]);
  const add = useCallback((productId: string, qty: number) => {
    setItems((prev) => {
      const ex = prev.find((i) => i.productId === productId);
      return ex ? prev.map((i) => (i.productId === productId ? { ...i, quantity: i.quantity + qty } : i)) : [...prev, { productId, quantity: qty }];
    });
  }, []);
  const setQty = useCallback((productId: string, qty: number) => {
    setItems((prev) => (qty <= 0 ? prev.filter((i) => i.productId !== productId) : prev.map((i) => (i.productId === productId ? { ...i, quantity: qty } : i))));
  }, []);
  const clear = useCallback(() => setItems([]), []);
  return useMemo(() => ({ items, add, setQty, clear }), [items, add, setQty, clear]);
}

/** Cart persisted in the shared store (public menu). */
export function useStoreCart(state: DemoState | null): CartApi {
  return useMemo(
    () => ({ items: state?.cart ?? [], add: addToCart, setQty: setCartQuantity, clear: clearCart }),
    [state?.cart],
  );
}

const LANG_KEY = "taplink-menu:visitor-lang";

/** Visitor language: explicit choice (remembered) or the restaurant default. */
export function useVisitorLang(defaultLang: Lang | undefined, remember: boolean): [Lang, (l: Lang) => void] {
  const [chosen, setChosen] = useState<Lang | null>(() => {
    if (!remember || typeof window === "undefined") return null;
    try {
      const v = window.localStorage.getItem(LANG_KEY);
      return v === "ru" || v === "kz" || v === "en" ? v : null;
    } catch {
      return null;
    }
  });
  const set = useCallback(
    (l: Lang) => {
      setChosen(l);
      if (!remember) return;
      try {
        window.localStorage.setItem(LANG_KEY, l);
      } catch {
        /* ignore */
      }
    },
    [remember],
  );
  return [chosen ?? defaultLang ?? "ru", set];
}
