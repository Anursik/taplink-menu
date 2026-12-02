"use client";

import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { SITE } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Form";
import { Modal } from "@/components/ui/Modal";
import { isValidPhone, nextPhoneValue } from "@/lib/utils";

const LEADS_KEY = "taplink-menu:leads";

export function LeadModal({ open, plan, onClose }: { open: boolean; plan: string | null; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} size="sm" title="Заявка на подключение" description={plan ? `Тариф ${plan}` : "Расскажите о вашем заведении"}>
      {open && <LeadForm key={plan ?? "none"} plan={plan} onClose={onClose} />}
    </Modal>
  );
}

function LeadForm({ plan, onClose }: { plan: string | null; onClose: () => void }) {
  const [name, setName] = useState("");
  const [venue, setVenue] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [done, setDone] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!name.trim()) next.name = "Укажите имя";
    if (!isValidPhone(phone)) next.phone = "Введите номер полностью";
    setErrors(next);
    if (Object.keys(next).length) return;

    const message = `Здравствуйте! Хочу подключить TAPLINK MENU.\nТариф: ${plan ?? "не выбран"}\nИмя: ${name}\nЗаведение: ${venue || "—"}\nТелефон: ${phone}\n${note}`;
    try {
      const prev = JSON.parse(window.localStorage.getItem(LEADS_KEY) ?? "[]") as unknown[];
      window.localStorage.setItem(LEADS_KEY, JSON.stringify([...prev, { name, venue, phone, plan, note, at: new Date().toISOString() }]));
    } catch {
      /* ignore */
    }
    if (SITE.whatsapp) {
      window.open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
    }
    setDone(true);
  };

  if (done) {
    return (
      <div className="py-4 text-center">
        <CheckCircle2 className="mx-auto size-12 text-emerald-500" />
        <h3 className="mt-3 text-lg font-semibold">Спасибо, заявка принята!</h3>
        <p className="mt-1 text-sm text-zinc-500">
          {SITE.whatsapp ? "Мы открыли WhatsApp с готовым сообщением — отправьте его, и мы свяжемся с вами." : "Мы свяжемся с вами в ближайшее время. (В демо-версии заявка сохраняется в этом браузере.)"}
        </p>
        <Button className="mt-5 w-full" onClick={onClose}>
          Готово
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Field label="Ваше имя" error={errors.name}>
        <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      </Field>
      <Field label="Заведение">
        <Input value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Кофейня, ресторан, бар…" />
      </Field>
      <Field label="Телефон / WhatsApp" error={errors.phone}>
        <Input
          value={phone}
          inputMode="tel"
          placeholder="+7 (___) ___-__-__"
          onFocus={() => !phone && setPhone("+7")}
          onChange={(e) => setPhone(nextPhoneValue(phone, e.target.value))}
        />
      </Field>
      <Field label="Комментарий">
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Сколько блюд, нужны ли NFC-метки, сроки" />
      </Field>
      <Button type="submit" className="w-full" size="lg">
        Отправить заявку
      </Button>
    </form>
  );
}
