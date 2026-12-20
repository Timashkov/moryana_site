# D-001 / P-018 — Design task: приблизить сайт к примерам

## Контекст
Первоначально использовались JPG-референсы главной страницы и подачи лодки. Сейчас временные референсы удалены: для главной подготовлена реальная схема `public/images/full_n_hull.svg`, а для социальных превью — `public/images/social.jpg`.

Цель: развивать текущий MVP на основе реальных материалов проекта.

## Цель
Сделать главную и базовый каркас сайта визуально цельными: тёмная морская палитра, реальная схема лодки, понятный статус работ, аккуратные карточки разделов, mobile-first.

## Scope (в этом проходе)
- Дизайн-токены и базовые стили (`src/styles/global.css`).
- Базовый layout/метаданные (`src/layouts/BaseLayout.astro`).
- Header/Footer в новом стиле (`src/components/Header.astro`, `Footer.astro`).
- Редизайн главной (`src/pages/index.astro`) с интерактивной схемой яхты.
- Подключение реальной SVG-схемы (`public/images/full_n_hull.svg`) и социального превью (`public/images/social.jpg`).
- Обновление статуса в `SDD-PLAN.md`.

## Out of scope
- Реальный 360° тур (P-012).
- Поиск/фильтры/пагинация материалов (P-013).
- CI/CD деплой (P-003).
- Пиксель-перфект соответствие старым референсам.

## Acceptance criteria
- [x] Главная страница содержит заголовок, статус и интерактивную схему яхты.
- [x] Применена тёмная морская визуальная тема (фон, поверхности, текст, акцент).
- [x] Навигация и футер стилистически согласованы с главной.
- [x] Страница адаптивна (mobile-first, корректна на узких экранах).
- [x] Реальная SVG-схема подключена на главной, а `social.jpg` используется для Open Graph/Twitter.
- [ ] Визуальное соответствие подтверждено пользователем (ручная проверка).

## Файлы
- `src/styles/global.css`
- `src/layouts/BaseLayout.astro`
- `src/components/Header.astro`
- `src/components/Footer.astro`
- `src/components/YachtSchema.tsx`
- `src/pages/index.astro`
- `public/images/full_n_hull.svg`
- `public/images/social.jpg`
- `SDD-PLAN.md`
- `docs/*`

## Статус
- Status: `in_progress` (ожидает визуальной проверки пользователем)
- Updated: 2026-12-20
