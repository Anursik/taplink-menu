"use client";

import { Check, ExternalLink, Image as ImageIcon, LayoutGrid, List, Newspaper, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DashboardSkeleton, PageHeader } from "@/components/dashboard/Shell";
import { usePreviewCart } from "@/components/menu/hooks";
import { MenuView } from "@/components/menu/MenuView";
import { PhoneFrame } from "@/components/menu/PhoneFrame";
import { Button, LinkButton } from "@/components/ui/Button";
import { Card, Field, Input, LocalizedField, Segmented, Switch } from "@/components/ui/Form";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { toast } from "@/components/ui/Toaster";
import { saveDesign } from "@/lib/actions";
import { deleteImage } from "@/lib/images";
import { useDemoState } from "@/lib/store";
import { THEME_LIST, THEME_PRESETS, isHexColor } from "@/lib/themes";
import type { DesignSettings, Lang, Restaurant, ThemeColors } from "@/lib/types";
import { cn } from "@/lib/utils";

type Identity = Pick<Restaurant, "name" | "description" | "logo" | "cover">;

const COLOR_FIELDS: { key: keyof ThemeColors; label: string }[] = [
  { key: "accent", label: "Акцент" },
  { key: "accentText", label: "Текст на акценте" },
  { key: "background", label: "Фон" },
  { key: "surface", label: "Карточки" },
  { key: "text", label: "Текст" },
  { key: "muted", label: "Вторичный текст" },
];

export default function DesignPage() {
  const s = useDemoState();
  if (!s) return <DashboardSkeleton />;
  return <DesignEditor key={s.restaurant.id} restaurant={s.restaurant} />;
}

function DesignEditor({ restaurant }: { restaurant: Restaurant }) {
  const s = useDemoState()!;
  const [design, setDesign] = useState<DesignSettings>(() => structuredClone(restaurant.design));
  const [identity, setIdentity] = useState<Identity>(() => ({
    name: restaurant.name,
    description: { ...restaurant.description },
    logo: restaurant.logo,
    cover: restaurant.cover,
  }));
  const [lang, setLang] = useState<Lang>("ru");
  const cart = usePreviewCart();

  const saved = s.restaurant;
  const dirty = useMemo(
    () =>
      JSON.stringify(design) !== JSON.stringify(saved.design) ||
      JSON.stringify(identity) !== JSON.stringify({ name: saved.name, description: saved.description, logo: saved.logo, cover: saved.cover }),
    [design, identity, saved],
  );

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const previewRestaurant: Restaurant = { ...saved, ...identity, design };

  const applyTheme = (id: DesignSettings["theme"]) =>
    setDesign((d) => ({ ...d, theme: id, colors: { ...THEME_PRESETS[id].colors } }));

  const setColor = (key: keyof ThemeColors, value: string) => setDesign((d) => ({ ...d, colors: { ...d.colors, [key]: value } }));

  const discard = () => {
    // Remove images uploaded during this editing session that were never saved.
    if (identity.logo !== saved.logo) void deleteImage(identity.logo);
    if (identity.cover !== saved.cover) void deleteImage(identity.cover);
    setDesign(structuredClone(saved.design));
    setIdentity({ name: saved.name, description: { ...saved.description }, logo: saved.logo, cover: saved.cover });
    toast("Изменения отменены", "info");
  };

  const save = () => {
    if (!identity.name.trim()) return toast("Название не может быть пустым", "error");
    const badColor = Object.values(design.colors).some((c) => !isHexColor(c));
    if (badColor) return toast("Проверьте цвета: формат #RRGGBB", "error");
    saveDesign(design, { ...identity, name: identity.name.trim() });
    toast("Дизайн сохранён и опубликован");
  };

  return (
    <>
      <PageHeader
        title="Дизайн меню"
        description="Adaptive Design Engine: одна система — индивидуальный стиль для каждого заведения."
        actions={
          <>
            <LinkButton href="/menu/" variant="secondary" external>
              <ExternalLink className="size-4" /> Открыть меню
            </LinkButton>
            <Button variant="secondary" onClick={discard} disabled={!dirty}>
              <RotateCcw className="size-4" /> Отменить
            </Button>
            <Button onClick={save} disabled={!dirty}>
              <Check className="size-4" /> Сохранить и опубликовать
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="font-semibold">Тема</h2>
            <p className="text-sm text-zinc-500">Выбор темы задаёт палитру, шрифты и скругления. Цвета можно донастроить ниже.</p>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
              {THEME_LIST.map((th) => (
                <button
                  key={th.id}
                  onClick={() => applyTheme(th.id)}
                  className={cn(
                    "group overflow-hidden rounded-xl border-2 text-left transition",
                    design.theme === th.id ? "border-ink" : "border-transparent ring-1 ring-zinc-200 hover:ring-zinc-300",
                  )}
                >
                  <div className="h-20 p-2.5" style={{ background: th.colors.background }}>
                    <div className="flex h-full gap-1.5">
                      {[0, 1].map((i) => (
                        <div key={i} className="flex flex-1 flex-col justify-end p-1.5" style={{ background: th.colors.surface, borderRadius: th.radius / 2, border: `1px solid ${th.colors.border}` }}>
                          <div className="h-1.5 w-3/4 rounded-full" style={{ background: th.colors.text, opacity: 0.8 }} />
                          <div className="mt-1 h-3 w-3 self-end rounded-full" style={{ background: th.colors.accent }} />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">{th.name}</div>
                      <div className="truncate text-xs text-zinc-500">{th.tagline}</div>
                    </div>
                    {design.theme === th.id && <Check className="size-4 shrink-0" />}
                  </div>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold">Цвета</h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {COLOR_FIELDS.map((f) => (
                <ColorInput key={f.key} label={f.label} value={design.colors[f.key]} onChange={(v) => setColor(f.key, v)} />
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold">Заведение</h2>
            <div className="mt-4 grid gap-5 md:grid-cols-[160px_1fr]">
              <div>
                <span className="mb-1.5 block text-sm font-medium text-zinc-800">Логотип</span>
                <ImageUpload value={identity.logo} onChange={(v) => setIdentity((i) => ({ ...i, logo: v }))} aspect="1 / 1" label="Логотип" maxSize={512} keepTransparency />
              </div>
              <div className="space-y-4">
                <Field label="Название">
                  <Input value={identity.name} maxLength={40} onChange={(e) => setIdentity((i) => ({ ...i, name: e.target.value }))} />
                </Field>
                <LocalizedField label="Описание" multiline value={identity.description} onChange={(v) => setIdentity((i) => ({ ...i, description: v }))} />
              </div>
            </div>
            <div className="mt-5">
              <span className="mb-1.5 block text-sm font-medium text-zinc-800">Обложка</span>
              <ImageUpload value={identity.cover} onChange={(v) => setIdentity((i) => ({ ...i, cover: v }))} aspect="16 / 6" label="Загрузить обложку" maxSize={1800} />
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold">Карточки и изображения</h2>
            <div className="mt-4 space-y-5">
              <div>
                <span className="mb-1.5 block text-sm font-medium text-zinc-800">Стиль карточек</span>
                <Segmented
                  value={design.cardStyle}
                  onChange={(v) => setDesign((d) => ({ ...d, cardStyle: v }))}
                  options={[
                    { value: "grid", label: <><LayoutGrid className="size-4" /> Плитка</> },
                    { value: "list", label: <><List className="size-4" /> Список</> },
                    { value: "magazine", label: <><Newspaper className="size-4" /> Журнал</> },
                  ]}
                />
              </div>
              <div className="flex items-center justify-between gap-4 rounded-xl border border-zinc-200 p-3.5">
                <div className="flex items-center gap-3">
                  <ImageIcon className="size-5 text-zinc-400" />
                  <div>
                    <div className="text-sm font-medium">Показывать фото блюд</div>
                    <div className="text-xs text-zinc-500">Выключите для компактного текстового меню</div>
                  </div>
                </div>
                <Switch checked={design.showImages} onChange={(v) => setDesign((d) => ({ ...d, showImages: v }))} label="Показывать фото" />
              </div>
              <div className={cn("grid gap-4 sm:grid-cols-2", !design.showImages && "pointer-events-none opacity-40")}>
                <div>
                  <span className="mb-1.5 block text-sm font-medium text-zinc-800">Пропорции фото</span>
                  <Segmented
                    value={design.imageRatio}
                    onChange={(v) => setDesign((d) => ({ ...d, imageRatio: v }))}
                    options={[
                      { value: "landscape", label: "4:3" },
                      { value: "square", label: "1:1" },
                      { value: "portrait", label: "4:5" },
                    ]}
                  />
                </div>
                <div>
                  <span className="mb-1.5 block text-sm font-medium text-zinc-800">Скругление фото</span>
                  <Segmented
                    value={design.imageRadius}
                    onChange={(v) => setDesign((d) => ({ ...d, imageRadius: v }))}
                    options={[
                      { value: "none", label: "Нет" },
                      { value: "soft", label: "Мягкое" },
                      { value: "round", label: "Сильное" },
                    ]}
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="xl:sticky xl:top-8 xl:self-start">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <span className={cn("size-2 rounded-full", dirty ? "bg-amber-500" : "bg-emerald-500")} />
              {dirty ? "Есть несохранённые изменения" : "Опубликовано"}
            </div>
            <div className="flex rounded-lg bg-zinc-100 p-0.5">
              {(["ru", "kz", "en"] as Lang[]).map((l) => (
                <button key={l} onClick={() => setLang(l)} className={cn("rounded-md px-2.5 py-1 text-xs font-semibold", lang === l ? "bg-white shadow-sm" : "text-zinc-500")}>
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <PhoneFrame>
            <MenuView
              mode="preview"
              restaurant={previewRestaurant}
              categories={s.categories}
              products={s.products}
              cart={cart}
              lang={lang}
              onLangChange={setLang}
            />
          </PhoneFrame>
          <p className="mt-3 text-center text-xs text-zinc-500">Живой предпросмотр — можно листать и открывать блюда</p>
        </div>
      </div>
    </>
  );
}

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value);
  const [prev, setPrev] = useState(value);
  if (value !== prev) {
    setPrev(value);
    setText(value);
  }
  return (
    <label className="flex items-center gap-3 rounded-xl border border-zinc-200 p-2 pr-3">
      <span className="relative size-10 shrink-0 overflow-hidden rounded-lg ring-1 ring-black/10" style={{ background: value }}>
        <input type="color" value={isHexColor(value) ? value : "#000000"} onChange={(e) => onChange(e.target.value.toUpperCase())} className="absolute inset-0 size-full cursor-pointer opacity-0" aria-label={label} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs text-zinc-500">{label}</span>
        <input
          value={text}
          onChange={(e) => {
            const v = e.target.value.trim();
            setText(v);
            if (isHexColor(v)) onChange(v.toUpperCase());
          }}
          maxLength={7}
          className="w-full bg-transparent font-mono text-sm uppercase outline-none"
        />
      </span>
    </label>
  );
}
