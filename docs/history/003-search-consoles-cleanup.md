# #003 — Поисковые консоли и чистка индекса

- Бэклог: #003
- Статус: `done (код)`; действия владельца — по чеклисту `docs/checklists/search-consoles.md`
- Дата: 2027-01-01
- Зависимости: после #002 (переезд завершён)

## Цель
Подготовить сайт к подключению Яндекс Вебмастер и Google Search Console и вычистить из индекса/кода устаревшие сущности.

## Контекст (факты)
- Сайт на `https://moryana-yacht.ru/`, sitemap-index.xml доступен, robots.txt корректен (проверено 2027-01-01).
- «Битые» страницы удалены ещё в #001: `frames-62`, `frames-57..61` в контенте нет; на живом домене отдают 404.
- `frame-0`, `frame-m1..m5` — валидные узлы по чертежу (владелец подтвердил 2026-12-25). Удаление №0/отрицательных из исходной формулировки #003 **отменено как ошибочное**.
- Legacy `/moryana_site/*` редиректится через `404.astro`; GitHub Pages делает 301 со старого project-pages URL.

## Что сделано
1. **`<lastmod>` в sitemap** — новая интеграция `src/integrations/lastmod-sitemap.ts` (хук `astro:build:done`): читает data store Astro и проставляет per-URL `<lastmod>`:
   - узлы: `updatedAt`/`dateFinished`/`dateStarted`, иначе дата коммита git HEAD;
   - страницы узлов с задачами: `completedAt` задачи (max с датой узла);
   - разделы: `publishedAt`/`updatedAt` статей, блога, материалов;
   - главная, `/tasks/`, `/tour/`, `/comparison/`: дата коммита.
   Подключена в `astro.config.mjs`. Итог сборки: 79/79 URL с `<lastmod>`.
2. **Схемы коллекций** (`src/content.config.ts`): добавлено поле `updatedAt` (nodes, tasks) — под дисциплину правок (#006) и lastmod.
3. **`src/utils/paths.ts`**: утилита `toIsoDate` (ISO-дата для lastmod).
4. **`src/pages/tasks/index.astro`**: «Обновлено» — из реальных дат (`completedAt` задач / `publishedAt` статей), а не время сборки.
5. **`src/content/articles/frames-sprint-success.md`**: «1 из 61» → нейтральная формулировка (артефакт нумерации #001).
6. **Чеклист** `docs/checklists/search-consoles.md`: шаги подключения Вебмастера/GSC владельцу + удаление битых URL.

## QA-результаты
- [x] `npx astro build` проходит, 80 страниц, ошибок нет.
- [x] `dist/sitemap-0.xml`: 79 URL, все с `<lastmod>`; `frames-44` = 2027-01-01 (дата коммита), `rubrails` = 2027-01-01 (максимум с completedAt задачи), `/articles/` = 2026-09-15 (publishedAt), `/materials/` = 2025-04-12 (updatedAt).
- [x] `/tasks/`: «Обновлено: 24 дек. 2026 г.» (completedAt задачи), не время сборки.
- [x] В `src/` и `dist/` нет ссылок на «61 шпангоут»/`frames-62`.
- [x] `frames-62`/`frames-57` на живом домене = 404; `frame-0`/`frame-m1`/`frame-m5` = 200.
- [x] Чеклист зафиксирован в `docs/checklists/search-consoles.md`.

## Ограничения
- Подключение консолей (верификация, sitemap, удаление URL) — действия владельца в веб-интерфейсах; чеклист покрывает шаги.
- `lastmod` для узлов без дат в фронтматтере = дата коммита; дисциплина проставления `dateStarted/dateFinished/updatedAt` — задача #006.
- Цели Метрики (#028) и SEO-аудит (#030) — отдельные задачи.

## Следующий шаг
После подключения консолей владельцем — #030 (SEO-аудит после переезда). По одной задаче за раз.