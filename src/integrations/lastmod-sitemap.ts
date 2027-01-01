import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';

/**
 * Проставляет `<lastmod>` в dist/sitemap-0.xml по датам коллекций контента.
 * @astrojs/sitemap отдаёт per-URL lastmod только глобальной опцией; здесь
 * даты берутся из data store Astro (`node_modules/.astro/data-store.json`,
 * создаётся на этапе сборки контента до `astro:build:done`).
 * При отсутствии store — fallback на дату git HEAD для статических страниц.
 *
 * Data store — компактная сериализация: значения Map — вложенные массивы
 * `["Map", k1, v1, k2, v2, ...]`, даты — `["Date", iso]`, записи — плоские
 * объекты с индексами в общий пул значений. Читаем только нужные поля.
 */

type Raw = unknown;

function isMap(value: Raw): value is Raw[] {
  return Array.isArray(value) && value[0] === 'Map';
}

/** Значение Map по ключу (обходит вложенные массивы). */
function mapGet(map: Raw[], key: string): Raw {
  for (let i = 1; i < map.length; i += 2) {
    if (map[i] === key) return map[i + 1];
  }
  return undefined;
}

/** Все значения Map (значения по порядку ключей). */
function mapValues(map: Raw[]): Raw[] {
  const values: Raw[] = [];
  for (let i = 1; i < map.length; i += 2) values.push(map[i + 1]);
  return values;
}

function asDate(value: Raw): Date | undefined {
  if (Array.isArray(value) && value[0] === 'Date' && typeof value[1] === 'string') {
    const d = new Date(value[1]);
    return Number.isNaN(d.getTime()) ? undefined : d;
  }
  if (typeof value === 'string') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? undefined : d;
  }
  return undefined;
}

function isoDate(d?: Date): string | undefined {
  return d ? d.toISOString().slice(0, 10) : undefined;
}

function pickDate(...values: Raw[]): string | undefined {
  for (const v of values) {
    const iso = isoDate(asDate(v));
    if (iso) return iso;
  }
  return undefined;
}

function gitCommitDate(cwd: string): string | undefined {
  try {
    return execFileSync('git', ['log', '-1', '--format=%cI'], { encoding: 'utf-8', cwd }).trim().slice(0, 10);
  } catch {
    // git недоступен (например, сборка в контейнере без .git) — fallback без даты коммита
    return undefined;
  }
}

interface EntryData {
  slug?: Raw;
  node?: Raw;
  updatedAt?: Raw;
  dateFinished?: Raw;
  dateStarted?: Raw;
  completedAt?: Raw;
  publishedAt?: Raw;
}

/** Читает одну запись: {entryId, filePath, data} из пула значений. */
function readEntry(pool: Raw[], entryIndex: Raw): { entryId?: string; filePath?: string; data: EntryData } {
  if (typeof entryIndex !== 'number') return { data: {} };
  const entry = pool[entryIndex] as Record<string, Raw> | undefined;
  if (!entry) return { data: {} };
  const filePath = typeof entry.filePath === 'number' ? pool[entry.filePath] : entry.filePath;
  const entryId = typeof entry.id === 'number' ? pool[entry.id] : undefined;
  const dataIndex = entry.data;
  const data: EntryData = {};
  if (typeof dataIndex === 'number') {
    const raw = pool[dataIndex] as Record<string, Raw> | undefined;
    if (raw) {
      for (const key of ['slug', 'node', 'updatedAt', 'dateFinished', 'dateStarted', 'completedAt', 'publishedAt'] as const) {
        if (key in raw) {
          const v = raw[key];
          (data as Record<string, Raw>)[key] = typeof v === 'number' ? pool[v] : v;
        }
      }
    }
  }
  return { entryId: typeof entryId === 'string' ? entryId : undefined, filePath: typeof filePath === 'string' ? filePath : undefined, data };
}

async function readDataStore(cwd: string): Promise<Raw[]> {
  const candidates = [
    path.join(cwd, 'node_modules/.astro/data-store.json'),
    path.join(cwd, '.astro/data-store.json'),
  ];
  for (const file of candidates) {
    try {
      const raw = JSON.parse(await fs.readFile(file, 'utf-8')) as Raw;
      if (Array.isArray(raw) && raw.length > 0) return raw as Raw[];
    } catch {
      // пробуем следующий кандидат
    }
  }
  return [];
}

/** Карта «путь страницы → дата изменения» по коллекциям. */
async function collectContentLastmod(cwd: string): Promise<Map<string, string>> {
  const dates = new Map<string, string>();
  const stamp = (entryPath: string, date?: string) => {
    if (!date) return;
    const prev = dates.get(entryPath);
    if (!prev || date > prev) dates.set(entryPath, date);
  };

  const pool = await readDataStore(cwd);
  if (pool.length === 0) return dates;
  const commitDate = gitCommitDate(cwd);

  // Пул — плоский массив значений/ключей без гарантированной чётности
  // (ключи-строки коллекций могут стоять на чётных и нечётных индексах).
  // Ищем ключи коллекций по всему пулу.
  const collectionKeys = new Set(['nodes', 'tasks', 'articles', 'blog', 'materials']);
  for (let i = 0; i < pool.length; i++) {
    const key = pool[i];
    if (typeof key !== 'string' || !collectionKeys.has(key)) continue;
    const entriesMap = pool[i + 1];
    if (!isMap(entriesMap)) continue;

    for (const entryIndex of mapValues(entriesMap)) {
      const { entryId, filePath, data } = readEntry(pool, entryIndex);
      if (!filePath) continue;

      if (key === 'nodes') {
        const slug = typeof data.slug === 'string' ? data.slug : entryId;
        // Узлы без даты в фронтматтере: lastmod = дата коммита (fallback ниже).
        if (slug) stamp(`/nodes/${slug}/`, pickDate(data.updatedAt, data.dateFinished, data.dateStarted) ?? commitDate);
      } else if (key === 'tasks') {
        const node = typeof data.node === 'string' ? data.node : undefined;
        if (node) {
          // Задача отражает изменение узла, но не затирает более свежую дату
          // (stamp берёт максимум, поэтому completedAt < commitDate не понижает lastmod).
          const date = pickDate(data.updatedAt, data.completedAt);
          if (date) stamp(`/nodes/${node}/`, date);
        }
      } else if (key === 'articles') {
        stamp('/articles/', pickDate(data.publishedAt));
      } else if (key === 'blog') {
        stamp('/blog/', pickDate(data.publishedAt));
      } else if (key === 'materials') {
        stamp('/materials/', pickDate(data.updatedAt, data.publishedAt));
      }
    }
  }

  if (commitDate) {
    // Страницы без дат в контенте (узлы, главная, /tasks/ и т.д.)
    // менялись вместе с коммитом — это честный fallback для lastmod.
    for (const [entryPath] of dates) {
      if (!dates.get(entryPath)) dates.set(entryPath, commitDate);
    }
    for (const entryPath of ['/', '/tasks/', '/tour/', '/comparison/']) {
      stamp(entryPath, commitDate);
    }
  }

  return dates;
}

/** https://moryana-yacht.ru/nodes/keel/ → /nodes/keel/ */
function pathFromLoc(loc: string): string {
  try {
    return new URL(loc).pathname;
  } catch {
    return loc;
  }
}

export default function lastmodSitemap(): AstroIntegration {
  return {
    name: 'moryana-lastmod-sitemap',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        try {
          const cwd = path.resolve(fileURLToPath(dir), '..');
          const sitemapPath = path.join(fileURLToPath(dir), 'sitemap-0.xml');
          const xml = await fs.readFile(sitemapPath, 'utf-8');
          const dates = await collectContentLastmod(cwd);
          if (dates.size === 0) return;
          const patched = xml.replace(
            /<url>\s*<loc>([^<]+)<\/loc>\s*<\/url>/g,
            (match, loc: string) => {
              const lastmod = dates.get(pathFromLoc(loc));
              return lastmod ? `<url><loc>${loc}</loc><lastmod>${lastmod}</lastmod></url>` : match;
            },
          );
          if (patched !== xml) {
            await fs.writeFile(sitemapPath, patched, 'utf-8');
            logger.info(`Sitemap: lastmod applied for ${countLastmod(patched)} URLs.`);
          }
        } catch (err) {
          logger.warn(`Sitemap lastmod skipped: ${err instanceof Error ? err.message : String(err)}`);
        }
      },
    },
  };
}

function countLastmod(xml: string): number {
  return (xml.match(/<lastmod>/g) ?? []).length;
}