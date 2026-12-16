import type { Lang, OrderStatus, ProductTag } from "./types";

export const LANGS: { id: Lang; label: string }[] = [
  { id: "ru", label: "RU" },
  { id: "kz", label: "KZ" },
  { id: "en", label: "EN" },
];

const dict = {
  all: { ru: "Все", kz: "Барлығы", en: "All" },
  search: { ru: "Поиск блюд", kz: "Тағам іздеу", en: "Search dishes" },
  nothingFound: { ru: "Ничего не найдено", kz: "Ештеңе табылмады", en: "Nothing found" },
  tryAnother: { ru: "Попробуйте другой запрос или категорию", kz: "Басқа сұрау немесе санатты таңдаңыз", en: "Try another query or category" },
  add: { ru: "Добавить", kz: "Қосу", en: "Add" },
  addToOrder: { ru: "Добавить в заказ", kz: "Тапсырысқа қосу", en: "Add to order" },
  unavailable: { ru: "Нет в наличии", kz: "Қолжетімсіз", en: "Unavailable" },
  composition: { ru: "Состав", kz: "Құрамы", en: "Ingredients" },
  cart: { ru: "Корзина", kz: "Себет", en: "Cart" },
  yourOrder: { ru: "Ваш заказ", kz: "Сіздің тапсырысыңыз", en: "Your order" },
  emptyCart: { ru: "Корзина пуста", kz: "Себет бос", en: "Your cart is empty" },
  emptyCartHint: { ru: "Добавьте блюда из меню", kz: "Мәзірден тағам қосыңыз", en: "Add dishes from the menu" },
  name: { ru: "Ваше имя", kz: "Атыңыз", en: "Your name" },
  phone: { ru: "Телефон", kz: "Телефон", en: "Phone" },
  comment: { ru: "Комментарий к заказу", kz: "Тапсырысқа түсініктеме", en: "Order comment" },
  commentPh: { ru: "Например: без лука, столик у окна", kz: "Мысалы: пиязсыз, терезе жанындағы үстел", en: "E.g. no onion, table by the window" },
  total: { ru: "Итого", kz: "Барлығы", en: "Total" },
  checkout: { ru: "Оформить заказ", kz: "Тапсырыс беру", en: "Place order" },
  clear: { ru: "Очистить", kz: "Тазалау", en: "Clear" },
  demoNote: {
    ru: "Демо-заказ: оплата не производится, заказ появится в панели управления.",
    kz: "Демо-тапсырыс: төлем алынбайды, тапсырыс басқару панелінде пайда болады.",
    en: "Demo order: no payment is taken, it appears in the dashboard.",
  },
  nameRequired: { ru: "Укажите имя", kz: "Атыңызды жазыңыз", en: "Enter your name" },
  phoneInvalid: { ru: "Введите номер полностью", kz: "Нөмірді толық енгізіңіз", en: "Enter a full phone number" },
  chooseOption: { ru: "Выберите вариант", kz: "Нұсқаны таңдаңыз", en: "Choose an option" },
  sendWhatsapp: { ru: "Заказать в WhatsApp", kz: "WhatsApp арқылы тапсырыс беру", en: "Order via WhatsApp" },
  whatsappNote: {
    ru: "Заказ откроется готовым сообщением в WhatsApp. Его останется отправить.",
    kz: "Тапсырыс WhatsApp-та дайын хабарлама болып ашылады. Оны тек жіберу қалады.",
    en: "Your order opens as a ready message in WhatsApp. Just send it.",
  },
  whatsappReady: { ru: "Заказ собран", kz: "Тапсырыс дайын", en: "Your order is ready" },
  whatsappOpen: { ru: "Открыть WhatsApp", kz: "WhatsApp ашу", en: "Open WhatsApp" },
  orderPlaced: { ru: "Заказ оформлен!", kz: "Тапсырыс қабылданды!", en: "Order placed!" },
  orderNumber: { ru: "Номер заказа", kz: "Тапсырыс нөмірі", en: "Order number" },
  orderStatus: { ru: "Статус", kz: "Күйі", en: "Status" },
  backToMenu: { ru: "Вернуться в меню", kz: "Мәзірге оралу", en: "Back to menu" },
  thanks: {
    ru: "Спасибо! Мы уже получили заказ — статус обновляется в реальном времени.",
    kz: "Рахмет! Тапсырысыңыз қабылданды — күйі нақты уақытта жаңарады.",
    en: "Thank you! We received your order — the status updates live.",
  },
  myOrder: { ru: "Мой заказ", kz: "Менің тапсырысым", en: "My order" },
  previewMode: { ru: "Режим предпросмотра — оформление заказа отключено", kz: "Алдын ала қарау режимі", en: "Preview mode — checkout disabled" },
  poweredBy: { ru: "Меню работает на", kz: "Мәзір негізінде", en: "Menu powered by" },
  pcs: { ru: "шт", kz: "дана", en: "pcs" },
  close: { ru: "Закрыть", kz: "Жабу", en: "Close" },
} satisfies Record<string, Record<Lang, string>>;

export type DictKey = keyof typeof dict;

export function t(key: DictKey, lang: Lang): string {
  return dict[key][lang];
}

export const TAG_LABELS: Record<ProductTag, Record<Lang, string>> = {
  hit: { ru: "Хит", kz: "Хит", en: "Bestseller" },
  new: { ru: "Новинка", kz: "Жаңа", en: "New" },
  spicy: { ru: "Острое", kz: "Ащы", en: "Spicy" },
  veg: { ru: "Вегетарианское", kz: "Вегетариандық", en: "Vegetarian" },
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, Record<Lang, string>> = {
  new: { ru: "Новый", kz: "Жаңа", en: "New" },
  accepted: { ru: "Принят", kz: "Қабылданды", en: "Accepted" },
  cooking: { ru: "Готовится", kz: "Дайындалуда", en: "Cooking" },
  ready: { ru: "Готов", kz: "Дайын", en: "Ready" },
  completed: { ru: "Завершён", kz: "Аяқталды", en: "Completed" },
  cancelled: { ru: "Отменён", kz: "Бас тартылды", en: "Cancelled" },
};

export const ORDER_FLOW: OrderStatus[] = ["new", "accepted", "cooking", "ready", "completed"];
