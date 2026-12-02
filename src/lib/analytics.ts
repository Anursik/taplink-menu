import type { DemoState } from "./types";
import { dayKey, lastNDays } from "./utils";

/**
 * Analytics = real local activity (views/orders made in this browser)
 * + optional TEST data, always labelled as such in the UI.
 */

/** Deterministic pseudo-random so test data looks the same on every load. */
function seeded(n: number): number {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export interface DayPoint {
  key: string;
  label: string;
  real: number;
  test: number;
}

const TEST_POPULARITY: Record<string, number> = {
  "nomad-classic": 46,
  shashlik: 41,
  cappuccino: 38,
  "strawberry-lemonade": 33,
  caesar: 29,
  ribeye: 24,
  tiramisu: 22,
  "eggs-benedict": 19,
  "bbq-burger": 17,
  "nomad-board": 12,
};

function dayLabel(d: Date) {
  return d.toLocaleDateString("ru-RU", { day: "numeric", month: "short" }).replace(".", "");
}

export function viewsSeries(s: DemoState, days = 14): DayPoint[] {
  return lastNDays(days).map((d, i) => {
    const key = dayKey(d);
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    const test = s.showTestData ? Math.round(120 + i * 4 + seeded(i) * 60 + (weekend ? 70 : 0)) : 0;
    return { key, label: dayLabel(d), real: s.analytics.menuViewsByDay[key] ?? 0, test };
  });
}

export function ordersSeries(s: DemoState, days = 14): DayPoint[] {
  return lastNDays(days).map((d, i) => {
    const key = dayKey(d);
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    const real = s.orders.filter((o) => !o.isDemo && o.status !== "cancelled" && dayKey(new Date(o.createdAt)) === key).length;
    const test = s.showTestData ? Math.round(9 + seeded(i + 100) * 9 + (weekend ? 7 : 0)) : 0;
    return { key, label: dayLabel(d), real, test };
  });
}

export interface RankItem {
  id: string;
  label: string;
  real: number;
  test: number;
}

/** Dishes ranked by quantity ordered (real orders) plus labelled test quantities. */
export function popularProducts(s: DemoState, limit = 6): RankItem[] {
  const map = new Map<string, RankItem>();
  for (const p of s.products) {
    map.set(p.id, { id: p.id, label: p.name.ru, real: 0, test: s.showTestData ? (TEST_POPULARITY[p.id] ?? 0) : 0 });
  }
  for (const o of s.orders) {
    if (o.isDemo || o.status === "cancelled") continue;
    for (const it of o.items) {
      const row = map.get(it.productId);
      if (row) row.real += it.quantity;
    }
  }
  return [...map.values()]
    .filter((r) => r.real + r.test > 0)
    .sort((a, b) => b.real + b.test - (a.real + a.test))
    .slice(0, limit);
}

export function popularCategories(s: DemoState): RankItem[] {
  const products = popularProducts(s, 999);
  const byCat = new Map<string, RankItem>();
  for (const c of s.categories) byCat.set(c.id, { id: c.id, label: c.name.ru, real: 0, test: 0 });
  for (const r of products) {
    const p = s.products.find((x) => x.id === r.id);
    const row = p && byCat.get(p.categoryId);
    if (row) {
      row.real += r.real;
      row.test += r.test;
    }
  }
  return [...byCat.values()].filter((r) => r.real + r.test > 0).sort((a, b) => b.real + b.test - (a.real + a.test));
}

export function realTotals(s: DemoState) {
  const realOrders = s.orders.filter((o) => !o.isDemo);
  const active = realOrders.filter((o) => o.status !== "cancelled");
  return {
    views: Object.values(s.analytics.menuViewsByDay).reduce((a, b) => a + b, 0),
    dishViews: Object.values(s.analytics.productViews).reduce((a, b) => a + b, 0),
    orders: realOrders.length,
    revenue: active.reduce((sum, o) => sum + o.total, 0),
  };
}
