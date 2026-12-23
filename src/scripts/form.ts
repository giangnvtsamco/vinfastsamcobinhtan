/* Gửi biểu mẫu đăng ký về Apps Script. Chưa có link API (bản nháp) thì chỉ hiện thông báo, không gửi đi đâu. */
import { nguon, suKien } from './chung';

const moLuc = Date.now();
const chonNut = (fm: HTMLElement, l: string) => {
  const b = fm.querySelector<HTMLButtonElement>(`[data-l="${l}"]`);
  if (!b || b.disabled) return;
  fm.querySelectorAll('[data-l]').forEach((o) => o.classList.toggle('on', o === b));
  const box = fm.querySelector<HTMLElement>('[data-o="boxNgay"]');
  if (box) box.hidden = l !== 'lai-thu';
};

document.querySelectorAll<HTMLFormElement>('[data-form]').forEach((fm) => {
  const o = <T extends HTMLElement = HTMLInputElement>(k: string) => fm.querySelector<T>(`[data-o="${k}"]`);
  const ds = fm.dataset, laiDuoc: string[] = JSON.parse(ds.lai || '[]');
  const oXe = o<HTMLSelectElement>('xe')!;

  fm.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-l]');
    if (b) chonNut(fm, b.dataset.l!);
  });
  // Xe không có lái thử thì tắt nút Lái thử
  oXe.addEventListener('change', () => {
    const lt = fm.querySelector<HTMLButtonElement>('[data-l="lai-thu"]')!;
    lt.disabled = !laiDuoc.includes(oXe.value);
    if (lt.disabled && lt.classList.contains('on')) chonNut(fm, 'bao-gia');
  });

  fm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = o<HTMLElement>('err')!, oTen = o('ten')!, oSdt = o('sdt')!;
    err.textContent = '';
    const ten = oTen.value.trim();
    const sdt = oSdt.value.replace(/[\s.\-]/g, '').replace(/^\+?84/, '0');
    if (!ten) { err.textContent = 'Vui lòng nhập họ tên.'; oTen.focus(); return; }
    if (!/^0\d{9}$/.test(sdt)) { err.textContent = 'Vui lòng nhập số điện thoại 10 chữ số.'; oSdt.focus(); return; }
    const nhuCau = fm.querySelector<HTMLButtonElement>('[data-l].on')?.textContent || 'Báo giá';
    const nut = fm.querySelector<HTMLButtonElement>('.nutgui')!;
    nut.disabled = true; nut.textContent = 'ĐANG GỬI';
    const goi = {
      ten, sdt, xe: oXe.value, nhuCau, khuVuc: o('khuVuc')?.value.trim() || '',
      ngay: nhuCau === 'Lái thử' ? o('ngay')?.value || '' : '', nguon: nguon(), trang: location.pathname,
      web: o('web')!.value, giay: Math.round((Date.now() - moLuc) / 1000),
    };
    try {
      if (ds.api) {
        const res = await fetch(ds.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: 'guiDangKy', args: [goi] }), redirect: 'follow', credentials: 'omit' });
        const j = await res.json();
        if (!j.ok) throw j.error;
      } else {
        await new Promise((r) => setTimeout(r, 600));
      }
      suKien('Lead', { content_name: goi.xe, content_category: nhuCau });
      fm.outerHTML = `<div class="xong">Cảm ơn Quý khách.<br>Chúng tôi sẽ gọi lại trong ít phút.${ds.api ? '' : '<br><small>(Bản nháp: chưa gửi đi đâu)</small>'}</div>`;
    } catch (er) {
      err.innerHTML = `${typeof er === 'string' ? er.replace(/[<>&]/g, '') + ' ' : 'Chưa gửi được. '}Vui lòng gọi <a href="tel:${ds.sdt}"><b>${ds.sdtHien}</b></a>.`;
      nut.disabled = false; nut.textContent = 'ĐĂNG KÝ';
    }
  });
});

// Nút "Lái thử" / "Nhận báo giá" ở chỗ khác trong trang chọn sẵn nhu cầu (và xe) cho biểu mẫu chính #dang-ky
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLElement>('[data-chon]');
  const fm = a && document.querySelector<HTMLElement>('#dang-ky [data-form]');
  if (!a || !fm) return;
  const oXe = fm.querySelector<HTMLSelectElement>('[data-o="xe"]')!;
  if (a.dataset.xe && oXe.querySelector(`option[value="${a.dataset.xe}"]`)) { oXe.value = a.dataset.xe; oXe.dispatchEvent(new Event('change')); }
  chonNut(fm, a.dataset.chon!);
});
