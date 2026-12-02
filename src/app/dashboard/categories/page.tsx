"use client";

import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { DashboardSkeleton, PageHeader } from "@/components/dashboard/Shell";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Badge, Card, LocalizedField } from "@/components/ui/Form";
import { Modal } from "@/components/ui/Modal";
import { toast } from "@/components/ui/Toaster";
import { addCategory, deleteCategory, moveCategory, updateCategory } from "@/lib/actions";
import { useDemoState } from "@/lib/store";
import type { Category, Localized } from "@/lib/types";
import { cn, pluralRu } from "@/lib/utils";

export default function CategoriesPage() {
  const s = useDemoState();
  const [editing, setEditing] = useState<Category | null>(null);
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState<Category | null>(null);

  if (!s) return <DashboardSkeleton />;
  const sorted = [...s.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const count = (id: string) => s.products.filter((p) => p.categoryId === id).length;
  const deleteCount = toDelete ? count(toDelete.id) : 0;

  return (
    <>
      <PageHeader
        title="Категории"
        description="Порядок и видимость разделов меню. Изменения сразу видны гостям."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" /> Новая категория
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <ul className="divide-y divide-zinc-100">
          {sorted.map((c, i) => (
            <li key={c.id} className={cn("flex items-center gap-3 px-4 py-3 sm:px-5", !c.isVisible && "bg-zinc-50/70")}>
              <div className="flex flex-col">
                <button
                  disabled={i === 0}
                  onClick={() => moveCategory(c.id, -1)}
                  className="grid size-8 place-items-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-ink disabled:opacity-30"
                  aria-label="Выше"
                >
                  <ArrowUp className="size-4" />
                </button>
                <button
                  disabled={i === sorted.length - 1}
                  onClick={() => moveCategory(c.id, 1)}
                  className="grid size-8 place-items-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-ink disabled:opacity-30"
                  aria-label="Ниже"
                >
                  <ArrowDown className="size-4" />
                </button>
              </div>
              <span className="w-6 text-center text-sm tabular-nums text-zinc-400">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <div className={cn("truncate font-medium", !c.isVisible && "text-zinc-400")}>{c.name.ru}</div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
                  {count(c.id)} {pluralRu(count(c.id), "блюдо", "блюда", "блюд")}
                  {c.name.kz && <span className="hidden sm:inline">· KZ: {c.name.kz}</span>}
                  {!c.isVisible && <Badge>Скрыта</Badge>}
                </div>
              </div>
              <button
                onClick={() => {
                  updateCategory(c.id, { isVisible: !c.isVisible });
                  toast(c.isVisible ? "Категория скрыта" : "Категория показана");
                }}
                className="grid size-10 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-ink"
                aria-label={c.isVisible ? "Скрыть" : "Показать"}
                title={c.isVisible ? "Скрыть" : "Показать"}
              >
                {c.isVisible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
              </button>
              <button onClick={() => setEditing(c)} className="grid size-10 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-ink" aria-label="Переименовать">
                <Pencil className="size-4" />
              </button>
              <button onClick={() => setToDelete(c)} className="grid size-10 place-items-center rounded-lg text-zinc-500 hover:bg-red-50 hover:text-red-600" aria-label="Удалить">
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
          {sorted.length === 0 && <li className="px-5 py-14 text-center text-sm text-zinc-500">Категорий пока нет</li>}
        </ul>
      </Card>

      <CategoryModal
        open={creating || !!editing}
        category={editing}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
      />
      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        danger
        title="Удалить категорию?"
        confirmLabel="Удалить"
        description={
          deleteCount > 0 ? (
            <>
              Вместе с категорией «{toDelete?.name.ru}» будут удалены <b>{deleteCount}</b> {pluralRu(deleteCount, "блюдо", "блюда", "блюд")}. Если хотите сохранить блюда — сначала перенесите их в другую категорию или просто скройте категорию.
            </>
          ) : (
            <>Категория «{toDelete?.name.ru}» будет удалена.</>
          )
        }
        onConfirm={() => {
          if (toDelete) deleteCategory(toDelete.id);
          toast("Категория удалена");
        }}
      />
    </>
  );
}

function CategoryModal({ open, category, onClose }: { open: boolean; category: Category | null; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} size="sm" title={category ? "Изменить категорию" : "Новая категория"}>
      {open && <CategoryForm key={category?.id ?? "new"} category={category} onClose={onClose} />}
    </Modal>
  );
}

function CategoryForm({ category, onClose }: { category: Category | null; onClose: () => void }) {
  const [name, setName] = useState<Localized>(category ? { ...category.name } : { ru: "", kz: "", en: "" });
  const [error, setError] = useState<string>();
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.ru.trim()) return setError("Введите название на русском");
    const clean = { ...name, ru: name.ru.trim() };
    if (category) {
      updateCategory(category.id, { name: clean });
      toast("Категория сохранена");
    } else {
      addCategory(clean);
      toast("Категория создана");
    }
    onClose();
  };
  return (
    <form onSubmit={submit} className="space-y-5">
      <LocalizedField label="Название" value={name} onChange={setName} placeholder="Например, Супы" error={error} />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose}>
          Отмена
        </Button>
        <Button type="submit">{category ? "Сохранить" : "Создать"}</Button>
      </div>
    </form>
  );
}
