import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const stageStatus = z.enum(['not_started', 'in_progress', 'done']);

const stage = z.object({
  name: z.string().min(1),
  weight: z.number().positive(),
  status: stageStatus,
  progress: z.number().min(0).max(1).optional(),
});

const nodes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/nodes' }),
  schema: z.object({
    title: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
    category: z.enum(['hull', 'interior', 'equipment', 'rigging']),
    weight: z.number().positive().default(1),
    stages: z.array(stage).default([]),
    position: z.object({
      x: z.number().min(0).max(100),
      y: z.number().min(0).max(60),
    }).optional(),
    cost: z.number().nonnegative().optional(),
    hours: z.number().nonnegative().optional(),
    dateStarted: z.coerce.date().optional(),
    dateFinished: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    coverImage: z.string().optional(),
    relatedArticle: z.string().url().optional(),
  }),
});

const tasks = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tasks' }),
  schema: z.object({
    title: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
    epicSlug: z.string().regex(/^[a-z0-9-]+$/),
    status: z.enum(['todo', 'in_progress', 'blocked', 'done']),
    priority: z.enum(['low', 'medium', 'high']).default('medium'),
    node: z.string().optional(),
    tags: z.array(z.string()).default([]),
    hours: z.number().nonnegative().optional(),
    dueDate: z.coerce.date().optional(),
    completedAt: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
    stages: z.array(stage).optional(),
    summary: z.string().max(300),
    sourceUrl: z.string().url().optional(),
  }),
});

/** Веха restoration — верхний уровень иерархии трекера (#041). */
const milestones = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/milestones' }),
  schema: z.object({
    title: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    order: z.number().int().positive(),
    status: z.enum(['todo', 'in_progress', 'done']),
    summary: z.string().max(300).optional(),
  }),
});

/** Подэтап вехи; только для «Корпуса» (#041). */
const milestonePhases = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/milestone-phases' }),
  schema: z.object({
    title: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    milestoneSlug: z.string().regex(/^[a-z0-9-]+$/),
    order: z.number().int().positive(),
    status: z.enum(['todo', 'in_progress', 'done']),
    completionCriteria: z.string().max(300).optional(),
    /** Теги узлов, относящихся к подэтапу (для «объёма» конструктивных элементов). */
    nodeTags: z.array(z.string()).optional(),
  }),
});

/** Эпик — рабочая группа задач; привязан к подэтапу или напрямую к вехе (#041). */
const epics = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/epics' }),
  schema: z.object({
    title: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    milestoneSlug: z.string().regex(/^[a-z0-9-]+$/),
    milestonePhaseSlug: z.string().regex(/^[a-z0-9-]+$/).optional(),
    nodeSlug: z.string().regex(/^[a-z0-9-]+$/).optional(),
    status: z.enum(['todo', 'in_progress', 'done']),
    summary: z.string().max(300).optional(),
    weight: z.number().positive().default(1),
  }),
});

const comparisons = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/comparisons' }),
  schema: z.object({
    title: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    beforeImage: z.string(),
    afterImage: z.string(),
    beforeLabel: z.string().default('До'),
    afterLabel: z.string().default('После'),
    category: z.enum(['cabin', 'deck', 'cockpit', 'hull', 'other']),
    cost: z.number().nonnegative().optional(),
    hours: z.number().nonnegative().optional(),
    description: z.string().optional(),
    tags: z.array(z.string()).default([]),
  }),
});

const tourPoints = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tour-points' }),
  schema: z.object({
    title: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    scene: z.enum(['yacht', 'workshop']),
    panoramaImage: z.string(),
    pitch: z.number().min(-90).max(90).default(0),
    yaw: z.number().min(-180).max(180).default(0),
    hfov: z.number().positive().default(110),
    hotspots: z
      .array(
        z.object({
          type: z.enum(['info', 'link', 'scene']),
          pitch: z.number(),
          yaw: z.number(),
          text: z.string(),
          target: z.string().optional(),
        })
      )
      .default([]),
  }),
});

const materials = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/materials' }),
  schema: z.object({
    title: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    category: z.enum(['technology', 'materials', 'tools', 'documents']),
    summary: z.string().max(200),
    coverImage: z.string().optional(),
    tags: z.array(z.string()).default([]),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    summary: z.string().max(200),
    coverImage: z.string().optional(),
    tags: z.array(z.string()).default([]),
    publishedAt: z.coerce.date(),
    externalUrl: z.string().url().optional(),
  }),
});

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().max(300),
    publishedAt: z.coerce.date(),
    sourceUrl: z.string().url(),
    coverImage: z.string().optional(),
    tags: z.array(z.string()).default([]),
  }),
});


export const collections = { nodes, tasks, milestones, milestonePhases, epics, articles, comparisons, tourPoints, materials, blog };
