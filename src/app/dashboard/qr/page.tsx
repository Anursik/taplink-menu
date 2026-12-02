"use client";

import { AlertTriangle, Copy, Download, ExternalLink, Nfc, Printer } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DashboardSkeleton, PageHeader } from "@/components/dashboard/Shell";
import { Button } from "@/components/ui/Button";
import { Card, Field, Input, Segmented, Switch } from "@/components/ui/Form";
import { toast } from "@/components/ui/Toaster";
import { buildPngBlob, buildSvg, contrastRatio, downloadBlob } from "@/lib/qr";
import { useDemoState } from "@/lib/store";
import { isHexColor } from "@/lib/themes";
import { BASE_PATH } from "@/lib/utils";

const PRESETS = [
  { fg: "#0A0A0A", bg: "#FFFFFF", label: "Классика" },
  { fg: "#FFFFFF", bg: "#0A0A0A", label: "Инверсия" },
  { fg: "#7A2E1F", bg: "#FFF8EE", label: "Бордо" },
  { fg: "#1E3A8A", bg: "#FFFFFF", label: "Синий" },
];

function useMenuUrl() {
  const [url, setUrl] = useState("");
  useEffect(() => {
    setUrl(`${window.location.origin}${BASE_PATH}/menu/`);
  }, []);
  return url;
}

export default function QrPage() {
  const s = useDemoState();
  const autoUrl = useMenuUrl();
  const [custom, setCustom] = useState<string | null>(null);
  const [fg, setFg] = useState("#0A0A0A");
  const [bg, setBg] = useState("#FFFFFF");
  const [withLogo, setWithLogo] = useState(true);
  const [size, setSize] = useState<"512" | "1024" | "2048">("1024");

  const url = (custom ?? autoUrl).trim();
  const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])/i.test(url);
  const validUrl = /^https?:\/\/\S+$/i.test(url);
  const colorsOk = isHexColor(fg) && isHexColor(bg);
  const contrast = colorsOk ? contrastRatio(fg, bg) : 0;
  const lowContrast = colorsOk && contrast < 4;

  const svg = useMemo(() => (validUrl && colorsOk ? buildSvg({ text: url, fg, bg, withLogo }) : ""), [url, fg, bg, withLogo, validUrl, colorsOk]);
  const svgUrl = useMemo(() => (svg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` : ""), [svg]);

  if (!s) return <DashboardSkeleton />;
  const fileBase = `${s.restaurant.slug || "menu"}-qr`;

  const downloadPng = async () => {
    try {
      const blob = await buildPngBlob({ text: url, fg, bg, withLogo, size: Number(size) });
      downloadBlob(blob, `${fileBase}.png`);
      toast("PNG скачан");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Ошибка", "error");
    }
  };
  const downloadSvg = () => {
    downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `${fileBase}.svg`);
    toast("SVG скачан");
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast("Ссылка скопирована");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      toast(ok ? "Ссылка скопирована" : "Не удалось скопировать", ok ? "success" : "error");
    }
  };
  const print = () => {
    const w = window.open("", "_blank", "width=600,height=800");
    if (!w) return toast("Разрешите всплывающие окна для печати", "error");
    w.document.write(`<!doctype html><title>${s.restaurant.name} — QR</title><style>body{font-family:system-ui,sans-serif;display:flex;justify-content:center;padding:40px;margin:0}.card{width:320px;border:1px solid #e4e4e7;border-radius:24px;padding:32px;text-align:center}h1{font-size:22px;margin:0 0 4px}p{color:#71717a;margin:0 0 20px;font-size:14px}small{display:block;margin-top:16px;color:#a1a1aa;font-size:11px;letter-spacing:.1em}</style><div class="card"><h1>${s.restaurant.name}</h1><p>Отсканируйте, чтобы открыть меню</p>${svg}<small>TAPLINK MENU</small></div><script>onload=()=>{print()}</script>`);
    w.document.close();
  };

  return (
    <>
      <PageHeader title="QR-код меню" description="Настоящий QR-код, который ведёт гостей на ваше публичное меню. Распечатайте его на столы, стойку или наклейку с NFC." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="font-semibold">Ссылка</h2>
            <div className="mt-4 space-y-3">
              <Field
                label="Адрес публичного меню"
                hint={custom === null ? "Определён автоматически по текущему адресу сайта." : "Указан вручную."}
              >
                <Input value={url} onChange={(e) => setCustom(e.target.value)} spellCheck={false} />
              </Field>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={copy} disabled={!validUrl}>
                  <Copy className="size-4" /> Копировать ссылку
                </Button>
                <a href={validUrl ? url : undefined} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-medium shadow-sm hover:bg-zinc-50">
                  <ExternalLink className="size-4" /> Открыть
                </a>
                {custom !== null && (
                  <Button variant="ghost" size="sm" onClick={() => setCustom(null)}>
                    Сбросить на авто
                  </Button>
                )}
              </div>
              {!validUrl && <p className="text-sm font-medium text-red-600">Введите адрес, начинающийся с https://</p>}
              {isLocal && (
                <div className="flex gap-2.5 rounded-xl bg-amber-50 p-3.5 text-sm text-amber-900">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  <span>
                    Сайт открыт локально (localhost) — телефон не сможет открыть такую ссылку. После публикации на GitHub Pages адрес будет вида{" "}
                    <code className="break-all rounded bg-amber-100 px-1">https://USERNAME.github.io/taplink-menu/menu/</code> и QR заработает автоматически.
                  </span>
                </div>
              )}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold">Оформление</h2>
            <div className="mt-4 space-y-5">
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => {
                      setFg(p.fg);
                      setBg(p.bg);
                    }}
                    className="inline-flex h-9 items-center gap-2 rounded-full border border-zinc-200 bg-white pl-1.5 pr-3 text-sm font-medium hover:border-zinc-300"
                  >
                    <span className="flex size-6 overflow-hidden rounded-full ring-1 ring-black/10">
                      <span className="flex-1" style={{ background: p.fg }} />
                      <span className="flex-1" style={{ background: p.bg }} />
                    </span>
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <ColorRow label="Цвет кода" value={fg} onChange={setFg} />
                <ColorRow label="Фон" value={bg} onChange={setBg} />
              </div>
              {lowContrast && (
                <p className="flex items-center gap-2 text-sm font-medium text-amber-700">
                  <AlertTriangle className="size-4" /> Низкий контраст ({contrast.toFixed(1)}:1) — код может плохо сканироваться.
                </p>
              )}
              <div className="flex items-center justify-between gap-4 rounded-xl border border-zinc-200 p-3.5">
                <div>
                  <div className="text-sm font-medium">Логотип TAPLINK в центре</div>
                  <div className="text-xs text-zinc-500">Используется коррекция ошибок уровня H (30%) — код остаётся читаемым</div>
                </div>
                <Switch checked={withLogo} onChange={setWithLogo} label="Логотип" />
              </div>
              <div>
                <span className="mb-1.5 block text-sm font-medium text-zinc-800">Размер PNG</span>
                <Segmented
                  value={size}
                  onChange={setSize}
                  options={[
                    { value: "512", label: "512 px" },
                    { value: "1024", label: "1024 px" },
                    { value: "2048", label: "2048 px" },
                  ]}
                />
              </div>
            </div>
          </Card>

          <Card className="flex gap-4 p-5">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-zinc-100">
              <Nfc className="size-5" />
            </div>
            <div className="text-sm text-zinc-600">
              <div className="font-semibold text-ink">NFC-метки</div>
              Запишите эту же ссылку на NFC-метку (например, приложением NFC Tools) — гость просто прикладывает телефон к столу и открывает меню.
            </div>
          </Card>
        </div>

        <div className="lg:sticky lg:top-8 lg:self-start">
          <Card className="p-6">
            <div className="mx-auto max-w-[300px] overflow-hidden rounded-2xl ring-1 ring-zinc-200" style={{ background: bg }}>
              {svgUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={svgUrl} alt={`QR-код: ${url}`} className="block size-full" />
              ) : (
                <div className="skeleton aspect-square w-full" />
              )}
            </div>
            <p className="mt-4 break-all text-center font-mono text-xs text-zinc-500">{url}</p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Button onClick={downloadPng} disabled={!svg}>
                <Download className="size-4" /> PNG
              </Button>
              <Button variant="secondary" onClick={downloadSvg} disabled={!svg}>
                <Download className="size-4" /> SVG
              </Button>
              <Button variant="secondary" className="col-span-2" onClick={print} disabled={!svg}>
                <Printer className="size-4" /> Печать тейбл-тента
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

function ColorRow({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center gap-3 rounded-xl border border-zinc-200 p-2 pr-3">
      <span className="relative size-10 shrink-0 overflow-hidden rounded-lg ring-1 ring-black/10" style={{ background: isHexColor(value) ? value : "#fff" }}>
        <input type="color" value={isHexColor(value) ? value : "#000000"} onChange={(e) => onChange(e.target.value.toUpperCase())} className="absolute inset-0 cursor-pointer opacity-0" aria-label={label} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-zinc-500">{label}</span>
        <input value={value} maxLength={7} onChange={(e) => onChange(e.target.value.trim().toUpperCase())} className="w-full bg-transparent font-mono text-sm outline-none" />
      </span>
    </label>
  );
}
