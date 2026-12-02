"use client";

import { ExternalLink, RotateCcw, Save } from "lucide-react";
import { useState } from "react";
import { DashboardSkeleton, PageHeader } from "@/components/dashboard/Shell";
import { Button, LinkButton } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Card, Field, Input, LocalizedField, Select } from "@/components/ui/Form";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { toast } from "@/components/ui/Toaster";
import { resetDemo, updateRestaurant } from "@/lib/actions";
import { useDemoState } from "@/lib/store";
import type { Lang, Restaurant } from "@/lib/types";
import { nextPhoneValue, slugify } from "@/lib/utils";

type Form = Pick<Restaurant, "name" | "description" | "address" | "phone" | "workingHours" | "language" | "slug" | "logo" | "instagram">;

export default function SettingsPage() {
  const s = useDemoState();
  const [resetOpen, setResetOpen] = useState(false);
  const [version, setVersion] = useState(0);
  if (!s) return <DashboardSkeleton />;

  return (
    <>
      <PageHeader
        title="Настройки"
        description="Информация о заведении, которую видят гости."
        actions={
          <LinkButton href="/menu/" variant="secondary" external>
            <ExternalLink className="size-4" /> Публичное меню
          </LinkButton>
        }
      />
      <SettingsForm key={version} restaurant={s.restaurant} />

      <Card className="mt-6 border-red-200 p-5">
        <h2 className="font-semibold text-red-700">Сброс демо-данных</h2>
        <p className="mt-1 max-w-2xl text-sm text-zinc-600">
          Вернёт меню, категории, дизайн и настройки к исходному состоянию NOMAD RESTAURANT, удалит ваши заказы, загруженные фото и статистику в этом браузере.
        </p>
        <Button variant="danger" className="mt-4" onClick={() => setResetOpen(true)}>
          <RotateCcw className="size-4" /> Reset Demo
        </Button>
      </Card>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        danger
        title="Сбросить демо-данные?"
        confirmLabel="Да, сбросить"
        description="Все изменения в этом браузере будут удалены: блюда, категории, дизайн, заказы, загруженные изображения и статистика. Отменить это действие нельзя."
        onConfirm={async () => {
          await resetDemo();
          setVersion((v) => v + 1);
          toast("Демо-данные восстановлены");
        }}
      />
    </>
  );
}

function SettingsForm({ restaurant }: { restaurant: Restaurant }) {
  const [form, setForm] = useState<Form>(() => ({
    name: restaurant.name,
    description: { ...restaurant.description },
    address: { ...restaurant.address },
    phone: restaurant.phone,
    workingHours: { ...restaurant.workingHours },
    language: restaurant.language,
    slug: restaurant.slug,
    logo: restaurant.logo,
    instagram: restaurant.instagram,
  }));
  const [errors, setErrors] = useState<{ name?: string; slug?: string }>({});
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = "Укажите название";
    if (!form.slug) next.slug = "Укажите slug (латиница, цифры, дефис)";
    setErrors(next);
    if (Object.keys(next).length) return;
    updateRestaurant({ ...form, name: form.name.trim(), instagram: form.instagram.replace(/^@/, "").trim() });
    toast("Настройки сохранены");
  };

  return (
    <form onSubmit={save} className="space-y-4">
      <Card className="p-5">
        <h2 className="font-semibold">Основное</h2>
        <div className="mt-4 grid gap-5 md:grid-cols-[160px_1fr]">
          <div>
            <span className="mb-1.5 block text-sm font-medium text-zinc-800">Логотип</span>
            <ImageUpload value={form.logo} onChange={(v) => set("logo", v)} aspect="1 / 1" label="Логотип" maxSize={512} keepTransparency />
          </div>
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Название заведения" error={errors.name}>
                <Input value={form.name} maxLength={40} onChange={(e) => set("name", e.target.value)} />
              </Field>
              <Field label="Slug (адрес меню)" error={errors.slug} hint={`taplink.menu/${form.slug || "…"} · в демо меню открывается по /menu/`}>
                <Input value={form.slug} onChange={(e) => set("slug", slugify(e.target.value))} spellCheck={false} />
              </Field>
            </div>
            <LocalizedField label="Описание" multiline value={form.description} onChange={(v) => set("description", v)} />
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="font-semibold">Контакты и режим работы</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <LocalizedField label="Адрес" value={form.address} onChange={(v) => set("address", v)} />
          <LocalizedField label="Время работы" value={form.workingHours} onChange={(v) => set("workingHours", v)} placeholder="Ежедневно 09:00 – 23:00" />
          <Field label="Телефон">
            <Input value={form.phone} inputMode="tel" onChange={(e) => set("phone", e.target.value.replace(/\D/g, "").length <= 1 ? "" : nextPhoneValue(form.phone, e.target.value))} placeholder="+7 (700) 000-00-00" />
          </Field>
          <Field label="Instagram">
            <Input value={form.instagram} onChange={(e) => set("instagram", e.target.value)} placeholder="username" />
          </Field>
          <Field label="Язык меню по умолчанию" hint="Гость может переключить язык в меню">
            <Select value={form.language} onChange={(e) => set("language", e.target.value as Lang)}>
              <option value="ru">Русский</option>
              <option value="kz">Қазақша</option>
              <option value="en">English</option>
            </Select>
          </Field>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" size="lg">
          <Save className="size-4" /> Сохранить настройки
        </Button>
      </div>
    </form>
  );
}
