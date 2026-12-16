"use client";

import { AtSign, ChevronRight, Clock, MapPin, Phone, Search, ShoppingBag, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { LANGS, ORDER_STATUS_LABELS, t } from "@/lib/i18n";
import { designToCssVars } from "@/lib/themes";
import type { CartItem, Category, Lang, Order, Product, Restaurant } from "@/lib/types";
import { asset, cn, formatPrice, tr } from "@/lib/utils";
import { withVariants } from "@/lib/variants";
import { CartSheet, type CheckoutInput } from "./CartSheet";
import { DishCard } from "./DishCard";
import { DishSheet } from "./DishSheet";
import { MenuImage } from "./MenuImage";

export interface CartApi {
  items: CartItem[];
  add: (productId: string, qty: number) => void;
  setQty: (productId: string, qty: number) => void;
  clear: () => void;
}

export interface MenuViewProps {
  restaurant: Restaurant;
  categories: Category[];
  products: Product[];
  /** "live" = real public page (viewport overlays), "preview" = inside a phone frame. */
  mode: "live" | "preview";
  cart: CartApi;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  /** Languages offered in the switcher (all by default). */
  langs?: Lang[];
  onCheckout?: (input: CheckoutInput) => Order;
  onProductOpen?: (productId: string) => void;
  /** Visitor's latest order with live status (live mode). */
  activeOrder?: Order | null;
  /** When set, orders are handed over as a WhatsApp message instead of the dashboard. */
  whatsappUrl?: (order: Order) => string;
}

export function MenuView({ restaurant, categories, products, mode, cart, lang, onLangChange, onCheckout, onProductOpen, activeOrder, langs, whatsappUrl }: MenuViewProps) {
  const contained = mode === "preview";
  const design = restaurant.design;
  const [activeCat, setActiveCat] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const visibleCategories = useMemo(
    () =>
      [...categories]
        .filter((c) => c.isVisible)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .filter((c) => products.some((p) => p.categoryId === c.id && p.isVisible)),
    [categories, products],
  );

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visibleCategories
      .filter((c) => activeCat === "all" || c.id === activeCat || q)
      .map((c) => ({
        category: c,
        items: products.filter((p) => {
          if (p.categoryId !== c.id || !p.isVisible) return false;
          if (!q) return true;
          const hay = [tr(p.name, lang), p.name.ru, tr(p.description, lang), tr(p.composition, lang)].join(" ").toLowerCase();
          return hay.includes(q);
        }),
      }))
      .filter((s) => s.items.length > 0);
  }, [visibleCategories, products, activeCat, query, lang]);

  const cartProducts = useMemo(() => withVariants(products), [products]);
  const qtyOf = (id: string) => cart.items.find((i) => i.productId === id)?.quantity ?? 0;
  const cartLines = cart.items
    .map((i) => ({ i, p: cartProducts.find((p) => p.id === i.productId) }))
    .filter((x) => x.p && x.p.isVisible && x.p.isAvailable);
  const cartCount = cartLines.reduce((s, x) => s + x.i.quantity, 0);
  const cartTotal = cartLines.reduce((s, x) => s + x.i.quantity * (x.p?.price ?? 0), 0);
  const openProduct = products.find((p) => p.id === openId) ?? null;

  const scrollToList = () => {
    const list = listRef.current;
    if (!list) return;
    const sticky = 128;
    if (contained) {
      const sc = scrollerRef.current;
      if (!sc) return;
      const top = list.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - sticky;
      if (sc.scrollTop > top) sc.scrollTo({ top, behavior: "smooth" });
    } else {
      const top = list.getBoundingClientRect().top + window.scrollY - sticky;
      if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" });
    }
  };

  const selectCategory = (id: string) => {
    setActiveCat(id);
    requestAnimationFrame(scrollToList);
  };

  const openDish = (id: string) => {
    setOpenId(id);
    onProductOpen?.(id);
  };

  const confirmedOrder = confirmedId && activeOrder && activeOrder.id === confirmedId ? activeOrder : null;
  const showOrderPill = mode === "live" && !whatsappUrl && activeOrder && !["completed", "cancelled"].includes(activeOrder.status);

  const content = (
    <>
      {/* Cover */}
      <header className="relative">
        <div className={cn("relative w-full", contained ? "h-48" : "h-56 @2xl:h-72")}>
          {restaurant.cover ? (
            <MenuImage src={restaurant.cover} alt="" eager className="absolute inset-0" />
          ) : (
            <div className="absolute inset-0 bg-[var(--m-accent)] opacity-90" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-[var(--m-bg)]" />
          <div className={cn("absolute right-3 flex rounded-full bg-black/40 p-1 backdrop-blur-md", contained ? "top-11" : "top-3")}>
            {LANGS.filter((l) => !langs || langs.includes(l.id)).map((l) => (
              <button
                key={l.id}
                onClick={() => onLangChange(l.id)}
                className={cn(
                  "min-w-10 rounded-full px-2.5 py-1.5 text-xs font-semibold transition",
                  lang === l.id ? "bg-white text-black" : "text-white/85 hover:text-white",
                )}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative mx-auto -mt-12 max-w-5xl px-4">
          <Logo restaurant={restaurant} />
          <h1 className="mt-3 font-[family-name:var(--m-heading)] text-[28px] font-semibold leading-tight tracking-tight @2xl:text-4xl">
            {restaurant.name}
          </h1>
          <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-[var(--m-muted)]">{tr(restaurant.description, lang)}</p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-[var(--m-muted)]">
            {tr(restaurant.workingHours, lang) && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 text-[var(--m-accent)]" />
                {tr(restaurant.workingHours, lang)}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 text-[var(--m-accent)]" />
              {tr(restaurant.address, lang)}
            </span>
            {restaurant.phone && (
              <a href={`tel:${restaurant.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1.5 hover:text-[var(--m-text)]">
                <Phone className="size-3.5 text-[var(--m-accent)]" />
                {restaurant.phone}
              </a>
            )}
            {restaurant.instagram && (
              <a
                href={`https://instagram.com/${restaurant.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[var(--m-text)]"
              >
                <AtSign className="size-3.5 text-[var(--m-accent)]" />
                {restaurant.instagram}
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Sticky search + categories */}
      <div className="sticky top-0 z-20 mt-5 border-b border-[var(--m-border)] bg-[color-mix(in_srgb,var(--m-bg)_88%,transparent)] backdrop-blur-xl">
        <div className="mx-auto max-w-5xl px-4 pt-3">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--m-muted)]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("search", lang)}
              className="h-11 w-full rounded-full bg-[var(--m-surface)] pl-10 pr-10 text-[15px] text-[var(--m-text)] ring-1 ring-[var(--m-border)] placeholder:text-[var(--m-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--m-accent)]"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                aria-label={t("clear", lang)}
                className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-[var(--m-muted)] hover:text-[var(--m-text)]"
              >
                <X className="size-4" />
              </button>
            )}
          </label>
        </div>
        <nav className="no-scrollbar mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 py-3">
          {[{ id: "all", label: t("all", lang) }, ...visibleCategories.map((c) => ({ id: c.id, label: tr(c.name, lang) }))].map((c) => (
            <button
              key={c.id}
              onClick={() => selectCategory(c.id)}
              className={cn(
                "h-9 shrink-0 rounded-full px-4 text-sm font-medium transition",
                activeCat === c.id
                  ? "bg-[var(--m-accent)] text-[var(--m-accent-text)] shadow-sm"
                  : "bg-[var(--m-surface)] text-[var(--m-text)] ring-1 ring-[var(--m-border)] hover:ring-[var(--m-muted)]",
              )}
            >
              {c.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Dishes */}
      <div ref={listRef} className="mx-auto max-w-5xl px-4 pb-32 pt-5">
        {sections.length === 0 ? (
          <div className="py-16 text-center">
            <Search className="mx-auto size-8 text-[var(--m-muted)]" />
            <p className="mt-3 font-semibold">{t("nothingFound", lang)}</p>
            <p className="mt-1 text-sm text-[var(--m-muted)]">{t("tryAnother", lang)}</p>
          </div>
        ) : (
          sections.map(({ category, items }, si) => (
            <section key={category.id} className="mb-8">
              <h2 className="mb-3 font-[family-name:var(--m-heading)] text-xl font-semibold tracking-tight">{tr(category.name, lang)}</h2>
              <div
                className={cn(
                  "grid gap-3",
                  design.cardStyle === "grid" && "grid-cols-2 @2xl:grid-cols-3 @4xl:grid-cols-4",
                  design.cardStyle === "list" && "grid-cols-1 @3xl:grid-cols-2",
                  design.cardStyle === "magazine" && "grid-cols-1 gap-4 @2xl:grid-cols-2 @4xl:grid-cols-3",
                )}
              >
                {items.map((p, i) => (
                  <DishCard
                    key={p.id}
                    product={p}
                    design={design}
                    lang={lang}
                    quantity={qtyOf(p.id)}
                    eager={si === 0 && i < 4}
                    onOpen={() => openDish(p.id)}
                    onAdd={() => (p.variants ? openDish(p.id) : cart.add(p.id, 1))}
                    onDecrease={() => cart.setQty(p.id, qtyOf(p.id) - 1)}
                  />
                ))}
              </div>
            </section>
          ))
        )}
        <a
          href={asset("/")}
          target={contained ? "_blank" : undefined}
          rel="noopener noreferrer"
          className="mt-6 flex items-center justify-center gap-1.5 text-xs text-[var(--m-muted)] hover:text-[var(--m-text)]"
        >
          {t("poweredBy", lang)} <span className="font-semibold tracking-wide">TAPLINK MENU</span>
        </a>
      </div>
    </>
  );

  const overlays = (
    <>
      <div className={cn(contained ? "absolute" : "fixed", "inset-x-0 bottom-0 z-30 flex flex-col items-center gap-2 px-3 pb-3 @2xl:pb-5")}>
        {showOrderPill && activeOrder && (
          <button
            onClick={() => {
              setConfirmedId(activeOrder.id);
              setCartOpen(true);
            }}
            className="flex w-full max-w-md animate-slide-up items-center gap-2 rounded-full bg-[var(--m-surface)] px-4 py-2.5 text-sm shadow-pop ring-1 ring-[var(--m-border)]"
          >
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--m-accent)] opacity-60" />
              <span className="relative inline-flex size-2.5 rounded-full bg-[var(--m-accent)]" />
            </span>
            <span className="font-medium">
              {t("myOrder", lang)} {activeOrder.number}
            </span>
            <span className="ml-auto text-[var(--m-muted)]">{ORDER_STATUS_LABELS[activeOrder.status][lang]}</span>
            <ChevronRight className="size-4 text-[var(--m-muted)]" />
          </button>
        )}
        {cartCount > 0 && (
          <button
            onClick={() => {
              setConfirmedId(null);
              setCartOpen(true);
            }}
            className="flex h-14 w-full max-w-md animate-slide-up items-center gap-3 rounded-full bg-[var(--m-accent)] pl-5 pr-2 text-[var(--m-accent-text)] shadow-pop transition hover:brightness-110 active:scale-[0.99]"
          >
            <ShoppingBag className="size-5" />
            <span className="font-semibold">{t("cart", lang)}</span>
            <span className="ml-auto rounded-full bg-black/15 px-3 py-2 text-sm font-bold tabular-nums">
              {cartCount} · {formatPrice(cartTotal)}
            </span>
          </button>
        )}
      </div>

      <DishSheet
        product={openProduct}
        lang={lang}
        contained={contained}
        showImages={design.showImages}
        onClose={() => setOpenId(null)}
        onAdd={(id, q) => cart.add(id, q)}
      />
      <CartSheet
        open={cartOpen}
        onClose={() => {
          setCartOpen(false);
          setConfirmedId(null);
        }}
        contained={contained}
        lang={lang}
        items={cart.items}
        products={cartProducts}
        whatsappUrl={whatsappUrl}
        showImages={design.showImages}
        onSetQty={cart.setQty}
        onClear={cart.clear}
        onCheckout={
          onCheckout
            ? (input) => {
                const order = onCheckout(input);
                setConfirmedId(order.id);
                return order;
              }
            : undefined
        }
        order={confirmedOrder}
      />
    </>
  );

  const rootStyle = designToCssVars(design);
  const rootClass = "@container relative bg-[var(--m-bg)] text-[var(--m-text)] font-[family-name:var(--font-sans)]";

  if (contained) {
    return (
      <div style={rootStyle} className={cn(rootClass, "h-full overflow-hidden")}>
        <div ref={scrollerRef} className="no-scrollbar h-full overflow-y-auto overscroll-contain">
          {content}
        </div>
        {overlays}
      </div>
    );
  }
  return (
    <div style={rootStyle} className={cn(rootClass, "min-h-dvh")}>
      {content}
      {overlays}
    </div>
  );
}

function Logo({ restaurant }: { restaurant: Restaurant }) {
  if (restaurant.logo) {
    return (
      <MenuImage
        src={restaurant.logo}
        alt={restaurant.name}
        eager
        className="size-20 rounded-[calc(var(--m-radius)+4px)] shadow-xl ring-4 ring-[var(--m-bg)]"
      />
    );
  }
  const initials = restaurant.name
    .split(/\s+/)
    .slice(0, 1)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <div className="grid size-20 place-items-center rounded-[calc(var(--m-radius)+4px)] bg-[var(--m-accent)] font-[family-name:var(--m-heading)] text-3xl font-bold text-[var(--m-accent-text)] shadow-xl ring-4 ring-[var(--m-bg)]">
      {initials || "M"}
    </div>
  );
}
