# #002 — Переезд на `https://moryana-yacht.ru/`

- Бэклог: #002
- Статус: `done (code)`, ждёт действий владельца (DNS в nic.ru + Custom domain/HTTPS в GitHub Pages)
- Дата: 2026-12-31

## Цель
Перевести сайт на канонический домен `moryana-yacht.ru` (вместо GitHub project-pages URL).

## Что сделано (фактически)
- Сборка по умолчанию переведена на корень домена: `ASTRO_BASE=/`, `SITE_URL=https://moryana-yacht.ru`.
- Обновлены конфиги/окружение сборки: `.github/workflows/deploy.yml`, `astro.config.mjs`, `Dockerfile`, `src/env.d.ts`.
- Добавлен `public/CNAME` с `moryana-yacht.ru` (фиксирует custom domain при деплое GitHub Pages).
- `public/robots.txt` обновлён: sitemap указывает на `https://moryana-yacht.ru/sitemap-index.xml`.
- `README.md` обновлён под кастомный домен (и сохранена инструкция для локальной проверки в режиме project-pages).
- В `src/pages/404.astro` добавлен client-side redirect для legacy-путей `/moryana_site/*` → корень (GitHub при редиректе на custom domain сохраняет старый префикс пути).

## Файлы
- `.github/workflows/deploy.yml`
- `astro.config.mjs`
- `Dockerfile`
- `public/CNAME`
- `public/robots.txt`
- `README.md`
- `src/env.d.ts`
- `src/pages/404.astro`
- `docs/tasks/002-domain-migration.md`
- `docs/history/002-domain-migration.md`
- `docs/plan.md` (срез)

## Результаты QA
- [x] `./scripts/build.sh` прошёл (Astro build, 80 страниц, `sitemap-index.xml` создан).
- [x] `dist/CNAME` = `moryana-yacht.ru`.
- [x] `dist/robots.txt` → `Sitemap: https://moryana-yacht.ru/sitemap-index.xml`.
- [x] canonical в `dist/index.html`: `https://moryana-yacht.ru/`.
- [x] sitemap (`dist/sitemap-index.xml`, `dist/sitemap-0.xml`) содержит только `https://moryana-yacht.ru/...`, без `/moryana_site/`.
- [x] Внутренние ссылки в `dist/index.html` корневые (`/tasks/`), без `/moryana_site/`.
- [x] `dist/404.html` содержит redirect для `/moryana_site/*`.
- [ ] Визуальная/браузерная проверка на домене — после применения DNS и GitHub Pages настроек владельцем.

## Ограничения / примечания
- В репозитории нельзя выполнить действия владельца: DNS в nic.ru и включение Custom domain/HTTPS в GitHub Pages.
- На момент выполнения DNS домена указывал на парковку RU-CENTER (`A 178.210.92.7`), поэтому фактическая доступность `https://moryana-yacht.ru/` подтверждается только после Step 1/2 из спеки.
- `#001` по плану ожидала браузерную QA владельца; #002 выполнена по явному запросу «do» (миграция домена) и ограничена кодом/конфигом.

## Следующий шаг
Владелец выполняет DNS (nic.ru) и Custom domain/HTTPS (GitHub Pages) по `docs/tasks/002-domain-migration.md`. После подтверждения доступности домена — #003 (поисковые консоли и чистка индекса) и #030 (SEO-аудит после переезда).
