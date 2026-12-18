export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  if (!path || path === '/') return normalizedBase;
  if (/^(https?:)?\/\/|^mailto:|^tel:|^#/.test(path)) return path;
  return `${normalizedBase}${path.replace(/^\//, '')}`;
}
