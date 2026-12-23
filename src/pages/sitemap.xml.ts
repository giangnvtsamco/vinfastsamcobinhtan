import { layDuLieu } from '../lib/du-lieu';
import { MIEN } from '../cauhinh';

export async function GET() {
  const d = await layDuLieu();
  const ds = ['/', '/gioi-thieu/', '/bang-gia/', '/tinh-phi-lan-banh/', '/tra-gop/', '/dang-ky-lai-thu/', '/o-to/', ...d.xe.map((x) => `/${x.duong}/`), '/tin-tuc/', ...d.bai.map((b) => `/tin-tuc/${b.slug}/`), '/lien-he/', '/chinh-sach-bao-mat/'];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ds.map((p) => `<url><loc>${MIEN}${p}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
