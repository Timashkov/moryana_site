/**
 * Иерархический трекер работ (#041): веха → подэтап → эпик → задача.
 * Прогресс трекера ≠ «прогресс восстановления» (progress.ts): здесь доля
 * выполненных работ-задач, там — состояние яхты. Не смешивать.
 *
 * Формулы (решение Q4, владелец 2027-01-01):
 * - Задача: done=1, in_progress=0.5, todo/blocked=0.
 * - Эпик: среднее арифметическое по задачам (без весов).
 * - Подэтап: взвешенное среднее по эпикам (weight из epic).
 * - Веха: если есть подэтапы — взвешенное среднее по подэтапам; иначе — по прямым эпикам.
 * - Общий: взвешенное среднее по вехам (все вехи weight=1, Q4).
 */

import type { TaskStatus } from './tasks';
import type { Stage } from './progress';
import { calculateNodeProgress } from './progress';

export type TrackerStatus = 'todo' | 'in_progress' | 'done';

export interface MilestoneInput {
  id: string;
  data: { title: string; slug?: string; order: number; status: TrackerStatus; summary?: string };
}

export interface MilestonePhaseInput {
  id: string;
  data: {
    title: string;
    slug?: string;
    milestoneSlug: string;
    order: number;
    status: TrackerStatus;
    completionCriteria?: string;
    /** Теги узлов, относящихся к подэтапу (для «объёма» конструктивных элементов). */
    nodeTags?: string[];
  };
}

export interface EpicInput {
  id: string;
  data: {
    title: string;
    slug?: string;
    milestoneSlug: string;
    milestonePhaseSlug?: string;
    nodeSlug?: string;
    status: TrackerStatus;
    summary?: string;
    weight?: number;
  };
}

export interface TrackerTaskInput {
  id: string;
  data: {
    title: string;
    slug?: string;
    epicSlug: string;
    status: TaskStatus;
    node?: string;
    stages?: Stage[];
    summary?: string;
  };
}

export interface TaskProgress {
  slug: string;
  title: string;
  status: TaskStatus;
  fraction: number; // 0..1
}

export interface EpicProgress {
  slug: string;
  title: string;
  milestoneSlug: string;
  milestonePhaseSlug?: string;
  nodeSlug?: string;
  status: TrackerStatus;
  weight: number;
  fraction: number; // 0..1
  taskCount: number;
  tasks: TaskProgress[];
}

export interface PhaseProgress {
  slug: string;
  title: string;
  milestoneSlug: string;
  status: TrackerStatus;
  fraction: number; // 0..1
  completionCriteria?: string;
  epics: EpicProgress[];
  /** Объём конструктивных элементов (узлы по тегам подэтапа), если задан. */
  volume?: PhaseVolume;
}

export interface PhaseVolume {
  /** Доля готовности объёма: взвешенная сумма стадий узлов (0..1). */
  fraction: number;
  totalCount: number;
  /** Готовые элементы (все стадии done). */
  doneCount: number;
  /** Элементы в работе (есть стадия in_progress, не все done). */
  inProgressCount: number;
  /** Не начатые (все стадии not_started). */
  notStartedCount: number;
}

export interface NodeForVolumeInput {
  id: string;
  data: {
    title: string;
    slug?: string;
    category: string;
    weight?: number;
    stages?: Stage[];
    tags?: string[];
  };
}

export interface MilestoneProgress {
  slug: string;
  title: string;
  order: number;
  status: TrackerStatus;
  fraction: number; // 0..1
  summary?: string;
  phases: PhaseProgress[];
  epics: EpicProgress[]; // прямые эпики вехи (без подэтапов)
}

export interface TrackerReport {
  percent: number | null; // 0..100, null если нет задач
  milestones: MilestoneProgress[];
  taskCount: number;
  doneCount: number;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

const stageShare = (s: Stage): number =>
  s.status === 'done' ? 1 : s.status === 'in_progress' ? (s.progress ?? 0.5) : 0;

/** Доля выполнения задачи. Если заданы стадии — взвешенная сумма стадий,
 *  иначе бинарная модель (done=1, in_progress=0.5, todo/blocked=0). */
const taskFraction = (task: TrackerTaskInput): number => {
  const stages = task.data.stages;
  if (stages && stages.length > 0) {
    const totalWeight = stages.reduce((sum, s) => sum + s.weight, 0);
    if (totalWeight <= 0) return 0;
    const done = stages.reduce((sum, s) => sum + s.weight * stageShare(s), 0);
    return clamp01(done / totalWeight);
  }
  const status = task.data.status;
  return status === 'done' ? 1 : status === 'in_progress' ? 0.5 : 0;
};

const slugOf = (e: { id: string; data: { slug?: string } }): string => e.data.slug ?? e.id;

/** Задача → доля выполнения. */
export function calcTaskProgress(task: TrackerTaskInput): number {
  return taskFraction(task);
}

/** Эпик: среднее арифметическое по задачам. */
export function calcEpicProgress(epic: EpicInput, tasks: TrackerTaskInput[]): number {
  const epicTasks = tasks.filter((t) => t.data.epicSlug === slugOf(epic));
  if (epicTasks.length === 0) return 0;
  const sum = epicTasks.reduce((acc, t) => acc + taskFraction(t), 0);
  return clamp01(sum / epicTasks.length);
}

/** Подэтап: взвешенное среднее по эпикам (weight из epic). */
export function calcPhaseProgress(phase: MilestonePhaseInput, epics: EpicInput[], tasks: TrackerTaskInput[]): number {
  const phaseEpics = epics.filter((e) => e.data.milestonePhaseSlug === slugOf(phase));
  if (phaseEpics.length === 0) return 0;
  const totalWeight = phaseEpics.reduce((sum, e) => sum + (e.data.weight ?? 1), 0);
  if (totalWeight <= 0) return 0;
  const weighted = phaseEpics.reduce(
    (sum, e) => sum + (e.data.weight ?? 1) * calcEpicProgress(e, tasks),
    0,
  );
  return clamp01(weighted / totalWeight);
}

/** Веха: подэтапы (взвешенное) или прямые эпики (взвешенное). */
export function calcMilestoneProgress(
  milestone: MilestoneInput,
  phases: MilestonePhaseInput[],
  epics: EpicInput[],
  tasks: TrackerTaskInput[],
): number {
  const mSlug = slugOf(milestone);
  const mPhases = phases.filter((p) => p.data.milestoneSlug === mSlug);
  if (mPhases.length > 0) {
    // взвешенное среднее по подэтапам (равный вес, как и вехи — Q4)
    const total = mPhases.reduce((sum, p) => sum + 1, 0);
    const weighted = mPhases.reduce((sum, p) => sum + calcPhaseProgress(p, epics, tasks), 0);
    return clamp01(weighted / total);
  }
  const mEpics = epics.filter((e) => e.data.milestoneSlug === mSlug);
  if (mEpics.length === 0) return 0;
  const totalWeight = mEpics.reduce((sum, e) => sum + (e.data.weight ?? 1), 0);
  if (totalWeight <= 0) return 0;
  const weighted = mEpics.reduce((sum, e) => sum + (e.data.weight ?? 1) * calcEpicProgress(e, tasks), 0);
  return clamp01(weighted / totalWeight);
}

/** Общий прогресс: взвешенное среднее по вехам (все weight=1, Q4). */
export function calcTotalProgress(milestones: MilestoneInput[], phases: MilestonePhaseInput[], epics: EpicInput[], tasks: TrackerTaskInput[]): number {
  if (milestones.length === 0) return 0;
  const total = milestones.reduce((sum, m) => sum + 1, 0);
  const weighted = milestones.reduce((sum, m) => sum + calcMilestoneProgress(m, phases, epics, tasks), 0);
  return clamp01(weighted / total);
}

export function toPercent(fraction: number): number {
  return Math.round(clamp01(fraction) * 1000) / 10;
}

/** Объём конструктивных элементов подэтапа: узлы, чьи теги пересекаются
 *  с `nodeTags` подэтапа. Готовность — взвешенная сумма стадий узлов. */
export function calcPhaseVolume(phase: MilestonePhaseInput, nodes: NodeForVolumeInput[]): PhaseVolume | undefined {
  const tags = phase.data.nodeTags ?? [];
  if (tags.length === 0) return undefined;
  const tagSet = new Set(tags);
  const matched = nodes.filter((n) => (n.data.tags ?? []).some((t) => tagSet.has(t)));
  if (matched.length === 0) return undefined;

  const nodeShare = (n: NodeForVolumeInput): number => {
    const stages = n.data.stages ?? [];
    const totalWeight = stages.reduce((sum, s) => sum + s.weight, 0);
    if (totalWeight <= 0) return 0;
    const done = stages.reduce((sum, s) => sum + s.weight * stageShare(s), 0);
    return clamp01(done / totalWeight);
  };

  const totalWeight = matched.reduce((sum, n) => sum + (n.data.weight ?? 1), 0);
  const doneWeight = matched.reduce((sum, n) => sum + (n.data.weight ?? 1) * nodeShare(n), 0);
  const fraction = totalWeight > 0 ? clamp01(doneWeight / totalWeight) : 0;

  const isDone = (n: NodeForVolumeInput) => (n.data.stages ?? []).every((st) => st.status === 'done');
  const isNotStarted = (n: NodeForVolumeInput) => (n.data.stages ?? []).every((st) => st.status === 'not_started');
  const isInProgress = (n: NodeForVolumeInput) => (n.data.stages ?? []).some((st) => st.status === 'in_progress');

  return {
    fraction,
    totalCount: matched.length,
    doneCount: matched.filter(isDone).length,
    inProgressCount: matched.filter((n) => !isDone(n) && !isNotStarted(n) && isInProgress(n)).length,
    notStartedCount: matched.filter(isNotStarted).length,
  };
}

/** Агрегатор для страниц: строит иерархию и считает проценты. */
export function buildTrackerReport(
  milestones: MilestoneInput[],
  phases: MilestonePhaseInput[],
  epics: EpicInput[],
  tasks: TrackerTaskInput[],
  nodes: NodeForVolumeInput[] = [],
): TrackerReport {
  const epicBySlug = new Map<string, EpicInput>();
  for (const e of epics) epicBySlug.set(slugOf(e), e);

  const milestoneReports: MilestoneProgress[] = [...milestones]
    .sort((a, b) => a.data.order - b.data.order)
    .map((m) => {
      const mSlug = slugOf(m);
      const mPhases = phases
        .filter((p) => p.data.milestoneSlug === mSlug)
        .sort((a, b) => a.data.order - b.data.order);
      const mEpics = epics.filter((e) => e.data.milestoneSlug === mSlug);

      const phaseReports: PhaseProgress[] = mPhases.map((p) => {
        const pEpics = mEpics.filter((e) => e.data.milestonePhaseSlug === slugOf(p));
        return {
          slug: slugOf(p),
          title: p.data.title,
          milestoneSlug: mSlug,
          status: p.data.status,
          fraction: calcPhaseProgress(p, epics, tasks),
          completionCriteria: p.data.completionCriteria,
          epics: pEpics.map((e) => epicView(e, tasks)),
          volume: calcPhaseVolume(p, nodes),
        };
      });

      const directEpics = mEpics.filter((e) => !e.data.milestonePhaseSlug);

      return {
        slug: mSlug,
        title: m.data.title,
        order: m.data.order,
        status: m.data.status,
        fraction: calcMilestoneProgress(m, phases, epics, tasks),
        summary: m.data.summary,
        phases: phaseReports,
        epics: directEpics.map((e) => epicView(e, tasks)),
      };
    });

  const total = calcTotalProgress(milestones, phases, epics, tasks);
  const taskCount = tasks.length;
  const doneCount = tasks.filter((t) => t.data.status === 'done').length;

  return {
    percent: taskCount > 0 ? toPercent(total) : null,
    milestones: milestoneReports,
    taskCount,
    doneCount,
  };
}

function epicView(epic: EpicInput, tasks: TrackerTaskInput[]): EpicProgress {
  const epicTasks = tasks.filter((t) => t.data.epicSlug === slugOf(epic));
  return {
    slug: slugOf(epic),
    title: epic.data.title,
    milestoneSlug: epic.data.milestoneSlug,
    milestonePhaseSlug: epic.data.milestonePhaseSlug,
    nodeSlug: epic.data.nodeSlug,
    status: epic.data.status,
    weight: epic.data.weight ?? 1,
    fraction: calcEpicProgress(epic, tasks),
    taskCount: epicTasks.length,
    tasks: epicTasks.map((t) => ({
      slug: slugOf(t),
      title: t.data.title,
      status: t.data.status,
      fraction: taskFraction(t),
    })),
  };
}