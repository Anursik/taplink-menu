import type { CSSProperties } from "react";
import type { DesignSettings, ThemeColors, ThemeId } from "./types";

export type FontRole = "sans" | "serif" | "display";

export interface ThemePreset {
  id: ThemeId;
  name: string;
  tagline: string;
  colors: ThemeColors;
  headingFont: FontRole;
  /** Base corner radius for cards/buttons in px. */
  radius: number;
  /** Uppercase, tracked category labels. */
  uppercaseLabels: boolean;
}

export const THEME_PRESETS: Record<ThemeId, ThemePreset> = {
  "dark-premium": {
    id: "dark-premium",
    name: "Dark Premium",
    tagline: "Глубокий тёмный фон и золото",
    colors: {
      background: "#0B0B0C",
      surface: "#17171A",
      text: "#F5F5F4",
      muted: "#A1A1AA",
      accent: "#E3B66C",
      accentText: "#14110B",
      border: "#2A2A2E",
    },
    headingFont: "sans",
    radius: 18,
    uppercaseLabels: true,
  },
  "minimal-light": {
    id: "minimal-light",
    name: "Minimal Light",
    tagline: "Чистый белый, максимум воздуха",
    colors: {
      background: "#F7F7F5",
      surface: "#FFFFFF",
      text: "#0A0A0A",
      muted: "#71717A",
      accent: "#0A0A0A",
      accentText: "#FFFFFF",
      border: "#E7E7E4",
    },
    headingFont: "sans",
    radius: 14,
    uppercaseLabels: false,
  },
  elegant: {
    id: "elegant",
    name: "Elegant Restaurant",
    tagline: "Кремовые тона и классическая типографика",
    colors: {
      background: "#F3EDE3",
      surface: "#FFFCF6",
      text: "#2A2017",
      muted: "#7D6B57",
      accent: "#7A2E1F",
      accentText: "#FFF8EE",
      border: "#E2D6C4",
    },
    headingFont: "serif",
    radius: 6,
    uppercaseLabels: true,
  },
  colorful: {
    id: "colorful",
    name: "Modern Colorful",
    tagline: "Яркий акцент и дружелюбные формы",
    colors: {
      background: "#FFF6EC",
      surface: "#FFFFFF",
      text: "#1C1917",
      muted: "#78716C",
      accent: "#FF5A1F",
      accentText: "#FFFFFF",
      border: "#FBDDC2",
    },
    headingFont: "display",
    radius: 24,
    uppercaseLabels: false,
  },
};

export const THEME_LIST = Object.values(THEME_PRESETS);

const FONT_VAR: Record<FontRole, string> = {
  sans: "var(--font-sans)",
  serif: "var(--font-serif)",
  display: "var(--font-display)",
};

/** Converts design settings into CSS custom properties consumed by the menu components. */
export function designToCssVars(design: DesignSettings): CSSProperties {
  const preset = THEME_PRESETS[design.theme] ?? THEME_PRESETS["dark-premium"];
  const c = design.colors;
  const imageRadius =
    design.imageRadius === "none" ? 0 : design.imageRadius === "round" ? preset.radius + 6 : Math.max(8, preset.radius - 4);
  return {
    "--m-bg": c.background,
    "--m-surface": c.surface,
    "--m-text": c.text,
    "--m-muted": c.muted,
    "--m-accent": c.accent,
    "--m-accent-text": c.accentText,
    "--m-border": c.border,
    "--m-radius": `${preset.radius}px`,
    "--m-img-radius": `${imageRadius}px`,
    "--m-heading": FONT_VAR[preset.headingFont],
  } as CSSProperties;
}

export function imageAspect(ratio: DesignSettings["imageRatio"]): string {
  return ratio === "square" ? "1 / 1" : ratio === "portrait" ? "4 / 5" : "4 / 3";
}

export function isHexColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}
