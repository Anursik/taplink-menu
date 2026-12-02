"use client";

import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { saveImage, useImageSrc } from "@/lib/images";
import { cn } from "@/lib/utils";
import { toast } from "./Toaster";

interface ImageUploadProps {
  value: string | null;
  onChange: (ref: string | null) => void;
  aspect?: string;
  label?: string;
  maxSize?: number;
  keepTransparency?: boolean;
  round?: boolean;
  className?: string;
}

/**
 * Upload via click or drag & drop. Images are compressed in the browser
 * and stored in IndexedDB; only a short reference is kept in the data store.
 */
export function ImageUpload({ value, onChange, aspect = "4 / 3", label = "Загрузить фото", maxSize, keepTransparency, round, className }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const src = useImageSrc(value);

  const handle = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const ref = await saveImage(file, { maxSize, keepTransparency });
      onChange(ref);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Не удалось загрузить изображение", "error");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className={className}>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          void handle(e.dataTransfer.files[0]);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
        style={{ aspectRatio: aspect }}
        className={cn(
          "group relative w-full cursor-pointer overflow-hidden border-2 border-dashed bg-zinc-50 transition",
          round ? "rounded-full" : "rounded-2xl",
          drag ? "border-brand bg-brand-soft" : "border-zinc-200 hover:border-zinc-300",
        )}
      >
        {src ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 grid place-items-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/40 group-hover:opacity-100">
              <span className="flex items-center gap-1.5 text-sm font-medium">
                <Upload className="size-4" /> Заменить
              </span>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 p-3 text-center text-zinc-500">
            <ImagePlus className="size-6" />
            <span className="text-sm font-medium text-zinc-700">{label}</span>
            {!round && <span className="text-xs">JPG, PNG или WebP · перетащите файл сюда</span>}
          </div>
        )}
        {busy && (
          <div className="absolute inset-0 grid place-items-center bg-white/70">
            <Loader2 className="size-6 animate-spin text-zinc-600" />
          </div>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => void handle(e.target.files?.[0])} />
      {value && (
        <button
          type="button"
          onClick={() => onChange(null)}
          className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-red-600"
        >
          <Trash2 className="size-3.5" /> Удалить изображение
        </button>
      )}
    </div>
  );
}
