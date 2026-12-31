# План (SDD snapshot)

## Базовые документы
- Долгосрочный бэклог: `docs/backlog.md` (сквозная нумерация `#001…`, порядок можно переставлять).
- Исторический roadmap: `../SDD-PLAN.md` и `../../megaplan.md` (частично устарели; при расхождении приоритет у актуальных спек в `docs/tasks/`).

## Текущий срез (2026-12-25)

| ID | Задача | Статус | Связь |
|---|---|---|---|
| #001 | Честные данные состояния + трекер `/tasks/` + лента обновлений на главной | done (code), ожид. браузерная QA | `docs/tasks/001-data-and-tracker.md`, `docs/history/001-data-and-tracker.md` |
| #002 | Переезд на `https://moryana-yacht.ru/` | done (code), ждёт DNS/Pages у владельца | `docs/tasks/002-domain-migration.md`, `docs/history/002-domain-migration.md` |
| D-001 | Приблизить UI к примерам из `examples/` | in_progress | legacy, визуальная QA |

## Что сделано в #001
- Шпангоуты приведены к 61 (№1…№61), удалён лишний `frames-62`, исправлены №0/отрицательные; `done` только у №46–54,56; №44 «склеен, не заменён»; `frames-01` не `done`. Счётчик: **10 / 61**, общий прогресс **3,8%**.
- `rubrails.md`: 2 бруса (лев/прав, >12 м), кормовые фрагменты до миделя заменены/закреплены, носовые — впереди.
- Добавлен трекер: коллекция `tasks`, `/tasks/`, 3 стартовые задачи по подтверждённым фактам, «Работы сейчас» + «Последние обновления» на главной, пункт «Задачи» в header, блок «Задачи узла» на страницах узлов.
- Сборка: `./scripts/build.sh` OK, 79 страниц, `/tasks/` в sitemap, `frames-62` отсутствует.

## Что сделано в #002
- Дефолты сборки переключены на кастомный домен: `ASTRO_BASE=/`, `SITE_URL=https://moryana-yacht.ru` (`astro.config.mjs`, `.github/workflows/deploy.yml`, `Dockerfile`, `src/env.d.ts`).
- Добавлен `public/CNAME` (`moryana-yacht.ru`), обновлён `public/robots.txt` (sitemap на канонический домен), обновлён `README.md`.
- В `src/pages/404.astro` добавлен client-side redirect для legacy URL `/moryana_site/*` → корень (GitHub сохраняет префикс пути при редиректе на custom domain).
- Сборка: `./scripts/build.sh` OK, 80 страниц; canonical/sitemap/внутренние ссылки в `dist/` указывают на `https://moryana-yacht.ru` без `/moryana_site/`.

## Ограничения / решения
- Канонический домен: `https://moryana-yacht.ru/` (код/конфиг готовы; фактический переезд ждёт DNS в nic.ru и включения Custom domain + HTTPS в GitHub Pages).
- Политика контента: сайт = состояние + знакомство; полные материалы остаются в VK/Дзен по ссылкам; медиа-хранилище не арендуем.

## Следующий шаг
Владелец: применить DNS/Pages по `docs/tasks/002-domain-migration.md`, подтвердить доступность `https://moryana-yacht.ru/`. После этого брать **#003** (поисковые консоли и чистка индекса) и затем #030; не смешивать задачи.
