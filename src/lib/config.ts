export const SITE_CONFIG = {
  siteUrl: (import.meta.env.PUBLIC_SITE_URL || 'https://viora-demo.example.com').replace(/\/+$/, ''),
  basePath: normalizeBasePath(import.meta.env.PUBLIC_BASE_PATH || import.meta.env.BASE_URL || '/'),
  whatsappNumber: import.meta.env.PUBLIC_WHATSAPP_NUMBER || '+20XXXXXXXXXX',
  email: import.meta.env.PUBLIC_EMAIL || 'bookings@viora-demo.example',
  demoNoindex: (import.meta.env.PUBLIC_DEMO_NOINDEX ?? 'true') !== 'false',
  showSampleBadge:
    (import.meta.env.SHOW_SAMPLE_BADGE ?? import.meta.env.PUBLIC_SHOW_SAMPLE_BADGE ?? 'true') !==
    'false',
} as const;

export function normalizeBasePath(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '/') return '/';
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export function withBase(path: string, basePath: string = SITE_CONFIG.basePath): string {
  if (/^(https?:|mailto:|tel:|#)/i.test(path)) {
    return path;
  }
  const cleanBase = normalizeBasePath(basePath);
  const cleanPath = path.replace(/^\/+/, '');
  if (!cleanPath) {
    return cleanBase;
  }
  return `${cleanBase}${cleanPath}`;
}

export function toAbsoluteUrl(path: string): string {
  const relative = withBase(path);
  return `${SITE_CONFIG.siteUrl}${relative.startsWith('/') ? relative : `/${relative}`}`;
}
