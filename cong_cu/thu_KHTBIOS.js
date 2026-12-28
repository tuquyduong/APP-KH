#!/usr/bin/env node
// THỬ KH-TB-IOS — App iPhone bản 2 (cầu nối v2, thiet_ke/HOP_DONG_CAU_NOI_IOS.md mục 2b): hàm 9a / 9 / 10 / 11 / 12 / 14 / 15 trong src/iphone.js,
// thông báo đơn qua APNs (src/thongBaoDay.js nhánh App iPhone), mời đánh giá App (src/danhGiaApp.js), và nguồn các màn dùng chúng.
// Chỉ phần chạy ở mọi nơi (Capacitor GIẢ, fetch / localStorage giả) — không cần trình duyệt; KHONG_TRINH_DUYET không đổi số ca.
// Chạy: node cong_cu/thu_KHTBIOS.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const doc = (f) => boCT(docTho(f));
let lan = 0;
const napMoi = (f) => import(`${pathToFileURL(path.join(GOC, f)).href}?lan=${++lan}`);
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const thu = async (ten, f) => { try { const [dung, them] = [].concat(await f()); k(ten, dung, them); } catch (e) { k(ten, false, String(e && e.stack).split('\n').slice(0, 2).join(' ')); } };
const cho = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (x) => JSON.stringify(x);
const TOKEN_APNS = 'AB'.repeat(32); // 64 ký tự hex CHỮ HOA như khung trả

// ── localStorage + fetch (POS giả) ──
const khoMay = new Map();
globalThis.localStorage = { getItem: (x) => (khoMay.has(x) ? khoMay.get(x) : null), setItem: (x, v) => khoMay.set(x, String(v)), removeItem: (x) => khoMay.delete(x) };
const GOI = [];
const POS = { tat: false }; // tat = quán TẮT "Gửi thông báo cho khách" → mọi cửa /thiet-bi trả 404 (hợp đồng v38)
globalThis.fetch = async (url, o) => {
  const p = String(url).replace(/^.*\/api\/kh/, '');
  GOI.push({ pt: o.method, p, than: o.body ? JSON.parse(o.body) : null });
  if (POS.tat && p.startsWith('/thiet-bi')) return { ok: false, status: 404, json: async () => ({ error: 'Không tìm thấy', code: 'KHONG_TIM_THAY' }) };
  const x = p === '/thiet-bi/khoa-web' ? { success: true, khoa_cong_khai: null } : o.method === 'DELETE' ? { success: true, da_xoa: true } : { success: true, id: 7 };
  return { ok: true, status: 200, json: async () => x };
};
const goiTb = () => GOI.filter((g) => g.p.startsWith('/thiet-bi'));

// ── Capacitor giả (khung v2): ghi mọi lời gọi; `ham` ghi đè; `thieu` = plugin vắng; `v1` = khung cũ (TQDKhung chỉ có thongTin / goiSanSang, không PushNotifications) ──
function capGia({ v1 = false, ham = {}, nhan = 'granted', sauHoi = 'granted', suKien = 'registration', tokenTra = TOKEN_APNS } = {}) {
  const ghi = [], nghe = {}, go = [];
  const S = { nhan };
  const ph = (p, m, mac) => (...a) => { ghi.push([`${p}.${m}`, a[0]]); const f = ham[`${p}.${m}`]; return f ? f(a[0]) : Promise.resolve(typeof mac === 'function' ? mac(a[0]) : mac); };
  const dang = (p) => (ev, cb) => { ghi.push([`${p}.addListener`, ev]); (nghe[`${p}:${ev}`] = nghe[`${p}:${ev}`] || []).push(cb); return Promise.resolve({ remove: () => { go.push(`${p}:${ev}`); } }); };
  const phat = (p, ev, d) => (nghe[`${p}:${ev}`] || []).forEach((f) => f(d));
  const P = {
    TQDKhung: { thongTin: ph('TQDKhung', 'thongTin', { cau_noi: v1 ? 1 : 2, phien_ban_app: '1.1.0', ma_goi_web: 'abc' }), goiSanSang: ph('TQDKhung', 'goiSanSang', {}) },
    LocalNotifications: { checkPermissions: ph('LocalNotifications', 'checkPermissions', { display: 'granted' }), addListener: dang('LocalNotifications') },
    App: { addListener: dang('App') },
  };
  if (!v1) {
    Object.assign(P.TQDKhung, {
      themTheVi: ph('TQDKhung', 'themTheVi', { da_them: true }), luuTep: ph('TQDKhung', 'luuTep', { da_chia_se: true }),
      moCaiDat: ph('TQDKhung', 'moCaiDat', { da_mo: true }), xinDanhGia: ph('TQDKhung', 'xinDanhGia', { ok: true }),
    });
    P.PushNotifications = {
      checkPermissions: ph('PushNotifications', 'checkPermissions', () => ({ receive: S.nhan })),
      requestPermissions: ph('PushNotifications', 'requestPermissions', () => { S.nhan = sauHoi; return { receive: sauHoi }; }),
      register: ph('PushNotifications', 'register', () => { if (suKien) setTimeout(() => phat('PushNotifications', suKien, suKien === 'registration' ? { value: tokenTra } : { error: 'x' }), 5); return undefined; }),
      addListener: dang('PushNotifications'),
    };
  }
  const cap = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: P };
  return { cap, ghi, nghe, go, phat, S, ten: (t) => ghi.filter((g) => g[0] === t) };
}
const datCap = (c) => { globalThis.window = c ? { Capacitor: c.cap, dispatchEvent: () => true } : {}; };
const ngoai = () => { globalThis.window = {}; };

(async () => {
  console.log('Phần 1 — src/iphone.js hàm v2 (Capacitor giả)');
  await thu('A1 CAU_NOI_PHIEN_BAN ≥ 2 = public/cau_noi.json = hợp đồng PHIEN_BAN (đọc từ mã — lần gộp v3 không phải sửa bài này) · có đủ hàm v2', async () => {
    const I = await napMoi('src/iphone.js');
    const ten = ['khungV2', 'quyenThongBaoMay', 'dangKyThongBao', 'khiChamThongBao', 'duongTuTin', 'themTheVi', 'luuTep', 'moCaiDatApp', 'xinDanhGiaApp'];
    const hd = docTho('thiet_ke/HOP_DONG_CAU_NOI_IOS.md'), so = I.CAU_NOI_PHIEN_BAN;
    return [so >= 2 && JSON.parse(docTho('public/cau_noi.json')).cau_noi === so && new RegExp(`^PHIEN_BAN: ${so}$`, 'm').test(hd) && hd.includes(`"phien_ban": ${so}`) && ten.every((x) => typeof I[x] === 'function'),
      ten.filter((x) => typeof I[x] !== 'function').join(',')];
  });
  await thu('A2 NGOÀI khung: mọi hàm v2 → { bo_qua: true }, khungV2 false, khiChamThongBao trả hàm gỡ rỗng — 0 lời gọi', async () => {
    ngoai();
    const I = await napMoi('src/iphone.js');
    const r = await Promise.all([I.quyenThongBaoMay(), I.dangKyThongBao(), I.themTheVi('tok'), I.luuTep('a.json', '{}'), I.moCaiDatApp(), I.xinDanhGiaApp()]);
    return [r.every((x) => x && x.bo_qua === true) && (await I.khungV2()) === false && typeof I.khiChamThongBao(() => {}) === 'function', J(r)];
  });
  await thu('A3 khungV2: khung báo cau_noi 2 → true, hỏi khung MỘT lần; khung v1 (cau_noi 1) → false; thiếu TQDKhung → false', async () => {
    const c = capGia(); datCap(c);
    let I = await napMoi('src/iphone.js');
    const a = await I.khungV2(); const b = await I.khungV2();
    const lanHoi = c.ten('TQDKhung.thongTin').length;
    datCap(capGia({ v1: true })); I = await napMoi('src/iphone.js'); const v1 = await I.khungV2();
    const c3 = capGia(); delete c3.cap.Plugins.TQDKhung; datCap(c3); I = await napMoi('src/iphone.js'); const thieu = await I.khungV2();
    return [a === true && b === true && lanHoi === 1 && v1 === false && thieu === false, J({ a, b, lanHoi, v1, thieu })];
  });
  await thu('B1 hàm 9a quyenThongBaoMay: receive granted → cho_phep · denied → tu_choi · prompt → chua_hoi; KHÔNG xin quyền', async () => {
    const ra = [];
    for (const nhan of ['granted', 'denied', 'prompt', 'prompt-with-rationale']) { const c = capGia({ nhan }); datCap(c); const I = await napMoi('src/iphone.js'); ra.push((await I.quyenThongBaoMay()).quyen + (c.ten('PushNotifications.requestPermissions').length ? '!' : '')); }
    return [J(ra) === J(['cho_phep', 'tu_choi', 'chua_hoi', 'chua_hoi']), J(ra)];
  });
  await thu('B2 hàm 9 dangKyThongBao (đã cho phép): KHÔNG hỏi lại, gắn nghe registration TRƯỚC register, trả { token } nguyên chữ hoa, gỡ hai bộ nghe', async () => {
    const c = capGia(); datCap(c); const I = await napMoi('src/iphone.js');
    const r = await I.dangKyThongBao(); await cho(5);
    const iNghe = c.ghi.findIndex((g) => g[0] === 'PushNotifications.addListener' && g[1] === 'registration'), iReg = c.ghi.findIndex((g) => g[0] === 'PushNotifications.register');
    return [r.token === TOKEN_APNS && c.ten('PushNotifications.requestPermissions').length === 0 && iNghe >= 0 && iNghe < iReg && c.go.includes('PushNotifications:registration') && c.go.includes('PushNotifications:registrationError'), J({ r, iNghe, iReg, go: c.go })];
  });
  await thu('B3 hàm 9 chưa hỏi → requestPermissions MỘT lần → cho phép → token; từ chối → TU_CHOI, KHÔNG register', async () => {
    const c = capGia({ nhan: 'prompt' }); datCap(c); let I = await napMoi('src/iphone.js'); const a = await I.dangKyThongBao();
    const c2 = capGia({ nhan: 'prompt', sauHoi: 'denied' }); datCap(c2); I = await napMoi('src/iphone.js'); const b = await I.dangKyThongBao();
    return [a.token === TOKEN_APNS && c.ten('PushNotifications.requestPermissions').length === 1 && b.loi === 'TU_CHOI' && c2.ten('PushNotifications.register').length === 0, J({ a, b })];
  });
  await thu('B4 hàm 9 đã từ chối từ trước → TU_CHOI ngay, KHÔNG hỏi lại (iOS không cho hỏi lại), KHÔNG register', async () => {
    const c = capGia({ nhan: 'denied' }); datCap(c); const I = await napMoi('src/iphone.js'); const r = await I.dangKyThongBao();
    return [r.loi === 'TU_CHOI' && c.ten('PushNotifications.requestPermissions').length === 0 && c.ten('PushNotifications.register').length === 0, J(r)];
  });
  await thu('B5 hàm 9 registrationError → LOI · mã sai dạng → LOI · không có sự kiện → HET_GIO (hẹn 10 s, rút ngắn khi thử)', async () => {
    const g = globalThis.setTimeout; globalThis.setTimeout = (f, t, ...x) => g(f, t === 10000 ? 30 : t, ...x);
    try {
      const ra = [];
      for (const o of [{ suKien: 'registrationError' }, { tokenTra: 'không-phải-hex' }, { suKien: null }]) { datCap(capGia(o)); const I = await napMoi('src/iphone.js'); ra.push((await I.dangKyThongBao()).loi); }
      return [J(ra) === J(['LOI', 'LOI', 'HET_GIO']), J(ra)];
    } finally { globalThis.setTimeout = g; }
  });
  await thu('B6 duongTuTin: `mo` nội bộ thắng · `mo` lạ (//, https:) của tin đơn bỏ (→ /don/<mã>), của tin khác → Trang chủ (KH-THONG-BAO soát vòng 1: `mo` lạ → Trang chủ) · mã lạ → "" · loại khác không `mo` → ""', async () => {
    const I = await napMoi('src/iphone.js');
    const ra = [I.duongTuTin({ mo: '/uudai', loai: 'khuyen_mai' }), I.duongTuTin({ mo: '//x.com', loai: 'don_san_sang', ma_don: 'D12' }), I.duongTuTin({ mo: 'https://x.com' }),
      I.duongTuTin({ loai: 'don_san_sang', ma_don: 'D-12' }), I.duongTuTin({ loai: 'don_san_sang', ma_don: '../x' }), I.duongTuTin({ loai: 'la', ma_don: 'D1' }), I.duongTuTin(null)];
    return [J(ra) === J(['/uudai', '/don/D12', '/trangchu?mo=trang_chu', '/don/D-12', '', '', '']), J(ra)];
  });
  await thu('B7 hàm 10: batDauKhung gắn nghe pushNotificationActionPerformed SỚM; chạm tin đơn sẵn sàng → moDuong("/don/<mã>"); tin hỏng → không gọi', async () => {
    const c = capGia(); datCap(c); globalThis.document = { addEventListener() {}, removeEventListener() {} };
    const I = await napMoi('src/iphone.js'); const di = [];
    I.batDauKhung({ moDuong: (d) => di.push(d) }); await cho(5);
    c.phat('PushNotifications', 'pushNotificationActionPerformed', { notification: { data: { loai: 'don_san_sang', ma_don: 'D7' } } });
    c.phat('PushNotifications', 'pushNotificationActionPerformed', { notification: {} });
    return [J(di) === J(['/don/D7']) && c.ghi.some((g) => g[0] === 'PushNotifications.addListener' && g[1] === 'pushNotificationActionPerformed'), J(di)];
  });
  await thu('C1 hàm 11 themTheVi: gửi { duong_dan: "/api/kh/the-vi", token } — đường TƯƠNG ĐỐI, không gốc; → { da_them }', async () => {
    const c = capGia(); datCap(c); const I = await napMoi('src/iphone.js'); const r = await I.themTheVi('tok-A');
    const g = c.ten('TQDKhung.themTheVi')[0];
    return [r.da_them === true && g && J(g[1]) === J({ duong_dan: '/api/kh/the-vi', token: 'tok-A' }), J({ r, g })];
  });
  await thu('C2 hàm 11 lỗi: { loi: LOI_TAI, ma: QUA_NHIEU_LAN } giữ mã POS · HUY / KHONG_HO_TRO giữ · token rỗng / > 4096 → LOI_TAI, KHÔNG gọi khung', async () => {
    const ra = [];
    for (const kq of [{ loi: 'LOI_TAI', ma: 'QUA_NHIEU_LAN' }, { loi: 'HUY' }, { loi: 'KHONG_HO_TRO' }]) { datCap(capGia({ ham: { 'TQDKhung.themTheVi': () => Promise.resolve(kq) } })); const I = await napMoi('src/iphone.js'); ra.push(await I.themTheVi('t')); }
    const c = capGia(); datCap(c); const I = await napMoi('src/iphone.js'); const a = await I.themTheVi(''); const b = await I.themTheVi('x'.repeat(4097));
    return [J(ra) === J([{ loi: 'LOI_TAI', ma: 'QUA_NHIEU_LAN' }, { loi: 'HUY' }, { loi: 'KHONG_HO_TRO' }]) && a.loi === 'LOI_TAI' && b.loi === 'LOI_TAI' && c.ten('TQDKhung.themTheVi').length === 0, J({ ra, a, b })];
  });
  await thu('C3 hàm 12 luuTep: tên hợp lệ .json → { ten, noi_dung } → { da_chia_se }; tên lạ / không .json / > 2 MB → LOI, KHÔNG gọi khung; HUY giữ', async () => {
    const c = capGia(); datCap(c); let I = await napMoi('src/iphone.js');
    const a = await I.luuTep('TQD-du-lieu-2026-12-10.json', '{"a":1}');
    const b = [await I.luuTep('../x.json', '{}'), await I.luuTep('a.txt', '{}'), await I.luuTep('a.json', 'x'.repeat(2 * 1024 * 1024 + 1))];
    const g = c.ten('TQDKhung.luuTep');
    datCap(capGia({ ham: { 'TQDKhung.luuTep': () => Promise.resolve({ loi: 'HUY' }) } })); I = await napMoi('src/iphone.js'); const h = await I.luuTep('a.json', '{}');
    return [a.da_chia_se === true && g.length === 1 && J(g[0][1]) === J({ ten: 'TQD-du-lieu-2026-12-10.json', noi_dung: '{"a":1}' }) && b.every((x) => x.loi === 'LOI') && h.loi === 'HUY', J({ a, b, h })];
  });
  await thu('C4 hàm 14 moCaiDatApp → { da_mo } · hàm 15 xinDanhGiaApp → { ok } · khung v1 thiếu hàm → KHONG_CO_PLUGIN (không ném)', async () => {
    datCap(capGia()); let I = await napMoi('src/iphone.js'); const a = await I.moCaiDatApp(); const b = await I.xinDanhGiaApp();
    datCap(capGia({ v1: true })); I = await napMoi('src/iphone.js'); const c = [await I.moCaiDatApp(), await I.xinDanhGiaApp(), await I.themTheVi('t'), await I.luuTep('a.json', '{}'), await I.dangKyThongBao()];
    return [a.da_mo === true && b.ok === true && c.every((x) => x.loi === 'KHONG_CO_PLUGIN'), J({ a, b, c })];
  });

  console.log('Phần 2 — thông báo đơn qua APNs (src/thongBaoDay.js trong khung v2)');
  // thongBaoDay.js / danhGiaApp.js nạp iphone.js KHÔNG kèm ?lan → dùng chung một bản: khungV2 nhớ kết quả đầu (khung v2) cho cả phần này.
  const c0 = capGia({ nhan: 'prompt' }); datCap(c0);
  const moiTb = () => { GOI.length = 0; POS.tat = false; khoMay.clear(); khoMay.set('kh_token', 'tok-A'); };
  const goiKhoaWeb = () => goiTb().filter((g) => g.p === '/thiet-bi/khoa-web');
  await thu('D1 layKhoa trong khung v2: HỎI POS công tắc quán (GET /thiet-bi/khoa-web, 200 kể cả khoá web null) → "apns"; đọc quyền (chưa hỏi → default)', async () => {
    moiTb(); c0.S.nhan = 'prompt'; const T = await napMoi('src/thongBaoDay.js');
    const kh = await T.layKhoa();
    return [kh === 'apns' && T.quyenThongBao() === 'default' && T.hoTroDay() === true && goiKhoaWeb().length === 1 && goiTb().length === 1, J({ kh, q: T.quyenThongBao(), g: goiTb() })];
  });
  await thu('D1b quán TẮT gửi thông báo (POS 404) → layKhoa "" (ẩn dòng + thẻ mời), KHÔNG đụng quyền iPhone; batNhan sau đó không làm gì', async () => {
    moiTb(); POS.tat = true; c0.S.nhan = 'prompt';
    const truoc = c0.ghi.filter((g) => g[0].startsWith('PushNotifications.')).length;
    const T = await napMoi('src/thongBaoDay.js'); const kh = await T.layKhoa(); const r = await T.batNhan(kh);
    const sau = c0.ghi.filter((g) => g[0].startsWith('PushNotifications.')).length;
    return [kh === '' && J(r) === '{}' && sau === truoc && goiTb().filter((g) => g.pt === 'POST').length === 0, J({ kh, r, dung: sau - truoc })];
  });
  await thu('D2 batNhan("apns") → hỏi quyền iPhone → POST /thiet-bi { loai: "apns", token, ten_may, cho_phep { don_hang: true, uu_dai: false }, nen_tang ios } (KHÔNG subscription) → nhớ { id, bat }', async () => {
    moiTb(); c0.S.nhan = 'prompt'; const T = await napMoi('src/thongBaoDay.js'); await T.layKhoa();
    const r = await T.batNhan('apns');
    const post = goiTb().filter((g) => g.pt === 'POST'), p = post[0]; const luu = JSON.parse(khoMay.get('kh_thong_bao') || '{}');
    return [r.dangNhan === true && r.quyen === 'granted' && post.length === 1 && J(p.than) === J({ loai: 'apns', token: TOKEN_APNS, ten_may: 'App iPhone', cho_phep: { don_hang: true, uu_dai: false }, nen_tang: 'ios' }) && luu.id === 7 && luu.bat === true,
      J({ r, p, luu })];
  });
  await thu('D3 batNhan với khoá khác "apns" (khoá web lạc vào) → không làm gì', async () => {
    moiTb(); const T = await napMoi('src/thongBaoDay.js'); const r = await T.batNhan('khoa-web-gi-do');
    return [J(r) === '{}' && goiTb().length === 0, J(r)];
  });
  await thu('D4 khách từ chối ở hộp iPhone → quyen denied, 0 POST', async () => {
    moiTb(); const c = capGia({ nhan: 'prompt', sauHoi: 'denied' }); datCap(c);
    const T = await napMoi('src/thongBaoDay.js'); await T.layKhoa(); const r = await T.batNhan('apns');
    datCap(c0);
    return [r.quyen === 'denied' && r.dangNhan === false && goiTb().filter((g) => g.pt === 'POST').length === 0, J(r)];
  });
  await thu('D5 tatNhan: quyền đã có → lấy lại mã KHÔNG hỏi → POST cho_phep false; nhớ bat false', async () => {
    moiTb(); c0.S.nhan = 'granted'; khoMay.set('kh_thong_bao', J({ id: 7, bat: true, lan: 0, luc: 0 }));
    const truoc = c0.ten('PushNotifications.requestPermissions').length;
    const T = await napMoi('src/thongBaoDay.js'); const r = await T.tatNhan();
    const p = goiTb()[0];
    return [r.dangNhan === false && goiTb().length === 1 && p.than.loai === 'apns' && p.than.cho_phep.don_hang === false && c0.ten('PushNotifications.requestPermissions').length === truoc && JSON.parse(khoMay.get('kh_thong_bao')).bat === false, J({ r, p })];
  });
  await thu('D6 guiLaiKhiMo: máy CHƯA có bản ghi → 0 register, 0 POST (Câu hỏi chủ quán 10.12 — ca khách khác đăng nhập sau hết phiên, xem trang_thai); đã bật → POST lại đúng bat', async () => {
    moiTb(); c0.S.nhan = 'granted'; const T = await napMoi('src/thongBaoDay.js');
    const reg0 = c0.ten('PushNotifications.register').length;
    await T.guiLaiKhiMo(); const a = goiTb().length, regA = c0.ten('PushNotifications.register').length - reg0;
    khoMay.set('kh_thong_bao', J({ id: 7, bat: true, lan: 0, luc: 0 }));
    await T.guiLaiKhiMo(); const p = goiTb()[0];
    return [a === 0 && regA === 0 && p && p.pt === 'POST' && p.than.cho_phep.don_hang === true && p.than.token === TOKEN_APNS, J({ a, regA, p })];
  });
  await thu('D7 Đăng xuất trong App iPhone: DELETE /thiet-bi/<id đã nhớ>', async () => {
    moiTb(); khoMay.set('kh_thong_bao', J({ id: 7, bat: true, lan: 0, luc: 0 })); const T = await napMoi('src/thongBaoDay.js');
    T.huyKhiDangXuat(); await cho(10);
    return [goiTb().length === 1 && goiTb()[0].pt === 'DELETE' && goiTb()[0].p === '/thiet-bi/7', J(goiTb())];
  });
  await thu('D8 thẻ mời trong App iPhone: chưa hỏi quyền → mời; quyền đã có (từ nhắc việc) mà CHƯA từng bật tin đơn → vẫn mời; đã bật rồi tắt (có id) → không mời; đã từ chối → không', async () => {
    const T = await napMoi('src/thongBaoDay.js');
    const m = (quyen, luu) => T.nenMoi({ hoTro: true, quanBat: true, quyen, dangNhan: false, luu: { lan: 0, luc: 0, id: null, bat: false, ...luu }, bay: 1e12 });
    const ra = [m('default', {}), m('granted', {}), m('granted', { id: 7 }), m('denied', {})];
    ngoai(); const web = m('granted', {}); datCap(c0); // web: quyền đã có mà không nhận → KHÔNG mời (luật cũ KH-TB-WEB giữ nguyên)
    return [J(ra) === J([true, true, false, false]) && web === false, J({ ra, web })];
  });
  await thu('D9b mở lại màn sau khi đổi quyền ở Cài đặt: layKhoa (đã nhớ) → docQuyenIos như ThongBaoDon làm lúc mở màn → quyền mới', async () => {
    moiTb(); c0.S.nhan = 'denied'; const T = await napMoi('src/thongBaoDay.js'); await T.layKhoa();
    c0.S.nhan = 'granted'; const k2 = await T.layKhoa(); await T.docQuyenIos();
    return [k2 === 'apns' && goiKhoaWeb().length === 1 && T.quyenThongBao() === 'granted', J({ k2, q: T.quyenThongBao() })];
  });
  await thu('D9 quyền đọc LẠI được (khách vừa bật trong Cài đặt): denied → docQuyenIos → granted, không phải tắt App', async () => {
    moiTb(); c0.S.nhan = 'denied'; const T = await napMoi('src/thongBaoDay.js'); await T.layKhoa();
    const a = T.quyenThongBao(); c0.S.nhan = 'granted'; const b = await T.docQuyenIos();
    return [a === 'denied' && b === 'granted' && T.quyenThongBao() === 'granted', J({ a, b })];
  });
  await thu('D10 máy đã bật nhưng quyền iPhone chưa có (bị thu lại) → tatNhan / guiLaiKhiMo KHÔNG hỏi quyền, KHÔNG register (chỉ cú chạm Bật mới hỏi)', async () => {
    moiTb(); c0.S.nhan = 'prompt'; khoMay.set('kh_thong_bao', J({ id: 7, bat: true, lan: 0, luc: 0 }));
    const dem = () => c0.ghi.filter((g) => g[0] === 'PushNotifications.requestPermissions' || g[0] === 'PushNotifications.register').length;
    const truoc = dem(); const T = await napMoi('src/thongBaoDay.js'); await T.guiLaiKhiMo(); await T.tatNhan();
    return [dem() === truoc && goiTb().filter((g) => g.pt === 'POST').length === 0 && JSON.parse(khoMay.get('kh_thong_bao')).bat === false, J(goiTb())];
  });

  console.log('Phần 3 — mời đánh giá App (src/danhGiaApp.js)');
  const ND = await nap('src/noiDung/nd.js');
  const DG = await nap('src/danhGiaApp.js');
  const NGAY = 86400000, BAY = Date.UTC(2026, 11, 12);
  const banLuu = () => DG.docDanhGia(globalThis.localStorage);
  const demXin = () => c0.ten('TQDKhung.xinDanhGia').length;
  await thu('E1 denLuotMoi: đơn 1 → chưa · đơn 2 chưa mời lần nào → có · đơn 5 mời 119 ngày trước → chưa · 120 ngày → có', () => {
    const ra = [DG.denLuotMoi({ don: 1, luc: 0 }, BAY), DG.denLuotMoi({ don: 2, luc: 0 }, BAY), DG.denLuotMoi({ don: 5, luc: BAY - 119 * NGAY }, BAY), DG.denLuotMoi({ don: 5, luc: BAY - 120 * NGAY }, BAY)];
    return [J(ra) === J([false, true, false, true]), J(ra)];
  });
  await thu('E2 công tắc /admin hien.ip.danhGia mặc định TẮT → moiKhiVui không gọi khung, không ghi gì', async () => {
    khoMay.clear(); ND.datBanNoiDung(null); const truoc = demXin();
    const r = await DG.moiKhiVui(BAY);
    return [r === false && demXin() === truoc && !khoMay.has('kh_danh_gia_app')];
  });
  await thu('E3 bật công tắc: đơn THỨ 1 xong → chưa mời (đếm 1); đơn thứ 2 → gọi xinDanhGia MỘT lần + ghi mốc; đơn thứ 3 hôm sau → không (≤ 1 lần / 120 ngày)', async () => {
    khoMay.clear(); ND.datBanNoiDung({ so_ban: 1, gia_tri: { 'hien.ip.danhGia': true } }); const truoc = demXin();
    const a = await DG.moiKhiVui(BAY); const sauA = { ...banLuu() }, xinA = demXin() - truoc;
    const b = await DG.moiKhiVui(BAY + NGAY); const c = await DG.moiKhiVui(BAY + 2 * NGAY);
    return [a === false && xinA === 0 && sauA.don === 1 && sauA.luc === 0 && b === true && c === false && demXin() - truoc === 1 && J(banLuu()) === J({ don: 3, luc: BAY + NGAY }), J({ a, b, c, sauA, l: banLuu() })];
  });
  await thu('E4 ngoài App iPhone (web) → không bao giờ mời, không ghi gì, kể cả khi công tắc bật', async () => {
    khoMay.clear(); ngoai(); const r = await DG.moiKhiVui(BAY); datCap(c0);
    return [r === false && !khoMay.has('kh_danh_gia_app')];
  });
  await thu('E5 link viết đánh giá đúng App ID 6842761817 (?action=write-review), mở bằng cầu nối moNgoai', () => [DG.LINK_VIET_DANH_GIA === 'https://apps.apple.com/app/id6842761817?action=write-review' && /moNgoai\(LINK_VIET_DANH_GIA\)/.test(doc('src/danhGiaApp.js'))]);
  await thu('E8 bấm dòng "Đánh giá App" → nhớ daViet (giữ số đơn), mở App Store qua moNgoai; sau đó không mời nữa', async () => {
    khoMay.clear(); khoMay.set('kh_danh_gia_app', J({ don: 3, luc: 0 })); const truoc = demXin(), mo0 = c0.ten('AppLauncher.openUrl').length;
    await DG.moVietDanhGia();
    const l = JSON.parse(khoMay.get('kh_danh_gia_app')); const r = await DG.moiKhiVui(BAY);
    return [l.daViet === true && l.don === 3 && DG.daBamVietDanhGia() === true && r === false && demXin() === truoc, J({ l, r, mo: c0.ten('AppLauncher.openUrl').length - mo0 })];
  });
  await thu('E9 tên tệp đúng luật khung: không bắt đầu bằng dấu chấm', async () => {
    const I = await napMoi('src/iphone.js'); const r = await I.luuTep('.an.json', '{}');
    return [r.loi === 'LOI'];
  });
  await thu('E6 kho chặn (setItem ném) → KHÔNG mời (không nhớ được thì có thể mời quá dày)', async () => {
    const truoc = demXin(); const kho = { getItem: () => J({ don: 4, luc: 0 }), setItem: () => { throw new Error('chặn'); } };
    const r = await DG.moiKhiVui(BAY, kho);
    return [r === false && demXin() === truoc];
  });
  await thu('E7 thứ tự trong nguồn: hỏi khungV2 TRƯỚC khi ghi bản lưu (khung cũ / lỗi khung không làm mất lượt)', () => {
    const m = doc('src/danhGiaApp.js'); const f = m.slice(m.indexOf('async function moiKhiVui'));
    return [f.indexOf('khungV2()') > 0 && f.indexOf('khungV2()') < f.indexOf('setItem(')];
  });
  ND.datBanNoiDung(null);

  console.log('Phần 4 — nguồn các màn + danh mục');
  const qr = doc('src/pages/ManQR.jsx'), dl = doc('src/components/DuLieuMay.jsx'), app = doc('src/App.jsx'), dk = doc('src/components/dungKeHoach.js'), hop = doc('src/components/HopQuyenNhac.jsx');
  const td = doc('src/pages/TheoDoiDon.jsx'), tk = doc('src/pages/TaiKhoan.jsx'), tbd = doc('src/components/ThongBaoDon.jsx');
  k('F1 Mã thành viên: nút Ví CHỈ khi khung v2 + the_vi === true (v44) + công tắc hien.ip.vi; token từ docToken(); Huỷ → im lặng', /\{v2 && khach\.the_vi === true && ndHien\('hien\.ip\.vi'\) && <NutVi \/>\}/.test(qr) && /themTheVi\(docToken\(\) \|\| ''\)/.test(qr) && /r\.loi !== 'HUY'/.test(qr));
  k('F1b Ví: POS trả 404 KHONG_TIM_THAY / 503 THE_VI_CHUA_CAI (hợp đồng v41) → ẩn nút, không báo lỗi', /MA_AN_VI = \['KHONG_TIM_THAY', 'THE_VI_CHUA_CAI'\]/.test(qr) && /else if \(MA_AN_VI\.includes\(r\.ma\)\) datAn\(true\)/.test(qr) && /if \(an\) return null;/.test(qr));
  k('F2 Dữ liệu trên máy: App iPhone khung v2 lưu tệp qua luuTep (không navigator.share trong khung); HUY không báo lỗi', /\(!trongAppIphone\(\) \|\| v2\) && <Dong ten="dl\.luu"/.test(dl) && /luuTep\(tenTep\(bayGio\(\)\), noiDung\)/.test(dl) && /r\.loi !== 'HUY'/.test(dl));
  k('F3 Xin quyền đúng lúc: dungKeHoach.luu → moiQuyenNeuCan (chỉ App iPhone, lần lưu này THÊM nhắc, quyền chưa cho phép, ≤ 1 lần mỗi lần mở); App.jsx gắn <HopQuyenNhac />', /if \(ok\) \{ dongBoNhac\(moi\); moiQuyenNeuCan\(truoc, moi, xinNgay\); \}/.test(dk) && /let co = xinNgay;[^\n]*\n\s*try \{ co = co \|\| soNhac\(moi\) > soNhac\(truoc\)/.test(dk) && /const truoc = lay\(\); bang = moi;/.test(dk) && /if \(daMoiQuyen \|\| !trongAppIphone\(\)\) return;/.test(dk) && /r\.quyen === 'cho_phep'\) return;/.test(dk) && /<HopQuyenNhac \/>/.test(app));
  k('F4 Hộp xin quyền: "Bật" gọi xinQuyenNhacMay trong cú chạm, cho phép → dongBoNhac; đã từ chối → hướng dẫn + Mở Cài đặt (chỉ khung v2)', /const bat = \(\) => xinQuyenNhacMay\(\)/.test(hop) && /dongBoNhac\(\)/.test(hop) && /mo\.tuChoi && v2 && <button[^\n]*moCaiDatApp\(\)/.test(hop));
  k('F5 Theo dõi đơn: mời đánh giá CHỈ khi đơn CHUYỂN sang xong lúc đang xem (không khi mở đơn cũ), bỏ đơn chỉ nạp / chỉ thẻ', /truoc && truoc !== 'xong' && truoc !== 'da_huy'/.test(td) && /!laDonChiNap\(don\) && !laDonChiThe\(don\)\) moiKhiVui\(/.test(td));
  k('F6 Tài khoản: dòng "Đánh giá App trên App Store" chỉ App iPhone + công tắc hien.ip.danhGia; bấm rồi thì ẩn (chủ quán 10.12)', /\{iphone && ndHien\('hien\.ip\.danhGia'\) && !daViet && <DongMenu[^\n]*ten="ip\.dg\.ten"[^\n]*moVietDanhGia\(\); datDaViet\(true\)/.test(tk));
  k('F7 Thông báo ở Tài khoản: iPhone đã chặn → câu riêng + nút Mở Cài đặt; đọc lại quyền cả khi MỞ LẠI màn lẫn khi quay lại App (gỡ bộ nghe khi rời màn); khối không còn ẩn cứng trong khung', /chan && ios && <Chu k="tb\.moCaiDat"/.test(tbd) && /khiQuayLaiApp\(\(mo\) => \{ if \(mo\) docQuyenIos\(\)/.test(tbd) && /khoa && trongAppIphone\(\) \? docQuyenIos\(\)/.test(tbd) && /return \(\) => \{ huy = true; go\(\); \};/.test(tbd) && !/t\.an \|\|/.test(tbd));
  k('F9 Tài khoản: huy hiệu dòng Đánh giá App có trong sprite (index.html)', (() => { const m = /bieuTuong="([a-z-]+)" ten="ip\.dg\.ten"/.exec(tk); return !!m && new RegExp(`symbol id="m-${m[1]}"`).test(docTho('index.html')); })());
  k('F8 Ô "khuyến mãi" của hộp xin quyền CHƯA làm (chờ POS THONG-BAO-KM-1) — ghi rõ trong mã', /THONG-BAO-KM-1/.test(docTho('src/components/HopQuyenNhac.jsx')));
  const IDX = await nap('src/noiDung/nd/index.js');
  const moi = ['hien.ip.vi', 'ip.vi.nut', 'ip.vi.xong', 'ip.vi.khongHoTro', 'ip.vi.nhieuLan', 'ip.vi.loi', 'hien.ip.hop', 'ip.hop.tieuDe', 'ip.hop.chu', 'ip.hop.deSau', 'hien.ip.danhGia', 'ip.dg.ten', 'ip.dg.phu', 'tb.tk.chanIos', 'tb.moCaiDat', 'dl.loi.LUU_LOI'];
  const thieu = moi.filter((x) => !IDX.DANH_MUC.some((m) => m.khoa === x));
  k('G1 danh mục: đủ mục mới (sửa được ở /admin), kiemDanhMuc sạch', thieu.length === 0 && ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, thieu.join(',') + ' ' + ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 2).join('|'));
  const dg = IDX.DANH_MUC.find((m) => m.khoa === 'hien.ip.danhGia');
  k('G2 hien.ip.danhGia mặc định TẮT (bật sau khi App lên Store); các khối khác mặc định bật', !!dg && dg.macDinh === false && ['hien.ip.vi', 'hien.ip.hop'].every((x) => IDX.DANH_MUC.find((m) => m.khoa === x).macDinh === true));
  k('G3 nhóm "App iPhone" tới được ở /admin từ Mã thành viên, Tài khoản, Kế hoạch', /qr: \['Mã thành viên', 'App iPhone'\]/.test(docTho('src/noiDung/manNhom.js')) && /taikhoan: \[[^\]]*'App iPhone'/.test(docTho('src/noiDung/manNhom.js')));
  k('G4 kh_danh_gia_app trong danh sách xoá của luuMay.js (Đăng xuất / khách khác)', /KHOA_DANH_GIA_APP = 'kh_danh_gia_app'/.test(docTho('src/luuMay.js')) && /KHOA_DU_LIEU = \[[^\]]*KHOA_DANH_GIA_APP/.test(docTho('src/luuMay.js')));

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
