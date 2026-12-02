"use client";

import { useSyncExternalStore } from "react";
import { SCHEMA_VERSION, createSeedState } from "./seed";
import type { DemoState } from "./types";

/**
 * Single local data store shared by the public menu and the dashboard.
 * - Persists to localStorage under one key.
 * - Notifies subscribers in this tab and syncs other open tabs via the `storage` event.
 * - Falls back to seed data when stored data is missing or corrupted.
 */
export const STORAGE_KEY = "taplink-menu:state:v1";

type Listener = () => void;

let state: DemoState | null = null;
const listeners = new Set<Listener>();
let storageListenerAttached = false;
let lastPersistError: string | null = null;

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Lightweight structural validation; anything unexpected triggers a reset to seed data. */
function isValidState(v: unknown): v is DemoState {
  if (!isObject(v)) return false;
  if (v.schemaVersion !== SCHEMA_VERSION) return false;
  const r = v.restaurant;
  if (!isObject(r) || typeof r.name !== "string" || !isObject(r.design) || !isObject(r.description)) return false;
  if (!Array.isArray(v.categories) || !Array.isArray(v.products) || !Array.isArray(v.orders) || !Array.isArray(v.cart)) return false;
  if (!v.categories.every((c) => isObject(c) && typeof c.id === "string" && isObject(c.name))) return false;
  if (!v.products.every((p) => isObject(p) && typeof p.id === "string" && typeof p.price === "number" && isObject(p.name))) return false;
  if (!v.orders.every((o) => isObject(o) && typeof o.id === "string" && Array.isArray(o.items))) return false;
  if (!isObject(v.analytics) || typeof v.orderCounter !== "number") return false;
  return true;
}

function readFromStorage(): DemoState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed: unknown = JSON.parse(raw);
    if (isValidState(parsed)) return parsed;
    console.warn("[taplink] Stored data is invalid or outdated — loading demo data.");
  } catch (err) {
    console.warn("[taplink] Could not read stored data — loading demo data.", err);
  }
  return createSeedState();
}

function persist(next: DemoState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    lastPersistError = null;
  } catch (err) {
    lastPersistError = err instanceof Error ? err.message : "Storage error";
    console.error("[taplink] Could not save data to localStorage", err);
  }
}

function emit() {
  listeners.forEach((l) => l());
}

export function getState(): DemoState | null {
  if (typeof window === "undefined") return null;
  if (!state) {
    state = readFromStorage();
    // Make sure first-run seed data is written so other tabs see the same state.
    persist(state);
  }
  return state;
}

export function getPersistError(): string | null {
  return lastPersistError;
}

/** Apply an immutable update to the store. Returns the new state. */
export function updateState(updater: (s: DemoState) => DemoState): DemoState {
  const current = getState();
  if (!current) throw new Error("Store is only available in the browser");
  const next = updater(current);
  state = next;
  persist(next);
  emit();
  return next;
}

export function replaceState(next: DemoState) {
  state = next;
  persist(next);
  emit();
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  if (!storageListenerAttached && typeof window !== "undefined") {
    storageListenerAttached = true;
    window.addEventListener("storage", (e) => {
      if (e.key !== STORAGE_KEY) return;
      state = readFromStorage();
      emit();
    });
  }
  return () => listeners.delete(listener);
}

const getServerSnapshot = () => null;

/** React hook: returns the whole state, or null during prerender / before hydration. */
export function useDemoState(): DemoState | null {
  return useSyncExternalStore(subscribe, getState, getServerSnapshot);
}
