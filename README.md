# TAPLINK MENU — демо

**Your Menu. Always Online.**

Интерактивная демо-версия SaaS-сервиса электронных меню для кафе и ресторанов: лендинг, публичное меню демо-заведения **NOMAD RESTAURANT** и панель управления владельца. Проект полностью статический: без backend, без баз данных и без платных API. Все данные хранятся в браузере (localStorage и IndexedDB для загруженных фото).

## Что внутри

| Адрес | Что это |
|---|---|
| `/` | Лендинг: возможности, темы, QR/NFC, тарифы, FAQ, заявка |
| `/menu/` | Публичное меню: RU / KZ / EN, 40 блюд, 7 категорий, поиск, корзина, оформление заказа, живой статус заказа |
| `/dashboard/` | Обзор: заказы, просмотры, быстрые действия |
| `/dashboard/products/` | Блюда: создание, редактирование, фото, наличие, видимость, удаление |
| `/dashboard/categories/` | Категории: CRUD и порядок |
| `/dashboard/design/` | Дизайн: 4 темы, цвета, шрифты, вид карточек, живой предпросмотр |
| `/dashboard/orders/` | Заказы: фильтры, смена статусов (гость видит статус в меню) |
| `/dashboard/qr/` | Настоящий QR-код меню: PNG, SVG, копирование ссылки |
| `/dashboard/analytics/` | Аналитика: реальные данные этого браузера и отдельно отмеченные тестовые данные |
| `/dashboard/settings/` | Информация о заведении и **Reset Demo** (с подтверждением) |

### Как показать демо клиенту

1. Откройте `/menu/` на телефоне (или отсканируйте QR со страницы `/dashboard/qr/`).
2. Добавьте блюда в корзину и оформите заказ.
3. Откройте `/dashboard/orders/` в другой вкладке и поменяйте статус: у гостя статус обновится сразу.
4. Поменяйте цену в «Блюдах» или тему в «Дизайне»: меню обновится.
5. После показа нажмите **Настройки → Reset Demo**.

> Данные живут только в том браузере, где вы работаете. Заказ, оформленный на телефоне клиента, не появится в панели на вашем ноутбуке: это демо без сервера.

## Технологии

Next.js 16 (App Router, `output: "export"`), React 19, TypeScript, Tailwind CSS 4, lucide-react, `qrcode`. Деплой: GitHub Pages через GitHub Actions.

## Локальный запуск

Нужен Node.js 20.9+ (в CI используется 22).

```bash
npm install
npm run dev          # http://localhost:3000
```

Проверка статической сборки так, как она будет работать на GitHub Pages:

```bash
# Linux / macOS / Git Bash
NEXT_PUBLIC_BASE_PATH=/taplink-menu npm run build
NEXT_PUBLIC_BASE_PATH=/taplink-menu npm run preview   # http://localhost:4173/taplink-menu/
```

```powershell
# Windows PowerShell
$env:NEXT_PUBLIC_BASE_PATH="/taplink-menu"; npm run build
$env:NEXT_PUBLIC_BASE_PATH="/taplink-menu"; npm run preview
```

> В Git Bash на Windows значение `/taplink-menu` может превратиться в путь `C:/Program Files/Git/taplink-menu`. Если сборка пишет `basePath has to start with a /`, запускайте с `MSYS_NO_PATHCONV=1` или из PowerShell.

Без `NEXT_PUBLIC_BASE_PATH` сайт собирается для корня домена (`npm run build && npm run preview` → http://localhost:4173/).

Проверка типов: `npm run typecheck`.

## Публикация на GitHub Pages

Сайт ещё нужно опубликовать: ниже все шаги. Имя пользователя GitHub в коде нигде не зашито: путь подставляется автоматически.

### 1. Создайте репозиторий

На github.com: **New repository** → имя, например `taplink-menu` → Public → **Create repository** (без README, .gitignore и лицензии).

> На бесплатном аккаунте GitHub Pages работает только для публичных репозиториев.

### 2. Загрузите проект

В папке проекта:

```bash
git add .
git commit -m "TAPLINK MENU demo"
git branch -M main
git remote add origin https://github.com/USERNAME/taplink-menu.git
git push -u origin main
```

Замените `USERNAME` и `taplink-menu` на своё имя и название репозитория.

### 3. Включите GitHub Pages

В репозитории: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

### 4. Дождитесь сборки

Вкладка **Actions** → workflow **Deploy to GitHub Pages**. Он запускается при каждом push в `main` (или вручную кнопкой **Run workflow**). Если первый запуск упал до включения Pages, нажмите **Re-run all jobs**.

Workflow (`.github/workflows/deploy.yml`):
1. ставит Node 22 и зависимости (`npm ci`);
2. через `actions/configure-pages` узнаёт базовый путь сайта (`/taplink-menu`) и передаёт его в `NEXT_PUBLIC_BASE_PATH`;
3. собирает статический сайт в `out/`;
4. публикует `out/` на GitHub Pages.

### 5. Откройте сайт

```
https://USERNAME.github.io/taplink-menu/
https://USERNAME.github.io/taplink-menu/menu/
https://USERNAME.github.io/taplink-menu/dashboard/
```

Точный адрес показан в **Settings → Pages** и в последнем шаге workflow (`deploy`).

QR-код на странице `/dashboard/qr/` строится от текущего адреса сайта, поэтому после публикации он сразу ведёт на `…github.io/taplink-menu/menu/`.

### Обновление сайта

Внесите изменения → `git add . && git commit -m "..." && git push`. Через 1–2 минуты новая версия будет на Pages.

### Свой домен (по желанию)

Settings → Pages → **Custom domain**. Если сайт открывается с корня домена, базовый путь станет пустым: `configure-pages` подставит его сам.

## Настройки продавца

`src/config/site.ts`:

```ts
export const SITE = {
  whatsapp: "",   // например "77001234567": заявки с лендинга будут открывать WhatsApp с готовым текстом
  email: "",
  city: "Семей",
};
```

Пока `whatsapp` пустой, заявка с лендинга сохраняется только в браузере посетителя.

## Структура

```
src/
  app/                 страницы (лендинг, /menu, /dashboard/*)
  components/
    landing/           секции лендинга, живые превью
    menu/              публичное меню (MenuView используется и в предпросмотре дизайна)
    dashboard/         оболочка панели, графики, редактор блюда
    ui/                кнопки, формы, модальные окна, уведомления
  lib/
    seed.ts            демо-данные NOMAD RESTAURANT
    store.ts           хранилище (localStorage + синхронизация вкладок)
    actions.ts         все изменения данных
    images.ts          загруженные фото (IndexedDB)
    qr.ts              генерация QR (SVG/PNG)
    analytics.ts       расчёт статистики
  config/site.ts       контакты продавца
public/images/         фото блюд и заведения
scripts/serve-static.mjs   локальный просмотр сборки
scripts/fix-export.mjs     после `next build`: дописывает файлы предзагрузки маршрутов
                           под именами, которые запрашивает роутер (иначе на Pages 404)
```

## Ограничения демо

- Нет сервера: данные не синхронизируются между устройствами.
- Очистка данных браузера = сброс демо.
- Тестовые данные аналитики помечены как тестовые и выключаются переключателем.
- Фото блюд: Unsplash (свободная лицензия). Для реального клиента замените на его фото.
