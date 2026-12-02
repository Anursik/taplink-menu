"use client";

import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  Globe,
  LayoutDashboard,
  Menu as MenuIcon,
  Nfc,
  Palette,
  QrCode,
  ReceiptText,
  RefreshCw,
  ScanLine,
  Smartphone,
  Sparkles,
  Timer,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Logo, LogoMark } from "@/components/brand/Logo";
import { buttonClass, LinkButton } from "@/components/ui/Button";
import { asset, cn } from "@/lib/utils";
import { LeadModal } from "./LeadModal";
import { HeroPhone, ThemeShowcase } from "./LivePreviews";

const NAV = [
  { href: "#features", label: "Возможности" },
  { href: "#how", label: "Как это работает" },
  { href: "#pricing", label: "Тарифы" },
  { href: "#demo", label: "Демо" },
];

export function Landing() {
  const [lead, setLead] = useState<{ open: boolean; plan: string | null }>({ open: false, plan: null });
  const openLead = (plan: string | null = null) => setLead({ open: true, plan });

  return (
    <div className="overflow-x-clip">
      <Header onTry={() => openLead()} />
      <Hero />
      <Features />
      <DemoSection />
      <QrNfc />
      <DashboardSection />
      <HowItWorks />
      <Benefits />
      <Pricing onSelect={openLead} />
      <Faq />
      <FinalCta onLead={() => openLead()} />
      <Footer />
      <LeadModal open={lead.open} plan={lead.plan} onClose={() => setLead({ open: false, plan: null })} />
    </div>
  );
}

/* ---------------- Header ---------------- */

function Header({ onTry }: { onTry: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-ink/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" aria-label="TAPLINK MENU">
          <Logo inverted />
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="rounded-lg px-3 py-2 text-sm text-white/70 transition hover:text-white">
              {n.label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <Link href="/dashboard/" className="rounded-lg px-3 py-2 text-sm text-white/70 transition hover:text-white">
            Войти в демо
          </Link>
          <button onClick={onTry} className={buttonClass("brand", "sm")}>
            Попробовать
          </button>
        </div>
        <button onClick={() => setOpen((v) => !v)} className="grid size-10 place-items-center rounded-lg text-white md:hidden" aria-label="Меню">
          {open ? <X className="size-5" /> : <MenuIcon className="size-5" />}
        </button>
      </div>
      {open && (
        <div className="animate-fade-in border-t border-white/10 px-4 pb-5 md:hidden">
          <nav className="flex flex-col py-2">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="py-3 text-[15px] text-white/80">
                {n.label}
              </a>
            ))}
            <Link href="/dashboard/" className="py-3 text-[15px] text-white/80">
              Панель управления
            </Link>
          </nav>
          <button
            onClick={() => {
              setOpen(false);
              onTry();
            }}
            className={buttonClass("brand", "lg", "w-full")}
          >
            Попробовать
          </button>
        </div>
      )}
    </header>
  );
}

/* ---------------- Hero ---------------- */

function Hero() {
  return (
    <section className="relative overflow-hidden bg-ink pb-20 pt-28 text-white sm:pt-36 lg:pb-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage: "linear-gradient(rgb(255 255 255 / 0.12) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.12) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at 50% 30%, black 20%, transparent 70%)",
        }}
      />
      <div aria-hidden className="pointer-events-none absolute -right-40 top-20 size-[520px] rounded-full bg-brand/25 blur-[120px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="animate-slide-up">
          <a href="#demo" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 py-1 pl-1 pr-3 text-sm text-white/80 transition hover:bg-white/10">
            <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-semibold text-white">NEW</span>
            QR + NFC меню для заведений Казахстана
            <ArrowRight className="size-3.5" />
          </a>
          <h1 className="mt-6 text-[44px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-6xl lg:text-7xl">
            Ваше меню.
            <br />
            <span className="text-white/45">Всегда онлайн.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/65">
            Современное цифровое меню для вашего заведения. Красиво, удобно и доступно в одно касание.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <LinkButton href="/menu/" variant="brand" size="lg">
              Посмотреть демо <ArrowRight className="size-4" />
            </LinkButton>
            <LinkButton href="/dashboard/" variant="outline-light" size="lg">
              <LayoutDashboard className="size-4" /> Панель управления
            </LinkButton>
          </div>
          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-8">
            {[
              { k: "3 языка", v: "RU · KZ · EN" },
              { k: "1 касание", v: "QR и NFC" },
              { k: "0 ₸", v: "за хостинг демо" },
            ].map((s) => (
              <div key={s.k}>
                <dt className="text-xl font-semibold tracking-tight sm:text-2xl">{s.k}</dt>
                <dd className="mt-1 text-sm text-white/50">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative animate-scale-in [animation-delay:120ms]">
          <HeroPhone />
          <div className="absolute -left-2 top-24 hidden animate-slide-up rounded-2xl border border-white/10 bg-white/10 p-3 shadow-pop backdrop-blur-xl [animation-delay:400ms] sm:block lg:-left-10">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-white text-ink">
                <ScanLine className="size-4" />
              </span>
              <div className="text-sm">
                <div className="font-semibold">Гость отсканировал QR</div>
                <div className="text-xs text-white/60">Стол №4 · только что</div>
              </div>
            </div>
          </div>
          <div className="absolute -right-2 bottom-20 hidden animate-slide-up rounded-2xl border border-white/10 bg-white/10 p-3 shadow-pop backdrop-blur-xl [animation-delay:600ms] sm:block lg:-right-6">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-brand text-white">
                <ReceiptText className="size-4" />
              </span>
              <div className="text-sm">
                <div className="font-semibold">Новый заказ · 8 970 ₸</div>
                <div className="text-xs text-white/60">Пример уведомления</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Sections ---------------- */

function SectionHead({ eyebrow, title, text, center, dark }: { eyebrow: string; title: string; text?: string; center?: boolean; dark?: boolean }) {
  return (
    <div className={cn("max-w-2xl", center && "mx-auto text-center")}>
      <div className={cn("text-sm font-semibold uppercase tracking-[0.14em]", dark ? "text-brand" : "text-brand")}>{eyebrow}</div>
      <h2 className={cn("mt-3 text-3xl font-semibold tracking-[-0.025em] sm:text-[44px] sm:leading-[1.1]", dark ? "text-white" : "text-ink")}>{title}</h2>
      {text && <p className={cn("mt-4 text-lg leading-relaxed", dark ? "text-white/60" : "text-zinc-500")}>{text}</p>}
    </div>
  );
}

const FEATURES = [
  { icon: Smartphone, title: "Меню в смартфоне гостя", text: "Без приложений и регистрации. Открывается за секунду в любом браузере." },
  { icon: Palette, title: "Индивидуальный дизайн", text: "4 базовые темы, ваши цвета, логотип и обложка. Меню выглядит как часть бренда." },
  { icon: Globe, title: "Русский, казахский, английский", text: "Гость сам выбирает язык. Переводы блюд редактируются в панели." },
  { icon: RefreshCw, title: "Изменения за секунды", text: "Новая цена или стоп-лист — сохраните, и меню обновится у всех гостей." },
  { icon: ReceiptText, title: "Заказы из меню", text: "Гость собирает корзину и отправляет заказ, вы видите его в панели." },
  { icon: BarChart3, title: "Аналитика", text: "Просмотры меню, популярные блюда и категории, динамика заказов." },
];

function Features() {
  return (
    <section id="features" className="scroll-mt-16 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHead eyebrow="Возможности" title="Всё, что нужно современному заведению" text="Не PDF и не картинка, а живое меню, которым удобно пользоваться гостям и легко управлять вам." />
        <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-200 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="group bg-white p-7 transition hover:bg-zinc-50">
              <span className="grid size-11 place-items-center rounded-xl bg-zinc-100 transition group-hover:bg-ink group-hover:text-white">
                <f.icon className="size-5" />
              </span>
              <h3 className="mt-5 text-lg font-semibold tracking-tight">{f.title}</h3>
              <p className="mt-2 leading-relaxed text-zinc-500">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function DemoSection() {
  return (
    <section id="demo" className="scroll-mt-16 bg-zinc-50 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHead
            eyebrow="Пример цифрового меню"
            title="Одна система — уникальный стиль"
            text="Adaptive Design: переключите тему и посмотрите, как одно и то же меню NOMAD RESTAURANT меняет характер. Превью интерактивное — листайте и открывайте блюда."
          />
          <LinkButton href="/menu/" size="lg" className="shrink-0">
            Открыть полное демо <ArrowRight className="size-4" />
          </LinkButton>
        </div>
        <div className="mt-14">
          <ThemeShowcase />
        </div>
      </div>
    </section>
  );
}

function QrNfc() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2">
        <div className="relative order-2 lg:order-1">
          <div className="grid grid-cols-2 gap-4">
            <div className="relative col-span-2 overflow-hidden rounded-3xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset("/images/venue/table.jpg")} alt="Стол в ресторане" className="aspect-[16/10] w-full object-cover" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-4 left-4 flex items-center gap-3 rounded-2xl bg-white p-3 pr-4 shadow-pop">
                <span className="grid size-12 place-items-center rounded-xl bg-ink text-white">
                  <QrCode className="size-6" />
                </span>
                <div>
                  <div className="text-sm font-semibold">Тейбл-тент с QR</div>
                  <div className="text-xs text-zinc-500">Сканируется любой камерой</div>
                </div>
              </div>
            </div>
            <div className="rounded-3xl bg-ink p-6 text-white">
              <Nfc className="size-7 text-brand" />
              <div className="mt-6 text-lg font-semibold">NFC-метка</div>
              <p className="mt-1 text-sm text-white/60">Приложите телефон — меню откроется само.</p>
            </div>
            <div className="rounded-3xl border border-zinc-200 p-6">
              <Zap className="size-7" />
              <div className="mt-6 text-lg font-semibold">~1 секунда</div>
              <p className="mt-1 text-sm text-zinc-500">от сканирования до меню на экране.</p>
            </div>
          </div>
        </div>
        <div className="order-1 lg:order-2">
          <SectionHead eyebrow="QR и NFC" title="Меню в одно касание" text="Генерируйте QR-коды прямо в панели, скачивайте в PNG или SVG для печати. Та же ссылка записывается на NFC-метки для столов и стойки." />
          <ul className="mt-8 space-y-3">
            {["Настоящий сканируемый QR с вашим стилем", "PNG до 2048 px и векторный SVG для типографии", "Одна ссылка для QR, NFC, Instagram и 2ГИС"].map((t) => (
              <li key={t} className="flex items-center gap-3 text-[15px]">
                <span className="grid size-6 place-items-center rounded-full bg-brand-soft text-brand">
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
                {t}
              </li>
            ))}
          </ul>
          <LinkButton href="/dashboard/qr/" variant="secondary" size="lg" className="mt-8">
            <QrCode className="size-4" /> Открыть генератор QR
          </LinkButton>
        </div>
      </div>
    </section>
  );
}

function DashboardSection() {
  const items = [
    { icon: LayoutDashboard, t: "Overview", d: "Заказы, просмотры и быстрые действия на одном экране" },
    { icon: ReceiptText, t: "Заказы", d: "Новый → Принят → Готовится → Готов → Завершён" },
    { icon: Palette, t: "Дизайн", d: "Живой предпросмотр темы, цветов и карточек" },
    { icon: BarChart3, t: "Аналитика", d: "Популярные блюда и категории" },
  ];
  return (
    <section className="bg-ink py-20 text-white sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHead dark eyebrow="Панель управления" title="Управляйте меню сами — без программистов" text="Добавляйте блюда, меняйте цены и фото, скрывайте позиции из стоп-листа и принимайте заказы. Всё в одном простом интерфейсе." />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((i) => (
            <div key={i.t} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:bg-white/[0.06]">
              <i.icon className="size-6 text-brand" />
              <div className="mt-5 font-semibold">{i.t}</div>
              <p className="mt-1.5 text-sm leading-relaxed text-white/55">{i.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <LinkButton href="/dashboard/" variant="brand" size="lg">
            Открыть демо-панель <ArrowRight className="size-4" />
          </LinkButton>
          <LinkButton href="/dashboard/products/" variant="outline-light" size="lg">
            Редактор блюд
          </LinkButton>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { n: "01", t: "Заявка", d: "Оставляете заявку и присылаете текущее меню — фото, PDF или таблицу." },
    { n: "02", t: "Настройка", d: "Мы оцифровываем блюда, переводим на KZ/EN и подбираем дизайн под ваш бренд." },
    { n: "03", t: "QR и NFC", d: "Получаете QR-коды для печати и NFC-метки для столов." },
    { n: "04", t: "Работаете", d: "Гости открывают меню и заказывают, вы управляете всем из панели." },
  ];
  return (
    <section id="how" className="scroll-mt-16 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHead center eyebrow="Как это работает" title="Запуск за 1–3 дня" />
        <ol className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.n} className="relative rounded-3xl border border-zinc-200 p-7">
              <span className="font-mono text-sm text-brand">{s.n}</span>
              <h3 className="mt-6 text-xl font-semibold tracking-tight">{s.t}</h3>
              <p className="mt-2 leading-relaxed text-zinc-500">{s.d}</p>
              {i < steps.length - 1 && <ArrowRight className="absolute -right-3.5 top-1/2 z-10 hidden size-7 -translate-y-1/2 rounded-full border border-zinc-200 bg-white p-1.5 text-zinc-400 lg:block" />}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Benefits() {
  const b = [
    { icon: Wallet, t: "Без перепечатки меню", d: "Новые цены не требуют новой типографии." },
    { icon: Timer, t: "Быстрее обслуживание", d: "Гости выбирают сами, официант приходит уже за заказом." },
    { icon: Sparkles, t: "Красивые фото", d: "Блюда продают глазами — средний чек растёт." },
    { icon: Globe, t: "Для туристов", d: "Английская версия без отдельного меню." },
  ];
  return (
    <section className="bg-zinc-50 py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <div className="overflow-hidden rounded-3xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/images/venue/interior.jpg")} alt="Интерьер ресторана" loading="lazy" className="aspect-[4/5] w-full object-cover sm:aspect-[4/3] lg:aspect-[4/5]" />
        </div>
        <div>
          <SectionHead eyebrow="Преимущества" title="Цифровое меню окупается с первого месяца" />
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {b.map((x) => (
              <div key={x.t}>
                <span className="grid size-11 place-items-center rounded-xl bg-white shadow-card">
                  <x.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-semibold">{x.t}</h3>
                <p className="mt-1 text-zinc-500">{x.d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const PLANS = [
  {
    name: "START",
    price: "9 990",
    desc: "Для кофеен и небольших кафе",
    features: ["До 30 позиций", "1 тема оформления", "Русский язык", "QR-код для печати", "Панель управления"],
  },
  {
    name: "PRO",
    price: "19 990",
    desc: "Для ресторанов и баров",
    popular: true,
    features: ["До 100 позиций", "Индивидуальный дизайн", "RU + KZ + EN", "Онлайн-заказы из меню", "QR + 2 NFC-метки", "Аналитика"],
  },
  {
    name: "BUSINESS",
    price: "29 990",
    desc: "Для сетей и больших заведений",
    features: ["Без ограничений", "Дизайн под брендбук", "3 языка + переводы", "Заказы и статусы", "QR + 5 NFC-меток", "Приоритетная поддержка"],
  },
];

function Pricing({ onSelect }: { onSelect: (plan: string) => void }) {
  return (
    <section id="pricing" className="scroll-mt-16 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHead center eyebrow="Тарифы" title="Прозрачные цены" text="Разовая оплата за создание и настройку меню. Демонстрационные цены." />
        <div className="mt-14 grid gap-4 lg:grid-cols-3">
          {PLANS.map((p) => (
            <div
              key={p.name}
              className={cn(
                "relative flex flex-col rounded-3xl border p-7 transition",
                p.popular ? "border-ink bg-ink text-white shadow-pop lg:-translate-y-3" : "border-zinc-200 bg-white hover:shadow-card",
              )}
            >
              {p.popular && <span className="absolute -top-3 left-7 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">Популярный</span>}
              <div className="text-sm font-semibold tracking-[0.14em]">{p.name}</div>
              <p className={cn("mt-1 text-sm", p.popular ? "text-white/60" : "text-zinc-500")}>{p.desc}</p>
              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="text-5xl font-semibold tracking-tight">{p.price}</span>
                <span className={cn("text-lg", p.popular ? "text-white/60" : "text-zinc-500")}>₸</span>
              </div>
              <ul className="mt-7 flex-1 space-y-3">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-3 text-[15px]">
                    <Check className={cn("size-4 shrink-0", p.popular ? "text-brand" : "text-ink")} strokeWidth={2.5} />
                    {f}
                  </li>
                ))}
              </ul>
              <button onClick={() => onSelect(p.name)} className={cn(buttonClass(p.popular ? "brand" : "primary", "lg"), "mt-8 w-full")}>
                Выбрать {p.name}
              </button>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-zinc-500">
          Хотите сначала посмотреть?{" "}
          <Link href="/menu/" className="font-medium text-ink underline underline-offset-4">
            Откройте демо-меню
          </Link>
        </p>
      </div>
    </section>
  );
}

const FAQ = [
  { q: "Нужно ли гостям устанавливать приложение?", a: "Нет. Меню открывается в обычном браузере смартфона после сканирования QR-кода или касания NFC-метки." },
  { q: "Могу ли я сам менять цены и блюда?", a: "Да. В панели управления вы меняете цены, фото, описания, категории и наличие блюд — меню обновляется сразу." },
  { q: "Есть ли казахский и английский язык?", a: "Да. Меню поддерживает RU, KZ и EN, гость переключает язык одной кнопкой." },
  { q: "Работают ли телефоны без NFC?", a: "Да. NFC — дополнительный способ. Каждая метка дублируется QR-кодом, который сканирует любая камера." },
  { q: "Принимает ли меню оплату?", a: "В демо-версии заказ отправляется без оплаты. Подключение онлайн-оплаты обсуждается индивидуально." },
  { q: "Сколько времени занимает запуск?", a: "Обычно от 1 до 3 дней — в зависимости от размера меню и необходимости переводов и фотографий." },
];

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="bg-zinc-50 py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <SectionHead center eyebrow="FAQ" title="Частые вопросы" />
        <div className="mt-12 divide-y divide-zinc-200 rounded-3xl border border-zinc-200 bg-white">
          {FAQ.map((f, i) => (
            <div key={f.q}>
              <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left" aria-expanded={open === i}>
                <span className="font-medium">{f.q}</span>
                <ChevronDown className={cn("size-5 shrink-0 text-zinc-400 transition", open === i && "rotate-180")} />
              </button>
              {open === i && <p className="animate-fade-in px-6 pb-5 leading-relaxed text-zinc-500">{f.a}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta({ onLead }: { onLead: () => void }) {
  return (
    <section className="px-4 py-20 sm:px-6">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-ink px-6 py-16 text-center text-white sm:px-12 sm:py-20">
        <div aria-hidden className="pointer-events-none absolute -bottom-40 left-1/2 size-[480px] -translate-x-1/2 rounded-full bg-brand/30 blur-[120px]" />
        <LogoMark inverted className="relative mx-auto size-12" />
        <h2 className="relative mx-auto mt-6 max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">Подключите цифровое меню в {`Семее`} уже на этой неделе</h2>
        <p className="relative mx-auto mt-4 max-w-xl text-lg text-white/60">Покажем демо, рассчитаем стоимость и запустим меню под ключ.</p>
        <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button onClick={onLead} className={buttonClass("brand", "lg")}>
            Оставить заявку
          </button>
          <LinkButton href="/menu/" variant="outline-light" size="lg">
            Посмотреть демо
          </LinkButton>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-zinc-200 py-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-zinc-500">Your Menu. Always Online. Цифровые меню для кафе и ресторанов Казахстана.</p>
        </div>
        <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-3">
          <div>
            <div className="font-semibold">Продукт</div>
            <ul className="mt-3 space-y-2 text-zinc-500">
              <li><a href="#features" className="hover:text-ink">Возможности</a></li>
              <li><a href="#pricing" className="hover:text-ink">Тарифы</a></li>
              <li><a href="#how" className="hover:text-ink">Как это работает</a></li>
            </ul>
          </div>
          <div>
            <div className="font-semibold">Демо</div>
            <ul className="mt-3 space-y-2 text-zinc-500">
              <li><Link href="/menu/" className="hover:text-ink">Меню NOMAD</Link></li>
              <li><Link href="/dashboard/" className="hover:text-ink">Панель управления</Link></li>
              <li><Link href="/dashboard/qr/" className="hover:text-ink">Генератор QR</Link></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-7xl px-4 text-xs text-zinc-400 sm:px-6">
        © {new Date().getFullYear()} TAPLINK MENU. Демонстрационная версия. Фото блюд — Unsplash.
      </div>
    </footer>
  );
}
