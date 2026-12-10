/* Phần chạy trên mọi trang: chế độ sáng tối, hiệu ứng xe, ghi nguồn khách, sự kiện Pixel. */

// Chế độ sáng / tối / tự động
const MQ = matchMedia('(prefers-color-scheme:dark)');
let che = 'auto';
try { const l = localStorage.getItem('samco-che'); if (l === 'light' || l === 'dark') che = l; } catch (e) {}
function apDungChe() {
  document.documentElement.setAttribute('data-theme', che === 'auto' ? (MQ.matches ? 'dark' : 'light') : che);
  document.querySelectorAll<HTMLButtonElement>('#che button').forEach((b) => b.classList.toggle('on', b.dataset.che === che));
}
apDungChe();
MQ.addEventListener?.('change', apDungChe);
document.getElementById('che')?.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('button');
  if (!b) return;
  che = b.dataset.che || 'auto';
  apDungChe();
  try { localStorage.setItem('samco-che', che); } catch (err) {}
});

// Đầu trang đứng yên khi cuộn: có viền mờ khi đã cuộn xuống
const dau = document.getElementById('dau');
const viTri = () => dau?.classList.toggle('cuon', scrollY > 4);
addEventListener('scroll', viTri, { passive: true });
viTri();

// Xe hiện dần khi cuộn tới, rung nhẹ khi chạm
const coAnim = 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.classList.toggle('anim', coAnim);
export const theoDoiXe = (() => {
  let io: IntersectionObserver | undefined;
  return () => {
    if (!coAnim) return;
    io?.disconnect();
    io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('on', e.isIntersecting)), { threshold: 0.15 });
    document.querySelectorAll('.car').forEach((c) => io!.observe(c));
  };
})();
theoDoiXe();
export function rung(c: Element) { c.classList.remove('rung'); void c.getBoundingClientRect(); c.classList.add('rung'); }
document.addEventListener('pointerover', (e) => { const c = (e.target as Element).closest?.('.car'); if (c && e.pointerType === 'mouse' && !c.classList.contains('rung')) rung(c); });
document.addEventListener('pointerdown', (e) => { const c = (e.target as Element).closest?.('.car'); if (c) rung(c); });
document.addEventListener('animationend', (e) => { if (e.animationName === 'rung') (e.target as Element).classList.remove('rung'); });

export function toast(s: string) {
  const e = document.getElementById('toast') as HTMLElement & { _t?: number };
  if (!e) return;
  e.textContent = s; e.classList.add('on');
  clearTimeout(e._t); e._t = window.setTimeout(() => e.classList.remove('on'), 1800);
}

// Ghi lại khách đến từ đâu (quảng cáo nào), giữ trong phiên, để tính chi phí mỗi khách
try {
  const q = new URLSearchParams(location.search);
  const s = [q.get('utm_source'), q.get('utm_campaign'), q.get('utm_content')].filter(Boolean).join(' / ')
    || (q.get('fbclid') ? 'facebook' : '')
    || (document.referrer && !document.referrer.includes(location.host) ? new URL(document.referrer).hostname : '');
  if (s) sessionStorage.setItem('samco-nguon', s.slice(0, 120));
} catch (e) {}
export const nguon = () => { try { return sessionStorage.getItem('samco-nguon') || ''; } catch (e) { return ''; } };

// Báo Pixel khi khách bấm gọi, Zalo, nhắn tin (nếu có gắn Pixel)
export const suKien = (ten: string, them?: object) => { const f = (window as any).fbq; if (typeof f === 'function') f('track', ten, them); };
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest?.<HTMLElement>('[data-su-kien]');
  if (a) suKien(a.dataset.suKien!);
});
