/* Gửi biểu mẫu đăng ký về Apps Script. Chưa có link API (bản nháp) thì chỉ hiện thông báo, không gửi đi đâu. */
import { nguon, suKien } from './chung';

const fm = document.getElementById('fm') as HTMLFormElement | null;
if (fm) {
  const q = <T extends HTMLElement>(i: string) => document.getElementById(i) as T;
  const ds = fm.dataset, laiDuoc: string[] = JSON.parse(ds.lai || '[]');
  const moLuc = Date.now();

  const chonNhuCau = (b: HTMLButtonElement) => {
    fm.querySelectorAll('#seg button').forEach((o) => o.classList.toggle('on', o === b));
    q('boxNgay').hidden = b.dataset.l !== 'lai-thu';
  };
  fm.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('#seg button');
    if (b && !b.disabled) chonNhuCau(b);
  });
  // Xe không có lái thử thì tắt nút Lái thử
  q<HTMLSelectElement>('fX').addEventListener('change', (e) => {
    const lt = fm.querySelector<HTMLButtonElement>('[data-l="lai-thu"]')!;
    lt.disabled = !laiDuoc.includes((e.target as HTMLSelectElement).value);
    if (lt.disabled && lt.classList.contains('on')) chonNhuCau(fm.querySelector<HTMLButtonElement>('[data-l="bao-gia"]')!);
  });
  // Nút "Lái thử" / "Nhận báo giá" ở chỗ khác trong trang chọn sẵn nhu cầu
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLElement>('[data-chon]');
    // Nút có ghi kèm xe (data-xe) thì chọn sẵn xe đó trong ô Dòng xe
    const fX = q<HTMLSelectElement>('fX');
    if (a?.dataset.xe && fX.querySelector(`option[value="${a.dataset.xe}"]`)) { fX.value = a.dataset.xe; fX.dispatchEvent(new Event('change')); }
    const b = a && fm.querySelector<HTMLButtonElement>(`[data-l="${a.dataset.chon}"]`);
    if (b && !b.disabled) chonNhuCau(b);
  });

  fm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = q('fErr'); err.textContent = '';
    const ten = q<HTMLInputElement>('fT').value.trim();
    const sdt = q<HTMLInputElement>('fS').value.replace(/[\s.\-]/g, '').replace(/^\+?84/, '0');
    if (!ten) { err.textContent = 'Vui lòng nhập họ tên.'; q('fT').focus(); return; }
    if (!/^0\d{9}$/.test(sdt)) { err.textContent = 'Vui lòng nhập số điện thoại 10 chữ số.'; q('fS').focus(); return; }
    const nhuCau = fm.querySelector<HTMLButtonElement>('#seg button.on')?.textContent || 'Báo giá';
    const lt = nhuCau === 'Lái thử';
    const nut = fm.querySelector<HTMLButtonElement>('.nutgui')!;
    nut.disabled = true; nut.textContent = 'ĐANG GỬI';
    const goi = {
      ten, sdt, xe: q<HTMLSelectElement>('fX').value, nhuCau, khuVuc: q<HTMLInputElement>('fK').value.trim(),
      ngay: lt ? q<HTMLInputElement>('fN').value : '', nguon: nguon(), trang: location.pathname,
      web: q<HTMLInputElement>('fW').value, giay: Math.round((Date.now() - moLuc) / 1000),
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
      nut.disabled = false; nut.textContent = 'GỬI';
    }
  });
}
