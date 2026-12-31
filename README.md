# Moryana Site

Интерактивный сайт о реставрации деревянной яхты «Моряна».

## Требования

- Docker (node/npm на хосте не требуются)

## Команды

### Разработка

```bash
./scripts/dev.sh
```

Открыть: http://localhost:4321

### Production-билд

```bash
./scripts/build.sh
```

Статика появится в `dist/`.

### Пreview

```bash
./scripts/preview.sh
```

Открыть: http://localhost:8080

## Переменные окружения

| Переменная | Где задаётся | Описание |
|---|---|---|
| `ASTRO_BASE` | локально / GitHub repo variables | Base path проекта; по умолчанию `/` (кастомный домен). Для GitHub project pages — `/moryana_site/` |
| `SITE_URL` | локально / GitHub repo variables | Канонический URL сайта (sitemap/OG); по умолчанию `https://moryana-yacht.ru` |
| `PUBLIC_YANDEX_METRIKA_ID` | GitHub repo secrets (`YANDEX_METRIKA_ID`) или локально | Номер счётчика Яндекс Метрики. Пусто — сайт собирается без Метрики |

Метрика вставляется только в production-сборке (`npm run build`), в dev-режиме скрипт не грузится.

## Публикация на GitHub Pages

1. Репозиторий должен быть **публичным** (бесплатный план).
2. Settings → Pages → Source: **GitHub Actions**.
3. (Опционально) Settings → Secrets and variables → Actions → secret `YANDEX_METRIKA_ID` = номер счётчика Метрики.
4. Push в ветку `main` → workflow `.github/workflows/deploy.yml` собирает и публикует сайт на `https://moryana-yacht.ru/` (кастомный домен; в GitHub Pages указан `moryana-yacht.ru`).

### Локальная проверка с базой GitHub project pages

```bash
ASTRO_BASE=/moryana_site/ SITE_URL=https://timashkov.github.io ./scripts/build.sh
./scripts/preview.sh   # http://localhost:8080/moryana_site/
```

## Структура

- `src/content/` — Markdown-контент (nodes, comparisons, tour-points, materials, blog)
- `src/components/` — Astro и React компоненты
- `src/layouts/` — базовые лейауты
- `src/pages/` — страницы
- `scripts/` — Docker-обёртки для dev/build/preview
