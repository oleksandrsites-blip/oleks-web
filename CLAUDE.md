# oleks_web — сайт-портфоліо Олександра (oleksweb.com)

Сторінка, яка продає послуги Олександра: розробка сайтів під ключ. Тексти — продаючі, рівень сильної студії, без шаблонності.

## Стек і деплой
- Статика: `public/` (index.html, css/style.css, js/main.js, 404.html, _headers, robots.txt, sitemap.xml, llms.txt).
- `functions/api/lead.js` — заявки з форми → Telegram-бот (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID лише в Cloudflare, токен ніколи не запитувати й не показувати).
- `functions/_middleware.js` — 301 з www і oleks-web.pages.dev на https://oleksweb.com.
- Cloudflare Pages, автодеплой з `main`. **Пуш лише після «ок» Олександра**, одним пакетом.
- Локальний перегляд: `cd public && python3 -m http.server 5500`.
- Документи: `docs/texts.md` — усі тексти сайту (тримати синхронно з index.html); `docs/google-business/` — Google-профіль (послуги, ціни, тексти запитів на відгуки, публікації).

## Обов'язкові технічні правила
- Після змін CSS/JS — оновити `?v=YYYYMMDDx` у index.html **і** 404.html (зараз `v=20261205b`).
- Картинки кешуються 30 днів (`_headers`) → змінене зображення = **нове ім'я файлу** (oleksandr-v3.jpg тощо). Не відкривати URL нового файлу, поки деплой не завершився.
- Стрілки — тільки SVG (константа `ARR` у main.js, клас `.arr`), не емодзі ↗.
- Перевіряти кожен змінений блок на 1440px і 375px.
- Шрифти self-hosted; SEO: title/description, JSON-LD (без email, без віку й адреси), H1 у HTML (`.vh`).

## Стиль
Темний #0B0D10, лайм #C6F432; Unbounded (заголовки) + Onest (текст) + JetBrains Mono; фішки — курсор `_` і лаймова нитка (`layoutThread()`).

## Структура сторінки
Hero → Роботи `#work` (список + велике прев'ю, перемикання **лише кліком**, теги — ніші без міст; порядок: VN Detail, EcoMind, Техкарта, Happy Finance, Krona Hills) → Відгуки (Валентина-кружечок, VN Detail) → «Хто робить ваш сайт» `#about` (фото, «Без ризику» 50/50, плитки 0 грн / 2 кола / 99/100) → Процес → Ціни + калькулятор → FAQ (+ картка Telegram, бульбашки) → фінал.

Ціни: лендинг від 11 000, багатосторінковий від 16 000, складний від 20 000, магазин від 30 000. Додатки: Telegram-бот +5 000, Mini App +12 000, онлайн-оплата +3 000 (у складному й магазині — «вже входить»), ще одна мова +3 000. Супровід від 1 500 грн/міс.

## Що вже зроблено (стан на 02.12.2026)
- Домен oleksweb.com (Cloudflare Registrar, 27.11.2026), редиректи, 404-сторінка.
- Search Console підтверджено, sitemap надіслано; PageSpeed 99/99.
- Cloudflare Web Analytics увімкнено автоматично (Web Analytics → oleksweb.com). За 7 днів: ~150 візитів / 119 переглядів, багато — сам Олександр і перевірки. LCP P75 у реальних даних ~5 с (у PageSpeed добре) — варто розібратися, чи це інтро-анімація затримує H1.
- Google Business Profile створено й підтверджено; фото на перевірці; запити на відгуки Валентині й VN — Олександр надішле сам пізніше.
- Аватар для Freelancehunt: `docs/mockups/oleksandr-avatar-1000.jpg` (docs/mockups не в git).

## SEO-етап (05.12.2026)
- Нішеві сторінки: /detailing/, /coach/, /accounting/ (спільні `css/niche.css`, `js/niche.js`, зараз niche.css `v=20261205b`). Стаття: /blog/skilky-koshtuye-sait/ (стилі `.art` у niche.css).
- Розмітка: Person `#person` → ProfessionalService `#org`; на нішах provider = `#org`, FAQPage. Без адреси й міста.
- Стратегія, контент-план і метрики: `docs/seo/strategy.md`.

## Далі
- Олександр (акаунти): Bing Webmaster (імпорт з GSC), індексування /coach/, /accounting/, /blog/skilky-koshtuye-sait/, скріни Cloudflare AI Crawl Control + Security → Settings, профілі Freelancehunt і LinkedIn (`docs/seo/profiles.md`).
- **15.12.2026:** LCP у Cloudflare Web Analytics після фіксу анімації; індексація нових сторінок.
- Контент-план — 2 статті на місяць (`docs/seo/strategy.md`), наступна: «Лендинг чи багатосторінковий сайт».
- Публікація в GBP раз на 1–2 тижні; середина січня 2027 — метрики Search Console.

## Відгуки Олександра по дизайну (не повторювати)
Не подобалось: відеозаписи й довгі скріни сайтів у роботах, автоперемикання/hover, міста в тегах, статистика «5 сайтів / 2 відгуки», ч/б фото, асиметрія, кружечок із собою. Не починати роботу, якої не просив.
