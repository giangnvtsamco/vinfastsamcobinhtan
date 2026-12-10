/* Hàm tính và dựng HTML dùng chung cho lúc dựng web và trên trình duyệt,
   để bảng giá, trả góp hiện ra giống hệt nhau ở cả hai nơi. */
import type { Xe, BoAnh, Mau, GoiVay } from './du-lieu';

export const BASE = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
/** Đường dẫn trong web, có tính thư mục con khi đăng bản nháp. */
export const u = (p: string) => BASE + p.replace(/^\//, '');

export const tien = (n: number) => Math.round(n).toLocaleString('de-DE');
export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

const DAI_MAX = 5376; // xe dài nhất (VF Wild), để các xe hiện đúng tỉ lệ với nhau
export const anh = (bo: string, m: Mau) => u(`/assets/xe/${bo}/${m.ma}.webp`);
export const anh360 = (bo: string, m: Mau, f: number) => u(`/assets/360/${bo}/${m.ma}/${f}.webp`);
export const rong = (b: BoAnh, m: Mau) => ((b.dai / DAI_MAX) * 0.9 / m.tiLe * 100).toFixed(1) + '%';
export const nenMau = (m: Mau) => (m.noc ? `linear-gradient(${m.noc} 42%,${m.hex} 42%)` : m.hex);
export const giaTu = (x: Xe) => Math.min(...x.phienBan.map((p) => p.gia));

/** Bảng giá tạm tính một phiên bản. */
export function bangGia(x: Xe, i: number) {
  const p = x.phienBan[i];
  const lh = '<td class="lh">Liên hệ</td>';
  const tong = p.gia + (x.mienTruocBa ? x.tnds : 0);
  return `<table class="bang">
  <tr><td>Giá niêm yết</td><td>${tien(p.gia)}</td></tr>
  <tr><td>Thuế trước bạ</td>${x.mienTruocBa ? '<td>0</td>' : lh}</tr>
  <tr><td>Bảo hiểm dân sự</td>${x.mienTruocBa ? `<td>${tien(x.tnds)}</td>` : lh}</tr>
  <tr class="t"><td>Tổng tạm tính</td>${x.mienTruocBa ? `<td>${tien(tong)}</td>` : lh}</tr></table>
  <p class="nho">Đơn vị: đồng. Chưa gồm phí đăng ký, biển số và bảo hiểm thân vỏ. Ưu đãi theo chương trình từng tháng, vui lòng liên hệ để nhận báo giá chính xác.</p>`;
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
