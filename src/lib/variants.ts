import type { Product } from "./types";

/** Cart id of a product's size/price option. */
export function variantId(productId: string, index: number): string {
  return `${productId}::${index}`;
}

/** Adds one orderable entry per variant, so cart lines resolve to the chosen name and price. */
export function withVariants(products: Product[]): Product[] {
  return products.flatMap((p) => {
    if (!p.variants?.length) return [p];
    return [
      p,
      ...p.variants.map((v, i): Product => {
        const add = (s?: string) => (s && v.label ? `${s}, ${v.label}` : s);
        return {
          ...p,
          id: variantId(p.id, i),
          name: { ru: add(p.name.ru) ?? "", kz: add(p.name.kz), en: add(p.name.en) },
          price: v.price,
          variants: undefined,
        };
      }),
    ];
  });
}
