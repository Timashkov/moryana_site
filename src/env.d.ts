/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Base path for project pages (defaults to /moryana_site/). */
  readonly ASTRO_BASE?: string;
  /** Canonical site URL for sitemap/OG (defaults to https://moryana-yacht.ru). */
  readonly SITE_URL?: string;
  /** Yandex Metrika counter ID; counter is skipped when empty. */
  readonly PUBLIC_YANDEX_METRIKA_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
