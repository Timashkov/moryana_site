
Сгенерируй код согласно спецификации. Стиль и базовые компоненты уже существуют — используй их, не переписывай.

> **Актуально для прогресса:** расчёт готовности, поля `nodes`, метрики и маркеры в этом документе частично устарели и заменены спецификацией `docs/tasks/T-PROGRESS-001-weighted-model.md` (трёхуровневая модель «стадии → узлы → категории», 61 шпангоут, 4 категории). При расхождении приоритет у `T-PROGRESS-001`.

---

## 1. Контекст

- **Проект:** `moryana-site` — статический сайт на Astro 5 + React 19 + Tailwind v4
- **Стиль:** «Technical Elegance» — тёмный фон-чертёж (`#0a1628`), сетка, glassmorphism, моноширинные заголовки, янтарно-циановые акценты
- **Главная страница:** `/` (файл `src/pages/index.astro`)
- **Главный компонент:** `src/components/YachtSchema.tsx` (React, `client:load`)

---

## 2. Что НЕ трогать

- `src/styles/global.css` — стили уже готовы (`.glass-card`, `.blueprint-grid`, `.btn-primary`, `.accent-amber`, `.accent-cyan`, `.mono`)
- `src/layouts/BaseLayout.astro` — шаблон с header/footer
- `src/components/Header.astro` — навигация справа
- `src/components/Footer.astro`
- `src/content.config.ts` — схемы коллекций
- Страницы `/tour`, `/comparison`, `/materials`, `/blog`

---

## 3. Структура главной страницы

```
┌─────────────────────────────────────────────────────────────────┐
│ HEADER (из BaseLayout, не трогаем)                              │
│ [🟠 МОРЯНА]                              Главная · Тур · ...    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  БЛОК 1: HERO                                                   │
│  Центрированный заголовок проекта                               │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  БЛОК 2: ГЛАВНЫЙ КОНТЕЙНЕР (Glass-card, aspect-ratio 16/9)      │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │                                                           │ │
│  │  [A] FLOATING STATUS (top-left)                           │ │
│  │  ┌─────────────────────┐                                  │ │
│  │  │ МОРЯНА / АЛЬКОР     │                                  │ │
│  │  │ Готовность: 37%     │                                  │ │
│  │  │ 8 узлов · 120 ч     │                                  │ │
│  │  └─────────────────────┘                                  │ │
│  │                                                           │ │
│  │             [B] SVG СХЕМА ЯХТЫ (Центр)                    │ │
│  │             (Силуэт + 8 светящихся точек)                 │ │
│  │                                                           │ │
│  │  [C] NODE DETAILS (по клику, right-center, floating)      │ │
│  │  ┌───────────────────┐                                    │ │
│  │  │ Киль              │  ← появляется только после клика  │ │
│  │  │ [В РАБОТЕ]        │                                    │ │
│  │  │ 40 часов          │                                    │ │
│  │  │ [Подробнее →]     │                                    │ │
│  │  └───────────────────┘                                    │ │
│  │                                                           │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  БЛОК 3: ПОСЛЕДНИЕ СОБЫТИЯ (компактная лента, 3 строки)         │
│  Последние обновления                                           │
│  • 15 дек — Закончил шпангоут №4                                │
│  • 10 дек — Начал работу над палубой                            │
│  • 05 дек — Опубликован гайд по эпоксидке                       │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│ FOOTER (из BaseLayout, не трогаем)                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. Детальное описание блоков

### 4.1. БЛОК 1: HERO

**Расположение:** сразу после `<main>`, до контейнера схемы.

**Содержание:**
- Заголовок: **«МОРЯНА»**
  - Классы: `mono text-4xl md:text-6xl font-bold accent-amber text-center`
  - Использовать `clamp()` из `global.css` (класс `h1` уже настроен)
- Подпись: **«Статус: капитальный ремонт»**
  - Классы: `mono text-sm md:text-base text-slate-400 text-center mt-2`
  - Моноширинный шрифт, приглушённый серый

**Отступы:**
- `py-8 md:py-12` (вертикальные отступы)
- `mb-6 md:mb-8` (отступ до следующего блока)

**Поведение:**
- Статичный, без анимаций
- Центрирован по горизонтали

---

### 4.2. БЛОК 2: ГЛАВНЫЙ КОНТЕЙНЕР (Схема яхты)

**Контейнер:**
- Классы: `relative w-full aspect-[16/9] glass-card overflow-hidden`
- `aspect-[16/9]` — фиксированное соотношение сторон
- `glass-card` — стеклянный стиль из `global.css`
- `overflow-hidden` — чтобы floating-элементы не выходили за границы

**Внутри контейнера — три слоя (absolute positioning):**

#### [A] FLOATING STATUS (top-left)

**Расположение:** `absolute top-4 left-4 md:top-6 md:left-6 z-10`

**Содержание:**
- Заголовок: **«МОРЯНА / АЛЬКОР»**
  - Классы: `mono text-xs md:text-sm accent-amber font-bold`
- Метрики (значения ниже — иллюстрация из старой спеки; фактические числа считаются из контента по `T-PROGRESS-001`):
  - `Готовность: X%` — классы: `text-xs text-slate-400 mt-1`, цифра — `accent-cyan font-bold`
  - `N узлов · M ч` — классы: `text-xs text-slate-400`

**Данные (заменено `T-PROGRESS-001`, старая формула `done / total` устарела):**
- Берутся из content collection `nodes` через `src/utils/progress.ts`:
  - `Готовность %` = `Σ(category.weight × categoryProgress) / Σ(category.weight)`, где прогресс категории и узла — взвешенные суммы по `stages`
  - Количество узлов = число записей в коллекции (61 шпангоут + элементы корпуса + заглушки)
  - Часы (если заполнены) = сумма поля `hours` по всем узлам; при пустой коллекции — `n/a`

**Стиль:**
- Обёртка: `glass-card p-3 md:p-4` (вложенная стеклянная панель)
- На мобильном: `top-2 left-2 p-2` (меньше отступы)

#### [B] SVG СХЕМА ЯХТЫ (Центр)

**Расположение:** занимает всё пространство контейнера, `w-full h-full`

**Содержание:**
- SVG с `viewBox="0 0 100 60"` (пропорции 5:3)
- Силуэт яхты в боковой проекции:
  - Корпус: `<path d="M15 40 Q50 48 85 40 L80 44 Q50 50 20 44 Z" fill="none" stroke="#e8dcc4" strokeWidth="0.6" />`
  - Мачта: `<line x1="50" y1="40" x2="50" y2="10" stroke="#e8dcc4" strokeWidth="0.6" />`
  - Паруса (упрощённо):
    - Грот: `<path d="M50 12 L70 38 L50 38 Z" fill="none" stroke="#e8dcc4" strokeWidth="0.5" />`
    - Стаксель: `<path d="M50 15 L32 38 L50 38 Z" fill="none" stroke="#e8dcc4" strokeWidth="0.5" />`
- Маркеры узлов: **шпангоуты пока не маркируются** (нужны реальные координаты на чертеже); рендерятся только узлы с валидной `position` внутри `viewBox="0 0 100 60"`. Таблица ниже — устаревший иллюстративный пример (не использовать):

| Узел | x | y | Статус (пример) |
|------|---|---|-----------------|
| Киль | 50 | 45 | in_progress |
| Шпангоуты | 35 | 42 | in_progress |
| Обшивка | 25 | 40 | not_started |
| Палуба | 55 | 38 | not_started |
| Мачта | 50 | 20 | not_started |
| Такелаж | 45 | 25 | not_started |
| Руль | 75 | 43 | not_started |
| Кокпит | 60 | 35 | done |

**Маркеры:**
- Hit-area (невидимый круг для touch): `<circle cx={x} cy={y} r="4" fill="transparent" className="cursor-pointer" />`
- Визуальный маркер: `<circle cx={x} cy={y} r="1.5" fill={color} style={{ filter: `drop-shadow(0 0 2px ${color})` }} className="pointer-events-none" />`
- Цвета по статусу:
  - `not_started`: `#ef4444` (красный)
  - `in_progress`: `#f59e0b` (янтарный)
  - `done`: `#10b981` (зелёный)

**Интерактивность:**
- При клике на маркер → обновляется `activeNode` в state компонента
- При клике на маркер → появляется панель [C] с деталями узла

#### [C] NODE DETAILS (right-center, floating)

**Расположение:**
- Десктоп (≥768px): `absolute top-1/2 right-4 md:right-6 -translate-y-1/2 z-10`
- Мобильный (<768px): `relative mt-4 w-full` (под схемой, не floating)

**Условие отображения:**
- Показывается **только если** `activeNode !== null`
- Если `activeNode === null` — панель скрыта (не рендерится)

**Содержание (когда узел выбран):**
- Заголовок: название узла (например, «Киль»)
  - Классы: `mono text-sm md:text-base accent-amber font-bold`
- Статус-бейдж: текст статуса (например, «В РАБОТЕ»)
  - Классы: `text-xs px-2 py-1 rounded-full mt-2 inline-block`
  - Цвет фона по статусу:
    - `not_started`: `bg-red-500/20 text-red-400`
    - `in_progress`: `bg-amber-500/20 text-amber-400`
    - `done`: `bg-emerald-500/20 text-emerald-400`
- Часы: `40 часов` (если поле `hours` есть)
  - Классы: `text-xs text-slate-400 mt-2`
- Кнопка: **«Подробнее →»**
  - Классы: `btn-primary mt-3 text-xs w-full`
  - Ссылка: `/nodes/${activeNode.id}`

**Обёртка:**
- Классы: `glass-card p-4 w-48 md:w-64`
- Кнопка закрытия (опционально): `✕` в правом верхнем углу, `text-slate-400 hover:text-white`

**Анимация появления:**
- `fade-in-up` из `global.css` (класс `card-animate`)
- Длительность: 0.3s

---

### 4.3. БЛОК 3: ПОСЛЕДНИЕ СОБЫТИЯ

**Расположение:** под контейнером схемы, отступ `mt-8 md:mt-12`

**Заголовок:**
- Текст: **«Последние обновления»**
- Классы: `mono text-sm text-slate-400 mb-4`

**Список событий:**
- 3 последних события (берутся из content collections `nodes` и `blog`, сортировка по дате)
- Формат каждой строки: `• [дата] — [краткое описание]`
  - Пример: `• 15 дек — Закончил шпангоут №4`
- Классы: `text-sm text-slate-300 space-y-2`
- Дата: `accent-cyan mono`

**Данные:**
- Из `nodes`: узлы с полем `dateFinished` или `dateStarted`
- Из `blog`: посты с полем `publishedAt`
- Сортировка: по дате (новые сверху)
- Лимит: 3 события

---

## 5. Адаптив (мобильный вид, <768px)

### 5.1. HERO
- Заголовок: `text-3xl` (вместо `text-6xl`)
- Подпись: `text-xs` (вместо `text-base`)
- Отступы: `py-6` (вместо `py-12`)

### 5.2. Контейнер схемы
- `aspect-[4/3]` (вместо `16/9`) — выше на мобильном
- Padding: `p-2` (вместо `p-4`)

### 5.3. [A] Статус проекта
- `top-2 left-2 p-2` (вместо `top-6 left-6 p-4`)
- Текст: `text-[10px]` (вместо `text-xs`)

### 5.4. [B] SVG схема
- Масштабируется через `viewBox`, не обрезается
- Точки: hit-area `r="5"` (вместо `r="4"`) — крупнее для пальца

### 5.5. [C] Детали узла
- **Не floating**, а под схемой: `relative mt-4 w-full`
- Ширина: `w-full` (вместо `w-64`)
- Появляется после клика на точку

### 5.6. Блок событий
- Текст: `text-xs` (вместо `text-sm`)
- Отступы: `mt-6` (вместо `mt-12`)

---

## 6. Данные из content collections

### 6.1. Collection `nodes`

**Путь:** `src/content/nodes/*.md` (актуальная схема — `src/content.config.ts`, спецификация — `T-PROGRESS-001`)

**Поля:**
```typescript
{
  title: string;
  slug?: string;                 // по умолчанию id файла
  category: 'hull' | 'interior' | 'equipment' | 'rigging';
  weight: number;                // default 1
  stages: Array<{                // статус узла выводится из стадий
    name: string;
    weight: number;
    status: 'not_started' | 'in_progress' | 'done';
    progress?: number;           // 0..1 для in_progress (default 0.5)
  }>;
  position?: { x: number; y: number }; // 0..100 × 0..60, только при реальных координатах
  cost?: number;
  hours?: number;
  dateStarted?: Date;
  dateFinished?: Date;
  tags: string[];
  coverImage?: string;
  relatedArticle?: string;
}
```

**Использование на главной:**
- Расчёт готовности через `src/utils/progress.ts` для [A] и блока категорий
- Рендер маркеров на схеме [B] только для узлов с `position`
- Данные для панели деталей [C] при клике

### 6.2. Collection `blog`

**Путь:** `src/content/blog/*.md`

**Поля:**
```typescript
{
  title: string;
  summary: string;
  publishedAt: Date;
  externalUrl?: string;
}
```

**Использование на главной:**
- Источник событий для блока 3 (последние посты)

---

## 7. Логика компонента YachtSchema.tsx

### 7.1. Props

```typescript
interface YachtSchemaProps {
  nodes: Array<{
    id: string;
    title: string;
    status: 'not_started' | 'in_progress' | 'done'; // вычислен из stages
    progress: number;                               // 0..100, из расчёта узла
    position?: { x: number; y: number };
    hours?: number;
  }>;
  percent: number | null;         // общий взвешенный прогресс (null при пустой коллекции)
  totalHours: number;
  totalCount: number;
}
```

### 7.2. State

```typescript
const [activeNode, setActiveNode] = useState<Node | null>(null);
```

### 7.3. Поведение

1. **Инициализация:**
   - `activeNode = null`
   - Панель [C] скрыта

2. **Клик на маркер:**
   - `setActiveNode(node)`
   - Панель [C] появляется с анимацией `fade-in-up`

3. **Клик на кнопку «Подробнее»:**
   - Переход на `/nodes/${activeNode.id}`

4. **Клик вне панели [C] (опционально):**
   - `setActiveNode(null)`
   - Панель скрывается

---

## 8. Acceptance Criteria

### Функциональные
- [ ] Страница `/` рендерится без ошибок
- [ ] Блок 1 (Hero) отображается: «МОРЯНА» + «Статус: капитальный ремонт»
- [ ] Блок 2 (Схема) занимает основную часть экрана, aspect-ratio 16/9
- [ ] [A] Статус проекта floating в левом верхнем углу схемы
- [ ] [B] SVG-схема с 8 маркерами, цвета по статусу
- [ ] [C] Панель деталей скрыта по умолчанию
- [ ] Клик на маркер → панель [C] появляется с данными узла
- [ ] Кнопка «Подробнее» ведёт на `/nodes/[slug]`
- [ ] Блок 3 (События) показывает 3 последних события

### Визуальные
- [ ] Фон `#0a1628` с сеткой
- [ ] Все панели — glass-card (blur + полупрозрачность)
- [ ] Заголовки — моноширинный шрифт, янтарный цвет
- [ ] Цифры (готовность, часы) — циановый цвет
- [ ] Маркеры светятся (drop-shadow)
- [ ] Hover-эффекты на кнопках и карточках

### Адаптив
- [ ] На 320px: нет горизонтального скролла
- [ ] На мобильном: панель [C] под схемой, не floating
- [ ] Точки на схеме ≥44px hit-area
- [ ] Текст масштабируется (clamp или media queries)

### Performance
- [ ] Lighthouse Mobile Performance > 85
- [ ] Lighthouse Accessibility > 90
- [ ] Нет горизонтального скролла на любом breakpoint

---

## 9. Файлы для генерации

### 9.1. `src/pages/index.astro`

**Структура:**
```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import YachtSchema from '../components/YachtSchema.tsx';
import { getCollection } from 'astro:content';
import { calculateProgress } from '../utils/progress';

const nodes = await getCollection('nodes', () => true).catch(() => []);
const blogPosts = await getCollection('blog');

// Взвешенный прогресс «стадии → узлы → категории» (T-PROGRESS-001)
const progressReport = calculateProgress(nodes);
const totalCount = nodes.length;
const totalHours = nodes.reduce((sum, n) => sum + (n.data.hours || 0), 0);
const progress = progressReport.percent;

// Последние события (3 шт)
const events = [
  ...nodes.map(n => ({ date: n.data.dateFinished || n.data.dateStarted, text: n.data.title })),
  ...blogPosts.map(p => ({ date: p.data.publishedAt, text: p.data.title }))
]
  .filter(e => e.date)
  .sort((a, b) => b.date - a.date)
  .slice(0, 3);

const schemaNodes = nodes.map(n => ({
  id: n.id,
  title: n.data.title,
  status: n.data.status,
  position: n.data.position,
  hours: n.data.hours,
}));
---

<BaseLayout title="Моряна — реставрация яхты">
  <!-- БЛОК 1: HERO -->
  <section class="py-8 md:py-12 mb-6 md:mb-8 text-center">
    <h1 class="mono text-4xl md:text-6xl font-bold accent-amber">МОРЯНА</h1>
    <p class="mono text-sm md:text-base text-slate-400 mt-2">Статус: капитальный ремонт</p>
  </section>

  <!-- БЛОК 2: СХЕМА -->
  <section class="relative w-full aspect-[16/9] md:aspect-[16/9] glass-card overflow-hidden mb-8 md:mb-12">
    <YachtSchema
      client:load
      nodes={schemaNodes}
      totalHours={totalHours}
      percent={progress}
      totalCount={totalCount}
    />
  </section>

  <!-- БЛОК 3: СОБЫТИЯ -->
  <section class="mt-8 md:mt-12">
    <h2 class="mono text-sm text-slate-400 mb-4">Последние обновления</h2>
    <ul class="space-y-2">
      {events.map(event => (
        <li class="text-sm text-slate-300">
          <span class="accent-cyan mono">{event.date.toLocaleDateString('ru-RU', { day: '2-digit', month: 'short' })}</span>
          {' — '}
          {event.text}
        </li>
      ))}
    </ul>
  </section>
</BaseLayout>
```

### 9.2. `src/components/YachtSchema.tsx`

**Структура:**
```tsx
import { useState } from 'react';

type Node = {
  id: string;
  title: string;
  status: 'not_started' | 'in_progress' | 'done';
  position: { x: number; y: number };
  hours?: number;
};

type YachtSchemaProps = {
  nodes: Node[];
  totalHours: number;
  doneCount: number;
  totalCount: number;
};

const statusColors = {
  not_started: '#ef4444',
  in_progress: '#f59e0b',
  done: '#10b981',
};

const statusLabels = {
  not_started: 'НЕ НАЧАТО',
  in_progress: 'В РАБОТЕ',
  done: 'ГОТОВО',
};

export default function YachtSchema({ nodes, percent, totalHours, totalCount }: YachtSchemaProps) {
  const [activeNode, setActiveNode] = useState<Node | null>(null);
  const progress = percent;

  return (
    <>
      {/* [A] FLOATING STATUS */}
      <div className="absolute top-4 left-4 md:top-6 md:left-6 glass-card p-3 md:p-4 z-10">
        <h3 className="mono text-xs md:text-sm accent-amber font-bold">МОРЯНА / АЛЬКОР</h3>
        <p className="text-xs text-slate-400 mt-1">
          Готовность: <span className="accent-cyan font-bold">{progress}%</span>
        </p>
        <p className="text-xs text-slate-400">{totalCount} узлов · {totalHours} ч</p>
      </div>

      {/* [B] SVG СХЕМА */}
      <svg viewBox="0 0 100 60" className="w-full h-full">
        {/* Силуэт яхты */}
        <path d="M15 40 Q50 48 85 40 L80 44 Q50 50 20 44 Z" fill="none" stroke="#e8dcc4" strokeWidth="0.6" />
        <line x1="50" y1="40" x2="50" y2="10" stroke="#e8dcc4" strokeWidth="0.6" />
        <path d="M50 12 L70 38 L50 38 Z" fill="none" stroke="#e8dcc4" strokeWidth="0.5" />
        <path d="M50 15 L32 38 L50 38 Z" fill="none" stroke="#e8dcc4" strokeWidth="0.5" />

        {/* Маркеры узлов */}
        {nodes.map(node => (
          <g key={node.id} onClick={() => setActiveNode(node)} className="cursor-pointer">
            {/* Hit-area */}
            <circle cx={node.position.x} cy={node.position.y} r="4" fill="transparent" />
            {/* Визуальный маркер */}
            <circle
              cx={node.position.x}
              cy={node.position.y}
              r="1.5"
              fill={statusColors[node.status]}
              style={{ filter: `drop-shadow(0 0 2px ${statusColors[node.status]})` }}
              className="pointer-events-none"
            />
          </g>
        ))}
      </svg>

      {/* [C] NODE DETAILS */}
      {activeNode && (
        <div className="absolute top-1/2 right-4 md:right-6 -translate-y-1/2 glass-card p-4 w-48 md:w-64 z-10 card-animate">
          <div className="flex justify-between items-start">
            <h4 className="mono text-sm md:text-base accent-amber font-bold">{activeNode.title}</h4>
            <button onClick={() => setActiveNode(null)} className="text-slate-400 hover:text-white text-sm">
              ✕
            </button>
          </div>
          <span
            className={`text-xs px-2 py-1 rounded-full mt-2 inline-block ${
              activeNode.status === 'done'
                ? 'bg-emerald-500/20 text-emerald-400'
                : activeNode.status === 'in_progress'
                ? 'bg-amber-500/20 text-amber-400'
                : 'bg-red-500/20 text-red-400'
            }`}
          >
            {statusLabels[activeNode.status]}
          </span>
          {activeNode.hours && <p className="text-xs text-slate-400 mt-2">{activeNode.hours} часов</p>}
          <a href={`/nodes/${activeNode.id}`} className="btn-primary mt-3 text-xs w-full block text-center">
            Подробнее →
          </a>
        </div>
      )}
    </>
  );
}
```

---

## 10. Итог

**Что сделать:**
1. Переписать `src/pages/index.astro` согласно структуре выше
2. Переписать `src/components/YachtSchema.tsx` с floating UI и интерактивностью
3. Проверить адаптив на 320px, 375px, 768px, 1440px
4. Убедиться, что билд проходит без ошибок

**Что НЕ делать:**
- Не трогать `global.css`, `BaseLayout.astro`, `Header.astro`, `Footer.astro`
- Не добавлять карточки разделов (они убраны)
- Не добавлять фото в панель деталей узла
- Не делать панель деталей видимой по умолчанию

**Готово = когда:**
- Все acceptance criteria отмечены
- Билд проходит
- Lighthouse mobile > 85
- Визуально соответствует референсам (тёмный чертёж + glassmorphism + floating UI)

