"use client";

import { CheckCircle2, AlertCircle, Info } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

type ToastKind = "success" | "error" | "info";
interface Toast {
  id: number;
  kind: ToastKind;
  message: string;
}

let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function toast(message: string, kind: ToastKind = "success") {
  const id = nextId++;
  toasts = [...toasts, { id, kind, message }];
  emit();
  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    emit();
  }, 3200);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const EMPTY: Toast[] = [];

export function Toaster() {
  const list = useSyncExternalStore(subscribe, () => toasts, () => EMPTY);
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4 sm:bottom-6"
    >
      {list.map((t) => {
        const Icon = t.kind === "success" ? CheckCircle2 : t.kind === "error" ? AlertCircle : Info;
        return (
          <div
            key={t.id}
            className="pointer-events-auto flex max-w-sm animate-slide-up items-center gap-2.5 rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-pop"
          >
            <Icon
              className={cn(
                "size-4 shrink-0",
                t.kind === "success" && "text-emerald-400",
                t.kind === "error" && "text-red-400",
                t.kind === "info" && "text-sky-300",
              )}
            />
            {t.message}
          </div>
        );
      })}
    </div>
  );
}
