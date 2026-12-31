import type { TaskView } from './tasks';
import { toTaskView, type TaskInput } from './tasks';

export interface SiteEvent {
  date: Date;
  text: string;
  href?: string;
  kind: 'task' | 'article';
}

interface ArticleInput {
  data: {
    title: string;
    publishedAt: Date;
    sourceUrl: string;
  };
}

export function collectEvents(tasks: TaskInput[], articles: ArticleInput[], limit = 3): SiteEvent[] {
  const taskEvents: SiteEvent[] = tasks
    .map(toTaskView)
    .filter((t) => t.completedAt)
    .map((t) => ({
      date: t.completedAt as Date,
      text: t.title,
      kind: 'task' as const,
    }));

  const articleEvents: SiteEvent[] = articles.map((a) => ({
    date: a.data.publishedAt,
    text: a.data.title,
    href: a.data.sourceUrl,
    kind: 'article' as const,
  }));

  return [...taskEvents, ...articleEvents]
    .filter((e) => e.date)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, limit);
}
