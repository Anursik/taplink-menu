"use client";

import { clearImages, deleteImage } from "./images";
import { createSeedState } from "./seed";
import { getState, replaceState, updateState } from "./store";
import type { Category, DesignSettings, Order, OrderStatus, Product, Restaurant } from "./types";
import { dayKey, uid } from "./utils";

/* ---------------- Restaurant & design ---------------- */

export function updateRestaurant(patch: Partial<Omit<Restaurant, "design">>) {
  const prev = getState()?.restaurant;
  updateState((s) => ({ ...s, restaurant: { ...s.restaurant, ...patch } }));
  if (prev && patch.logo !== undefined && prev.logo !== patch.logo) void deleteImage(prev.logo);
  if (prev && patch.cover !== undefined && prev.cover !== patch.cover) void deleteImage(prev.cover);
}

export function saveDesign(
  design: DesignSettings,
  identity: Pick<Restaurant, "name" | "description" | "logo" | "cover">,
) {
  updateRestaurant(identity);
  updateState((s) => ({ ...s, restaurant: { ...s.restaurant, design } }));
}

/* ---------------- Categories ---------------- */

export function addCategory(name: Category["name"]): Category {
  const category: Category = { id: uid("cat"), name, sortOrder: 0, isVisible: true };
  updateState((s) => {
    category.sortOrder = s.categories.reduce((m, c) => Math.max(m, c.sortOrder), -1) + 1;
    return { ...s, categories: [...s.categories, category] };
  });
  return category;
}

export function updateCategory(id: string, patch: Partial<Omit<Category, "id">>) {
  updateState((s) => ({ ...s, categories: s.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
}

/** Deletes a category together with its dishes. */
export function deleteCategory(id: string) {
  const removed = getState()?.products.filter((p) => p.categoryId === id) ?? [];
  updateState((s) => ({
    ...s,
    categories: s.categories.filter((c) => c.id !== id),
    products: s.products.filter((p) => p.categoryId !== id),
    cart: s.cart.filter((i) => !removed.some((p) => p.id === i.productId)),
  }));
  removed.forEach((p) => void deleteImage(p.image));
}

export function moveCategory(id: string, direction: -1 | 1) {
  updateState((s) => {
    const sorted = [...s.categories].sort((a, b) => a.sortOrder - b.sortOrder);
    const idx = sorted.findIndex((c) => c.id === id);
    const target = idx + direction;
    if (idx < 0 || target < 0 || target >= sorted.length) return s;
    [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
    return { ...s, categories: sorted.map((c, i) => ({ ...c, sortOrder: i })) };
  });
}

/* ---------------- Products ---------------- */

export type ProductDraft = Omit<Product, "id">;

export function addProduct(draft: ProductDraft): Product {
  const product: Product = { ...draft, id: uid("dish") };
  updateState((s) => ({ ...s, products: [...s.products, product] }));
  return product;
}

export function updateProduct(id: string, patch: Partial<ProductDraft>) {
  const prev = getState()?.products.find((p) => p.id === id);
  updateState((s) => ({ ...s, products: s.products.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  if (prev && patch.image !== undefined && patch.image !== prev.image) void deleteImage(prev.image);
}

export function deleteProduct(id: string) {
  const prev = getState()?.products.find((p) => p.id === id);
  updateState((s) => ({
    ...s,
    products: s.products.filter((p) => p.id !== id),
    cart: s.cart.filter((i) => i.productId !== id),
  }));
  void deleteImage(prev?.image);
}

/* ---------------- Cart ---------------- */

export function addToCart(productId: string, quantity = 1) {
  updateState((s) => {
    const existing = s.cart.find((i) => i.productId === productId);
    const cart = existing
      ? s.cart.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(99, i.quantity + quantity) } : i))
      : [...s.cart, { productId, quantity: Math.min(99, quantity) }];
    return { ...s, cart };
  });
}

export function setCartQuantity(productId: string, quantity: number) {
  updateState((s) => ({
    ...s,
    cart:
      quantity <= 0
        ? s.cart.filter((i) => i.productId !== productId)
        : s.cart.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(99, quantity) } : i)),
  }));
}

export function clearCart() {
  updateState((s) => ({ ...s, cart: [] }));
}

/* ---------------- Orders ---------------- */

export function placeOrder(input: { customerName: string; customerPhone: string; comment: string }): Order {
  const s = getState();
  if (!s) throw new Error("Store unavailable");
  const items = s.cart
    .map((ci) => {
      const p = s.products.find((x) => x.id === ci.productId);
      if (!p || !p.isAvailable || !p.isVisible) return null;
      return { productId: p.id, name: p.name.ru, price: p.price, quantity: ci.quantity };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  if (items.length === 0) throw new Error("Корзина пуста");
  const counter = s.orderCounter + 1;
  const order: Order = {
    id: uid("order"),
    number: `NM-${counter}`,
    customerName: input.customerName.trim(),
    customerPhone: input.customerPhone.trim(),
    items,
    total: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    comment: input.comment.trim(),
    status: "new",
    createdAt: new Date().toISOString(),
    isDemo: false,
  };
  updateState((st) => ({
    ...st,
    orders: [order, ...st.orders],
    cart: [],
    orderCounter: counter,
    lastOrderId: order.id,
  }));
  return order;
}

export function setOrderStatus(id: string, status: OrderStatus) {
  updateState((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)) }));
}

export function deleteOrder(id: string) {
  updateState((s) => ({ ...s, orders: s.orders.filter((o) => o.id !== id) }));
}

/* ---------------- Analytics ---------------- */

export function trackMenuView() {
  const key = dayKey();
  updateState((s) => ({
    ...s,
    analytics: {
      ...s.analytics,
      menuViewsByDay: { ...s.analytics.menuViewsByDay, [key]: (s.analytics.menuViewsByDay[key] ?? 0) + 1 },
    },
  }));
}

export function trackProductView(productId: string) {
  updateState((s) => ({
    ...s,
    analytics: {
      ...s.analytics,
      productViews: { ...s.analytics.productViews, [productId]: (s.analytics.productViews[productId] ?? 0) + 1 },
    },
  }));
}

export function setShowTestData(value: boolean) {
  updateState((s) => ({ ...s, showTestData: value }));
}

/* ---------------- Reset ---------------- */

export async function resetDemo() {
  await clearImages();
  try {
    window.sessionStorage.clear();
  } catch {
    /* ignore */
  }
  replaceState(createSeedState());
}
