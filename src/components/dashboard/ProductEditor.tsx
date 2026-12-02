"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, LocalizedField, Select, Switch } from "@/components/ui/Form";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { toast } from "@/components/ui/Toaster";
import { addProduct, updateProduct, type ProductDraft } from "@/lib/actions";
import { TAG_LABELS } from "@/lib/i18n";
import type { Category, Product, ProductTag } from "@/lib/types";
import { cn } from "@/lib/utils";

const ALL_TAGS: ProductTag[] = ["hit", "new", "spicy", "veg"];

function emptyDraft(categoryId: string): ProductDraft {
  return {
    categoryId,
    name: { ru: "", kz: "", en: "" },
    description: { ru: "", kz: "", en: "" },
    composition: { ru: "", kz: "", en: "" },
    price: 0,
    weight: "",
    image: null,
    tags: [],
    isAvailable: true,
    isVisible: true,
  };
}

export function ProductEditor({
  open,
  product,
  categories,
  defaultCategoryId,
  onClose,
}: {
  open: boolean;
  product: Product | null;
  categories: Category[];
  defaultCategoryId?: string;
  onClose: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={product ? "Редактировать блюдо" : "Новое блюдо"}
      description="Изменения сразу появятся в публичном меню"
    >
      {open && (
        <EditorForm
          key={product?.id ?? "new"}
          product={product}
          categories={categories}
          defaultCategoryId={defaultCategoryId}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}

function EditorForm({
  product,
  categories,
  defaultCategoryId,
  onClose,
}: {
  product: Product | null;
  categories: Category[];
  defaultCategoryId?: string;
  onClose: () => void;
}) {
  const sorted = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const [draft, setDraft] = useState<ProductDraft>(() => {
    if (product) {
      const { id: _id, ...rest } = product;
      void _id;
      return structuredClone(rest);
    }
    return emptyDraft(defaultCategoryId ?? sorted[0]?.id ?? "");
  });
  const [priceText, setPriceText] = useState(product ? String(product.price) : "");
  const [errors, setErrors] = useState<{ name?: string; price?: string; category?: string }>({});

  const set = <K extends keyof ProductDraft>(key: K, value: ProductDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(priceText.replace(/\s/g, "").replace(",", "."));
    const next: typeof errors = {};
    if (!draft.name.ru.trim()) next.name = "Введите название на русском";
    if (!Number.isFinite(price) || price <= 0) next.price = "Укажите цену больше 0";
    else if (price > 10_000_000) next.price = "Слишком большая цена";
    if (!categories.some((c) => c.id === draft.categoryId)) next.category = "Выберите категорию";
    setErrors(next);
    if (Object.keys(next).length) return;

    const clean: ProductDraft = { ...draft, price: Math.round(price), name: { ...draft.name, ru: draft.name.ru.trim() } };
    if (product) {
      updateProduct(product.id, clean);
      toast("Блюдо сохранено");
    } else {
      addProduct(clean);
      toast("Блюдо добавлено в меню");
    }
    onClose();
  };

  if (categories.length === 0) {
    return <p className="text-sm text-zinc-600">Сначала создайте хотя бы одну категорию в разделе «Категории».</p>;
  }

  return (
    <form onSubmit={save} className="grid gap-6 md:grid-cols-[240px_1fr]">
      <div className="space-y-4">
        <ImageUpload value={draft.image} onChange={(v) => set("image", v)} aspect="1 / 1" label="Фото блюда" />
        <div className="space-y-3 rounded-xl border border-zinc-200 p-3.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-medium">В наличии</div>
              <div className="text-xs text-zinc-500">Можно заказать</div>
            </div>
            <Switch checked={draft.isAvailable} onChange={(v) => set("isAvailable", v)} label="В наличии" />
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-zinc-100 pt-3">
            <div>
              <div className="text-sm font-medium">Показывать в меню</div>
              <div className="text-xs text-zinc-500">Скрытые блюда не видны гостям</div>
            </div>
            <Switch checked={draft.isVisible} onChange={(v) => set("isVisible", v)} label="Показывать в меню" />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <LocalizedField label="Название" value={draft.name} onChange={(v) => set("name", v)} placeholder="Например, Бургер Classic" error={errors.name} />
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Цена, ₸" error={errors.price}>
            <Input
              inputMode="numeric"
              value={priceText}
              onChange={(e) => setPriceText(e.target.value.replace(/[^\d\s.,]/g, ""))}
              placeholder="3490"
            />
          </Field>
          <Field label="Выход / объём">
            <Input value={draft.weight} onChange={(e) => set("weight", e.target.value)} placeholder="320 г" maxLength={20} />
          </Field>
          <Field label="Категория" error={errors.category}>
            <Select value={draft.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
              {sorted.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name.ru}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <LocalizedField label="Описание" value={draft.description} onChange={(v) => set("description", v)} multiline placeholder="Коротко о блюде" />
        <LocalizedField label="Состав" value={draft.composition} onChange={(v) => set("composition", v)} multiline placeholder="Ингредиенты через запятую" />
        <div>
          <span className="mb-1.5 block text-sm font-medium text-zinc-800">Метки</span>
          <div className="flex flex-wrap gap-2">
            {ALL_TAGS.map((tag) => {
              const on = draft.tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => set("tags", on ? draft.tags.filter((x) => x !== tag) : [...draft.tags, tag])}
                  className={cn(
                    "h-9 rounded-full border px-3.5 text-sm font-medium transition",
                    on ? "border-ink bg-ink text-white" : "border-zinc-200 text-zinc-600 hover:border-zinc-300",
                  )}
                >
                  {TAG_LABELS[tag].ru}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-zinc-100 pt-4 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose}>
            Отмена
          </Button>
          <Button type="submit">{product ? "Сохранить изменения" : "Добавить блюдо"}</Button>
        </div>
      </div>
    </form>
  );
}
