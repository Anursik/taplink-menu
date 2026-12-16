"use client";

import { useEffect, useState } from "react";
import type { CheckoutInput } from "@/components/menu/CartSheet";
import { usePreviewCart } from "@/components/menu/hooks";
import { MenuView } from "@/components/menu/MenuView";
import { ENJOY_WHATSAPP, enjoyCategories, enjoyProducts, enjoyRestaurant } from "@/lib/enjoy";
import type { Lang, Order } from "@/lib/types";
import { formatPrice, tr, uid } from "@/lib/utils";
import { withVariants } from "@/lib/variants";

const orderable = withVariants(enjoyProducts);

function whatsappUrl(order: Order): string {
  const text = [
    "ДЕМО-ЗАКАЗ из онлайн-меню",
    "",
    ...order.items.map((i) => `${i.quantity} × ${i.name} = ${formatPrice(i.price * i.quantity)}`),
    "",
    `Итого: ${formatPrice(order.total)}`,
    `Имя: ${order.customerName}`,
    `Телефон: ${order.customerPhone}`,
    ...(order.comment ? [`Комментарий: ${order.comment}`] : []),
  ].join("\n");
  return `https://wa.me/${ENJOY_WHATSAPP}?text=${encodeURIComponent(text)}`;
}

export function EnjoyMenu() {
  const cart = usePreviewCart();
  const [lang, setLang] = useState<Lang>("ru");
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang === "kz" ? "kk" : lang;
  }, [lang]);

  const checkout = (input: CheckoutInput): Order => {
    const items = cart.items.flatMap((i) => {
      const p = orderable.find((x) => x.id === i.productId);
      return p ? [{ productId: p.id, name: tr(p.name, "ru"), price: p.price, quantity: i.quantity }] : [];
    });
    const next: Order = {
      id: uid("enjoy"),
      number: "",
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone,
      comment: input.comment.trim(),
      items,
      total: items.reduce((s, i) => s + i.price * i.quantity, 0),
      status: "new",
      createdAt: new Date().toISOString(),
      isDemo: true,
    };
    setOrder(next);
    cart.clear();
    return next;
  };

  return (
    <>
      <p className="bg-[#2A2017] px-4 py-2 text-center text-xs leading-snug text-[#F3EDE3]">
        Демо для ENJOY cafe от qalam.studio.semey. Фото блюд для примера.
      </p>
      <MenuView
        mode="live"
        restaurant={enjoyRestaurant}
        categories={enjoyCategories}
        products={enjoyProducts}
        cart={cart}
        lang={lang}
        langs={["ru", "kz"]}
        onLangChange={setLang}
        onCheckout={checkout}
        activeOrder={order}
        whatsappUrl={whatsappUrl}
      />
    </>
  );
}
