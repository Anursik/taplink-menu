"use client";

import { Check, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";
import { ORDER_FLOW, ORDER_STATUS_LABELS, t } from "@/lib/i18n";
import type { CartItem, Lang, Order, Product } from "@/lib/types";
import { cn, formatPrice, isValidPhone, nextPhoneValue, tr } from "@/lib/utils";
import { MenuImage } from "./MenuImage";
import { MenuSheet } from "./MenuSheet";

export interface CheckoutInput {
  customerName: string;
  customerPhone: string;
  comment: string;
}

const inputCls =
  "w-full rounded-[calc(var(--m-radius)*0.6)] bg-[var(--m-bg)] px-4 text-[15px] text-[var(--m-text)] ring-1 ring-[var(--m-border)] placeholder:text-[var(--m-muted)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--m-accent)]";

export function CartSheet({
  open,
  onClose,
  contained,
  lang,
  items,
  products,
  showImages,
  onSetQty,
  onClear,
  onCheckout,
  order,
  whatsappUrl,
}: {
  open: boolean;
  onClose: () => void;
  contained: boolean;
  lang: Lang;
  items: CartItem[];
  products: Product[];
  showImages: boolean;
  onSetQty: (productId: string, qty: number) => void;
  onClear: () => void;
  /** Undefined in preview mode — checkout is disabled there. */
  onCheckout?: (input: CheckoutInput) => Order;
  /** Order to show in the confirmation view (live status). */
  order: Order | null;
  whatsappUrl?: (order: Order) => string;
}) {
  return (
    <MenuSheet open={open} onClose={onClose} contained={contained} label={t("cart", lang)} closeLabel={t("close", lang)}>
      {order ? (
        <Confirmation order={order} lang={lang} onClose={onClose} whatsappHref={whatsappUrl?.(order)} />
      ) : (
        <CartBody
          lang={lang}
          items={items}
          products={products}
          showImages={showImages}
          onSetQty={onSetQty}
          onClear={onClear}
          onCheckout={onCheckout}
          viaWhatsapp={!!whatsappUrl}
        />
      )}
    </MenuSheet>
  );
}

function CartBody({
  lang,
  items,
  products,
  showImages,
  onSetQty,
  onClear,
  onCheckout,
  viaWhatsapp,
}: {
  lang: Lang;
  items: CartItem[];
  products: Product[];
  showImages: boolean;
  onSetQty: (productId: string, qty: number) => void;
  onClear: () => void;
  onCheckout?: (input: CheckoutInput) => Order;
  viaWhatsapp: boolean;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string; general?: string }>({});

  const lines = items
    .map((i) => ({ item: i, product: products.find((p) => p.id === i.productId) }))
    .filter((l): l is { item: CartItem; product: Product } => !!l.product && l.product.isVisible);
  const orderable = lines.filter((l) => l.product.isAvailable);
  const total = orderable.reduce((s, l) => s + l.product.price * l.item.quantity, 0);
  const count = orderable.reduce((s, l) => s + l.item.quantity, 0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onCheckout) return;
    const next: typeof errors = {};
    if (!name.trim()) next.name = t("nameRequired", lang);
    if (!isValidPhone(phone)) next.phone = t("phoneInvalid", lang);
    setErrors(next);
    if (next.name || next.phone) return;
    try {
      onCheckout({ customerName: name, customerPhone: phone, comment });
    } catch (err) {
      setErrors({ general: err instanceof Error ? err.message : "Error" });
    }
  };

  return (
    <div className="p-5 pb-6">
      <div className="flex items-center gap-3 pr-12">
        <h2 className="font-[family-name:var(--m-heading)] text-2xl font-semibold">{t("yourOrder", lang)}</h2>
        {lines.length > 0 && (
          <button onClick={onClear} className="ml-auto text-sm text-[var(--m-muted)] underline-offset-4 hover:underline">
            {t("clear", lang)}
          </button>
        )}
      </div>

      {lines.length === 0 ? (
        <div className="flex flex-col items-center py-12 text-center">
          <div className="grid size-16 place-items-center rounded-full bg-[var(--m-bg)] ring-1 ring-[var(--m-border)]">
            <ShoppingBag className="size-7 text-[var(--m-muted)]" />
          </div>
          <p className="mt-4 font-semibold">{t("emptyCart", lang)}</p>
          <p className="mt-1 text-sm text-[var(--m-muted)]">{t("emptyCartHint", lang)}</p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <ul className="mt-4 divide-y divide-[var(--m-border)]">
            {lines.map(({ item, product }) => (
              <li key={product.id} className={cn("flex items-center gap-3 py-3", !product.isAvailable && "opacity-50")}>
                {showImages && product.image && <MenuImage src={product.image} alt="" className="size-14 shrink-0 rounded-[calc(var(--m-img-radius)*0.7)]" />}
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px] font-medium">{tr(product.name, lang)}</div>
                  <div className="text-sm text-[var(--m-muted)]">
                    {product.isAvailable ? formatPrice(product.price * item.quantity) : t("unavailable", lang)}
                  </div>
                </div>
                <div className="flex items-center rounded-full ring-1 ring-[var(--m-border)]">
                  <button
                    type="button"
                    aria-label="−"
                    onClick={() => onSetQty(product.id, item.quantity - 1)}
                    className="grid size-9 place-items-center rounded-full active:scale-90"
                  >
                    {item.quantity === 1 ? <Trash2 className="size-4" /> : <Minus className="size-4" />}
                  </button>
                  <span className="w-5 text-center text-sm font-semibold tabular-nums">{item.quantity}</span>
                  <button
                    type="button"
                    aria-label="+"
                    onClick={() => onSetQty(product.id, item.quantity + 1)}
                    className="grid size-9 place-items-center rounded-full active:scale-90"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-3">
            <div>
              <input
                className={cn(inputCls, "h-12")}
                placeholder={t("name", lang)}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((er) => ({ ...er, name: undefined }));
                }}
                autoComplete="name"
                maxLength={60}
              />
              {errors.name && <p className="mt-1 text-xs font-medium text-red-500">{errors.name}</p>}
            </div>
            <div>
              <input
                className={cn(inputCls, "h-12")}
                placeholder="+7 (___) ___-__-__"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onFocus={() => !phone && setPhone("+7")}
                onChange={(e) => {
                  const next = nextPhoneValue(phone, e.target.value);
                  setPhone(next);
                  if (errors.phone && isValidPhone(next)) setErrors((er) => ({ ...er, phone: undefined }));
                }}
              />
              {errors.phone && <p className="mt-1 text-xs font-medium text-red-500">{errors.phone}</p>}
            </div>
            <textarea
              className={cn(inputCls, "min-h-20 resize-none py-3")}
              placeholder={`${t("comment", lang)} — ${t("commentPh", lang)}`}
              value={comment}
              maxLength={300}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <div className="mt-5 flex items-end justify-between">
            <span className="text-[var(--m-muted)]">
              {t("total", lang)} · {count} {t("pcs", lang)}
            </span>
            <span className="text-2xl font-bold tracking-tight tabular-nums">{formatPrice(total)}</span>
          </div>
          {errors.general && <p className="mt-2 text-sm font-medium text-red-500">{errors.general}</p>}
          <button
            type="submit"
            disabled={!onCheckout || count === 0}
            className="mt-4 h-13 w-full rounded-full bg-[var(--m-accent)] py-3.5 text-[15px] font-semibold text-[var(--m-accent-text)] transition hover:brightness-110 active:scale-[0.99] disabled:opacity-50"
          >
            {onCheckout ? t(viaWhatsapp ? "sendWhatsapp" : "checkout", lang) : t("previewMode", lang)}
          </button>
          <p className="mt-3 text-center text-xs leading-relaxed text-[var(--m-muted)]">{t(viaWhatsapp ? "whatsappNote" : "demoNote", lang)}</p>
        </form>
      )}
    </div>
  );
}

function Confirmation({ order, lang, onClose, whatsappHref }: { order: Order; lang: Lang; onClose: () => void; whatsappHref?: string }) {
  const cancelled = order.status === "cancelled";
  const stepIndex = ORDER_FLOW.indexOf(order.status);
  return (
    <div className="p-6 pb-7 text-center">
      <div className="mx-auto mt-4 grid size-16 animate-scale-in place-items-center rounded-full bg-[var(--m-accent)] text-[var(--m-accent-text)]">
        <Check className="size-8" strokeWidth={2.5} />
      </div>
      <h2 className="mt-4 font-[family-name:var(--m-heading)] text-2xl font-semibold">{t(whatsappHref ? "whatsappReady" : "orderPlaced", lang)}</h2>
      <p className="mx-auto mt-1.5 max-w-xs text-sm leading-relaxed text-[var(--m-muted)]">{t(whatsappHref ? "whatsappNote" : "thanks", lang)}</p>

      <div className="mt-5 rounded-[var(--m-radius)] bg-[var(--m-bg)] p-4 text-left ring-1 ring-[var(--m-border)]">
        {!whatsappHref && (<>
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--m-muted)]">{t("orderNumber", lang)}</span>
          <span className="text-lg font-bold tracking-tight">{order.number}</span>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-sm text-[var(--m-muted)]">{t("orderStatus", lang)}</span>
          <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", cancelled ? "bg-red-500/15 text-red-500" : "bg-[var(--m-accent)] text-[var(--m-accent-text)]")}>
            {ORDER_STATUS_LABELS[order.status][lang]}
          </span>
        </div>
        {!cancelled && (
          <div className="mt-3 flex gap-1">
            {ORDER_FLOW.map((s, i) => (
              <div key={s} className={cn("h-1.5 flex-1 rounded-full transition-colors", i <= stepIndex ? "bg-[var(--m-accent)]" : "bg-[var(--m-border)]")} />
            ))}
          </div>
        )}
        </>)}
        <ul className={cn("space-y-1.5 text-sm", !whatsappHref && "mt-4 border-t border-[var(--m-border)] pt-3")}>
          {order.items.map((i) => (
            <li key={i.productId} className="flex justify-between gap-3">
              <span className="truncate">
                {i.quantity} × {i.name}
              </span>
              <span className="shrink-0 tabular-nums">{formatPrice(i.price * i.quantity)}</span>
            </li>
          ))}
          <li className="flex justify-between border-t border-[var(--m-border)] pt-2 font-bold">
            <span>{t("total", lang)}</span>
            <span className="tabular-nums">{formatPrice(order.total)}</span>
          </li>
        </ul>
      </div>
      {whatsappHref && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 grid h-12 w-full place-items-center rounded-full bg-[var(--m-accent)] font-semibold text-[var(--m-accent-text)] transition hover:brightness-110 active:scale-[0.99]"
        >
          {t("whatsappOpen", lang)}
        </a>
      )}
      <button
        onClick={onClose}
        className="mt-3 h-12 w-full rounded-full bg-[var(--m-text)] font-semibold text-[var(--m-bg)] transition hover:opacity-90 active:scale-[0.99]"
      >
        {t("backToMenu", lang)}
      </button>
    </div>
  );
}
