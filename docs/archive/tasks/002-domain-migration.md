# #002 — Переезд на `https://moryana-yacht.ru/`

- Бэклог: #002
- Статус: `in_progress` (код готов; ждёт DNS + настройки GitHub Pages у владельца)
- Дата: 2026-12-31
- Зависимость: после подтверждения результата #001 (по плану); реализовано по запросу владельца.

## Цель
Перевести сайт с GitHub project-pages URL (`https://timashkov.github.io/moryana_site/`) на канонический домен `https://moryana-yacht.ru/`.

## Продукт/SEO-гипотеза
Канонический домен укрепляет бренд, убирает путаницу с `/moryana_site/`, упрощает внешние ссылки и готовит почву для индексации/Метрики под постоянным URL.

## Контекст (факт)
- Домен `moryana-yacht.ru` зарегистрирован в RU-CENTER (nic.ru), тариф «Сайт/хостинг» остановлен; домен используется только как регистрация.
- На момент задачи DNS домена указывает на парковку RU-CENTER (`178.210.92.7`, `ns3-fwl2.nic.ru`), сайт фактически работает на `https://timashkov.github.io/moryana_site/`.

## Scope (код/репозиторий)
- Переключить дефолты сборки на корень домена: `ASTRO_BASE=/`, `SITE_URL=https://moryana-yacht.ru`.
- Обновить `.github/workflows/deploy.yml`, `astro.config.mjs`, `Dockerfile`, `src/env.d.ts`.
- Добавить `public/CNAME` с `moryana-yacht.ru` (чтобы GitHub Pages сохранял custom domain при деплое).
- Обновить `public/robots.txt` (Sitemap на канонический домен).
- Обновить `README.md`.
- Добавить client-side redirect в `src/pages/404.astro` для legacy-ссылок `/moryana_site/*` (GitHub при редиректе на custom domain сохраняет префикс пути).

## Вне scope
- Перенос контента/медиа, покупка хостинга, e-mail на домене.
- Изменение DNS/настроек в панели nic.ru и GitHub (делает владелец).
- SEO-аудит после переезда (#030), цели Метрики (#028), поисковые консоли (#003).

## Действия владельца (вне репозитория)

### RU-CENTER (nic.ru)
1. Убедиться, что оплачен сам домен (услуга «Домен», не «Хостинг/Тариф Сайт»).
2. Отключить парковку домена. Перевести зону на бесплатные DNS-серверы RU-CENTER: `ns3.nic.ru`, `ns4.nic.ru`, `ns8.nic.ru` (если зона была привязана к парковке/хостингу).
3. В «Управление ресурсными записями» удалить парковочные записи (`A` на `178.210.92.7` для `@`/`www`, лишние `AAAA/CNAME/редиректы`).
4. Добавить записи:
   - `A` `@` → `185.199.108.153`
   - `A` `@` → `185.199.109.153`
   - `A` `@` → `185.199.110.153`
   - `A` `@` → `185.199.111.153`
   - `CNAME` `www` → `timashkov.github.io.`
5. Если ресурсные записи нельзя редактировать — использовать «DNS-шаблон/пользовательские записи» или вынести DNS в бесплатный Cloudflare (NS на Cloudflare, записи там, Proxy = DNS only).

### GitHub
1. Repo `Timashkov/moryana_site` → Settings → Pages.
2. Source: **GitHub Actions**.
3. Custom domain: `moryana-yacht.ru` → Save.
4. После зелёной проверки DNS включить **Enforce HTTPS** (сертификат выдаётся до ~60 мин).

## QA-чеклист
- [x] `./scripts/build.sh` проходит.
- [x] `dist/CNAME` содержит `moryana-yacht.ru`.
- [x] `dist/robots.txt` → `Sitemap: https://moryana-yacht.ru/sitemap-index.xml`.
- [x] canonical/og/sitemap в `dist/` используют `https://moryana-yacht.ru` и корневые пути (без `/moryana_site/`).
- [x] Внутренние ссылки в `dist/index.html` корневые (`/tasks/`, не `/moryana_site/tasks/`).
- [x] `dist/404.html` содержит redirect для legacy-префикса `/moryana_site`.
- [ ] DNS указывает на GitHub Pages (A-записи 185.199.10x.153, CNAME www → timashkov.github.io).
- [ ] GitHub Pages: custom domain сохранён, HTTPS включён.
- [ ] `https://moryana-yacht.ru/` открывается (200), `https://www.moryana-yacht.ru/` работает.
- [ ] Старый URL `https://timashkov.github.io/moryana_site/` редиректит на новый домен.
- [ ] Яндекс Метрика получает трафик с нового домена (после проверки владельцем).
