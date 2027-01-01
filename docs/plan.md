# План (SDD snapshot)

## Базовые документы
- Долгосрочный бэклог: `docs/backlog.md` (сквозная нумерация `#001…`, порядок можно переставлять).
- Исторический roadmap: `../SDD-PLAN.md` и `../../megaplan.md` (частично устарели; при расхождении приоритет у актуальных спек в `docs/tasks/`).

## Текущий срез (2027-01-01)

| ID | Задача | Статус | Связь |
|---|---|---|---|
| #001 | Честные данные состояния + трекер `/tasks/` + лента обновлений на главной | done (браузерная QA отложена, считается завершённой) | `docs/tasks/001-data-and-tracker.md`, `docs/history/001-data-and-tracker.md` |
| #002 | Переезд на `https://moryana-yacht.ru/` | done (домен доступен, подтверждено владельцем) | `docs/archive/tasks/002-domain-migration.md`, `docs/history/002-domain-migration.md` |
| #003 | Поисковые консоли и чистка индекса | done (код: lastmod в sitemap, дата обновления `/tasks/`, чеклист консолей; действия владельца — по чеклисту) | `docs/history/003-search-consoles-cleanup.md`, `docs/checklists/search-consoles.md` |
| #004 | «Паспорт проекта» на главной | done | `docs/history/004-project-passport.md` |
| #030 | SEO-аудит после переезда | done (аудит зелёный; 4 дефекта D1–D4 устранены в рамках задачи) | `docs/history/030-seo-audit.md` |
| D-001 | Приблизить UI к примерам из `examples/` | in_progress | legacy, визуальная QA |

## Что сделано в #003
- `<lastmod>` в `sitemap-0.xml` для всех 79 URL (интеграция `src/integrations/lastmod-sitemap.ts`: даты из data store Astro + fallback на дату коммита git HEAD).
- Поля `updatedAt` в схемах коллекций `nodes`/`tasks` (`src/content.config.ts`); утилита `toIsoDate` (`src/utils/paths.ts`).
- `/tasks/`: «Обновлено» из реальных дат (`completedAt`/`publishedAt`), а не время сборки.
- `frames-sprint-success.md`: убран артефакт «1 из 61».
- Чеклист подключения Яндекс Вебмастер / GSC: `docs/checklists/search-consoles.md`.
- Удаление №0/отрицательных шпангоутов из #003 отменено: они валидны по чертежу (подтверждение 2026-12-25).
- Сборка: `npx astro build` OK, 80 страниц; sitemap — 79 URL с `<lastmod>`.

## Ограничения / решения
- Канонический домен: `https://moryana-yacht.ru/` (переезд завершён).
- Политика контента: сайт = состояние + знакомство; полные материалы остаются в VK/Дзен по ссылкам; медиа-хранилище не арендуем.
- Подключение поисковых консолей — действия владельца (чеклист `docs/checklists/search-consoles.md`).

## Следующий шаг
#004 «Паспорт проекта» — done. Далее по очереди: #005 «Карта состояний шпангоутов» + легенда; #041 (иерархический трекер) — ready, ждёт очереди. Не смешивать задачи.

## Кандидаты в очередь (спеки готовы, ждут очереди)
- **#041** — Иерархический трекер «веха → подэтап → эпик → задача»: `docs/tasks/041-hierarchical-tracker.md` (ready). Решения Q1–Q4 подтверждены: `docs/decisions/2027-01-01-tracker-hierarchy.md` (todo-подэтапы без активной работы; epicSlug обязателен; вехи без задач показываются как «Планируется»; 4 вехи равнозначны). Старый черновик `docs/TASK-TRACKER-SPEC.md` помечен замещённым.
