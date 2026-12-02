"use client";

import { useState } from "react";
import type { DayPoint, RankItem } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/** Legend shared by all charts: real local data vs. labelled test data. */
export function ChartLegend({ showTest }: { showTest: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2.5 rounded-sm bg-brand" /> Ваши действия
      </span>
      {showTest && (
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-zinc-300" /> Тестовые данные
        </span>
      )}
    </div>
  );
}

/** Stacked column chart: test (grey) + real (brand). Hover/tap shows values. */
export function ColumnChart({ data, height = 220, unit }: { data: DayPoint[]; height?: number; unit: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.real + d.test));
  const nice = niceMax(max);
  const h = hover !== null ? data[hover] : null;

  return (
    <div>
      <div className="mb-2 h-5 text-xs text-zinc-500">
        {h ? (
          <span>
            <b className="text-ink">{h.label}</b> · ваши: <b className="text-brand">{h.real}</b>
            {h.test > 0 && (
              <>
                {" "}
                · тестовые: <b className="text-zinc-700">{h.test}</b>
              </>
            )}{" "}
            {unit}
          </span>
        ) : (
          <span>Наведите на столбец, чтобы увидеть значения</span>
        )}
      </div>
      <div className="flex gap-2">
        <div className="flex flex-col justify-between pb-6 text-right text-[11px] tabular-nums text-zinc-400" style={{ height }}>
          <span>{nice}</span>
          <span>{Math.round(nice / 2)}</span>
          <span>0</span>
        </div>
        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col justify-between" style={{ height: height - 24 }}>
            {[0, 1, 2].map((i) => (
              <div key={i} className="border-t border-dashed border-zinc-200" />
            ))}
          </div>
          <div className="relative flex items-end gap-[3px] sm:gap-1.5" style={{ height: height - 24 }} onMouseLeave={() => setHover(null)}>
            {data.map((d, i) => {
              const total = d.real + d.test;
              return (
                <button
                  key={d.key}
                  type="button"
                  aria-label={`${d.label}: ${total}`}
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  onClick={() => setHover(i)}
                  className="group flex h-full flex-1 flex-col justify-end"
                >
                  <div
                    className={cn("flex w-full flex-col overflow-hidden rounded-t-[5px] transition-opacity", hover !== null && hover !== i && "opacity-50")}
                    style={{ height: `${(total / nice) * 100}%`, minHeight: total > 0 ? 2 : 0 }}
                  >
                    {d.real > 0 && <div className="w-full bg-brand" style={{ flex: d.real }} />}
                    {d.test > 0 && <div className="w-full bg-zinc-300 group-hover:bg-zinc-400" style={{ flex: d.test }} />}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex gap-[3px] text-[10px] text-zinc-400 sm:gap-1.5">
            {data.map((d, i) => (
              <span key={d.key} className="flex-1 truncate text-center">
                {i % 2 === 0 || data.length <= 8 ? d.label.split(" ")[0] : ""}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Smooth area chart for trend (combined values). */
export function AreaChart({ data, height = 160 }: { data: DayPoint[]; height?: number }) {
  const w = 600;
  const values = data.map((d) => d.real + d.test);
  const max = niceMax(Math.max(1, ...values));
  const pts = values.map((v, i) => [(i / Math.max(1, values.length - 1)) * w, height - (v / max) * (height - 10) - 4] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${w},${height} L0,${height} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" className="h-40 w-full" role="img" aria-label="Динамика">
      <defs>
        <linearGradient id="area-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ff5a1f" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ff5a1f" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#area-fill)" />
      <path d={line} fill="none" stroke="#ff5a1f" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

export function RankBars({ items, unit }: { items: RankItem[]; unit: string }) {
  const max = Math.max(1, ...items.map((i) => i.real + i.test));
  if (items.length === 0) return <p className="py-8 text-center text-sm text-zinc-500">Пока нет данных — оформите заказ в публичном меню.</p>;
  return (
    <ul className="space-y-3.5">
      {items.map((it, idx) => (
        <li key={it.id}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate">
              <span className="mr-2 text-zinc-400 tabular-nums">{idx + 1}</span>
              {it.label}
            </span>
            <span className="shrink-0 font-semibold tabular-nums">
              {it.real + it.test} <span className="font-normal text-zinc-400">{unit}</span>
            </span>
          </div>
          <div className="flex h-2 overflow-hidden rounded-full bg-zinc-100">
            <div className="bg-brand" style={{ width: `${(it.real / max) * 100}%` }} />
            <div className="bg-zinc-300" style={{ width: `${(it.test / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Donut({ items }: { items: RankItem[] }) {
  const palette = ["#0a0a0a", "#ff5a1f", "#71717a", "#fdba74", "#d4d4d8", "#a1a1aa", "#fed7aa"];
  const total = items.reduce((s, i) => s + i.real + i.test, 0);
  if (total === 0) return <p className="py-8 text-center text-sm text-zinc-500">Пока нет данных.</p>;
  let acc = 0;
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <div className="@container"><div className="flex flex-col items-center gap-5 @sm:flex-row">
      <svg viewBox="0 0 100 100" className="size-36 shrink-0 -rotate-90">
        {items.map((it, i) => {
          const v = (it.real + it.test) / total;
          const seg = (
            <circle
              key={it.id}
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke={palette[i % palette.length]}
              strokeWidth="14"
              strokeDasharray={`${Math.max(0, v * c - 1.5)} ${c}`}
              strokeDashoffset={-acc * c}
            />
          );
          acc += v;
          return seg;
        })}
      </svg>
      <ul className="w-full min-w-0 flex-1 space-y-2 text-sm">
        {items.map((it, i) => (
          <li key={it.id} className="flex items-center gap-2">
            <span className="size-2.5 shrink-0 rounded-sm" style={{ background: palette[i % palette.length] }} />
            <span className="min-w-0 flex-1 truncate">{it.label}</span>
            <span className="tabular-nums text-zinc-500">{Math.round(((it.real + it.test) / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div></div>
  );
}

function niceMax(v: number): number {
  if (v <= 5) return 5;
  const pow = 10 ** Math.floor(Math.log10(v));
  const n = v / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * pow;
}
