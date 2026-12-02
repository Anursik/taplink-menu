"use client";

import { EyeOff, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { MenuImage } from "@/components/menu/MenuImage";
import { ProductEditor } from "@/components/dashboard/ProductEditor";
import { DashboardSkeleton, PageHeader } from "@/components/dashboard/Shell";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Badge, Card, Input, Select, Switch } from "@/components/ui/Form";
import { toast } from "@/components/ui/Toaster";
import { deleteProduct, updateProduct } from "@/lib/actions";
import { useDemoState } from "@/lib/store";
import type { Product } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";

export default function ProductsPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Products />
    </Suspense>
  );
}

function Products() {
  const s = useDemoState();
  const router = useRouter();
  const params = useSearchParams();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState<Product | null>(null);

  useEffect(() => {
    if (params.get("new") === "1") {
      setCreating(true);
      router.replace("/dashboard/products/");
    }
  }, [params, router]);

  const categories = useMemo(() => [...(s?.categories ?? [])].sort((a, b) => a.sortOrder - b.sortOrder), [s?.categories]);
  const list = useMemo(() => {
    if (!s) return [];
    const q = query.trim().toLowerCase();
    const order = new Map(categories.map((c, i) => [c.id, i]));
    return s.products
      .filter((p) => (cat === "all" || p.categoryId === cat) && (!q || p.name.ru.toLowerCase().includes(q)))
      .sort((a, b) => (order.get(a.categoryId) ?? 0) - (order.get(b.categoryId) ?? 0));
  }, [s, query, cat, categories]);

  if (!s) return <DashboardSkeleton />;
  const catName = (id: string) => categories.find((c) => c.id === id)?.name.ru ?? "—";

  return (
    <>
      <PageHeader
        title="Блюда"
        description={`${s.products.length} блюд · изменения сразу видны в публичном меню`}
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" /> Добавить блюдо
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Поиск по названию" className="pl-10" />
        </label>
        <Select value={cat} onChange={(e) => setCat(e.target.value)} className="sm:w-60">
          <option value="all">Все категории</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name.ru}
            </option>
          ))}
        </Select>
      </div>

      <Card className="overflow-hidden">
        <div className="hidden grid-cols-[minmax(0,1fr)_160px_110px_110px_110px_96px] gap-4 border-b border-zinc-100 bg-zinc-50/70 px-5 py-3 text-xs font-medium uppercase tracking-wide text-zinc-500 lg:grid">
          <span>Блюдо</span>
          <span>Категория</span>
          <span className="text-right">Цена</span>
          <span className="text-center">В наличии</span>
          <span className="text-center">Видимость</span>
          <span />
        </div>
        <ul className="divide-y divide-zinc-100">
          {list.map((p) => (
            <li
              key={p.id}
              className={cn(
                "grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 transition hover:bg-zinc-50/70 sm:px-5 lg:grid-cols-[minmax(0,1fr)_160px_110px_110px_110px_96px] lg:gap-4",
                !p.isVisible && "bg-zinc-50/60",
              )}
            >
              <div className="contents lg:flex lg:min-w-0 lg:items-center lg:gap-3">
                <MenuImage src={p.image} alt="" className={cn("size-14 shrink-0 rounded-xl", !p.isVisible && "opacity-50")} />
                <div className="min-w-0">
                  <button onClick={() => setEditing(p)} className="block max-w-full truncate text-left text-[15px] font-medium hover:underline">
                    {p.name.ru}
                  </button>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
                    <span className="lg:hidden">{catName(p.categoryId)} ·</span>
                    <span className="font-semibold text-ink lg:hidden">{formatPrice(p.price)}</span>
                    {!p.isVisible && (
                      <Badge>
                        <EyeOff className="size-3" /> Скрыто
                      </Badge>
                    )}
                    {!p.isAvailable && <Badge tone="red">Нет в наличии</Badge>}
                  </div>
                </div>
              </div>
              <span className="hidden truncate text-sm text-zinc-600 lg:block">{catName(p.categoryId)}</span>
              <span className="hidden text-right text-sm font-semibold tabular-nums lg:block">{formatPrice(p.price)}</span>
              <div className="hidden justify-center lg:flex">
                <Switch
                  checked={p.isAvailable}
                  label="В наличии"
                  onChange={(v) => {
                    updateProduct(p.id, { isAvailable: v });
                    toast(v ? "Блюдо снова в наличии" : "Отмечено: нет в наличии");
                  }}
                />
              </div>
              <div className="hidden justify-center lg:flex">
                <Switch
                  checked={p.isVisible}
                  label="Показывать"
                  onChange={(v) => {
                    updateProduct(p.id, { isVisible: v });
                    toast(v ? "Блюдо показано в меню" : "Блюдо скрыто из меню");
                  }}
                />
              </div>
              <div className="flex justify-end gap-1">
                <button onClick={() => setEditing(p)} className="grid size-10 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-ink" aria-label="Редактировать">
                  <Pencil className="size-4" />
                </button>
                <button onClick={() => setToDelete(p)} className="grid size-10 place-items-center rounded-lg text-zinc-500 hover:bg-red-50 hover:text-red-600" aria-label="Удалить">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </li>
          ))}
          {list.length === 0 && <li className="px-5 py-14 text-center text-sm text-zinc-500">Ничего не найдено</li>}
        </ul>
      </Card>
      <p className="mt-3 text-xs text-zinc-500 lg:hidden">Наличие и видимость можно изменить в карточке блюда.</p>

      <ProductEditor
        open={creating || !!editing}
        product={editing}
        categories={s.categories}
        defaultCategoryId={cat !== "all" ? cat : undefined}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
      />
      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        danger
        title="Удалить блюдо?"
        confirmLabel="Удалить"
        description={
          <>
            «{toDelete?.name.ru}» будет удалено из меню. Это действие нельзя отменить (кроме полного сброса демо-данных).
          </>
        }
        onConfirm={() => {
          if (toDelete) deleteProduct(toDelete.id);
          toast("Блюдо удалено");
        }}
      />
    </>
  );
}
