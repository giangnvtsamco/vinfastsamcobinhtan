/* Hàm tính và dựng HTML dùng chung cho lúc dựng web và trên trình duyệt,
   để bảng giá, trả góp hiện ra giống hệt nhau ở cả hai nơi. */
import type { Xe, BoAnh, Mau, GoiVay, Phi, NhienLieu } from './du-lieu';

export const BASE = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
/** Đường dẫn trong web, có tính thư mục con khi đăng bản nháp. */
export const u = (p: string) => BASE + p.replace(/^\//, '');

export const tien = (n: number) => Math.round(n).toLocaleString('de-DE');
export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

const DAI_MAX = 5376; // xe dài nhất (VF Wild), để các xe hiện đúng tỉ lệ với nhau
export const anh = (bo: string, m: Mau) => u(`/assets/xe/${bo}/${m.ma}.webp`);
/** Ảnh nhỏ rộng 600 px cho điện thoại, ảnh gốc 1200 px cho màn hình nét. */
export const anhSet = (bo: string, m: Mau) => `${u(`/assets/xe/${bo}/${m.ma}-600.webp`)} 600w, ${anh(bo, m)} 1200w`;
export const anh360 = (bo: string, m: Mau, f: number) => u(`/assets/360/${bo}/${m.ma}/${f}.webp`);
export const rong = (b: BoAnh, m: Mau) => ((b.dai / DAI_MAX) * 0.9 / m.tiLe * 100).toFixed(1) + '%';
export const nenMau = (m: Mau) => (m.noc ? `linear-gradient(${m.noc} 42%,${m.hex} 42%)` : m.hex);
export const giaTu = (x: Xe) => Math.min(...x.phienBan.map((p) => p.gia));
/** Số tiền trả trước thấp nhất của mẫu xe, theo tỉ lệ trả trước tối thiểu. */
export const traTruocTu = (x: Xe, min: number) => (giaTu(x) * (x.traTruocMin || min)) / 100;

/* Giá lăn bánh: cách tính và các khoản phí theo dự toán lăn bánh trên trang VinFast (10/12/2026).
   34 tỉnh, thành sau sáp nhập; Hà Nội và TP.HCM là khu vực 1, phí biển số cao hơn. */
export const KV1 = ['TP. Hồ Chí Minh', 'Hà Nội'];
export const TINH = [...KV1, 'An Giang', 'Bắc Ninh', 'Cà Mau', 'Cao Bằng', 'Cần Thơ', 'Đà Nẵng', 'Đắk Lắk', 'Điện Biên', 'Đồng Nai', 'Đồng Tháp',
  'Gia Lai', 'Hà Tĩnh', 'Hải Phòng', 'Hưng Yên', 'Khánh Hòa', 'Lai Châu', 'Lạng Sơn', 'Lào Cai', 'Lâm Đồng', 'Nghệ An', 'Ninh Bình', 'Phú Thọ',
  'Quảng Ngãi', 'Quảng Ninh', 'Quảng Trị', 'Sơn La', 'Tây Ninh', 'Thái Nguyên', 'Thanh Hóa', 'Thừa Thiên Huế', 'Tuyên Quang', 'Vĩnh Long'];

/** Bảng giá lăn bánh một phiên bản, theo nơi đăng ký xe. */
export function bangGia(x: Xe, i: number, c: Phi, tinh = KV1[0]) {
  const p = x.phienBan[i];
  const bien = KV1.includes(tinh) ? c.bienSoKV1 : c.bienSoKhac;
  const tnds = x.tnds || c.tnds, dk = x.dangKiem || c.dangKiem;
  const tong = p.gia + bien + dk + c.duongBo + tnds;
  return `<table class="bang">
  <tr><td>Giá niêm yết</td><td>${tien(p.gia)}</td></tr>
  ${x.mienTruocBa ? '<tr><td>Lệ phí trước bạ (0%)</td><td>0</td></tr>' : '<tr><td>Lệ phí trước bạ</td><td class="lh">Liên hệ</td></tr>'}
  <tr><td>Phí biển số</td><td>${tien(bien)}</td></tr>
  <tr><td>Phí đăng kiểm</td><td>${tien(dk)}</td></tr>
  <tr><td>Phí bảo trì đường bộ (1 năm)</td><td>${tien(c.duongBo)}</td></tr>
  <tr><td>Bảo hiểm dân sự (1 năm)</td><td>${tien(tnds)}</td></tr>
  <tr class="t"><td>${x.mienTruocBa ? 'Tổng lăn bánh tạm tính' : 'Tổng tạm tính, chưa gồm trước bạ'}</td><td>${tien(tong)}</td></tr></table>
  <p class="nho">Đơn vị: đồng. Phí tạm tính theo dự toán lăn bánh của VinFast; bảo hiểm dân sự theo Nghị định 67/2023 cho xe không kinh doanh vận tải. Chưa gồm bảo hiểm thân vỏ và phí dịch vụ đăng ký (nếu có). Ưu đãi theo chương trình từng tháng, vui lòng liên hệ để nhận báo giá chính xác.</p>`;
}

/* Thông số chính theo trang VinFast (src/du-lieu/thong-so.json). */
export interface BoTs { khop: string; ten: string; qdKm: number; ts: Record<string, string> }
const NHAN: [string, string][] = [['cho', 'Số chỗ ngồi'], ['qd', 'Quãng đường'], ['kt', 'Kích thước (D x R x C)'], ['hang', 'Khoang chở hàng'],
  ['cs', 'Công suất tối đa'], ['mm', 'Mô men xoắn cực đại'], ['dd', 'Dẫn động'], ['pin', 'Dung lượng pin khả dụng'], ['sac', 'Sạc nhanh'],
  ['dc', 'Công suất sạc nhanh DC'], ['tk', 'Túi khí'], ['mh', 'Màn hình giải trí'], ['lop', 'Cỡ lốp']];
/** Bộ thông số khớp tên phiên bản; không khớp thì lấy bộ chung (khop rỗng). */
export const chonTs = (ds: BoTs[] | undefined, ten: string) =>
  ds?.find((b) => b.khop && ten.toLowerCase().includes(b.khop.toLowerCase())) ?? ds?.find((b) => !b.khop);
export function bangTs(b?: BoTs) {
  if (!b) return '';
  return `<table class="bang ts">${NHAN.filter(([k]) => b.ts[k]).map(([k, n]) => `<tr><td>${n}</td><td>${esc(b.ts[k])}</td></tr>`).join('')}</table>
  <p class="nho">Thông số ${esc(b.ten)} theo VinFast công bố. Quãng đường thực tế tùy cách lái, tải, thời tiết và điều kiện đường.</p>`;
}

/* Tiền xăng so với xe điện. VinFast miễn phí sạc tại trạm V-Green cho khách cá nhân đến 10/02/2029, tối đa 10 lần mỗi tháng. */
export const HET_SAC_MP = '10/02/2029';
/** Số tháng còn được sạc miễn phí, tính đến ngày 10/02/2029. */
export function thangMienPhi(n = new Date()) {
  return Math.max(0, (2029 - n.getFullYear()) * 12 + (1 - n.getMonth()) - (n.getDate() > 10 ? 1 : 0));
}
export function bangXang(km: number, dau: boolean, lit: number, c: NhienLieu, qdKm = 0, n = new Date()) {
  const gia = dau ? c.giaDau : c.giaXang, thang = (km * lit / 100) * gia, t = thangMienPhi(n), loai = dau ? 'dầu' : 'xăng';
  return `<table class="bang">
  <tr><td>Tiền ${loai} mỗi tháng</td><td>${tien(thang)}</td></tr>
  <tr><td>Xe điện VinFast, sạc miễn phí</td><td>0</td></tr>
  <tr class="thang"><td>Tiết kiệm mỗi năm</td><td>${tien(thang * 12)}</td></tr>
  ${t ? `<tr><td>Tiết kiệm đến ${HET_SAC_MP} (${t} tháng)</td><td>${tien(thang * t)}</td></tr>` : ''}</table>
  ${qdKm && km > qdKm * 10 ? `<p class="nho canh">Đi ${tien(km)} km mỗi tháng có thể cần hơn 10 lần sạc. Các lần sạc vượt mức miễn phí sẽ tính phí.</p>` : ''}
  <p class="nho">Đơn vị: đồng. Khách hàng cá nhân mua ô tô điện VinFast được miễn phí sạc tại trạm V-Green đến ${HET_SAC_MP}, tối đa 10 lần mỗi tháng (chính sách VinFast). Giá ${dau ? 'dầu diesel' : 'xăng E10 RON 95-III'} ${tien(gia)} đ/lít, Vùng 1, ngày ${esc(c.ngayGiaNL)}. Kết quả để tham khảo.</p>`;
}

export interface Lich { t: number; goc: number; lai: number; tra: number }
/** Gốc trả đều, lãi tính trên dư nợ giảm dần. */
export function lichTra(vay: number, thang: number, g: GoiVay): Lich[] {
  const goc = vay / thang, out: Lich[] = [];
  let du = vay;
  for (let t = 1; t <= thang; t++) {
    const lai = (du * (t <= g.soThangDau ? g.laiDau : g.laiSau)) / 100 / 12;
    out.push({ t, goc, lai, tra: goc + lai });
    du -= goc;
  }
  return out;
}

const so = (n: number) => String(n).replace('.', ',');
/** Bảng trả góp. Gói vay là minh họa, không phải cam kết. */
export function bangTraGop(gia: number, traTruoc: number, nam: number, g: GoiVay) {
  const tr = Math.round((gia * traTruoc) / 100), vay = gia - tr, L = lichTra(vay, nam * 12, g), sau = L[g.soThangDau];
  return `<table class="bang">
  <tr><td>Giá xe</td><td>${tien(gia)}</td></tr>
  <tr><td>Trả trước (${traTruoc}%)</td><td>${tien(tr)}</td></tr>
  <tr><td>Số tiền vay</td><td>${tien(vay)}</td></tr>
  <tr><td>Lãi suất năm</td><td>${so(g.laiDau)}% → ${so(g.laiSau)}%</td></tr>
  <tr class="thang"><td>Tháng đầu trả</td><td>${tien(L[0].tra)}</td></tr>
  ${sau ? `<tr><td>Từ tháng ${g.soThangDau + 1}</td><td>${tien(sau.tra)}</td></tr>` : ''}
  <tr><td>Tổng lãi</td><td>${tien(L.reduce((s, r) => s + r.lai, 0))}</td></tr></table>
  <p class="nho">Minh họa theo một gói vay mẫu, ngân hàng có nhiều lựa chọn khác. Lãi suất sau ${g.soThangDau} tháng là tạm tính, điều chỉnh theo thị trường.</p>
  <details class="lich"><summary>Xem bảng trả từng tháng</summary><div class="tw"><table class="bang lichb">
  <tr><th>Tháng</th><th>Gốc</th><th>Lãi</th><th>Phải trả</th></tr>
  ${L.map((r) => `<tr><td>${r.t}</td><td>${tien(r.goc)}</td><td>${tien(r.lai)}</td><td>${tien(r.tra)}</td></tr>`).join('')}
  </table></div></details>`;
}

/** Nội dung bài viết từ Sheet: cách một dòng trống là đoạn mới; "A | B" là bảng; "## " tiêu đề nhỏ; "~ " ghi chú; [chữ](/link/). Luôn thoát ký tự. */
export function khoi(s: string) {
  const dong = (t: string) => esc(t).replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g, (_m, a, h) =>
    h[0] === '/' ? `<a class="link" href="${u(h)}">${a}</a>` : `<a class="link" href="${h}" target="_blank" rel="noopener">${a}</a>`);
  return String(s || '').split(/\n\s*\n/).map((k) => {
    k = k.trim();
    if (!k) return '';
    const h = k.split('\n');
    if (h.every((l) => l.includes(' | '))) return `<table class="bang">${h.map((l) => {
      const t = l.startsWith('= '); const [a, b] = l.replace(/^= /, '').split(' | ');
      return `<tr${t ? ' class="t"' : ''}><td>${dong(a)}</td><td>${dong(b)}</td></tr>`;
    }).join('')}</table>`;
    if (k.startsWith('~ ')) return `<p class="nho">${dong(k.slice(2))}</p>`;
    if (k.startsWith('## ')) return `<h2>${dong(k.slice(3))}</h2>`;
    return `<p>${dong(k).replace(/\n/g, '<br>')}</p>`;
  }).join('');
}
