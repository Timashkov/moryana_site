# T-DEPLOY-001 — GitHub Pages + Яндекс Метрика

- Status: `done` (code), ждёт действий владельца
- Date: 2026-12-18

## Scope
- `astro.config.mjs`
- `src/components/YandexMetrika.astro` (создан)
- `src/layouts/BaseLayout.astro`
- `src/env.d.ts`
- `.github/workflows/deploy.yml` (создан)
- `Dockerfile`, `README.md`, `docs/plan.md`

## Что сделано
- `base` по умолчанию `/moryana_site/`, `site` — `https://timashkov.github.io`; оба переопределяются env (`ASTRO_BASE`, `SITE_URL`).
- Компонент Метрики: вставка только в production и только если задан `PUBLIC_YANDEX_METRIKA_ID`; в dev ничего не грузится.
- Workflow: push в `main` или manual → node 20 + `npm ci` + `npm run build` → `upload-pages-artifact` → `deploy-pages`.
- Dockerfile: `YANDEX_METRIKA_ID` прокидывается в `PUBLIC_YANDEX_METRIKA_ID` (обратно совместимо со старым именем).
- Проверено: `npm run build` без ID — 14 страниц, без скрипта Метрики; с ID — скрипт присутствует (3 вхождения mc.yandex.ru).

## Действия владельца
1. Репо публичный.
2. Settings → Pages → Source: GitHub Actions.
3. Secret `YANDEX_METRIKA_ID` (номер счётчика), если счётчик создан.
4. Merge в `main`; первый деплой произойдёт автоматически.
5. Проверить: `https://timashkov.github.io/moryana_site/` и счётчик в Метрике.
