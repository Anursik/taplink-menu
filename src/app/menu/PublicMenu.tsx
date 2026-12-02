"use client";

import { useEffect, useRef } from "react";
import { useStoreCart, useVisitorLang } from "@/components/menu/hooks";
import { MenuSkeleton } from "@/components/menu/MenuSkeleton";
import { MenuView } from "@/components/menu/MenuView";
import { placeOrder, trackMenuView, trackProductView } from "@/lib/actions";
import { useDemoState } from "@/lib/store";

const VIEW_SESSION_KEY = "taplink-menu:view-tracked";

export function PublicMenu() {
  const state = useDemoState();
  const cart = useStoreCart(state);
  const [lang, setLang] = useVisitorLang(state?.restaurant.language, true);
  const tracked = useRef(false);

  // Count one menu view per browser session.
  useEffect(() => {
    if (!state || tracked.current) return;
    tracked.current = true;
    try {
      if (window.sessionStorage.getItem(VIEW_SESSION_KEY)) return;
      window.sessionStorage.setItem(VIEW_SESSION_KEY, "1");
    } catch {
      /* private mode — still count */
    }
    trackMenuView();
  }, [state]);

  useEffect(() => {
    document.documentElement.lang = lang === "kz" ? "kk" : lang;
  }, [lang]);

  if (!state) return <MenuSkeleton />;

  const activeOrder = state.lastOrderId ? (state.orders.find((o) => o.id === state.lastOrderId) ?? null) : null;

  return (
    <MenuView
      mode="live"
      restaurant={state.restaurant}
      categories={state.categories}
      products={state.products}
      cart={cart}
      lang={lang}
      onLangChange={setLang}
      onCheckout={placeOrder}
      onProductOpen={trackProductView}
      activeOrder={activeOrder}
    />
  );
}
