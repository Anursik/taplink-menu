"use client";

import { Minus, Plus } from "lucide-react";
import { TAG_LABELS, t } from "@/lib/i18n";
import { imageAspect } from "@/lib/themes";
import type { DesignSettings, Lang, Product, ProductTag } from "@/lib/types";
import { cn, formatProductPrice, tr } from "@/lib/utils";
import { MenuImage } from "./MenuImage";

interface DishCardProps {
  product: Product;
  design: DesignSettings;
  lang: Lang;
  quantity: number;
  onOpen: () => void;
  onAdd: () => void;
  onDecrease: () => void;
  eager?: boolean;
}

export function TagPill({ tag, lang, className }: { tag: ProductTag; lang: Lang; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold leading-4",
        tag === "hit" ? "bg-[var(--m-accent)] text-[var(--m-accent-text)]" : "bg-[var(--m-surface)]/90 text-[var(--m-text)] ring-1 ring-[var(--m-border)]",
        className,
      )}
    >
      {tag === "spicy" ? "🌶 " : tag === "veg" ? "🌿 " : ""}
      {TAG_LABELS[tag][lang]}
    </span>
  );
}

function AddControl({ quantity, available, onAdd, onDecrease, lang, wide, compact }: { quantity: number; available: boolean; onAdd: () => void; onDecrease: () => void; lang: Lang; wide?: boolean; compact?: boolean }) {
  if (!available) {
    return <span className="text-xs font-medium text-[var(--m-muted)]">{t("unavailable", lang)}</span>;
  }
  if (quantity > 0) {
    return (
      <div className="ml-auto flex shrink-0 items-center rounded-full bg-[var(--m-accent)] text-[var(--m-accent-text)]" onClick={(e) => e.stopPropagation()}>
        <button aria-label="−" onClick={onDecrease} className={cn("grid place-items-center rounded-full transition active:scale-90", compact ? "size-8" : "size-9")}>
          <Minus className="size-4" />
        </button>
        <span className="min-w-5 text-center text-sm font-semibold tabular-nums">{quantity}</span>
        <button aria-label="+" onClick={onAdd} className={cn("grid place-items-center rounded-full transition active:scale-90", compact ? "size-8" : "size-9")}>
          <Plus className="size-4" />
        </button>
      </div>
    );
  }
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onAdd();
      }}
      aria-label={t("add", lang)}
      className={cn(
        "flex h-9 items-center justify-center gap-1 rounded-full bg-[var(--m-accent)] font-semibold text-[var(--m-accent-text)] transition hover:brightness-110 active:scale-95",
        wide ? "px-4 text-sm" : "w-9",
      )}
    >
      <Plus className="size-4" />
      {wide && t("add", lang)}
    </button>
  );
}

export function DishCard({ product, design, lang, quantity, onOpen, onAdd, onDecrease, eager }: DishCardProps) {
  const name = tr(product.name, lang);
  const desc = tr(product.description, lang);
  const showImage = design.showImages && !!product.image;
  const aspect = imageAspect(design.imageRatio);
  const control = <AddControl quantity={quantity} available={product.isAvailable} onAdd={onAdd} onDecrease={onDecrease} lang={lang} wide={design.cardStyle === "magazine"} compact={design.cardStyle === "grid"} />;
  const base = cn(
    "group cursor-pointer bg-[var(--m-surface)] text-left ring-1 ring-[var(--m-border)] transition duration-200 hover:-translate-y-0.5 hover:shadow-lg",
    !product.isAvailable && "opacity-60",
  );
  const onKey = (e: React.KeyboardEvent) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen());

  if (design.cardStyle === "list") {
    return (
      <article role="button" tabIndex={0} onClick={onOpen} onKeyDown={onKey} className={cn(base, "flex gap-3 rounded-[var(--m-radius)] p-3")}>
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="font-[family-name:var(--m-heading)] text-[15px] font-semibold leading-snug">{name}</h3>
          {product.tags.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1">
              {product.tags.slice(0, 2).map((tag) => (
                <TagPill key={tag} tag={tag} lang={lang} />
              ))}
            </div>
          )}
          <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-[var(--m-muted)]">{desc}</p>
          <div className="mt-auto flex items-center justify-between gap-2 pt-2">
            <div>
              <span className="whitespace-nowrap text-[15px] font-bold">{formatProductPrice(product, lang)}</span>
              {product.weight && <span className="ml-1.5 text-xs text-[var(--m-muted)]">{product.weight}</span>}
            </div>
            {!showImage && control}
          </div>
        </div>
        {showImage && (
          <div className="relative w-28 shrink-0">
            <MenuImage src={product.image} alt={name} eager={eager} className="aspect-square w-full rounded-[var(--m-img-radius)]" />
            <div className="absolute -bottom-1 right-1">{control}</div>
          </div>
        )}
      </article>
    );
  }

  if (design.cardStyle === "magazine") {
    return (
      <article role="button" tabIndex={0} onClick={onOpen} onKeyDown={onKey} className={cn(base, "overflow-hidden rounded-[var(--m-radius)]")}>
        {showImage && (
          <div className="relative p-2 pb-0">
            <div style={{ aspectRatio: aspect }} className="w-full">
              <MenuImage src={product.image} alt={name} eager={eager} className="size-full rounded-[var(--m-img-radius)]" />
            </div>
            <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-1">
              {product.tags.slice(0, 2).map((tag) => (
                <TagPill key={tag} tag={tag} lang={lang} />
              ))}
            </div>
          </div>
        )}
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-[family-name:var(--m-heading)] text-lg font-semibold leading-tight">{name}</h3>
            <span className="shrink-0 text-lg font-bold">{formatProductPrice(product, lang)}</span>
          </div>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--m-muted)]">{desc}</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-[var(--m-muted)]">{product.weight}</span>
            {control}
          </div>
        </div>
      </article>
    );
  }

  // grid
  return (
    <article role="button" tabIndex={0} onClick={onOpen} onKeyDown={onKey} className={cn(base, "flex flex-col overflow-hidden rounded-[var(--m-radius)]")}>
      {showImage && (
        <div className="relative p-1.5 pb-0">
          <div style={{ aspectRatio: aspect }} className="w-full">
            <MenuImage src={product.image} alt={name} eager={eager} className="size-full rounded-[var(--m-img-radius)]" />
          </div>
          {product.tags[0] && (
            <div className="pointer-events-none absolute left-3 top-3">
              <TagPill tag={product.tags[0]} lang={lang} />
            </div>
          )}
        </div>
      )}
      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-2 font-[family-name:var(--m-heading)] text-[14px] font-semibold leading-snug">{name}</h3>
        {!showImage && <p className="mt-1 line-clamp-2 text-xs text-[var(--m-muted)]">{desc}</p>}
        <span className="mt-0.5 text-xs text-[var(--m-muted)]">{product.weight}</span>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-1 gap-y-1.5 pt-2.5">
          <span className="whitespace-nowrap text-[15px] font-bold tracking-tight">{formatProductPrice(product, lang)}</span>
          {control}
        </div>
      </div>
    </article>
  );
}
