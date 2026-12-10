/* Dữ liệu cấu trúc cho Google (schema.org). */
import type { DuLieu } from './du-lieu';
import { TEN, MIEN, KENH } from '../cauhinh';

export const daiLy = (d: DuLieu) => ({
  '@context': 'https://schema.org', '@type': 'AutoDealer', name: TEN, alternateName: 'VinFast SAMCO Bình Tân',
  url: MIEN + '/', telephone: '+84' + d.cauHinh.sdt.slice(1), image: MIEN + '/assets/og/vf3.jpg',
  brand: { '@type': 'Brand', name: 'VinFast' },
  address: { '@type': 'PostalAddress', streetAddress: d.cauHinh.diaChi, addressLocality: d.cauHinh.thanhPho, addressCountry: 'VN' },
  areaServed: 'TP. Hồ Chí Minh và các tỉnh lân cận',
  sameAs: [KENH.fb, KENH.ig, KENH.th, KENH.tt, KENH.yt],
});

export const duongDan = (ds: [string, string][]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: ds.map(([ten, p], i) => ({ '@type': 'ListItem', position: i + 1, name: ten, item: MIEN + p })),
});
