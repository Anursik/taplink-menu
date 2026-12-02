"use client";

import { forwardRef, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import type { Lang, Localized } from "@/lib/types";
import { cn } from "@/lib/utils";

export const fieldClass =
  "w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-[15px] text-ink shadow-sm transition placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-4 focus:ring-zinc-900/5 disabled:bg-zinc-50";

export function Field({ label, hint, error, children, className }: { label?: ReactNode; hint?: ReactNode; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      {label && <span className="mb-1.5 block text-sm font-medium text-zinc-800">{label}</span>}
      {children}
      {error ? (
        <span className="mt-1.5 block text-xs font-medium text-red-600">{error}</span>
      ) : (
        hint && <span className="mt-1.5 block text-xs text-zinc-500">{hint}</span>
      )}
    </label>
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cn(fieldClass, "h-11", className)} {...props} />;
});

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldClass, "min-h-[88px] resize-y py-2.5", className)} {...props} />;
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(fieldClass, "h-11 appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9", className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2371717a' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }} {...props}>
      {children}
    </select>
  );
}

export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-50",
        checked ? "bg-ink" : "bg-zinc-300",
      )}
    >
      <span className={cn("inline-block size-5 rounded-full bg-white shadow transition-transform", checked ? "translate-x-[22px]" : "translate-x-0.5")} />
    </button>
  );
}

export function Segmented<T extends string>({ value, onChange, options, className }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode }[]; className?: string }) {
  return (
    <div className={cn("inline-flex w-full rounded-xl bg-zinc-100 p-1", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            "flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-medium transition",
            value === o.value ? "bg-white text-ink shadow-sm" : "text-zinc-500 hover:text-ink",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const LANG_TABS: { id: Lang; label: string }[] = [
  { id: "ru", label: "RU" },
  { id: "kz", label: "KZ" },
  { id: "en", label: "EN" },
];

/** Text field with RU / KZ / EN tabs. Russian is required, the rest fall back to Russian. */
export function LocalizedField({
  label,
  value,
  onChange,
  multiline,
  placeholder,
  error,
}: {
  label: string;
  value: Localized;
  onChange: (v: Localized) => void;
  multiline?: boolean;
  placeholder?: string;
  error?: string;
}) {
  const [lang, setLang] = useState<Lang>("ru");
  const current = value[lang] ?? "";
  const set = (text: string) => onChange({ ...value, [lang]: text });
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-zinc-800">{label}</span>
        <div className="flex rounded-lg bg-zinc-100 p-0.5">
          {LANG_TABS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLang(l.id)}
              className={cn(
                "relative rounded-md px-2.5 py-1 text-xs font-semibold transition",
                lang === l.id ? "bg-white text-ink shadow-sm" : "text-zinc-500 hover:text-ink",
              )}
            >
              {l.label}
              {l.id !== "ru" && !value[l.id]?.trim() && <span className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-amber-400" title="Не заполнено" />}
            </button>
          ))}
        </div>
      </div>
      {multiline ? (
        <Textarea value={current} onChange={(e) => set(e.target.value)} placeholder={lang === "ru" ? placeholder : value.ru || placeholder} />
      ) : (
        <Input value={current} onChange={(e) => set(e.target.value)} placeholder={lang === "ru" ? placeholder : value.ru || placeholder} />
      )}
      {error ? (
        <span className="mt-1.5 block text-xs font-medium text-red-600">{error}</span>
      ) : (
        lang !== "ru" && <span className="mt-1.5 block text-xs text-zinc-500">Если поле пустое, гостям показывается русский вариант.</span>
      )}
    </div>
  );
}

export function Badge({ children, tone = "neutral", className }: { children: ReactNode; tone?: "neutral" | "green" | "amber" | "red" | "blue" | "violet" | "brand" | "dark"; className?: string }) {
  const tones = {
    neutral: "bg-zinc-100 text-zinc-700",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
    amber: "bg-amber-50 text-amber-700 ring-amber-600/20",
    red: "bg-red-50 text-red-700 ring-red-600/15",
    blue: "bg-sky-50 text-sky-700 ring-sky-600/15",
    violet: "bg-violet-50 text-violet-700 ring-violet-600/15",
    brand: "bg-brand-soft text-brand ring-brand/20",
    dark: "bg-ink text-white",
  } as const;
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-transparent ring-inset", tones[tone], className)}>{children}</span>;
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl border border-zinc-200/80 bg-white shadow-card", className)}>{children}</div>;
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-lg", className)} />;
}
