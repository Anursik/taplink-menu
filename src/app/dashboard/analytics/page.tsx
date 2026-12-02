"use client";

import { Info } from "lucide-react";
import { AreaChart, ChartLegend, ColumnChart, Donut, RankBars } from "@/components/dashboard/Charts";
import { TestBadge } from "@/components/dashboard/OrderStatusBadge";
import { DashboardSkeleton, PageHeader } from "@/components/dashboard/Shell";
import { Card, Switch } from "@/components/ui/Form";
import { setShowTestData } from "@/lib/actions";
import { ordersSeries, popularCategories, popularProducts, realTotals, viewsSeries } from "@/lib/analytics";
import { useDemoState } from "@/lib/store";
import { formatPrice } from "@/lib/utils";

export default function AnalyticsPage() {
  const s = useDemoState();
  if (!s) return <DashboardSkeleton />;

  const views = viewsSeries(s);
  const orders = ordersSeries(s);
  const real = realTotals(s);
  const products = popularProducts(s);
  const categories = popularCategories(s);
  const avg = real.orders ? real.revenue / Math.max(1, s.orders.filter((o) => !o.isDemo && o.status !== "cancelled").length) : 0;
  const topViewed = Object.entries(s.analytics.productViews)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, n]) => ({ id, n, name: s.products.find((p) => p.id === id)?.name.ru ?? "Удалённое блюдо" }));

  return (
    <>
      <PageHeader
        title="Аналитика"
        description="Реальные действия в этом браузере + тестовые данные для демонстрации."
        actions={
          <label className="flex h-11 items-center gap-3 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm font-medium shadow-sm">
            Показывать тестовые данные
            <Switch checked={s.showTestData} onChange={setShowTestData} label="Тестовые данные" />
          </label>
        }
      />

      <div className="mb-4 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <Info className="mt-0.5 size-4 shrink-0" />
        <p>
          <b>Это демо-версия.</b> Серые значения — тестовые данные, они не являются реальной статистикой. Оранжевые — ваши действия: открытия меню, просмотры блюд и заказы,
          сделанные в этом браузере. У реальных клиентов TAPLINK MENU статистика собирается со всех устройств гостей.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[
          { label: "Ваши просмотры меню", value: real.views.toLocaleString("ru-RU") },
          { label: "Просмотры блюд", value: real.dishViews.toLocaleString("ru-RU") },
          { label: "Ваши заказы", value: real.orders.toLocaleString("ru-RU") },
          { label: "Средний чек", value: formatPrice(avg) },
        ].map((k) => (
          <Card key={k.label} className="p-4 sm:p-5">
            <div className="text-xs font-medium text-zinc-500 sm:text-sm">{k.label}</div>
            <div className="mt-2 text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">{k.value}</div>
          </Card>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <Header title="Просмотры меню" sub="14 дней" test={s.showTestData} />
          <ColumnChart data={views} unit="просмотров" />
          <div className="mt-3">
            <ChartLegend showTest={s.showTestData} />
          </div>
        </Card>
        <Card className="p-5">
          <Header title="Динамика заказов" sub="14 дней" test={s.showTestData} />
          <ColumnChart data={orders} unit="заказов" />
          <div className="mt-3">
            <ChartLegend showTest={s.showTestData} />
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3">
          <Header title="Популярные блюда" sub="По количеству в заказах" test={s.showTestData} />
          <RankBars items={products} unit="шт" />
        </Card>
        <Card className="p-5 lg:col-span-2">
          <Header title="Популярные категории" sub="Доля в заказах" test={s.showTestData} />
          <Donut items={categories} />
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <Header title="Тренд просмотров" sub="Сглаженный график" test={s.showTestData} />
          <AreaChart data={views} />
        </Card>
        <Card className="p-5">
          <Header title="Чаще всего открывают" sub="Ваши просмотры карточек блюд" />
          {topViewed.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-500">Откройте несколько блюд в публичном меню — здесь появится статистика.</p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {topViewed.map((t) => (
                <li key={t.id} className="flex justify-between py-2.5 text-sm">
                  <span className="truncate">{t.name}</span>
                  <span className="font-semibold tabular-nums">{t.n}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

function Header({ title, sub, test }: { title: string; sub: string; test?: boolean }) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="text-sm text-zinc-500">{sub}</p>
      </div>
      {test && <TestBadge />}
    </div>
  );
}
