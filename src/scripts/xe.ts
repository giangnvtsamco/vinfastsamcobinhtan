/* Tương tác trên trang xe: đổi phiên bản, nơi đăng ký, màu, xoay 360, thông số, tiền xăng, tính trả góp. */
import type { Xe, BoAnh, GoiVay, Phi, NhienLieu } from '../lib/du-lieu';
import { anh, anhSet, anh360, rong, nenMau, esc, tien, bangGia, bangTraGop, bangTs, chonTs, bangXang, type BoTs } from '../lib/tinh';
import { rung, theoDoiXe } from './chung';

const el = document.getElementById('dlXe');
if (el) {
  const { x, boAnh, goiVay, traMin, phi, nl, ts } = JSON.parse(el.textContent || '{}') as
    { x: Xe; boAnh: Record<string, BoAnh>; goiVay: GoiVay[]; traMin: number; phi: Phi; nl: NhienLieu; ts: BoTs[] };
  const $ = (i: string) => document.getElementById(i)!;
  const st = { pb: 0, mau: 0, xoay: false, goi: 0, tra: traMin, nam: goiVay[0]?.soNam || 5, tinh: '', km: 1500, lit: 7, dau: false };
  const bo = () => x.phienBan[st.pb].boAnh;
  const mau = () => boAnh[bo()].mau[st.mau] ?? boAnh[bo()].mau[0];

  const veMau = () => {
    const ds = boAnh[bo()].mau;
    $('mauBox').innerHTML = (ds.length > 1 ? `<div class="maus">${ds.map((m, i) =>
      `<button type="button" data-mau="${i}" class="${i === st.mau ? 'on' : ''}" style="background:${nenMau(m)}" aria-label="${esc(m.ten)}" title="${esc(m.ten)}"></button>`).join('')}</div>` : '')
      + `<p class="mauTen" id="mauTen">${esc(mau().ten)}</p>`;
  };
  const veNut360 = () => {
    $('b360Box').innerHTML = mau().khung360 ? `<button type="button" id="b360" class="nut360 ${st.xoay ? 'on' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 12a9 4 0 0 0 16 2.5M21 12a9 4 0 0 0-16-2.5"/><path d="M17 12.5l2 2-2.5 1.5M7 11.5l-2-2 2.5-1.5"/></svg>${st.xoay ? 'Xem bên hông' : 'Xoay 360°'}</button>` : '';
  };

  // Xoay 360: tải đủ khung hình, tự quay một vòng, kéo ngang để xoay
  let dungXoay: (() => void) | null = null;
  function moXoay() {
    const m = mau(), n = m.khung360, box = $('xoay'), img = $('anhChinh') as HTMLImageElement, tai = $('tai'), ds: HTMLImageElement[] = [];
    let f = 0, xong = 0, cham = false, hen = 0, x0: number | null = null, f0 = 0;
    const hien = (k: number) => { f = ((k % n) + n) % n; img.src = ds[f].src; };
    const quay = () => { let d = 0; const b = () => { if (cham || d >= n) return; hien(f + 1); d++; hen = window.setTimeout(b, 60); }; b(); };
    for (let i = 1; i <= n; i++) {
      const a = new Image();
      a.onload = a.onerror = () => { xong++; tai.style.width = (xong / n) * 100 + '%'; if (xong === n) { box.classList.add('san'); quay(); } };
      a.src = anh360(bo(), m, i); ds.push(a);
    }
    box.onpointerdown = (e) => { cham = true; clearTimeout(hen); x0 = e.clientX; f0 = f; box.classList.add('dang', 'da'); try { box.setPointerCapture(e.pointerId); } catch (er) {} };
    box.onpointermove = (e) => { if (x0 !== null) hien(f0 - Math.round((e.clientX - x0) / ((box.clientWidth / n) * 1.3))); };
    box.onpointerup = box.onpointercancel = () => { x0 = null; box.classList.remove('dang'); };
    dungXoay = () => { cham = true; clearTimeout(hen); };
  }

  const veAnh = () => {
    dungXoay?.(); dungXoay = null;
    if (st.xoay && !mau().khung360) st.xoay = false;
    const m = mau(), ten = `VinFast ${esc(x.ten)} màu ${esc(m.ten.toLowerCase())}`;
    $('anhBox').innerHTML = st.xoay
      ? `<div class="carbox xoay" id="xoay"><img id="anhChinh" class="khung" src="${anh360(bo(), m, 1)}" alt="${ten} 360°" draggable="false"><div class="tai" id="tai"></div><span class="goiy">Kéo để xoay</span></div>`
      : `<div class="carbox"><img class="car on" id="anhChinh" src="${anh(bo(), m)}" srcset="${anhSet(bo(), m)}" sizes="(min-width:760px) 400px, 88vw" style="width:${rong(boAnh[bo()], m)}" alt="${ten}"></div>`;
    veNut360();
    if (st.xoay) moXoay(); else { theoDoiXe(); rung($('anhChinh')); }
  };
  const veTraGop = () => { const g = goiVay[st.goi]; if (g) $('tgBox').innerHTML = bangTraGop(x.phienBan[st.pb].gia, st.tra, st.nam, g); };
  const veGia = () => { $('bangBox').innerHTML = bangGia(x, st.pb, phi, st.tinh || undefined); };
  const tsNay = () => chonTs(ts, x.phienBan[st.pb].ten);
  const veTs = () => { const b = document.getElementById('tsBox'); if (b) b.innerHTML = bangTs(tsNay()); };
  const veXang = () => { const b = document.getElementById('xBox'); if (b) b.innerHTML = bangXang(st.km, st.dau, st.lit, nl, tsNay()?.qdKm); };

  veNut360();
  document.addEventListener('click', (e) => {
    const t = e.target as Element;
    const pb = t.closest<HTMLElement>('[data-pb]');
    if (pb) {
      const cuBo = bo(); st.pb = +pb.dataset.pb!;
      document.querySelectorAll('[data-pb]').forEach((o) => o.classList.toggle('on', o === pb));
      veGia(); veTs(); veXang();
      if (bo() !== cuBo) { st.mau = 0; st.xoay = false; veMau(); veAnh(); }
      veTraGop(); return;
    }
    const mb = t.closest<HTMLElement>('[data-mau]');
    if (mb) {
      st.mau = +mb.dataset.mau!;
      document.querySelectorAll('[data-mau]').forEach((o) => o.classList.toggle('on', o === mb));
      $('mauTen').textContent = mau().ten;
      veAnh(); return;
    }
    if (t.closest('#b360')) { st.xoay = !st.xoay; veAnh(); return; }
    const nlb = t.closest<HTMLElement>('[data-nl]');
    if (nlb) {
      st.dau = nlb.dataset.nl === 'dau';
      document.querySelectorAll('[data-nl]').forEach((o) => o.classList.toggle('on', o === nlb));
      veXang(); return;
    }
    const bg = t.closest<HTMLElement>('[data-goi]');
    if (bg) {
      st.goi = +bg.dataset.goi!; st.nam = goiVay[st.goi].soNam;
      document.querySelectorAll('[data-goi]').forEach((o) => o.classList.toggle('on', o === bg));
      ($('kNam') as HTMLInputElement).value = String(st.nam); $('kNamV').textContent = st.nam + ' năm';
      veTraGop();
    }
  });
  document.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.id === 'kTra') { st.tra = +t.value; $('kTraV').textContent = st.tra + '%'; veTraGop(); }
    if (t.id === 'kNam') { st.nam = +t.value; $('kNamV').textContent = st.nam + ' năm'; veTraGop(); }
    if (t.id === 'kKm') { st.km = +t.value; $('kKmV').textContent = tien(st.km) + ' km'; veXang(); }
    if (t.id === 'kL') { st.lit = +t.value; $('kLV').textContent = String(st.lit).replace('.', ',') + ' lít/100 km'; veXang(); }
  });
  document.getElementById('tinh')?.addEventListener('change', (e) => { st.tinh = (e.target as HTMLSelectElement).value; veGia(); });

  // Trình duyệt có thể giữ lựa chọn cũ khi tải lại trang: đọc lại rồi vẽ cho khớp
  const tinh = document.getElementById('tinh') as HTMLSelectElement | null;
  if (tinh && tinh.selectedIndex > 0) { st.tinh = tinh.value; veGia(); }
  const kKm = document.getElementById('kKm') as HTMLInputElement | null, kL = document.getElementById('kL') as HTMLInputElement | null;
  if (kKm && kL) { kKm.dispatchEvent(new Event('input', { bubbles: true })); kL.dispatchEvent(new Event('input', { bubbles: true })); }
}
