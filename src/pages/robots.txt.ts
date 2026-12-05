import type { APIRoute } from 'astro';
import { SITE_CONFIG, toAbsoluteUrl, withBase } from '@/lib/config';

export const prerender = true;

export const GET: APIRoute = () => {
  if (SITE_CONFIG.demoNoindex) {
    return new Response('User-agent: *\nDisallow: /\n', {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  const lines = [
    'User-agent: *',
    'Allow: /',
    `Disallow: ${withBase('/admin-preview/')}`,
    `Sitemap: ${toAbsoluteUrl('/sitemap.xml')}`,
    '',
  ];
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
