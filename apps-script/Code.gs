/* Website VinFast SAMCO - API
   Dán vào Tiện ích mở rộng > Apps Script của Google Sheet "Website VinFast SAMCO".
   Triển khai: Ứng dụng web, Thực thi với tư cách: Tôi, Người có quyền truy cập: Bất kỳ ai.
   Web chỉ đọc được xe, giá, màu, gói vay, bài Đã đăng. Tab DANG_KY không bao giờ trả ra ngoài. */
const APP_VER = '2.1.1';
const TZ = 'Asia/Ho_Chi_Minh';
const API = { getData, guiDangKy };

function doPost(e) {
  const bd = Date.now();
  let out, fn = '';
  try {
    const req = JSON.parse(e.postData.contents);
    fn = String(req.fn || '');
    if (!Object.prototype.hasOwnProperty.call(API, fn)) throw 'Chức năng không tồn tại';
    out = { ok: true, data: API[fn].apply(null, req.args || []), v: APP_VER };
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err), v: APP_VER };
    ghiLog_(fn, Date.now() - bd, out.error);
  }
  if (out.ok && Date.now() - bd >= 5000) ghiLog_(fn, Date.now() - bd, '');
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
// Mở link /exec trên trình duyệt để kiểm tra nhanh
function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, data: 'VinFast SAMCO API', v: APP_VER })).setMimeType(ContentService.MimeType.JSON);
}
// Sửa Sheet xong thì bỏ bộ nhớ tạm, lần dựng web kế tiếp lấy số mới
function onEdit() { CacheService.getScriptCache().remove('data'); }
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Website')
    .addItem('Cập nhật web ngay', 'capNhatWeb')
    .addItem('Cập nhật báo cáo tuần', 'baoCaoTuan')
    .addSeparator()
    .addItem('Dán mã GitHub', 'datMaGitHub')
    .addToUi();
}

/* ---------- Hàm chung ---------- */
function sh_(ten) {
  const s = SpreadsheetApp.getActive().getSheetByName(ten);
  if (!s) throw 'Thiếu tab ' + ten + '. Vui lòng chạy khoiTao hoặc kiểm tra tên tab.';
  return s;
}
function readTable(ten) {
  const v = sh_(ten).getDataRange().getValues();
  const h = v.shift().map(String);
  return v.filter(r => r.some(o => o !== '')).map(r => {
    const o = {};
    h.forEach((k, i) => { o[k] = r[i] instanceof Date ? Utilities.formatDate(r[i], TZ, 'dd/MM/yyyy') : r[i]; });
    return o;
  });
}
function appendRow(ten, obj) {
  const s = sh_(ten), h = s.getRange(1, 1, 1, s.getLastColumn()).getValues()[0];
  const o = s.getRange(s.getLastRow() + 1, 1, 1, h.length);
  o.setNumberFormat('@'); // giữ số 0 đầu số điện thoại
  o.setValues([h.map(k => (obj[k] === undefined ? '' : obj[k]))]);
}
function updateRow(ten, id, patch) {
  const s = sh_(ten), v = s.getDataRange().getValues(), h = v[0];
  const i = v.findIndex((r, n) => n && r[0] === id);
  if (i < 0) throw 'Không tìm thấy ' + id;
  Object.keys(patch).forEach(k => { const c = h.indexOf(k); if (c >= 0) s.getRange(i + 1, c + 1).setValue(patch[k]); });
}
function newId(ten, prefix) {
  const dau = prefix + '-' + Utilities.formatDate(new Date(), TZ, 'yyyyMMdd') + '-';
  const so = readTable(ten).map(r => String(r.ID)).filter(i => i.indexOf(dau) === 0).length;
  return dau + String(so + 1).padStart(3, '0');
}
const now_ = () => Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm:ss');
const CO_ = v => String(v).trim() === 'Có';
const SO_ = v => Number(String(v).replace(/[.\s]/g, '').replace(',', '.')) || 0;
const THAP_ = v => Number(String(v).replace(',', '.')) || 0;
const TXT_ = v => String(v === undefined || v === null ? '' : v).trim();
function ghiLog_(fn, ms, loi) {
  try { sh_('_Log').appendRow([now_(), fn, ms, loi]); } catch (e) {}
}
function cauHinh_() {
  const c = {};
  readTable('_CauHinh').forEach(r => { c[TXT_(r['Khóa'])] = TXT_(r['Giá trị']); });
  return c;
}

/* ---------- Dữ liệu cho web (gọi lúc dựng web) ---------- */
function getData() {
  const cache = CacheService.getScriptCache(), luu = cache.get('data');
  if (luu) return JSON.parse(luu);
  const pb = {};
  readTable('PHIEN_BAN').filter(r => CO_(r['Hiện web'])).sort((a, b) => SO_(a['Thứ tự']) - SO_(b['Thứ tự'])).forEach(r => {
    const k = TXT_(r['Mã xe']);
    (pb[k] = pb[k] || []).push({ ten: TXT_(r['Phiên bản']), gia: SO_(r['Giá niêm yết']), boAnh: TXT_(r['Bộ ảnh']) || k });
  });
  const xe = readTable('XE').filter(r => CO_(r['Hiện web'])).sort((a, b) => SO_(a['Thứ tự']) - SO_(b['Thứ tự'])).map(r => {
    const id = TXT_(r['Mã']);
    return { id, ten: TXT_(r['Tên xe']), duong: TXT_(r['Đường dẫn']) || id, loi: TXT_(r['Khẩu hiệu']), mauNut: TXT_(r['Màu nút']) || '#111111',
      mauChu: TXT_(r['Màu chữ nút']) || '#ffffff', laiThu: CO_(r['Lái thử']), traTruocMin: SO_(r['Trả trước tối thiểu (%)']) || null,
      tnds: SO_(r['Bảo hiểm dân sự']), dangKiem: SO_(r['Phí đăng kiểm']), mienTruocBa: CO_(r['Miễn trước bạ']), thuongMai: CO_(r['Xe thương mại']), ghiChu: TXT_(r['Ghi chú']),
      phienBan: (pb[id] || []).filter(p => p.ten && p.gia > 0) };
  }).filter(x => x.phienBan.length);
  const boAnh = {};
  readTable('MAU_XE').filter(r => CO_(r['Hiện web'])).forEach(r => {
    const k = TXT_(r['Bộ ảnh']);
    (boAnh[k] = boAnh[k] || { mau: [] }).mau.push({ ma: TXT_(r['Mã màu']), ten: TXT_(r['Tên màu']), hex: TXT_(r['Mã hex']), noc: TXT_(r['Màu nóc']) || null });
  });
  const goiVay = readTable('GOI_VAY').filter(r => CO_(r['Hiện web'])).map(r => ({
    ma: TXT_(r['Mã gói']), ten: TXT_(r['Tên gói']), laiDau: THAP_(r['Lãi suất đầu (%/năm)']), soThangDau: SO_(r['Số tháng đầu']),
    laiSau: THAP_(r['Lãi suất sau (%/năm)']), soNam: SO_(r['Số năm mặc định']) || 5 }));
  const dn = s => { const m = String(s).split('/'); return m.length === 3 ? m[2] + m[1] + m[0] : ''; };
  const bai = readTable('TIN_TUC').filter(r => TXT_(r['Trạng thái']) === 'Đã đăng' && TXT_(r['Đường dẫn'])).map(r => ({
    slug: TXT_(r['Đường dẫn']), tieu: TXT_(r['Tiêu đề']), loai: TXT_(r['Loại']), xe: TXT_(r['Xe']), ngay: TXT_(r['Ngày đăng']),
    tom: TXT_(r['Mô tả']), nd: TXT_(r['Nội dung']), nguon: TXT_(r['Nguồn']) })).sort((a, b) => dn(b.ngay).localeCompare(dn(a.ngay)));
  const c = cauHinh_();
  // Ô trống hoặc thiếu khóa thì web dùng số mặc định trong mã
  const data = { xe, boAnh, goiVay, bai, cauHinh: { sdt: TXT_(c['SĐT']).replace(/\D/g, ''), sdtHien: TXT_(c['SĐT']), diaChi: TXT_(c['Địa chỉ']), thanhPho: TXT_(c['Thành phố']),
    traTruocMin: SO_(c['Trả trước tối thiểu (%)']), xeNoiBat: TXT_(c['Xe nổi bật trang chủ']),
    tnds: SO_(c['Bảo hiểm dân sự 1 năm']), dangKiem: SO_(c['Phí đăng kiểm']), duongBo: SO_(c['Phí bảo trì đường bộ 1 năm']),
    bienSoKV1: SO_(c['Phí biển số TP.HCM, Hà Nội']), bienSoKhac: SO_(c['Phí biển số tỉnh khác']),
    giaXang: SO_(c['Giá xăng E10 RON 95 (đ/lít)']), giaDau: SO_(c['Giá dầu diesel (đ/lít)']), ngayGiaNL: TXT_(c['Ngày giá xăng dầu']) } };
  try { cache.put('data', JSON.stringify(data), 300); } catch (e) {}
  return data;
}

/* ---------- Nhận đăng ký từ biểu mẫu ---------- */
// Chữ bắt đầu bằng = + - @ có thể bị Sheet hiểu là công thức, nên thêm dấu nháy để luôn là chữ
function sach_(v, dai) {
  const s = TXT_(v).slice(0, dai).replace(/[\r\n\t]+/g, ' ');
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function guiDangKy(f) {
  f = f || {};
  // Ô ẩn bị điền hoặc gửi quá nhanh là máy tự động: báo thành công để nó không thử lại, không lưu gì
  if (f.web || Number(f.giay) < 2) return { ok: true };
  const ten = sach_(f.ten, 80), sdt = TXT_(f.sdt).replace(/[\s.\-]/g, '');
  if (!ten) throw 'Vui lòng nhập họ tên.';
  if (!/^0\d{9}$/.test(sdt)) throw 'Vui lòng nhập số điện thoại 10 chữ số.';
  const xe = readTable('XE').find(r => TXT_(r['Mã']) === TXT_(f.xe));
  const nhuCau = ['Báo giá', 'Trả góp', 'Lái thử'].indexOf(TXT_(f.nhuCau)) >= 0 ? TXT_(f.nhuCau) : 'Báo giá';
  const ngay = /^\d{4}-\d{2}-\d{2}$/.test(TXT_(f.ngay)) ? f.ngay.split('-').reverse().join('/') : '';
  const cache = CacheService.getScriptCache();
  if (cache.get('sdt' + sdt)) return { ok: true }; // bấm gửi 2 lần
  const dem = Number(cache.get('dem') || 0);
  if (dem >= 60) throw 'Hệ thống đang bận.';
  const khoa = LockService.getScriptLock();
  khoa.waitLock(20000);
  let id;
  try {
    id = newId('DANG_KY', 'DK');
    appendRow('DANG_KY', { 'ID': id, 'Họ tên': ten, 'SĐT': sdt, 'Dòng xe': xe ? TXT_(xe['Tên xe']) : '', 'Nhu cầu': nhuCau, 'Khu vực': sach_(f.khuVuc, 60),
      'Ngày lái thử': ngay, 'Nguồn': sach_(f.nguon, 120), 'Trang': sach_(f.trang, 80), 'Trạng thái': 'Mới', 'Ghi chú': '',
      'Tạo lúc': now_(), 'Người tạo': 'Website', 'Cập nhật lúc': '' });
  } finally {
    khoa.releaseLock();
  }
  cache.put('sdt' + sdt, '1', 60);
  cache.put('dem', String(dem + 1), 600);
  try {
    const nhan = cauHinh_()['Email nhận đăng ký'];
    if (nhan) MailApp.sendEmail(nhan, 'Khách mới: ' + (xe ? TXT_(xe['Tên xe']) : '') + ' - ' + nhuCau + ' - ' + ten,
      [id, 'Tên: ' + ten, 'SĐT: ' + sdt, 'Xe: ' + (xe ? TXT_(xe['Tên xe']) : ''), 'Nhu cầu: ' + nhuCau, 'Khu vực: ' + TXT_(f.khuVuc),
       'Ngày lái thử: ' + ngay, 'Nguồn: ' + TXT_(f.nguon), '', 'Mở Sheet: ' + SpreadsheetApp.getActive().getUrl()].join('\n'));
  } catch (e) { ghiLog_('guiDangKy/email', 0, String(e)); } // lỗi gửi mail không làm mất đăng ký của khách
  return { ok: true };
}

/* ---------- Cập nhật web ngay (menu Website) ----------
   Sửa giá, màu, bài viết xong thì bấm: GitHub dựng lại web với số mới trong 2–3 phút.
   Mã GitHub nằm trong Thuộc tính tập lệnh, không nằm trong code, web không đọc được.
   Mã chỉ có quyền chạy lại bước dựng web của repo vinfastsamcobinhtan. */
const GH_REPO = 'giangnvtsamco/vinfastsamcobinhtan', GH_WF = 'dang-web.yml';
function datMaGitHub() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Mã GitHub', 'Dán mã bắt đầu bằng github_pat_ (làm 1 lần; mã hết hạn thì dán mã mới).', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const ma = r.getResponseText().trim();
  if (!/^(github_pat_|ghp_)\w{20,}$/.test(ma)) return ui.alert('Mã không đúng dạng. Vui lòng dán lại mã bắt đầu bằng github_pat_.');
  PropertiesService.getScriptProperties().setProperty('GITHUB_TOKEN', ma);
  ui.alert('Đã lưu mã. Từ giờ sửa Sheet xong bấm Website > Cập nhật web ngay.');
}
function capNhatWeb() {
  const ui = SpreadsheetApp.getUi();
  const ma = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  if (!ma) return ui.alert('Chưa có mã GitHub. Vui lòng vào Website > Dán mã GitHub trước.');
  CacheService.getScriptCache().remove('data');
  const res = UrlFetchApp.fetch('https://api.github.com/repos/' + GH_REPO + '/actions/workflows/' + GH_WF + '/dispatches', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + ma, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
    payload: JSON.stringify({ ref: 'main' }),
  });
  const c = res.getResponseCode();
  if (c === 204 || c === 200) return SpreadsheetApp.getActive().toast('Web sẽ có số mới sau khoảng 2–3 phút.', 'Đã gửi', 8);
  ghiLog_('capNhatWeb', 0, 'GitHub ' + c);
  ui.alert(c === 401 ? 'Mã GitHub đã hết hạn hoặc sai. Vui lòng tạo mã mới rồi vào Website > Dán mã GitHub.'
    : c === 403 || c === 404 ? 'Mã GitHub chưa có quyền Actions (Read and write) cho repo vinfastsamcobinhtan. Vui lòng tạo lại mã.'
    : 'GitHub đang bận (mã ' + c + '). Vui lòng thử lại sau ít phút.');
}

/* ---------- Báo cáo tuần (menu Website, hoặc tự chạy mỗi sáng) ---------- */
function baoCaoTuan() {
  const tuan = {};
  const thu2 = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  readTable('DANG_KY').forEach(r => {
    const m = String(r['Tạo lúc']).match(/(\d{2})\/(\d{2})\/(\d{4})/);
    if (!m) return;
    const t = thu2(new Date(+m[3], +m[2] - 1, +m[1])), k = t.getTime();
    const o = tuan[k] = tuan[k] || { t, moi: 0, fb: 0, bg: 0, tg: 0, lt: 0, chot: 0 };
    o.moi++;
    if (/facebook|fb|instagram|ig/i.test(String(r['Nguồn']))) o.fb++;
    if (r['Nhu cầu'] === 'Báo giá') o.bg++;
    if (r['Nhu cầu'] === 'Trả góp') o.tg++;
    if (r['Nhu cầu'] === 'Lái thử') o.lt++;
    if (r['Trạng thái'] === 'Đã chốt') o.chot++;
  });
  const f = d => Utilities.formatDate(d, TZ, 'dd/MM');
  const rows = Object.values(tuan).sort((a, b) => b.t - a.t).map(o => {
    const cn = new Date(o.t); cn.setDate(cn.getDate() + 6);
    return [f(o.t) + ' – ' + f(cn), o.moi, o.fb, o.bg, o.tg, o.lt, o.chot];
  });
  const s = sh_('BC_Tuan');
  if (s.getLastRow() > 1) s.getRange(2, 1, s.getLastRow() - 1, 7).clearContent();
  if (rows.length) s.getRange(2, 1, rows.length, 7).setValues(rows);
}
