# План (SDD snapshot)

## Базовый план
- Источник: `../SDD-PLAN.md` и `../../megaplan.md` (полная спека, TASK-001…013).
- Статусы в базовом плане обновляются при закрытии задач.

## Активные задачи

| ID | Задача | Статус | Связь с megaplan |
|---|---|---|---|
| D-001 | Приблизить UI к примерам из `examples/` | in_progress | P-018 |
| T-NODES-001 | Страницы `/nodes/[slug]` + 8 узлов в контенте | done (code) | TASK-010 |
| T-DEPLOY-001 | GitHub Pages + Яндекс Метрика + CI | done (code), ждёт действий владельца | TASK-011, ADR-005/006 |
| T-STATE-001 | Снимок текущего состояния + взвешенная готовность | todo | new, блокирует T-TASKS-001 |
| T-TASKS-001 | Простой трекер задач `/tasks/` | todo | new, зависит от T-STATE-001 |
| T-TAGS-001 | Сквозные теги: схема ↔ статьи ↔ фото ↔ задачи | todo | new, зависит от T-TASKS-001 |

## Т-DEPLOY-001 — что сделано
- `astro.config.mjs`: `base=/moryana_site/`, `site=https://timashkov.github.io` (переопределяются `ASTRO_BASE` / `SITE_URL`).
- `src/components/YandexMetrika.astro`: prod-only, ID из `PUBLIC_YANDEX_METRIKA_ID`; без ID билд идёт без скрипта.
- `.github/workflows/deploy.yml`: build (node 20, npm ci) → deploy-pages. Base/URL из repo variables, ID из secret `YANDEX_METRIKA_ID`.
- Dockerfile прокидывает `YANDEX_METRIKA_ID` → `PUBLIC_YANDEX_METRIKA_ID`.
- README: раздел «Публикация на GitHub Pages».

## Действия владельца (после merge в main)
1. Сделать репо публичным (если ещё нет).
2. Settings → Pages → Source: GitHub Actions.
3. (Опционально) secret `YANDEX_METRIKA_ID`.
4. Merge PR в `main` → workflow деплоит на `https://timashkov.github.io/moryana_site/`.

## Новые задачи (2026-12-22)
Спеки: `docs/tasks/T-STATE-001-current-snapshot.md`, `docs/tasks/T-TASKS-001-work-tracker.md`, `docs/tasks/T-TAGS-001-cross-links.md`.

- **T-STATE-001** — сначала снимок: аудит 15 статей → черновик состояния 8 узлов → правки владельца. Модель `nodes`: `weight`, `progress`, `plannedHours`, `hoursSpent`, `dateUpdated`, `confidence`, `evidence`. Готовность = `Σ(progress × weight) / Σ(weight)`.
- **T-TASKS-001** — коллекция `tasks` в markdown, страница `/tasks/` по статусам, лента «Последние обновления» на главной, пункт «Задачи» в header.
- **T-TAGS-001** — канонические теги + алиасы, `/tags/` и `/tags/[slug]/` (схема + статьи + фото + задачи), теги-ссылки на страницах узлов и статей.

## Следующие шаги
- T-STATE-001: аудит статей, черновик `docs/state/current-snapshot.md`, чеклист владельцу по 8 узлам.
- T-TASKS-001: после подтверждения снимка — коллекция задач и `/tasks/`.
- T-TAGS-001: после трекера — страницы тегов и подсветка схемы.
- Визуальная QA главной и страниц узлов (браузер, 320/375/768/1440) — D-001.
- Прогнать Lighthouse (Mobile > 85, A11y > 90) — TASK-012.
- T-SVG-001: реальная SVG-схема яхты «Моряна» вместо примера (нужен чертёж/фото от владельца).
- TASK-006: 360° тур (`/tour` — заглушка); TASK-007/008/009: detail-страницы сравнений, материалов, блога.
- Уточнить часы/бюджеты узлов у владельца — входит в T-STATE-001.

## Примечания
- Референсы: `../examples/` (в репо отсутствует, есть `public/images/`).
- Ограничение: среда/модель не рендерит изображения визуально — соответствие референсу требует визуальной проверки пользователем.
