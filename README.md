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

## Структура

- `src/content/` — Markdown-контент (nodes, comparisons, tour-points, materials, blog)
- `src/components/` — Astro и React компоненты
- `src/layouts/` — базовые лейауты
- `src/pages/` — страницы
- `scripts/` — Docker-обёртки для dev/build/preview
