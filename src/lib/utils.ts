import type { Lang, Localized } from "./types";

export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

/** Prefix a public asset path with the GitHub Pages base path. */
export function asset(path: string): string {
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

const priceFormatter = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });

export function formatPrice(value: number): string {
  return `${priceFormatter.format(Math.round(value))} ₸`;
}

/** Card price: "от 1 290 ₸" when a dish has several prices. */
export function formatProductPrice(p: { price: number; variants?: unknown[] }, lang: Lang): string {
  const price = formatPrice(p.price);
  if (!p.variants?.length) return price;
  return lang === "kz" ? `${price}-ден бастап` : lang === "en" ? `from ${price}` : `от ${price}`;
}

export function tr(text: Localized | undefined, lang: Lang): string {
  if (!text) return "";
  return (text[lang] && text[lang]!.trim()) || text.ru;
}

export function uid(prefix = "id"): string {
  const rnd =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${rnd}`;
}

export function dayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function lastNDays(n: number): Date[] {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  return Array.from({ length: n }, (_, i) => new Date(today.getTime() - (n - 1 - i) * 86_400_000));
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("ru-RU", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.round(diff / 60000);
  if (min < 1) return "только что";
  if (min < 60) return `${min} мин назад`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} ч назад`;
  return formatDateTime(iso);
}

/** Formats input as a Kazakhstan phone number: +7 (7xx) xxx-xx-xx */
export function formatPhone(input: string): string {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith("8")) digits = "7" + digits.slice(1);
  if (!digits.startsWith("7")) digits = "7" + digits;
  digits = digits.slice(0, 11);
  const p = digits.slice(1);
  let out = "+7";
  if (p.length > 0) out += ` (${p.slice(0, 3)}`;
  if (p.length >= 3) out += ")";
  if (p.length > 3) out += ` ${p.slice(3, 6)}`;
  if (p.length > 6) out += `-${p.slice(6, 8)}`;
  if (p.length > 8) out += `-${p.slice(8, 10)}`;
  return out;
}

/**
 * Masked phone input handler. When the user deletes a formatting character
 * (")", "-", space), also delete the preceding digit so backspace never gets stuck.
 */
export function nextPhoneValue(prev: string, input: string): string {
  const digits = (s: string) => s.replace(/\D/g, "");
  if (input.length < prev.length && digits(input) === digits(prev)) {
    const d = digits(prev).slice(0, -1);
    return d.length <= 1 ? "+7" : formatPhone(d);
  }
  return input.length < 3 ? "+7" : formatPhone(input);
}

export function isValidPhone(input: string): boolean {
  return input.replace(/\D/g, "").length === 11;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}

export function pluralRu(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
