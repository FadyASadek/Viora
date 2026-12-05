import type { APIRoute } from 'astro';
import { SITE_CONFIG, withBase } from '@/lib/config';
import { getActiveTrips, getLandingPickupAreas } from '@/lib/data';
import { SUPPORTED_LANGS } from '@/lib/i18n';

export const prerender = true;

export const GET: APIRoute = () => {
  const trips = getActiveTrips();
  const areas = getLandingPickupAreas();

  const subPaths = [
    '',
    'excursions/',
    'excursions/sea-trips/',
    'excursions/desert-safaris/',
    'excursions/private-boats/',
    'excursions/day-trips/',
    ...trips.map((t) => `excursions/${t.slug}/`),
    ...areas.map((a) => `from/${a.slug}/`),
    'plan-my-days/',
    'help-me-decide/',
    'book/',
    'faq/',
    'about/',
    'contact/',
    'privacy/',
    'terms/',
    'cookies/',
  ];

  const entries: string[] = [];
  for (const sub of subPaths) {
    for (const lang of SUPPORTED_LANGS) {
      const loc = `${SITE_CONFIG.siteUrl}${withBase(`/${lang}/${sub}`)}`;
      const alternates = SUPPORTED_LANGS.map(
        (alt) =>
          `    <xhtml:link rel="alternate" hreflang="${alt}" href="${SITE_CONFIG.siteUrl}${withBase(`/${alt}/${sub}`)}" />`,
      ).join('\n');
      const xDefault = `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_CONFIG.siteUrl}${withBase(`/en/${sub}`)}" />`;
      entries.push(`  <url>\n    <loc>${loc}</loc>\n${alternates}\n${xDefault}\n  </url>`);
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
