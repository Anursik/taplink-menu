"use client";

import { ArrowRight, Eye, ListTree, Palette, Plus, QrCode, ReceiptText, UtensilsCrossed, ExternalLink } from "lucide-react";
import Link from "next/link";
import { AreaChart, ChartLegend, ColumnChart } from "@/components/dashboard/Charts";
import { OrderStatusBadge, TestBadge } from "@/components/dashboard/OrderStatusBadge";
import { DashboardSkeleton, PageHeader } from "@/components/dashboard/Shell";
import { LinkButton } from "@/components/ui/Button";
import { Badge, Card } from "@/components/ui/Form";
import { ordersSeries, realTotals, viewsSeries } from "@/lib/analytics";
import { useDemoState } from "@/lib/store";
import { formatPrice, timeAgo } from "@/lib/utils";

export default function OverviewPage() {
  const s = useDemoState();
  if (!s) return <DashboardSkeleton />;

  const views = viewsSeries(s);
  const orders = ordersSeries(s);
  const real = realTotals(s);
  const testViews = views.reduce((a, d) => a + d.test, 0);
  const testOrders = orders.reduce((a, d) => a + d.test, 0);
  const visibleProducts = s.products.filter((p) => p.isVisible).length;
  const recent = [...s.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  const stats = [
    { label: "Блюд в меню", value: s.products.length, sub: `${visibleProducts} опубликовано`, icon: UtensilsCrossed },
    { label: "Категорий", value: s.categories.length, sub: `${s.categories.filter((c) => c.isVisible).length} видимых`, icon: ListTree },
    { label: "Просмотры меню · 14 дн", value: real.views + testViews, sub: `ваши: ${real.views}`, icon: Eye, test: s.showTestData },
    { label: "Заказы · 14 дн", value: real.orders + testOrders, sub: `ваши: ${real.orders}`, icon: ReceiptText, test: s.showTestData },
  ];

  return (
    <>
      <PageHeader
        title={s.restaurant.name}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            Статус меню: <Badge tone="green">● Published</Badge>
          </span>
        }
        actions={
          <>
            <LinkButton href="/menu/" variant="secondary" external>
              <ExternalLink className="size-4" /> Открыть меню
            </LinkButton>
            <LinkButton href="/dashboard/products/?new=1">
              <Plus className="size-4" /> Добавить блюдо
            </LinkButton>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((st) => (
          <Card key={st.label} className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-zinc-500 sm:text-sm">{st.label}</span>
              <st.icon className="size-4 shrink-0 text-zinc-400" />
            </div>
            <div className="mt-2 text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">{st.value.toLocaleString("ru-RU")}</div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
              {st.sub}
              {st.test && <span className="text-amber-600">+ тест</span>}
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold">Просмотры меню</h2>
              <p className="text-sm text-zinc-500">Последние 14 дней</p>
            </div>
            {s.showTestData && <TestBadge />}
          </div>
          <AreaChart data={views} />
          <div className="mt-3">
            <ChartLegend showTest={s.showTestData} />
          </div>
        </Card>
        <Card className="p-5 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold">Заказы по дням</h2>
              <p className="text-sm text-zinc-500">Последние 14 дней</p>
            </div>
            {s.showTestData && <TestBadge />}
          </div>
          <ColumnChart data={orders} height={180} unit="заказов" />
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Card className="overflow-hidden lg:col-span-3">
          <div className="flex items-center justify-between px-5 pt-5">
            <h2 className="font-semibold">Последние заказы</h2>
            <Link href="/dashboard/orders/" className="inline-flex items-center gap-1 text-sm font-medium text-zinc-500 hover:text-ink">
              Все заказы <ArrowRight className="size-4" />
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-zinc-100">
            {recent.map((o) => (
              <li key={o.id}>
                <Link href={`/dashboard/orders/?id=${o.id}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-zinc-50">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-zinc-100 text-xs font-semibold text-zinc-600">
                    {o.number.split("-")[1]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 truncate text-sm font-medium">
                      {o.customerName}
                      {o.isDemo && <span className="text-xs font-normal text-amber-600">тест</span>}
                    </div>
                    <div className="truncate text-xs text-zinc-500">
                      {o.items.reduce((a, i) => a + i.quantity, 0)} шт. · {timeAgo(o.createdAt)}
                    </div>
                  </div>
                  <div className="hidden text-sm font-semibold tabular-nums sm:block">{formatPrice(o.total)}</div>
                  <OrderStatusBadge status={o.status} />
                </Link>
              </li>
            ))}
            {recent.length === 0 && <li className="px-5 py-10 text-center text-sm text-zinc-500">Заказов пока нет</li>}
          </ul>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h2 className="font-semibold">Быстрые действия</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              { href: "/dashboard/products/?new=1", label: "Новое блюдо", icon: Plus },
              { href: "/dashboard/design/", label: "Изменить дизайн", icon: Palette },
              { href: "/dashboard/qr/", label: "Скачать QR", icon: QrCode },
              { href: "/dashboard/orders/", label: "Заказы", icon: ReceiptText },
            ].map((a) => (
              <Link
                key={a.href}
                href={a.href}
                className="group flex flex-col gap-3 rounded-xl border border-zinc-200 p-4 transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-card"
              >
                <span className="grid size-9 place-items-center rounded-lg bg-zinc-100 transition group-hover:bg-ink group-hover:text-white">
                  <a.icon className="size-4" />
                </span>
                <span className="text-sm font-medium">{a.label}</span>
              </Link>
            ))}
          </div>
          <div className="mt-4 rounded-xl bg-zinc-50 p-4 text-sm text-zinc-600">
            <div className="font-medium text-ink">Выручка по вашим заказам</div>
            <div className="mt-1 text-2xl font-semibold tabular-nums text-ink">{formatPrice(real.revenue)}</div>
            <div className="mt-0.5 text-xs">Без учёта тестовых данных и отменённых заказов</div>
          </div>
        </Card>
      </div>
    </>
  );
}
