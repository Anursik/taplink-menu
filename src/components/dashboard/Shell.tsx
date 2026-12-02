"use client";

import {
  BarChart3,
  ExternalLink,
  LayoutDashboard,
  ListTree,
  Menu as MenuIcon,
  Palette,
  QrCode,
  ReceiptText,
  Settings,
  UtensilsCrossed,
  X,
  BookOpen,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { useDemoState } from "@/lib/store";
import { asset, cn } from "@/lib/utils";
import { useImageSrc } from "@/lib/images";

const NAV = [
  { href: "/dashboard/", label: "Overview", icon: LayoutDashboard },
  { href: "/menu/", label: "Меню", icon: BookOpen, external: true },
  { href: "/dashboard/categories/", label: "Категории", icon: ListTree },
  { href: "/dashboard/products/", label: "Блюда", icon: UtensilsCrossed },
  { href: "/dashboard/design/", label: "Дизайн", icon: Palette },
  { href: "/dashboard/orders/", label: "Заказы", icon: ReceiptText, badge: "orders" as const },
  { href: "/dashboard/qr/", label: "QR Code", icon: QrCode },
  { href: "/dashboard/analytics/", label: "Аналитика", icon: BarChart3 },
  { href: "/dashboard/settings/", label: "Настройки", icon: Settings },
];

function normalize(path: string) {
  return path.endsWith("/") ? path : `${path}/`;
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = normalize(usePathname() ?? "/");
  const state = useDemoState();
  const newOrders = state?.orders.filter((o) => o.status === "new").length ?? 0;
  const logo = useImageSrc(state?.restaurant.logo);

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Link href="/" onClick={onNavigate}>
          <Logo />
        </Link>
      </div>

      <div className="mx-3 mb-3 flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-2.5 shadow-sm">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="" className="size-9 rounded-lg object-cover" />
        ) : (
          <div className="grid size-9 place-items-center rounded-lg bg-ink text-sm font-bold text-white">
            {state?.restaurant.name.charAt(0) ?? "N"}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">{state?.restaurant.name ?? "…"}</div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-600">
            <span className="size-1.5 rounded-full bg-emerald-500" /> Published
          </div>
        </div>
      </div>

      <nav className="thin-scroll flex-1 space-y-0.5 overflow-y-auto px-3">
        {NAV.map((item) => {
          const active = !item.external && (item.href === "/dashboard/" ? pathname === "/dashboard/" : pathname.startsWith(item.href));
          const cls = cn(
            "group flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition",
            active ? "bg-ink text-white shadow-sm" : "text-zinc-600 hover:bg-zinc-100 hover:text-ink",
          );
          const inner = (
            <>
              <item.icon className={cn("size-[18px]", active ? "text-white" : "text-zinc-400 group-hover:text-ink")} />
              <span className="flex-1">{item.label}</span>
              {item.external && <ExternalLink className="size-3.5 text-zinc-400" />}
              {item.badge === "orders" && newOrders > 0 && (
                <span className={cn("rounded-full px-1.5 text-xs font-semibold tabular-nums", active ? "bg-white text-ink" : "bg-brand text-white")}>
                  {newOrders}
                </span>
              )}
            </>
          );
          return item.external ? (
            <a key={item.href} href={asset(item.href)} target="_blank" rel="noopener noreferrer" className={cls} onClick={onNavigate}>
              {inner}
            </a>
          ) : (
            <Link key={item.href} href={item.href} className={cls} onClick={onNavigate}>
              {inner}
            </Link>
          );
        })}
      </nav>

      <div className="m-3 rounded-xl bg-zinc-100 p-3 text-xs leading-relaxed text-zinc-600">
        <div className="font-semibold text-ink">Демо-версия</div>
        Данные хранятся только в этом браузере. Сбросить — в «Настройках».
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="min-h-dvh bg-zinc-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-zinc-200 bg-zinc-50/80 backdrop-blur lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-200 bg-white/85 px-4 backdrop-blur lg:hidden">
        <Link href="/">
          <Logo />
        </Link>
        <button onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-lg hover:bg-zinc-100" aria-label="Открыть меню">
          <MenuIcon className="size-5" />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] animate-[slide-in_0.25s_ease-out] bg-zinc-50 shadow-pop">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-3 grid size-10 place-items-center rounded-lg hover:bg-zinc-200" aria-label="Закрыть меню">
              <X className="size-5" />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <main className="lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</div>
      </main>
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1 text-[15px] text-zinc-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div aria-busy="true">
      <div className="skeleton h-8 w-48 rounded-lg" />
      <div className="skeleton mt-2 h-4 w-72 rounded" />
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-28 rounded-2xl" />
        ))}
      </div>
      <div className="skeleton mt-4 h-72 rounded-2xl" />
    </div>
  );
}
