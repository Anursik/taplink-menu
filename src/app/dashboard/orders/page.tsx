"use client";

import { ChevronDown, MessageSquare, Phone, ReceiptText } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { OrderStatusBadge } from "@/components/dashboard/OrderStatusBadge";
import { DashboardSkeleton, PageHeader } from "@/components/dashboard/Shell";
import { Button, LinkButton } from "@/components/ui/Button";
import { Badge, Card, Select } from "@/components/ui/Form";
import { toast } from "@/components/ui/Toaster";
import { setOrderStatus } from "@/lib/actions";
import { ORDER_STATUS_LABELS } from "@/lib/i18n";
import { useDemoState } from "@/lib/store";
import type { Order, OrderStatus } from "@/lib/types";
import { cn, formatDateTime, formatPrice, timeAgo } from "@/lib/utils";

const STATUSES: OrderStatus[] = ["new", "accepted", "cooking", "ready", "completed", "cancelled"];
const NEXT: Partial<Record<OrderStatus, { status: OrderStatus; label: string }>> = {
  new: { status: "accepted", label: "Принять заказ" },
  accepted: { status: "cooking", label: "Начать готовить" },
  cooking: { status: "ready", label: "Заказ готов" },
  ready: { status: "completed", label: "Завершить" },
};

export default function OrdersPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Orders />
    </Suspense>
  );
}

function Orders() {
  const s = useDemoState();
  const params = useSearchParams();
  const [filter, setFilter] = useState<OrderStatus | "all" | "active">("active");
  const [expanded, setExpanded] = useState<string | null>(() => params.get("id"));

  if (!s) return <DashboardSkeleton />;
  const orders = [...s.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const isActive = (o: Order) => !["completed", "cancelled"].includes(o.status);
  const filtered = orders.filter((o) => (filter === "all" ? true : filter === "active" ? isActive(o) : o.status === filter));
  const countOf = (f: typeof filter) => orders.filter((o) => (f === "all" ? true : f === "active" ? isActive(o) : o.status === f)).length;

  const tabs: { id: typeof filter; label: string }[] = [
    { id: "active", label: "Активные" },
    { id: "all", label: "Все" },
    ...STATUSES.map((st) => ({ id: st, label: ORDER_STATUS_LABELS[st].ru })),
  ];

  return (
    <>
      <PageHeader
        title="Заказы"
        description="Заказы из публичного меню появляются здесь автоматически — даже если меню открыто в соседней вкладке."
        actions={
          <LinkButton href="/menu/" variant="secondary" external>
            Сделать тестовый заказ
          </LinkButton>
        }
      />

      <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            onClick={() => setFilter(tb.id)}
            className={cn(
              "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition",
              filter === tb.id ? "border-ink bg-ink text-white" : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300",
            )}
          >
            {tb.label}
            <span className={cn("text-xs tabular-nums", filter === tb.id ? "text-white/70" : "text-zinc-400")}>{countOf(tb.id)}</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="flex flex-col items-center px-6 py-16 text-center">
          <div className="grid size-14 place-items-center rounded-2xl bg-zinc-100">
            <ReceiptText className="size-6 text-zinc-500" />
          </div>
          <p className="mt-4 font-medium">Здесь пока пусто</p>
          <p className="mt-1 max-w-sm text-sm text-zinc-500">Откройте публичное меню, добавьте блюда в корзину и оформите заказ — он сразу появится в этом списке.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((o) => (
            <OrderCard key={o.id} order={o} open={expanded === o.id} onToggle={() => setExpanded(expanded === o.id ? null : o.id)} />
          ))}
        </div>
      )}
    </>
  );
}

function OrderCard({ order: o, open, onToggle }: { order: Order; open: boolean; onToggle: () => void }) {
  const next = NEXT[o.status];
  const qty = o.items.reduce((a, i) => a + i.quantity, 0);
  const change = (status: OrderStatus) => {
    setOrderStatus(o.id, status);
    toast(`${o.number}: ${ORDER_STATUS_LABELS[status].ru}`);
  };
  return (
    <Card className={cn("overflow-hidden transition", o.status === "new" && "ring-2 ring-brand/30")}>
      <button onClick={onToggle} className="flex w-full items-center gap-3 px-4 py-4 text-left sm:px-5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold tracking-tight">{o.number}</span>
            <OrderStatusBadge status={o.status} />
            {o.isDemo && <Badge tone="amber">Тестовый</Badge>}
          </div>
          <div className="mt-1 truncate text-sm text-zinc-500">
            {o.customerName} · {qty} шт. · {timeAgo(o.createdAt)}
          </div>
        </div>
        <span className="text-base font-semibold tabular-nums">{formatPrice(o.total)}</span>
        <ChevronDown className={cn("size-5 shrink-0 text-zinc-400 transition", open && "rotate-180")} />
      </button>

      {open && (
        <div className="animate-fade-in border-t border-zinc-100 bg-zinc-50/50 px-4 py-4 sm:px-5">
          <div className="grid gap-5 md:grid-cols-[1fr_280px]">
            <div>
              <div className="text-xs font-medium uppercase tracking-wide text-zinc-500">Состав заказа</div>
              <ul className="mt-2 divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white">
                {o.items.map((i) => (
                  <li key={i.productId} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm">
                    <span className="min-w-0 truncate">
                      <span className="mr-2 font-semibold tabular-nums">{i.quantity}×</span>
                      {i.name}
                    </span>
                    <span className="shrink-0 tabular-nums text-zinc-600">{formatPrice(i.price * i.quantity)}</span>
                  </li>
                ))}
                <li className="flex justify-between px-3.5 py-2.5 text-sm font-semibold">
                  <span>Итого</span>
                  <span className="tabular-nums">{formatPrice(o.total)}</span>
                </li>
              </ul>
              {o.comment && (
                <div className="mt-3 flex gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">
                  <MessageSquare className="mt-0.5 size-4 shrink-0" />
                  {o.comment}
                </div>
              )}
            </div>
            <div className="space-y-3">
              <div className="rounded-xl border border-zinc-200 bg-white p-3.5 text-sm">
                <div className="font-medium">{o.customerName}</div>
                <a href={`tel:${o.customerPhone.replace(/[^\d+]/g, "")}`} className="mt-1 inline-flex items-center gap-1.5 text-zinc-600 hover:text-ink">
                  <Phone className="size-3.5" /> {o.customerPhone}
                </a>
                <div className="mt-1 text-xs text-zinc-500">{formatDateTime(o.createdAt)}</div>
              </div>
              {next && (
                <Button className="w-full" onClick={() => change(next.status)}>
                  {next.label}
                </Button>
              )}
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-zinc-500">Изменить статус</span>
                <Select value={o.status} onChange={(e) => change(e.target.value as OrderStatus)}>
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {ORDER_STATUS_LABELS[st].ru}
                    </option>
                  ))}
                </Select>
              </label>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
