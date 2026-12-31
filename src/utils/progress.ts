/**
 * Взвешенная модель прогресса «стадии → узлы → категории» (T-PROGRESS-001).
 * Все функции возвращают долю 0..1; проценты для отображения считаются на VIEW.
 */

export type StageStatus = 'not_started' | 'in_progress' | 'done';
export type NodeCategory = 'hull' | 'interior' | 'equipment' | 'rigging';

export interface Stage {
  name: string;
  weight: number;
  status: StageStatus;
  progress?: number; // 0..1, только для in_progress
}

export interface ProgressNode {
  title?: string;
  weight?: number;
  stages?: Stage[];
}

export interface ProgressCategory {
  weight?: number;
  nodes: ProgressNode[];
}

export interface ProgressNodeInput {
  id: string;
  data: {
    title: string;
    slug?: string;
    category: NodeCategory;
    weight?: number;
    stages?: Stage[];
    position?: { x: number; y: number };
    hours?: number;
    tags?: string[];
    coverImage?: string;
    relatedArticle?: string;
    dateStarted?: Date;
    dateFinished?: Date;
    cost?: number;
  };
}

export interface CategoryReport {
  key: NodeCategory;
  title: string;
  weight: number;
  percent: number; // 0..100, округлено до 0.1
  nodeCount: number;
}

export interface NodeReport {
  id: string;
  title: string;
  slug: string;
  category: NodeCategory;
  weight: number;
  percent: number; // 0..100, округлено до 0.1
  status: StageStatus;
  position?: { x: number; y: number };
  hours?: number;
  stageCount: number;
  doneStageCount: number;
}

export interface ProgressReport {
  percent: number | null; // null, если коллекция пуста (n/a)
  categories: CategoryReport[];
  nodes: NodeReport[];
  frames: { total: number; done: number }; // шпангоуты: всего и полностью готовых
  nodeCount: number;
  totalHours: number;
}

export const CATEGORY_ORDER: NodeCategory[] = ['hull', 'interior', 'equipment', 'rigging'];

export const CATEGORY_TITLES: Record<NodeCategory, string> = {
  hull: 'Корпус',
  interior: 'Внутренняя отделка',
  equipment: 'Оборудование',
  rigging: 'Такелаж',
};

/** Все 4 категории имеют вес 1.0 по требованиям T-PROGRESS-001. */
export const CATEGORY_WEIGHTS: Record<NodeCategory, number> = {
  hull: 1.0,
  interior: 1.0,
  equipment: 1.0,
  rigging: 1.0,
};

/**
 * Общее число шпангоутов «Моряны» по чертежу: №-5…№0…№56 (итого 62).
 * №0 — таранная переборка. Нумерация по чертежу (владелец, 2026-12-25).
 */
export const TOTAL_FRAMES = 62;

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

function stageShare(stage: Stage): number {
  if (stage.status === 'done') return 1;
  if (stage.status === 'not_started') return 0;
  // ?? (не ||): explicit progress: 0 должен давать 0, а не default 0.5
  return clamp01(stage.progress ?? 0.5);
}

/** Уровень 1: прогресс узла = Σ(weight стадии × выполнение) / Σ(weight стадий). */
export function calculateNodeProgress(node: ProgressNode): number {
  const stages = node.stages ?? [];
  const totalWeight = stages.reduce((sum, s) => sum + s.weight, 0);
  if (totalWeight <= 0) return 0;
  const completedWeight = stages.reduce((sum, s) => sum + s.weight * stageShare(s), 0);
  return clamp01(completedWeight / totalWeight);
}

/** Статус узла выводится из стадий, а не хранится отдельно. */
export function deriveNodeStatus(node: ProgressNode): StageStatus {
  const stages = node.stages ?? [];
  if (stages.length === 0) return 'not_started';
  if (stages.every((s) => s.status === 'done')) return 'done';
  if (stages.some((s) => s.status === 'done' || s.status === 'in_progress')) return 'in_progress';
  return 'not_started';
}

/** Уровень 2: прогресс категории = Σ(weight узла × progress узла) / Σ(weight узла). */
export function calculateCategoryProgress(category: ProgressCategory): number {
  const totalWeight = category.nodes.reduce((sum, n) => sum + (n.weight ?? 1), 0);
  if (totalWeight <= 0) return 0;
  const weightedProgress = category.nodes.reduce(
    (sum, n) => sum + (n.weight ?? 1) * calculateNodeProgress(n),
    0,
  );
  return clamp01(weightedProgress / totalWeight);
}

/** Уровень 3: общий прогресс = Σ(weight категории × progress категории) / Σ(weight категории). */
export function calculateTotalProgress(categories: ProgressCategory[]): number {
  const totalWeight = categories.reduce((sum, c) => sum + (c.weight ?? 1), 0);
  if (totalWeight <= 0) return 0;
  const weightedProgress = categories.reduce(
    (sum, c) => sum + (c.weight ?? 1) * calculateCategoryProgress(c),
    0,
  );
  return clamp01(weightedProgress / totalWeight);
}

export function toPercent(fraction: number): number {
  return Math.round(clamp01(fraction) * 1000) / 10;
}

/** Текстовый формат с «<0.1%» для ненулевого, но очень маленького прогресса. */
export function formatPercent(percent: number | null): string {
  if (percent === null) return 'n/a';
  if (percent > 0 && percent < 0.1) return '<0.1%';
  return `${percent.toLocaleString('ru-RU', { maximumFractionDigits: 1 })}%`;
}

export function pluralizeNodes(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return 'узел';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'узла';
  return 'узлов';
}

/** Агрегатор для страниц: считает общий процент, категории и узлы из коллекции. */
export function calculateProgress(entries: ProgressNodeInput[]): ProgressReport {
  const nodes: NodeReport[] = entries.map((entry) => {
    const stages = entry.data.stages ?? [];
    return {
      id: entry.id,
      title: entry.data.title,
      slug: entry.data.slug ?? entry.id,
      category: entry.data.category,
      weight: entry.data.weight ?? 1,
      percent: toPercent(calculateNodeProgress({ stages })),
      status: deriveNodeStatus({ stages }),
      position: entry.data.position,
      hours: entry.data.hours,
      stageCount: stages.length,
      doneStageCount: stages.filter((s) => s.status === 'done').length,
    };
  });

  const nodesByCategory = (key: NodeCategory): ProgressNode[] =>
    entries
      .filter((e) => e.data.category === key)
      .map((e) => ({ weight: e.data.weight ?? 1, stages: e.data.stages ?? [] }));

  const categories: CategoryReport[] = CATEGORY_ORDER.map((key) => ({
    key,
    title: CATEGORY_TITLES[key],
    weight: CATEGORY_WEIGHTS[key],
    percent: toPercent(calculateCategoryProgress({ weight: CATEGORY_WEIGHTS[key], nodes: nodesByCategory(key) })),
    nodeCount: nodes.filter((n) => n.category === key).length,
  }));

  const totalFraction = calculateTotalProgress(
    categories.map((c) => ({ weight: c.weight, nodes: nodesByCategory(c.key) })),
  );

  const frameNodes = nodes.filter((n) => /^frames-\d+$/.test(n.id) || /^frame-(0|m\d+)$/.test(n.id));

  return {
    percent: entries.length > 0 ? toPercent(totalFraction) : null,
    categories,
    nodes,
    frames: {
      total: TOTAL_FRAMES,
      done: frameNodes.filter((n) => n.status === 'done').length,
    },
    nodeCount: nodes.length,
    totalHours: entries.reduce((sum, e) => sum + (e.data.hours ?? 0), 0),
  };
}
