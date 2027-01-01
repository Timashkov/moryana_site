/** ISO-дата (YYYY-MM-DD) для `<lastmod>` в sitemap. Пустой/невалидный ввод → undefined. */
export function toIsoDate(d?: Date): string | undefined {
  if (!d) return undefined;
  const time = new Date(d).getTime();
  if (Number.isNaN(time)) return undefined;
  return new Date(time).toISOString().slice(0, 10);
}

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  if (!path || path === '/') return normalizedBase;
  if (/^(https?:)?\/\/|^mailto:|^tel:|^#/.test(path)) return path;
  return `${normalizedBase}${path.replace(/^\//, '')}`;
}
