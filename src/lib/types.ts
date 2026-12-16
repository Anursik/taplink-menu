export type Lang = "ru" | "kz" | "en";

/** Text available in several languages. Russian is always required and used as fallback. */
export interface Localized {
  ru: string;
  kz?: string;
  en?: string;
}

export type ThemeId = "dark-premium" | "minimal-light" | "elegant" | "colorful";
export type CardStyle = "grid" | "list" | "magazine";
export type ImageRatio = "square" | "landscape" | "portrait";
export type ImageRadius = "none" | "soft" | "round";

export interface ThemeColors {
  background: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
  border: string;
}

export interface DesignSettings {
  theme: ThemeId;
  colors: ThemeColors;
  cardStyle: CardStyle;
  showImages: boolean;
  imageRatio: ImageRatio;
  imageRadius: ImageRadius;
}

export interface Restaurant {
  id: string;
  name: string;
  description: Localized;
  slug: string;
  /** Image reference: "/images/..." (bundled), "idb:<id>" (uploaded, IndexedDB) or null. */
  logo: string | null;
  cover: string | null;
  address: Localized;
  phone: string;
  instagram: string;
  workingHours: Localized;
  language: Lang;
  status: "published" | "draft";
  design: DesignSettings;
}

export interface Category {
  id: string;
  name: Localized;
  sortOrder: number;
  isVisible: boolean;
}

export type ProductTag = "hit" | "new" | "spicy" | "veg";

export interface ProductVariant {
  /** Size, e.g. "0,5 л". Empty when only the price differs. */
  label: string;
  price: number;
}

export interface Product {
  id: string;
  categoryId: string;
  name: Localized;
  description: Localized;
  composition: Localized;
  /** Base price; the lowest one when there are variants. */
  price: number;
  variants?: ProductVariant[];
  weight: string;
  image: string | null;
  tags: ProductTag[];
  isAvailable: boolean;
  isVisible: boolean;
}

export type OrderStatus = "new" | "accepted" | "cooking" | "ready" | "completed" | "cancelled";

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  number: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  total: number;
  comment: string;
  status: OrderStatus;
  createdAt: string;
  /** Seeded example orders are marked so they are never shown as real activity. */
  isDemo: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface Analytics {
  /** Menu opens by real visitors in this browser, per day (YYYY-MM-DD). */
  menuViewsByDay: Record<string, number>;
  /** Dish detail opens in this browser. */
  productViews: Record<string, number>;
}

export interface DemoState {
  schemaVersion: number;
  restaurant: Restaurant;
  categories: Category[];
  products: Product[];
  orders: Order[];
  cart: CartItem[];
  orderCounter: number;
  analytics: Analytics;
  showTestData: boolean;
  /** Order id of the visitor's most recent order, to show live status in the menu. */
  lastOrderId: string | null;
}
