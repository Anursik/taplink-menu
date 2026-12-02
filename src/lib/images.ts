"use client";

import { useEffect, useState } from "react";
import { asset } from "./utils";

/**
 * Uploaded images live in IndexedDB (much larger quota than localStorage).
 * The data store only keeps a short reference: "idb:<id>".
 */
const DB_NAME = "taplink-menu-images";
const STORE = "images";
export const IDB_PREFIX = "idb:";
export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("IndexedDB недоступен в этом браузере"));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB error"));
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = run(t.objectStore(STORE));
    t.oncomplete = () => {
      db.close();
      resolve(req.result);
    };
    t.onerror = () => {
      db.close();
      reject(t.error ?? new Error("IndexedDB transaction failed"));
    };
  });
}

/** Resize to fit `maxSize` and re-encode as JPEG/PNG to keep storage small. */
async function compress(file: File, maxSize: number, keepTransparency: boolean): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas недоступен");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const type = keepTransparency ? "image/png" : "image/jpeg";
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Не удалось сжать изображение"))), type, 0.84),
  );
}

export async function saveImage(file: File, opts: { maxSize?: number; keepTransparency?: boolean } = {}): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Выберите файл изображения (JPG, PNG, WebP)");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Файл слишком большой — максимум 12 МБ");
  const blob = await compress(file, opts.maxSize ?? 1400, opts.keepTransparency ?? false);
  const id = `img_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  await tx("readwrite", (s) => s.put(blob, id));
  return IDB_PREFIX + id;
}

export async function deleteImage(ref: string | null | undefined): Promise<void> {
  if (!ref || !ref.startsWith(IDB_PREFIX)) return;
  urlCache.delete(ref);
  try {
    await tx("readwrite", (s) => s.delete(ref.slice(IDB_PREFIX.length)));
  } catch (err) {
    console.warn("[taplink] Could not delete image", err);
  }
}

export async function clearImages(): Promise<void> {
  urlCache.clear();
  try {
    await tx("readwrite", (s) => s.clear());
  } catch (err) {
    console.warn("[taplink] Could not clear images", err);
  }
}

const urlCache = new Map<string, string>();

async function loadImageUrl(ref: string): Promise<string | null> {
  const cached = urlCache.get(ref);
  if (cached) return cached;
  const blob = await tx<Blob | undefined>("readonly", (s) => s.get(ref.slice(IDB_PREFIX.length)) as IDBRequest<Blob | undefined>);
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  urlCache.set(ref, url);
  return url;
}

/** Resolve an image reference to a URL usable in <img src>. */
export function useImageSrc(ref: string | null | undefined): string | null {
  const isIdb = !!ref && ref.startsWith(IDB_PREFIX);
  const [idbUrl, setIdbUrl] = useState<{ ref: string; url: string | null } | null>(null);

  useEffect(() => {
    if (!ref || !isIdb) return;
    let cancelled = false;
    loadImageUrl(ref)
      .then((url) => !cancelled && setIdbUrl({ ref, url }))
      .catch(() => !cancelled && setIdbUrl({ ref, url: null }));
    return () => {
      cancelled = true;
    };
  }, [ref, isIdb]);

  if (!ref) return null;
  if (isIdb) return idbUrl?.ref === ref ? idbUrl.url : (urlCache.get(ref) ?? null);
  if (ref.startsWith("/")) return asset(ref);
  return ref;
}
