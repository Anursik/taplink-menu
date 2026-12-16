"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { t } from "@/lib/i18n";
import type { Lang, Product } from "@/lib/types";
import { cn, formatPrice, tr } from "@/lib/utils";
import { variantId } from "@/lib/variants";
import { TagPill } from "./DishCard";
import { MenuImage } from "./MenuImage";
import { MenuSheet } from "./MenuSheet";

export function DishSheet({
  product,
  lang,
  contained,
  showImages,
  onClose,
  onAdd,
}: {
  product: Product | null;
  lang: Lang;
  contained: boolean;
  showImages: boolean;
  onClose: () => void;
  onAdd: (productId: string, quantity: number) => void;
}) {
  return (
    <MenuSheet open={!!product} onClose={onClose} contained={contained} label={product ? tr(product.name, lang) : ""} closeLabel={t("close", lang)}>
      {product && <DishBody key={product.id} product={product} lang={lang} showImages={showImages} onAdd={(id, q) => { onAdd(id, q); onClose(); }} />}
    </MenuSheet>
  );
}

function DishBody({ product, lang, showImages, onAdd }: { product: Product; lang: Lang; showImages: boolean; onAdd: (id: string, q: number) => void }) {
  const [qty, setQty] = useState(1);
  const [variant, setVariant] = useState(0);
  const name = tr(product.name, lang);
  const price = product.variants?.[variant]?.price ?? product.price;
  return (
    <div>
      {showImages && product.image ? (
        <MenuImage src={product.image} alt={name} eager className="aspect-[4/3] w-full" />
      ) : (
        <div className="h-14" />
      )}
      <div className="p-5 pb-6">
        {product.tags.length > 0 && (
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {product.tags.map((tag) => (
              <TagPill key={tag} tag={tag} lang={lang} />
            ))}
          </div>
        )}
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-[family-name:var(--m-heading)] text-2xl font-semibold leading-tight">{name}</h2>
          {product.weight && <span className="mt-1.5 shrink-0 text-sm text-[var(--m-muted)]">{product.weight}</span>}
        </div>
        <p className="mt-2 text-[15px] leading-relaxed text-[var(--m-muted)]">{tr(product.description, lang)}</p>
        {tr(product.composition, lang) && (
          <div className="mt-4 rounded-[calc(var(--m-radius)*0.75)] bg-[var(--m-bg)] p-4 ring-1 ring-[var(--m-border)]">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--m-muted)]">{t("composition", lang)}</div>
            <p className="mt-1 text-sm leading-relaxed">{tr(product.composition, lang)}</p>
          </div>
        )}
        {product.variants && (
          <div className="mt-4" role="radiogroup" aria-label={t("chooseOption", lang)}>
            <div className="text-sm text-[var(--m-muted)]">{t("chooseOption", lang)}</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.variants.map((v, i) => (
                <button
                  key={i}
                  type="button"
                  role="radio"
                  aria-checked={i === variant}
                  onClick={() => setVariant(i)}
                  className={cn(
                    "min-h-11 rounded-full px-4 text-sm font-semibold transition",
                    i === variant ? "bg-[var(--m-text)] text-[var(--m-bg)]" : "bg-[var(--m-bg)] text-[var(--m-text)] ring-1 ring-[var(--m-border)]",
                  )}
                >
                  {v.label || formatPrice(v.price)}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="mt-5 text-3xl font-bold tracking-tight">{formatPrice(price)}</div>
        {product.isAvailable ? (
          <div className="mt-4 flex items-center gap-3">
            <div className="flex h-12 items-center rounded-full ring-1 ring-[var(--m-border)]">
              <button aria-label="−" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-12 place-items-center rounded-full transition active:scale-90">
                <Minus className="size-4" />
              </button>
              <span className="w-6 text-center font-semibold tabular-nums">{qty}</span>
              <button aria-label="+" onClick={() => setQty((q) => Math.min(99, q + 1))} className="grid size-12 place-items-center rounded-full transition active:scale-90">
                <Plus className="size-4" />
              </button>
            </div>
            <button
              onClick={() => onAdd(product.variants ? variantId(product.id, variant) : product.id, qty)}
              className="flex h-12 flex-1 items-center justify-between gap-2 rounded-full bg-[var(--m-accent)] px-5 text-[15px] font-semibold text-[var(--m-accent-text)] transition hover:brightness-110 active:scale-[0.98]"
            >
              <span className="truncate">{t("add", lang)}</span>
              <span className="whitespace-nowrap tabular-nums">{formatPrice(price * qty)}</span>
            </button>
          </div>
        ) : (
          <div className="mt-4 rounded-full bg-[var(--m-bg)] py-3 text-center text-sm font-medium text-[var(--m-muted)] ring-1 ring-[var(--m-border)]">
            {t("unavailable", lang)}
          </div>
        )}
      </div>
    </div>
  );
}
