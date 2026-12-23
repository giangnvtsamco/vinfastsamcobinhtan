/* Trang Tính phí lăn bánh: chọn xe, phiên bản, nơi đăng ký, gói vay. */
import type { Xe, GoiVay, Phi } from '../lib/du-lieu';
import { bangGia, bangTraGop, esc } from '../lib/tinh';

const el = document.getElementById('dlLan');
if (el) {
  const { xe, phi, goiVay, min } = JSON.parse(el.textContent || '{}') as { xe: Xe[]; phi: Phi; goiVay: GoiVay[]; min: number };
  const $ = <T extends HTMLElement = HTMLInputElement>(i: string) => document.getElementById(i) as T | null;
  const oXe = $<HTMLSelectElement>('lXe')!, oPb = $<HTMLSelectElement>('lPb')!, oTinh = $<HTMLSelectElement>('lTinh')!, oGoi = $<HTMLSelectElement>('lGoi');
  const oTra = $('lTra'), oNam = $('lNam');

  const ve = () => {
    const x = xe[+oXe.value], i = +oPb.value;
    $('lGia')!.innerHTML = bangGia(x, i, phi, oTinh.value);
    const g = goiVay[+(oGoi?.value || 0)];
    if (!g || !oTra || !oNam) return;
    $('lTraV')!.textContent = oTra.value + '%';
    $('lNamV')!.textContent = oNam.value + ' năm';
    $('lGop')!.innerHTML = bangTraGop(x.phienBan[i].gia, +oTra.value, +oNam.value, g);
  };
  const doiXe = () => {
    const x = xe[+oXe.value];
    oPb.innerHTML = x.phienBan.map((p, i) => `<option value="${i}">${esc(p.ten)}</option>`).join('');
    if (oTra) { oTra.min = String(x.traTruocMin || min); if (+oTra.value < +oTra.min) oTra.value = oTra.min; }
    const h = document.querySelector<HTMLSelectElement>('#hopBaoGia [data-o="xe"]');
    if (h) h.value = x.id;
    ve();
  };
  oXe.addEventListener('change', doiXe);
  oGoi?.addEventListener('change', () => { if (oNam) oNam.value = String(goiVay[+oGoi.value].soNam); ve(); });
  [oPb, oTinh].forEach((o) => o.addEventListener('change', ve));
  [oTra, oNam].forEach((o) => o?.addEventListener('input', ve));
  doiXe(); // trình duyệt có thể giữ lựa chọn cũ khi tải lại trang
}
