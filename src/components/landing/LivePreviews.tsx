"use client";

import { useState } from "react";
import { usePreviewCart } from "@/components/menu/hooks";
import { MenuView } from "@/components/menu/MenuView";
import { PhoneFrame } from "@/components/menu/PhoneFrame";
import { seedCategories, seedProducts, seedRestaurant } from "@/lib/seed";
import { useDemoState } from "@/lib/store";
import { THEME_LIST, THEME_PRESETS } from "@/lib/themes";
import type { CardStyle, Lang, ThemeId } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Hero phone: shows the owner's current saved menu (or demo data before hydration). */
export function HeroPhone() {
  const s = useDemoState();
  const cart = usePreviewCart();
  const [lang, setLang] = useState<Lang>("ru");
  return (
    <PhoneFrame>
      <MenuView
        mode="preview"
        restaurant={s?.restaurant ?? seedRestaurant}
        categories={s?.categories ?? seedCategories}
        products={s?.products ?? seedProducts}
        cart={cart}
        lang={lang}
        onLangChange={setLang}
      />
    </PhoneFrame>
  );
}

const STYLE_FOR_THEME: Record<ThemeId, CardStyle> = {
  "dark-premium": "grid",
  "minimal-light": "list",
  elegant: "magazine",
  colorful: "grid",
};

/** Theme showcase: same data, four different looks — the Adaptive Design Engine. */
export function ThemeShowcase() {
  const [theme, setTheme] = useState<ThemeId>("elegant");
  const [lang, setLang] = useState<Lang>("ru");
  const cart = usePreviewCart();
  const preset = THEME_PRESETS[theme];
  const restaurant = {
    ...seedRestaurant,
    design: {
      ...seedRestaurant.design,
      theme,
      colors: preset.colors,
      cardStyle: STYLE_FOR_THEME[theme],
      imageRadius: theme === "colorful" ? ("round" as const) : ("soft" as const),
      imageRatio: theme === "elegant" ? ("landscape" as const) : theme === "colorful" ? ("square" as const) : ("landscape" as const),
    },
  };
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto]">
      <div className="grid gap-3 sm:grid-cols-2">
        {THEME_LIST.map((th) => (
          <button
            key={th.id}
            onClick={() => setTheme(th.id)}
            className={cn(
              "group rounded-2xl border p-4 text-left transition",
              theme === th.id ? "border-ink bg-white shadow-card" : "border-zinc-200 bg-white/60 hover:border-zinc-300 hover:bg-white",
            )}
          >
            <div className="flex items-center gap-3">
              <span className="flex -space-x-1.5">
                {[th.colors.background, th.colors.surface, th.colors.accent].map((c, i) => (
                  <span key={i} className="size-6 rounded-full ring-2 ring-white" style={{ background: c, boxShadow: "inset 0 0 0 1px rgb(0 0 0 / 0.08)" }} />
                ))}
              </span>
              <span className="font-semibold">{th.name}</span>
            </div>
            <p className="mt-2 text-sm text-zinc-500">{th.tagline}</p>
          </button>
        ))}
      </div>
      <PhoneFrame className="lg:mr-6">
        <MenuView
          key={theme}
          mode="preview"
          restaurant={restaurant}
          categories={seedCategories}
          products={seedProducts}
          cart={cart}
          lang={lang}
          onLangChange={setLang}
        />
      </PhoneFrame>
    </div>
  );
}
