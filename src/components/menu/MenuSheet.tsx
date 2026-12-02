"use client";

import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Bottom sheet (phone) / centered dialog (wide screens) styled with the menu theme.
 * `contained` keeps it inside the preview frame instead of covering the viewport.
 */
export function MenuSheet({
  open,
  onClose,
  contained,
  children,
  label,
  closeLabel,
}: {
  open: boolean;
  onClose: () => void;
  contained: boolean;
  children: ReactNode;
  label: string;
  closeLabel: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    let prev = "";
    if (!contained) {
      prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      if (!contained) document.body.style.overflow = prev;
    };
  }, [open, onClose, contained]);

  if (!open) return null;
  return (
    <div className={cn(contained ? "absolute" : "fixed", "inset-0 z-50 flex items-end justify-center @2xl:items-center @2xl:p-6")}>
      <div className="absolute inset-0 animate-fade-in bg-black/55 backdrop-blur-[2px]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="no-scrollbar relative max-h-[92%] w-full animate-slide-up overflow-y-auto rounded-t-[28px] bg-[var(--m-surface)] text-[var(--m-text)] shadow-pop @2xl:max-w-lg @2xl:animate-scale-in @2xl:rounded-[28px]"
      >
        <button
          onClick={onClose}
          aria-label={closeLabel}
          className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/65"
        >
          <X className="size-5" />
        </button>
        {children}
      </div>
    </div>
  );
}
