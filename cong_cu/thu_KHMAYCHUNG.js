#!/usr/bin/env node
// THỬ KH-MAY-CHUNG (chủ quán 11.12 chọn A — câu hỏi 1 KH-TB-IOS): hai người dùng chung một máy — khách KHÁC đăng nhập thì máy chuyển sang khách đó ở trạng thái TẮT,
// "Để sau" ở màn Đồng ý gỡ máy, khách chưa đồng ý Chính sách thì POS nhận cho_phep false (src/thongBaoDay.js, src/App.jsx).
// Chỉ phần chạy ở mọi nơi (Capacitor GIẢ, fetch / localStorage giả, trình duyệt giả) — không cần trình duyệt thật; KHONG_TRINH_DUYET không đổi số ca.
// Chạy: node cong_cu/thu_KHMAYCHUNG.js → dòng cuối "n đạt · m hỏng".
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
const POS = { tat: false, chamTat: 0 }; // tat = quán TẮT "Gửi thông báo cho khách" → mọi cửa /thiet-bi trả 404 (hợp đồng v38)
globalThis.fetch = async (url, o) => {
  const p = String(url).replace(/^.*\/api\/kh/, '');
  GOI.push({ pt: o.method, p, than: o.body ? JSON.parse(o.body) : null });
  if (POS.tat && p.startsWith('/thiet-bi')) return { ok: false, status: 404, json: async () => ({ error: 'Không tìm thấy', code: 'KHONG_TIM_THAY' }) };
  if (POS.chamTat && o.body && JSON.parse(o.body).cho_phep && JSON.parse(o.body).cho_phep.don_san_sang === false) await new Promise((r) => setTimeout(r, POS.chamTat)); // lời "tắt" về chậm (thử đua)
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
  console.log('Phần 1 — App iPhone (Capacitor giả, khung v2)');
  const c0 = capGia({ nhan: 'granted' }); datCap(c0);
  const moi = () => { GOI.length = 0; POS.tat = false; khoMay.clear(); khoMay.set('kh_token', 'tok-B'); c0.S.nhan = 'granted'; };
  const post = () => goiTb().filter((g) => g.pt === 'POST');
  const luu = () => JSON.parse(khoMay.get('kh_thong_bao') || '{}');
  const hoi = () => c0.ten('PushNotifications.requestPermissions').length;

  await thu('M1 bật thông báo thành công trong App iPhone → máy nhớ cờ kh_may_tung_bat = "1" (không số, không mã)', async () => {
    moi(); const T = await napMoi('src/thongBaoDay.js'); await T.layKhoa(); const r = await T.batNhan('apns');
    return [r.dangNhan === true && khoMay.get('kh_may_tung_bat') === '1' && T.KHOA_MAY_TUNG_BAT === 'kh_may_tung_bat', J({ r, co: khoMay.get('kh_may_tung_bat') })];
  });
  await thu('M2 khách KHÁC đăng nhập (bản ghi của khách trước đã xoá) trên máy TỪNG bật → lấy mã KHÔNG hỏi quyền → ĐÚNG 1 POST apns cho_phep FALSE (POS chuyển máy sang khách mới, khách trước thôi nhận tin)', async () => {
    moi(); khoMay.set('kh_may_tung_bat', '1'); const h0 = hoi();
    const T = await napMoi('src/thongBaoDay.js'); await T.guiLaiKhiMo();
    const p = post();
    return [p.length === 1 && J(p[0].than) === J({ loai: 'apns', token: TOKEN_APNS, ten_may: 'App iPhone', cho_phep: { don_san_sang: false } }) && hoi() === h0 && luu().bat === false && luu().id === null, J({ p, h: hoi() - h0, l: luu() })];
  });
  await thu('M2b sau khi chuyển máy, khách mới (chưa từng chọn) VẪN được mời bật — không nhớ id của lần chuyển (soát độc lập 11.12: nenMoi coi "có id" là đã tự chọn)', async () => {
    moi(); khoMay.set('kh_may_tung_bat', '1');
    const T = await napMoi('src/thongBaoDay.js'); await T.guiLaiKhiMo();
    const m = T.nenMoi({ hoTro: true, quanBat: true, quyen: 'granted', dangNhan: false, luu: T.docLuu(), bay: 1e12 });
    GOI.length = 0; await T.guiLaiKhiMo(); // lần mở sau: vẫn chuyển (tắt), không bật oan
    const p = post()[0];
    return [m === true && p && p.than.cho_phep.don_san_sang === false, J({ m, luu: T.docLuu(), p })];
  });
  await thu('M2c khách đã TỰ bật trên máy (có id) → mở lại vẫn giữ id + cho_phep true, thẻ mời không hiện', async () => {
    moi(); khoMay.set('kh_may_tung_bat', '1'); khoMay.set('kh_thong_bao', J({ id: 7, bat: true, lan: 0, luc: 0 }));
    const T = await napMoi('src/thongBaoDay.js'); await T.guiLaiKhiMo();
    const m = T.nenMoi({ hoTro: true, quanBat: true, quyen: 'granted', dangNhan: true, luu: T.docLuu(), bay: 1e12 });
    return [post()[0].than.cho_phep.don_san_sang === true && T.docLuu().id === 7 && m === false, J({ m, luu: T.docLuu() })];
  });
  await thu('M3 máy CHƯA từng bật (không cờ, không bản ghi) — quyền có từ nhắc việc → 0 register, 0 POST (không đụng máy của người chưa chọn)', async () => {
    moi(); const r0 = c0.ten('PushNotifications.register').length;
    const T = await napMoi('src/thongBaoDay.js'); await T.guiLaiKhiMo();
    return [goiTb().length === 0 && c0.ten('PushNotifications.register').length === r0, J(goiTb())];
  });
  await thu('M4 cờ sống qua Đăng xuất / đổi khách (luuMay.xoaTatCa xoá kh_thong_bao, GIỮ kh_may_tung_bat); không nằm trong KHOA_DU_LIEU, không vào tệp chuyển dữ liệu', async () => {
    moi(); khoMay.set('kh_may_tung_bat', '1'); khoMay.set('kh_thong_bao', J({ id: 7, bat: true, lan: 0, luc: 0 }));
    const L = await napMoi('src/luuMay.js'); L.xoaTatCa();
    const C = await nap('src/chuyenDuLieu.js');
    return [!khoMay.has('kh_thong_bao') && khoMay.get('kh_may_tung_bat') === '1' && !L.KHOA_DU_LIEU.includes('kh_may_tung_bat') && !C.KHOA_CHUYEN.includes('kh_may_tung_bat'), J([...khoMay.keys()])];
  });
  await thu('M5 khách CHƯA đồng ý Chính sách (daDongY false) đã chọn bật → POS nhận cho_phep FALSE, máy GIỮ lựa chọn bật; đồng ý xong (daDongY true) → POST lại cho_phep TRUE', async () => {
    moi(); khoMay.set('kh_thong_bao', J({ id: 7, bat: true, lan: 0, luc: 0 }));
    const T = await napMoi('src/thongBaoDay.js'); await T.guiLaiKhiMo(globalThis, false);
    const a = post()[0], la = luu(); GOI.length = 0;
    await T.guiLaiKhiMo(globalThis, true); const b = post()[0];
    return [a && a.than.cho_phep.don_san_sang === false && la.bat === true && b && b.than.cho_phep.don_san_sang === true && luu().bat === true, J({ a, la, b })];
  });
  await thu('M6 "Để sau" ở màn Đồng ý (goKhiDeSau): DELETE /thiet-bi/<id> → bỏ id, GIỮ bat; chính khách đó đồng ý lại → guiLaiKhiMo đăng ký lại cho_phep TRUE (không phải bật lại)', async () => {
    moi(); khoMay.set('kh_thong_bao', J({ id: 7, bat: true, lan: 0, luc: 0 }));
    const T = await napMoi('src/thongBaoDay.js'); T.goKhiDeSau(); await cho(10);
    const d = goiTb(), l1 = luu(); GOI.length = 0;
    await T.guiLaiKhiMo(globalThis, true); const p = post()[0];
    return [d.length === 1 && d[0].pt === 'DELETE' && d[0].p === '/thiet-bi/7' && l1.id === null && l1.bat === true && p && p.than.cho_phep.don_san_sang === true, J({ d, l1, p })];
  });
  await thu('M10 đua: khách chạm "Bật" khi lời chuyển máy lúc mở App (cho_phep false, về chậm) chưa xong → Bật CHỜ lời đó, POS nhận true SAU CÙNG, máy nhớ bật + id (soát độc lập vòng 2)', async () => {
    moi(); khoMay.set('kh_may_tung_bat', '1'); POS.chamTat = 40;
    const T = await napMoi('src/thongBaoDay.js'); await T.layKhoa();
    const g = T.guiLaiKhiMo(); await cho(15); const r = await T.batNhan('apns'); await g; POS.chamTat = 0;
    const p = post();
    return [r.dangNhan === true && p.length === 2 && p[1].than.cho_phep.don_san_sang === true && luu().bat === true && luu().id === 7, J({ p: p.map((x) => x.than.cho_phep), l: luu() })];
  });
  await thu('M11 đua: khách chạm "Tắt" khi lời gửi lại lúc mở App (đang bật) chưa xong → Tắt chờ, POS nhận false SAU CÙNG, máy nhớ tắt', async () => {
    moi(); khoMay.set('kh_thong_bao', J({ id: 7, bat: true, lan: 0, luc: 0 }));
    const T = await napMoi('src/thongBaoDay.js');
    const g = T.guiLaiKhiMo(); const r = await T.tatNhan(); await g;
    const p = post();
    return [r.dangNhan === false && p.length === 2 && p[0].than.cho_phep.don_san_sang === true && p[1].than.cho_phep.don_san_sang === false && luu().bat === false, J({ p: p.map((x) => x.than.cho_phep), l: luu() })];
  });
  await thu('M7 goKhiDeSau khi máy chưa đăng ký (không id) → 0 lời gọi', async () => {
    moi(); const T = await napMoi('src/thongBaoDay.js'); T.goKhiDeSau(); await cho(10);
    return [goiTb().length === 0, J(goiTb())];
  });

  console.log('Phần 2 — trình duyệt (Web Push, trình duyệt giả)');
  ngoai();
  const sub = { toJSON: () => ({ endpoint: 'https://fcm.googleapis.com/fcm/send/x', keys: { p256dh: 'p', auth: 'a' } }), options: {} };
  const w = { navigator: { userAgent: 'Chrome Android', serviceWorker: { getRegistration: async () => ({ pushManager: { getSubscription: async () => sub } }), ready: Promise.resolve({ active: { postMessage() {} } }) } }, PushManager: function PushManager() {}, Notification: { permission: 'granted' } };
  await thu('M8 web: khách chưa đồng ý Chính sách → POST cho_phep FALSE, máy giữ lựa chọn bật; đồng ý xong → cho_phep TRUE', async () => {
    moi(); khoMay.set('kh_thong_bao', J({ id: 7, bat: true, lan: 0, luc: 0 }));
    const T = await napMoi('src/thongBaoDay.js'); await T.guiLaiKhiMo(w, false);
    const a = post()[0], la = luu(); GOI.length = 0; await T.guiLaiKhiMo(w, true); const b = post()[0];
    return [a && a.than.loai === 'webpush' && a.than.cho_phep.don_san_sang === false && la.bat === true && b && b.than.cho_phep.don_san_sang === true, J({ a, la, b })];
  });
  await thu('M9 web: "Để sau" → DELETE máy, giữ bat; KHÔNG gỡ đăng ký đẩy của trình duyệt (đồng ý lại thì đăng ký lại)', async () => {
    moi(); khoMay.set('kh_thong_bao', J({ id: 7, bat: true, lan: 0, luc: 0 }));
    const T = await napMoi('src/thongBaoDay.js'); T.goKhiDeSau(); await cho(10);
    return [goiTb().length === 1 && goiTb()[0].pt === 'DELETE' && luu().bat === true && luu().id === null, J({ g: goiTb(), l: luu() })];
  });

  console.log('Phần 3 — nguồn App.jsx');
  const app = doc('src/App.jsx');
  k('N1 "Để sau" gọi goKhiDeSau() TRƯỚC xoaToken() (DELETE cần token còn)', /const deSauDongY = \(\) => \{ goKhiDeSau\(\)\s*; xoaToken\(\);/.test(app));
  k('N2 gửi lại máy mỗi phiên theo đồng ý Chính sách: guiLaiKhiMo(globalThis, !chuaDongY), chạy lại khi chuaDongY đổi', /const chuaDongY = canHoiDongY\(khachToi\);/.test(app) && /useEffect\(\(\) => \{ if \(dangNhap && daBiet\) guiLaiKhiMo\(globalThis, !chuaDongY\); \}, \[dangNhap, daBiet, chuaDongY\]\);/.test(app));

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
