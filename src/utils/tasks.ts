import type { Stage } from './progress';
import { calculateNodeProgress } from './progress';

export type TaskStatus = 'todo' | 'in_progress' | 'blocked' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface TaskInput {
  id: string;
  data: {
    title: string;
    slug?: string;
    status: TaskStatus;
    priority: TaskPriority;
    node?: string;
    tags?: string[];
    hours?: number;
    dueDate?: Date;
    completedAt?: Date;
    summary: string;
    sourceUrl?: string;
    stages?: Stage[];
  };
}

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  in_progress: 'В работе',
  blocked: 'Заблокировано',
  todo: 'Запланировано',
  done: 'Готово',
};

export const TASK_STATUS_BADGE: Record<TaskStatus, string> = {
  in_progress: 'bg-amber-500/20 text-amber-400',
  blocked: 'bg-red-500/20 text-red-400',
  todo: 'bg-slate-500/20 text-slate-300',
  done: 'bg-emerald-500/20 text-emerald-400',
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  high: 'высокий',
  medium: 'средний',
  low: 'низкий',
};

export const PRIORITY_COLOR: Record<TaskPriority, string> = {
  high: 'var(--color-accent-amber)',
  medium: '#22d3ee',
  low: '#64748b',
};

const priorityRank: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 };

export interface TaskView {
  id: string;
  slug: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  node?: string;
  tags: string[];
  hours?: number;
  dueDate?: Date;
  completedAt?: Date;
  summary: string;
  sourceUrl?: string;
  stages?: Stage[];
  /** Доля выполнения по стадиям (0..100), если стадии заданы. */
  stagesFraction?: number;
}

export function toTaskView(t: TaskInput): TaskView {
  const stages = t.data.stages;
  return {
    id: t.id,
    slug: t.data.slug ?? t.id,
    title: t.data.title,
    status: t.data.status,
    priority: t.data.priority,
    node: t.data.node,
    tags: t.data.tags ?? [],
    hours: t.data.hours,
    dueDate: t.data.dueDate,
    completedAt: t.data.completedAt,
    summary: t.data.summary,
    sourceUrl: t.data.sourceUrl,
    stages,
    stagesFraction: stages && stages.length > 0 ? calculateNodeProgress({ stages }) * 100 : undefined,
  };
}

export function sortTasks(tasks: TaskView[]): TaskView[] {
  return [...tasks].sort((a, b) => {
    const pr = priorityRank[a.priority] - priorityRank[b.priority];
    if (pr !== 0) return pr;
    const ad = a.dueDate?.getTime() ?? Infinity;
    const bd = b.dueDate?.getTime() ?? Infinity;
    if (ad !== bd) return ad - bd;
    return a.title.localeCompare(b.title, 'ru');
  });
}

export function groupByStatus(tasks: TaskView[]) {
  const groups: Record<TaskStatus, TaskView[]> = { in_progress: [], blocked: [], todo: [], done: [] };
  for (const t of tasks) groups[t.status].push(t);
  return groups;
}

export function taskCounts(tasks: TaskView[]) {
  return {
    total: tasks.length,
    done: tasks.filter((t) => t.status === 'done').length,
    in_progress: tasks.filter((t) => t.status === 'in_progress').length,
    blocked: tasks.filter((t) => t.status === 'blocked').length,
    todo: tasks.filter((t) => t.status === 'todo').length,
  };
}

export function formatDateRu(d?: Date): string {
  if (!d) return '';
  return new Date(d).toLocaleDateString('ru-RU', { day: '2-digit', month: 'short', year: 'numeric' });
}
