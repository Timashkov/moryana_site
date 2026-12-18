# T-STYLE-001 — Визуальный стиль «Technical Elegance» + мобильный адаптив

- Status: `done` (code), `needs_visual_qa`
- Date: 2026-12-17

## Scope
- `src/styles/global.css`
- `src/layouts/BaseLayout.astro`
- `src/components/Header.astro`
- `src/components/YachtSchema.tsx` (создан)
- `src/components/ImageCompare.tsx` (создан)
- `src/pages/index.astro`
- `src/pages/comparison/index.astro` (подключён демо-компонент)

## Что сделано
- Перевёл глобальный стиль на blueprint-тему: фон `#0a1628`, двухуровневая сетка, шрифты Inter + JetBrains Mono, акценты amber/cyan.
- Добавил/унифицировал `.glass-card`, `.btn-primary/.btn-secondary`, fallback без `backdrop-filter`, `prefers-reduced-motion`, skip-link.
- Добавил защиту от горизонтального скролла (`overflow-x: hidden`) и safe-area padding.
- Пересобрал header под технический стиль (моно-лейбл, touch-friendly бургер 44px, glass mobile panel).
- Пересобрал hero/главную под Technical Elegance, добавил blueprint-схему-плейсхолдер с маркерами/легендой.
- Создал `YachtSchema.tsx` (интерактивный компонент с touch-friendly маркерами 44px, tooltip/labels, modal по клику, Escape/overlay close).
- Создал `ImageCompare.tsx` (pointer events: mouse+touch, keyboard arrows/Home/End, 44px handle, lazy images).
- Подключил `ImageCompare` на `/comparison/` как демо.

## Ограничения / примечания
- `YachtSchema.tsx` создан, но пока не интегрирован в страницы (главная использует статичный SVG-плейсхолдер, чтобы не менять контент-модель).
- Реальные пары before/after в контенте не настроены (используется демо).
- Lighthouse и ручная проверка на реальных устройствах не выполнялись в этой среде.

## Чеклист acceptance (самопроверка кодом)
- [x] Blueprint grid фон
- [x] Glass cards + fallback
- [x] Mono headings / Inter body
- [x] Amber/Cyan accents
- [x] Кнопки со стеклянной подложкой и min-height 44px
- [x] Маркеры со свечением
- [x] Hover lift отключён на touch
- [x] Keyboard/touch поддержка в ImageCompare
- [x] prefers-reduced-motion
- [x] Safe-area insets
- [ ] Lighthouse Mobile/Accessibility (нужно прогнать)
- [ ] Визуальная QA на 320/375/768/1440 в браузере (нужно проверить)
