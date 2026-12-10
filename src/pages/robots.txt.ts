import { MIEN } from '../cauhinh';
export function GET() {
  return new Response(`User-agent: *\nAllow: /\nSitemap: ${MIEN}/sitemap.xml\n`, { headers: { 'Content-Type': 'text/plain' } });
}
