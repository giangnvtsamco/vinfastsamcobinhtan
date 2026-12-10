/* Dữ liệu web: lấy từ Google Sheet (qua Apps Script) lúc dựng web.
   Không gọi được Sheet thì dùng src/du-lieu/mac-dinh.json, nên web không bao giờ trống. */
import macDinh from '../du-lieu/mac-dinh.json';
import { API_URL } from '../cauhinh';

export interface PhienBan { ten: string; gia: number; boAnh: string }
export interface Xe {
  id: string; ten: string; duong: string; loi: string; mauNut: string; mauChu: string;
  laiThu: boolean; traTruocMin: number | null; tnds: number; dangKiem: number; mienTruocBa: boolean;
  thuongMai: boolean; ghiChu: string; phienBan: PhienBan[];
}
export interface Mau { ma: string; ten: string; hex: string; noc: string | null; tiLe: number; khung360: number }
export interface BoAnh { dai: number; mau: Mau[] }
export interface GoiVay { ma: string; ten: string; laiDau: number; soThangDau: number; laiSau: number; soNam: number }
export interface Bai { slug: string; tieu: string; loai: string; xe: string; ngay: string; tom: string; nd: string; nguon: string }
/** Phí lăn bánh, giá xăng dầu: ô trống trên Sheet thì dùng số trong mac-dinh.json. */
export interface Phi { tnds: number; dangKiem: number; duongBo: number; bienSoKV1: number; bienSoKhac: number }
export interface NhienLieu { giaXang: number; giaDau: number; ngayGiaNL: string }
export interface CauHinh extends Phi, NhienLieu { sdt: string; sdtHien: string; diaChi: string; thanhPho: string; traTruocMin: number; xeNoiBat: string }
export interface DuLieu { cauHinh: CauHinh; xe: Xe[]; boAnh: Record<string, BoAnh>; goiVay: GoiVay[]; bai: Bai[]; chinhSach: string; nguon: string }

async function goiSheet(): Promise<Partial<DuLieu> | null> {
  if (!API_URL) return null;
  try {
    const res = await fetch(API_URL, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn: 'getData', args: [] }), redirect: 'follow', signal: AbortSignal.timeout(60000),
    });
    const j = await res.json();
    if (j.ok && Array.isArray(j.data?.xe)) return j.data;
    console.warn('Apps Script báo lỗi:', j.error);
  } catch (e) {
    console.warn('Không gọi được Apps Script, dùng dữ liệu mặc định.', e);
  }
  return null;
}

/* Gộp dữ liệu Sheet vào dữ liệu mặc định. Tỉ lệ thân xe và số khung 360 đo từ chính tệp ảnh nên luôn lấy theo web. */
function gop(md: DuLieu, s: Partial<DuLieu> | null): DuLieu {
  if (!s) return { ...md, nguon: 'mặc định' };
  const xe = (s.xe || []).filter((x) => x.phienBan?.length && md.boAnh[x.phienBan[0].boAnh]);
  const boAnh: Record<string, BoAnh> = {};
  for (const [k, g] of Object.entries(md.boAnh)) {
    const tuSheet = s.boAnh?.[k]?.mau;
    const mau = tuSheet?.length
      ? tuSheet.map((m) => { const o = g.mau.find((v) => v.ma === m.ma); return o ? { ...m, tiLe: o.tiLe, khung360: o.khung360 } : null; }).filter(Boolean) as Mau[]
      : g.mau;
    boAnh[k] = { dai: g.dai, mau: mau.length ? mau : g.mau };
  }
  return {
    cauHinh: { ...md.cauHinh, ...Object.fromEntries(Object.entries(s.cauHinh || {}).filter(([, v]) => v)) } as CauHinh,
    xe: xe.length ? xe : md.xe,
    boAnh,
    goiVay: s.goiVay?.length ? s.goiVay : md.goiVay,
    bai: s.bai || [],
    chinhSach: md.chinhSach,
    nguon: 'Sheet',
  };
}

let hua: Promise<DuLieu> | undefined;
export function layDuLieu(): Promise<DuLieu> {
  hua ??= goiSheet().then((s) => gop(macDinh as unknown as DuLieu, s));
  return hua;
}
