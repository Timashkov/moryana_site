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
- `src/pages/comparison/index.astro` (демо-компонент отключён после удаления демо-фото)

## Что сделано
- Перевёл глобальный стиль на blueprint-тему: фон `#0a1628`, двухуровневая сетка, шрифты Inter + JetBrains Mono, акценты amber/cyan.
- Добавил/унифицировал `.glass-card`, `.btn-primary/.btn-secondary`, fallback без `backdrop-filter`, `prefers-reduced-motion`, skip-link.
- Добавил защиту от горизонтального скролла (`overflow-x: hidden`) и safe-area padding.
- Пересобрал header под технический стиль (моно-лейбл, touch-friendly бургер 44px, glass mobile panel).
- Пересобрал hero/главную под Technical Elegance, добавил blueprint-схему с маркерами/легендой; впоследствии плейсхолдер заменён реальной SVG-схемой.
- Создал `YachtSchema.tsx` (интерактивный компонент с touch-friendly маркерами 44px, tooltip/labels, modal по клику, Escape/overlay close).
- Создал `ImageCompare.tsx` (pointer events: mouse+touch, keyboard arrows/Home/End, 44px handle, lazy images).
- Подключил `ImageCompare` на `/comparison/` как демо; демо отключено вместе с удалением временных изображений.

## Ограничения / примечания
- `YachtSchema.tsx` интегрирован на главной и использует `public/images/full_n_hull.svg`.
- Реальные пары before/after в контенте не настроены; страница показывает заглушку вместо демонстрационного слайдера.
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
