#!/usr/bin/env node
// THỬ KH-TB-WEB — thông báo "Đơn đã sẵn sàng" qua Web Push (hợp đồng v38 THONG-BAO-1: GET /thiet-bi/khoa-web, POST /thiet-bi, DELETE /thiet-bi/:id).
// Phần 1 (chạy ở mọi nơi): đọc nguồn + src/thongBaoDay.js nạp thẳng với fetch / localStorage / trình duyệt GIẢ + public/sw.js chạy trong vm với `self` giả.
// Phần 2: App thật trong Chromium (POS giả của thu_KHMUA1b.js + cửa /thiet-bi tại chỗ; service worker / PushManager / Notification giả — kh.test không phải ngữ cảnh an toàn).
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng). Chạy: node cong_cu/thu_KHTBWEB.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
// Khớp nguồn trên code ĐÃ BỎ chú thích: chữ nằm trong chú thích không làm bài xanh.
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const doc = (f) => boCT(docTho(f));
let lanNap = 0;
const nap = (f, moi) => import(pathToFileURL(path.join(GOC, f)).href + (moi ? `?lan=${++lanNap}` : ''));
// Một ca: ném lỗi (thiếu hàm / tệp…) → tính HỎNG, không làm đứt cả bài.
const thu = async (ten, f) => { try { const [dung, them] = [].concat(await f()); k(ten, dung, them); } catch (e) { k(ten, false, String(e && e.message).split('\n')[0]); } };
const cho = (ms) => new Promise((r) => setTimeout(r, ms));

// Khoá VAPID công khai giả (65 byte, mở đầu 0x04) + khoá của subscription (p256dh 65 byte, auth 16 byte) — base64url như hợp đồng.
const BYTE_KHOA = Buffer.from([4, ...Array.from({ length: 64 }, (_, i) => (i * 7 + 3) & 255)]);
const KHOA = BYTE_KHOA.toString('base64url');
const P256 = Buffer.from([4, ...Array.from({ length: 64 }, (_, i) => (i * 5 + 1) & 255)]).toString('base64url');
const AUTH = Buffer.from(Array.from({ length: 16 }, (_, i) => i + 10)).toString('base64url');
const ENDPOINT = 'https://fcm.googleapis.com/fcm/send/may-thu-1';
const UA_ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const NGAY = 86400000;

// ── Môi trường node giả cho src/thongBaoDay.js: localStorage, fetch (POS giả), trình duyệt (`w`) ──
const khoMay = new Map();
globalThis.localStorage = { getItem: (x) => (khoMay.has(x) ? khoMay.get(x) : null), setItem: (x, v) => khoMay.set(x, String(v)), removeItem: (x) => khoMay.delete(x) };
const POS = {};
const GOI = [];
const datPos = (o = {}) => Object.assign(POS, { khoa: { st: 200, o: { success: true, khoa_cong_khai: KHOA } }, post: { st: 200, o: { success: true, id: 7 } }, del: { st: 200, o: { success: true, da_xoa: true } } }, o);
globalThis.fetch = async (url, o) => {
  const p = String(url).replace(/^.*\/api\/kh/, '');
  GOI.push({ pt: o.method, p, than: o.body ? JSON.parse(o.body) : null, auth: (o.headers || {}).Authorization || '' });
  const x = p === '/thiet-bi/khoa-web' ? POS.khoa : o.method === 'DELETE' ? POS.del : POS.post;
  return { ok: x.st < 400, status: x.st, json: async () => x.o };
};
const goiTb = () => GOI.filter((g) => g.p.startsWith('/thiet-bi'));
const moi = (o = {}) => { GOI.length = 0; khoMay.clear(); khoMay.set('kh_token', 'tok-A'); datPos(o); };

function mayGia({ quyen = 'default', sauHoi = 'granted', coSub = false, coPush = true, khoaCu = null } = {}) {
  const S = { quyen, hoi: 0, subscribe: [], unsub: 0, tin: [], sub: null };
  const taoSub = (khoa) => ({
    endpoint: ENDPOINT, options: { applicationServerKey: khoa ? new Uint8Array(khoa).buffer : null },
    toJSON() { return { endpoint: ENDPOINT, expirationTime: null, keys: { p256dh: P256, auth: AUTH } }; },
    unsubscribe: async () => { S.unsub++; S.sub = null; return true; },
  });
  if (coSub) S.sub = taoSub(khoaCu);
  const dk = { pushManager: { getSubscription: async () => S.sub, subscribe: async (o) => { S.subscribe.push(o); S.sub = taoSub(o.applicationServerKey); return S.sub; } }, active: { postMessage: (m) => S.tin.push(m) } };
  const w = {
    navigator: { userAgent: UA_ANDROID, serviceWorker: { getRegistration: async () => dk, ready: Promise.resolve(dk) } },
    Notification: { get permission() { return S.quyen; }, requestPermission: () => { S.hoi++; S.quyen = sauHoi; return Promise.resolve(sauHoi); } },
  };
  if (coPush) w.PushManager = function PushManager() {};
  return { w, S };
}
const luuTb = () => { try { return JSON.parse(khoMay.get('kh_thong_bao')); } catch { return null; } };

(async () => {
  console.log('Phần 1 — đọc nguồn, src/thongBaoDay.js với trình duyệt giả, public/sw.js trong vm');
  const api = doc('src/api.js');
  k('A2 api.js: layKhoaWeb = GET /thiet-bi/khoa-web (ngầm)', /export const layKhoaWeb = \(\) => ngam\(\(\) => goi\('GET', '\/thiet-bi\/khoa-web'\)\)/.test(api));
  k('A2 api.js: dangKyThietBi(than) = POST /thiet-bi với đúng thân được đưa (ngầm)', /export const dangKyThietBi = \(than\) => ngam\(\(\) => goi\('POST', '\/thiet-bi', than\)\)/.test(api));
  k('A3 api.js: xoaThietBi(id) = DELETE /thiet-bi/<id> (mã hoá id, ngầm)', /export const xoaThietBi = \(id\) => ngam\(\(\) => goi\('DELETE', `\/thiet-bi\/\$\{encodeURIComponent\(id\)\}`\)\)/.test(api));

  let T = null;
  try { T = await nap('src/thongBaoDay.js', true); } catch (e) { k('nạp được src/thongBaoDay.js', false, String(e && e.message).split('\n')[0]); }
  const LM = await nap('src/luuMay.js');
  const ND = await nap('src/noiDung/nd.js');
  const API = await nap('src/api.js');
  const IDX = await nap('src/noiDung/nd/index.js');
  const MN = await nap('src/noiDung/manNhom.js');
  const { CAN_TU_POS } = await nap('src/kiemKhop/canTuPos.js');
  const DM = Object.fromEntries(IDX.DANH_MUC.map((m) => [m.khoa, m]));
  const can = (ten) => { if (!T || typeof T[ten] !== 'function') throw new Error(`thongBaoDay.js thiếu hàm ${ten}`); return T[ten]; };
  const tuoi = async () => { const M = await nap('src/thongBaoDay.js', true); return M; }; // bản nạp mới: bộ nhớ "khoá đã hỏi" của trang về rỗng

  // ── A1: quán chưa bật → ẩn, không gọi thêm ──
  await thu('A1 GET khoa-web 200 → trả khoá; hỏi lần hai KHÔNG gọi lại (nhớ trong trang)', async () => {
    moi(); const M = await tuoi();
    const a = await M.layKhoa(), b = await M.layKhoa();
    return [a === KHOA && b === KHOA && goiTb().length === 1 && goiTb()[0].pt === 'GET' && goiTb()[0].auth === 'Bearer tok-A', JSON.stringify(goiTb())];
  });
  await thu('A1 404 KHONG_TIM_THAY (quán tắt) → "" (ẩn), không báo lỗi, KHÔNG gọi thêm lần hai', async () => {
    moi({ khoa: { st: 404, o: { error: 'Không tìm thấy', code: 'KHONG_TIM_THAY' } } }); const M = await tuoi();
    const a = await M.layKhoa(), b = await M.layKhoa();
    return [a === '' && b === '' && goiTb().length === 1];
  });
  await thu('A1 khoa_cong_khai null → ""; khoá sai dạng (số, chuỗi ngắn, ký tự lạ) → ""', async () => {
    const ra = [];
    for (const kc of [null, 42, 'ngan', KHOA.slice(0, 30) + '+/=' + KHOA.slice(33)]) { moi({ khoa: { st: 200, o: { success: true, khoa_cong_khai: kc } } }); const M = await tuoi(); ra.push(await M.layKhoa()); }
    return [ra.every((x) => x === ''), JSON.stringify(ra)];
  });
  await thu('A1 400 → "" và không hỏi lại trong phiên; 500 / mất mạng → "" nhưng lần sau HỎI LẠI (không kẹt ẩn vì lỗi tạm)', async () => {
    moi({ khoa: { st: 400, o: { error: 'x', code: 'YEU_CAU_KHONG_HOP_LE' } } }); let M = await tuoi();
    await M.layKhoa(); await M.layKhoa();
    const n400 = goiTb().length;
    moi({ khoa: { st: 500, o: { error: 'x', code: 'LOI_MAY_CHU' } } }); M = await tuoi();
    const a = await M.layKhoa(); datPos(); const b = await M.layKhoa();
    return [n400 === 1 && a === '' && b === KHOA && goiTb().length === 2, `${n400} ${a} ${goiTb().length}`];
  });

  // ── tên máy, khoá ──
  await thu('A2 tenMay: "Chrome · Android", "Safari · iPhone", "Edge · Windows", "Firefox · Linux", "Zalo · Android", "Coc Coc · Windows"; không phải chuỗi → ""; luôn ≤ 40', () => {
    const tm = can('tenMay');
    const BANG = [
      [UA_ANDROID, 'Chrome · Android'],
      ['Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1', 'Safari · iPhone'],
      ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0', 'Edge · Windows'],
      ['Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0', 'Firefox · Linux'],
      ['Mozilla/5.0 (Linux; Android 13; V2111) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0 Mobile Safari/537.36 Zalo android/12100', 'Zalo · Android'],
      ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) coc_coc_browser/131.0 Chrome/125.0 Safari/537.36', 'Coc Coc · Windows'],
      [null, ''], [42, ''],
    ];
    const sai = BANG.filter(([ua, ra]) => tm(ua) !== ra).map(([ua]) => `${String(ua).slice(0, 30)}→${tm(ua)}`);
    return [sai.length === 0 && tm('x'.repeat(300)).length <= 40 && tm('Mozilla (Macintosh) ' + 'Chrome/1 '.repeat(20)).length <= 40, sai.join(' | ')];
  });
  await thu('A2 khoaThanhMang: base64url → đúng 65 byte của khoá (không dùng atob)', () => {
    const m = can('khoaThanhMang')(KHOA);
    return [m instanceof Uint8Array && m.length === 65 && Buffer.from(m).equals(BYTE_KHOA)];
  });

  // ── A2: bật ──
  await thu('A2 batNhan: hỏi quyền ĐÚNG 1 lần → subscribe (userVisibleOnly, khoá quán) → ĐÚNG 1 POST /thiet-bi đủ thân hợp đồng → nhớ { id, bat: true }', async () => {
    moi(); const M = await tuoi(); const { w, S } = mayGia();
    const r = await M.batNhan(KHOA, w);
    const p = goiTb().filter((g) => g.pt === 'POST'), t = p[0] && p[0].than;
    const dungThan = !!t && t.loai === 'webpush' && t.subscription.endpoint === ENDPOINT && t.subscription.keys.p256dh === P256 && t.subscription.keys.auth === AUTH
      && t.cho_phep && t.cho_phep.don_hang === true && typeof t.ten_may === 'string' && t.ten_may.length > 0 && t.ten_may.length <= 40
      && t.cho_phep.uu_dai === false && t.nen_tang === 'android' /* máy giả UA Android */ && Object.keys(t).every((x) => ['loai', 'subscription', 'ten_may', 'cho_phep', 'nen_tang'].includes(x)); // KH-THONG-BAO: hợp đồng TẠM v48 — hai công tắc + nen_tang
    const sb = S.subscribe[0];
    return [S.hoi === 1 && !!sb && sb.userVisibleOnly === true && Buffer.from(sb.applicationServerKey).equals(BYTE_KHOA) && p.length === 1 && dungThan
      && p[0].auth === 'Bearer tok-A' && r.dangNhan === true && r.quyen === 'granted' && luuTb() && luuTb().id === 7 && luuTb().bat === true, JSON.stringify({ hoi: S.hoi, p, r, l: luuTb() })];
  });
  await thu('A2 bật xong gửi chữ tin mặc định (mục danh mục tb.sw.*) cho service worker', async () => {
    moi(); const M = await tuoi(); const { w, S } = mayGia();
    await M.batNhan(KHOA, w); await cho(5);
    const m = S.tin.find((x) => x && x.loai === 'chuTin');
    return [!!m && m.tieuDe === ND.nd('tb.sw.tieuDe') && m.noiDung === ND.nd('tb.sw.noiDung'), JSON.stringify(S.tin)];
  });
  await thu('A2 khách từ chối quyền → KHÔNG subscribe, KHÔNG POST; trả quyen denied (màn hiện câu hướng dẫn)', async () => {
    moi(); const M = await tuoi(); const { w, S } = mayGia({ sauHoi: 'denied' });
    const r = await M.batNhan(KHOA, w);
    return [S.hoi === 1 && S.subscribe.length === 0 && goiTb().length === 0 && r.quyen === 'denied' && !r.dangNhan];
  });
  await thu('K5 máy có subscription cũ khoá KHÁC (quán đổi khoá) → gỡ cũ rồi đăng ký lại bằng khoá mới', async () => {
    moi(); const M = await tuoi(); const { w, S } = mayGia({ quyen: 'granted', coSub: true, khoaCu: Buffer.alloc(65, 9) });
    const r = await M.batNhan(KHOA, w);
    return [S.unsub === 1 && S.subscribe.length === 1 && r.dangNhan === true && goiTb().filter((g) => g.pt === 'POST').length === 1];
  });
  await thu('K5 quyền đã "granted" sẵn + subscription cùng khoá → bật được (không subscribe lại), POST true', async () => {
    moi(); const M = await tuoi(); const { w, S } = mayGia({ quyen: 'granted', coSub: true, khoaCu: BYTE_KHOA });
    const r = await M.batNhan(KHOA, w);
    const p = goiTb().filter((g) => g.pt === 'POST');
    return [S.subscribe.length === 0 && S.unsub === 0 && r.dangNhan === true && p.length === 1 && p[0].than.cho_phep.don_hang === true];
  });
  await thu('A1 POST /thiet-bi 404 (quán vừa tắt) → ẩn (quanBat false), không báo lỗi; khoá sau đó không hỏi lại', async () => {
    moi({ post: { st: 404, o: { error: 'Không tìm thấy', code: 'KHONG_TIM_THAY' } } }); const M = await tuoi(); const { w } = mayGia();
    const r = await M.batNhan(KHOA, w);
    const n = goiTb().length, kh = await M.layKhoa();
    return [r.quanBat === false && !r.loi && !r.dangNhan && kh === '' && goiTb().length === n, JSON.stringify(r)];
  });
  await thu('A1 POST 400 → ẩn, không thử lại trong phiên (layKhoa trả "" không gọi mạng)', async () => {
    moi({ post: { st: 400, o: { error: 'x', code: 'YEU_CAU_KHONG_HOP_LE' } } }); const M = await tuoi(); const { w } = mayGia();
    const r = await M.batNhan(KHOA, w);
    const n = goiTb().length, kh = await M.layKhoa();
    return [r.quanBat === false && !r.loi && kh === '' && goiTb().length === n];
  });
  await thu('K5 POST lỗi khác (500 / mất mạng) → lời báo tb.loi, công tắc chưa bật, quán vẫn coi là bật (bấm lại được)', async () => {
    moi({ post: { st: 500, o: { error: 'Lỗi', code: 'LOI_MAY_CHU' } } }); const M = await tuoi(); const { w } = mayGia();
    const r = await M.batNhan(KHOA, w);
    return [r.loi === ND.nd('tb.loi') && !r.dangNhan && r.quanBat !== false, JSON.stringify(r)];
  });

  // ── A3: tắt, mở lại, đăng xuất ──
  await thu('A3 tatNhan → POST /thiet-bi cùng subscription, cho_phep.don_hang false (giữ máy); nhớ bat false; không hỏi quyền', async () => {
    moi(); const M = await tuoi(); const { w, S } = mayGia();
    await M.batNhan(KHOA, w); GOI.length = 0;
    const r = await M.tatNhan(w);
    const p = goiTb();
    return [p.length === 1 && p[0].pt === 'POST' && p[0].than.cho_phep.don_hang === false && p[0].than.subscription.endpoint === ENDPOINT && S.hoi === 1 && r.dangNhan === false && luuTb().bat === false && luuTb().id === 7, JSON.stringify(p)];
  });
  await thu('A3 guiLaiKhiMo: quyền granted + có subscription + đang nhận → ĐÚNG 1 POST (cho_phep true), không hỏi quyền', async () => {
    moi(); const M = await tuoi(); const { w, S } = mayGia({ quyen: 'granted', coSub: true });
    khoMay.set('kh_thong_bao', JSON.stringify({ id: 7, bat: true, lan: 0, luc: 0 }));
    await M.guiLaiKhiMo(w);
    const p = goiTb();
    return [p.length === 1 && p[0].pt === 'POST' && p[0].than.cho_phep.don_hang === true && S.hoi === 0, JSON.stringify(p)];
  });
  await thu('A3 guiLaiKhiMo: máy có subscription nhưng KHÔNG có bản ghi của khách đang đăng nhập (khách khác vừa đăng nhập — luuMay đã xoá) → POST cho_phep FALSE (không tự bật tin cho người chưa chọn)', async () => {
    moi(); const M = await tuoi(); const { w } = mayGia({ quyen: 'granted', coSub: true });
    await M.guiLaiKhiMo(w);
    const p = goiTb();
    return [p.length === 1 && p[0].than.cho_phep.don_hang === false && luuTb() && luuTb().id === 7 && luuTb().bat === false, JSON.stringify(p)];
  });
  await thu('A6 guiLaiKhiMo: quyền chưa cấp (default / denied) hoặc không có subscription → 0 lời gọi, 0 lần hỏi quyền', async () => {
    const ra = [];
    for (const cfg of [{ quyen: 'default', coSub: true }, { quyen: 'denied', coSub: true }, { quyen: 'granted', coSub: false }]) {
      moi(); const M = await tuoi(); const { w, S } = mayGia(cfg); khoMay.set('kh_thong_bao', JSON.stringify({ id: 7, bat: true, lan: 0, luc: 0 }));
      await M.guiLaiKhiMo(w); ra.push(goiTb().length + S.hoi);
    }
    return [ra.every((x) => x === 0), JSON.stringify(ra)];
  });
  await thu('A3 huyKhiDangXuat → DELETE /thiet-bi/7 bắt đầu NGAY (còn token khách) + unsubscribe; lỗi mạng bỏ qua (không ném)', async () => {
    moi({ del: { st: 500, o: { error: 'x', code: 'LOI_MAY_CHU' } } }); const M = await tuoi(); const { w, S } = mayGia({ quyen: 'granted', coSub: true });
    khoMay.set('kh_thong_bao', JSON.stringify({ id: 7, bat: true, lan: 0, luc: 0 }));
    M.huyKhiDangXuat(w);
    khoMay.delete('kh_token'); // App xoá token NGAY sau lời gọi (dangXuat) — DELETE phải đã mang token
    await cho(20);
    const d = goiTb();
    return [d.length === 1 && d[0].pt === 'DELETE' && d[0].p === '/thiet-bi/7' && d[0].auth === 'Bearer tok-A' && S.unsub === 1, JSON.stringify(d)];
  });
  await thu('A3 luuMay: kh_thong_bao nằm trong dữ liệu khách — "Đăng xuất" (xoaTatCa) XOÁ; khách khác đăng nhập (doiKhach) XOÁ', async () => {
    const kho = new Map(); const K = { getItem: (x) => (kho.has(x) ? kho.get(x) : null), setItem: (x, v) => kho.set(x, String(v)), removeItem: (x) => kho.delete(x) };
    kho.set('kh_thong_bao', '{"id":7,"bat":true}'); LM.xoaTatCa(() => K);
    const a = kho.has('kh_thong_bao');
    LM.ghiChu('0909123456', () => K); kho.set('kh_thong_bao', '{"id":7,"bat":true}'); LM.doiKhach('0911222333', () => K);
    return [LM.KHOA_THONG_BAO === 'kh_thong_bao' && !a && !kho.has('kh_thong_bao')];
  });

  // ── A5: khung App iPhone ──
  await thu('A5 trong khung App iPhone CŨ (v1 — không có TQDKhung / PushNotifications) → layKhoa "", batNhan / tatNhan / guiLaiKhiMo: 0 lời POST /thiet-bi, 0 lần hỏi quyền; Đăng xuất chỉ DELETE máy đã nhớ (KH-TB-IOS)', async () => {
    moi(); const M = await tuoi(); const { w, S } = mayGia({ quyen: 'granted', coSub: true });
    khoMay.set('kh_thong_bao', JSON.stringify({ id: 7, bat: true, lan: 0, luc: 0 }));
    globalThis.window = { Capacitor: { isNativePlatform: () => true, getPlatform: () => 'ios' } };
    try {
      const kh = await M.layKhoa(); await M.batNhan(KHOA, w); await M.tatNhan(w); await M.guiLaiKhiMo(w); M.huyKhiDangXuat(w); await cho(10);
      return [kh === '' && goiTb().filter((g) => g.pt !== 'DELETE').length === 0 && goiTb().filter((g) => g.pt === 'DELETE').length === 1 && S.hoi === 0 && S.unsub === 0, JSON.stringify(goiTb())];
    } finally { delete globalThis.window; }
  });
  await thu('A5 hoTroDay: thiếu PushManager / serviceWorker / Notification → false; đủ → true', () => {
    const h = can('hoTroDay');
    const a = mayGia().w, b = mayGia({ coPush: false }).w, c = { ...mayGia().w, navigator: { userAgent: '' } }, d = { ...mayGia().w, Notification: undefined };
    delete d.Notification;
    return [h(a) === true && h(b) === false && h(c) === false && h(d) === false];
  });
  await thu('K5 Chế độ sửa (/admin): batNhan không hỏi quyền, không gọi POS', async () => {
    moi(); const M = await tuoi(); const { w, S } = mayGia();
    API.datCheDoSua(true);
    try { await M.batNhan(KHOA, w); return [S.hoi === 0 && goiTb().length === 0]; } finally { API.datCheDoSua(false); }
  });

  // ── A8: khi nào mời ──
  await thu('A8 nenMoi: chỉ khi hỗ trợ + quán bật + quyền "default" + chưa nhận + < 3 lần "Để sau" + ≥ 7 ngày từ lần cuối', () => {
    const nm = can('nenMoi');
    const BAY = Date.UTC(2026, 9, 30, 20, 30);
    const goc = { hoTro: true, quanBat: true, quyen: 'default', dangNhan: false, luu: { lan: 0, luc: 0 }, bay: BAY };
    const BANG = [
      [{}, true], [{ hoTro: false }, false], [{ quanBat: false }, false], [{ quanBat: null }, false], [{ quyen: 'granted' }, false], [{ quyen: 'denied' }, false],
      [{ dangNhan: true }, false], [{ luu: { lan: 1, luc: BAY - 6 * NGAY } }, false], [{ luu: { lan: 1, luc: BAY - 7 * NGAY } }, true], [{ luu: { lan: 2, luc: BAY - 8 * NGAY } }, true],
      [{ luu: { lan: 3, luc: BAY - 30 * NGAY } }, false],
    ];
    const sai = BANG.filter(([d, ra]) => nm({ ...goc, ...d }) !== ra).map(([d]) => JSON.stringify(d));
    return [sai.length === 0 && T.NGAY_HOAN_MOI === 7 && T.SO_LAN_MOI === 3, sai.join(' | ')];
  });
  await thu('A8 deSauMoi: tăng lần, ghi lúc (giữ id / bat)', async () => {
    moi(); const M = await tuoi(); khoMay.set('kh_thong_bao', JSON.stringify({ id: 7, bat: false, lan: 1, luc: 5 }));
    M.deSauMoi(12345);
    const l = luuTb();
    return [l.lan === 2 && l.luc === 12345 && l.id === 7 && l.bat === false, JSON.stringify(l)];
  });
  await thu('A8 docLuu: bản lưu hỏng / sai kiểu → rỗng an toàn (không ném)', async () => {
    moi(); const M = await tuoi();
    const ra = [];
    for (const v of ['{', '"x"', '{"id":"7","bat":"true","lan":-2,"luc":"x"}']) { khoMay.set('kh_thong_bao', v); ra.push(M.docLuu()); }
    return [ra.every((l) => l.id === null && l.bat === false && l.lan === 0 && l.luc === 0), JSON.stringify(ra)];
  });

  // ── A6 tĩnh: hỏi quyền chỉ ở một chỗ ──
  const SRC = [];
  const di = (d) => { for (const t of fs.readdirSync(path.join(GOC, d), { withFileTypes: true })) { const p = path.posix.join(d, t.name); if (t.isDirectory()) di(p); else if (/\.(jsx?|mjs)$/.test(t.name)) SRC.push(p); } };
  di('src');
  const hoiQuyen = SRC.filter((f) => /Notification\s*\.\s*requestPermission\b|\.requestPermission\s*\(/.test(doc(f)));
  k('A6 Notification.requestPermission chỉ có ở src/thongBaoDay.js (không chỗ nào khác tự hỏi quyền)', hoiQuyen.length === 1 && hoiQuyen[0] === 'src/thongBaoDay.js', hoiQuyen.join(','));
  const tb = doc('src/thongBaoDay.js');
  k('A6 batNhan: requestPermission là lời gọi ĐẦU (trước mọi await — còn trong cú chạm của khách, Safari đòi)', /export async function batNhan\([^)]*\) \{(?:(?!await|\n\}|\.then\()[^])*\n  const quyen = await w\.Notification\.requestPermission\(\);/.test(tb));

  // ── nối dây ──
  const app = doc('src/App.jsx'), tk = doc('src/pages/TaiKhoan.jsx'), td = doc('src/pages/TheoDoiDon.jsx'), kk = doc('src/pages/KiemKhop.jsx');
  k('A3 App.jsx: dangXuat gọi huyKhiDangXuat() TRƯỚC xoaToken() (DELETE còn token)', /const dangXuat = \(\) => \{ huyKhiDangXuat\(\); xoaToken\(\);/.test(app));
  k('A3 App.jsx: đã đăng nhập + biết khách (daBiet) → guiLaiKhiMo() một lần mỗi phiên (+ lần nữa khi khách vừa đồng ý Chính sách — KH-MAY-CHUNG)', /useEffect\(\(\) => \{ if \(dangNhap && daBiet\) guiLaiKhiMo\(globalThis, !chuaDongY\); \}, \[dangNhap, daBiet, chuaDongY\]\);/.test(app));
  k('K5 App.jsx: "Để sau" ở màn đồng ý chính sách — thay luật cũ theo chủ quán 11.12 (KH-MAY-CHUNG): gỡ máy nhận tin (goKhiDeSau) rồi thoát như hết phiên, KHÔNG huyKhiDangXuat (giữ đăng ký đẩy + dữ liệu)', /const deSauDongY = \(\) => \{ goKhiDeSau\(\)[^;]*; xoaToken\(\);/.test(app) && !/const deSauDongY = [^\n]*huyKhiDangXuat/.test(app));
  k('A2 TaiKhoan.jsx: dòng <DongThongBao /> ngay sau <DongCaiApp /> (nhóm Cài đặt)', /<DongCaiApp \/>\s*<DongThongBao \/>/.test(tk) && /import \{[^}]*DongThongBao[^}]*\} from '\.\.\/components\/ThongBaoDon\.jsx'/.test(tk));
  k('A8 TheoDoiDon.jsx: thẻ mời CHỈ ở đơn nhận tại quán đã trả (da_tra → câu dài, dang_lam → câu ngắn), không đơn giao / đơn một dòng / đơn quầy (donApp — KH-SUA-TONG-1 T-TB)',
    /\{\(tt === 'da_tra' \|\| tt === 'dang_lam'\) && !motDong && !giao && donApp && <TheMoiThongBao cau=\{tt === 'da_tra' \? 'datXong' : 'dangLam'\} \/>\}/.test(td));
  const mc = (cua) => CAN_TU_POS.find((x) => x.cua === cua);
  k('canTuPos: 3 mục THONG-BAO-1 co:true, token; GET có trường khoa_cong_khai; POST / DELETE truong []', !!mc('GET /thiet-bi/khoa-web') && mc('GET /thiet-bi/khoa-web').co === true && mc('GET /thiet-bi/khoa-web').token === true
    && JSON.stringify(mc('GET /thiet-bi/khoa-web').truong) === '["khoa_cong_khai"]' && ['POST /thiet-bi', 'DELETE /thiet-bi/:id'].every((c) => mc(c) && mc(c).co === true && mc(c).token === true && mc(c).truong.length === 0 && mc(c).viec_pos === 'THONG-BAO-1'));
  k("KiemKhop.jsx: 'GET /thiet-bi/khoa-web': layKhoaWeb; KHÔNG gọi POST / DELETE", kk.includes("'GET /thiet-bi/khoa-web': layKhoaWeb") && /import \{[^}]*layKhoaWeb[^}]*\} from '\.\.\/api\.js'/.test(kk) && !/dangKyThietBi|xoaThietBi/.test(kk));

  // ── A7: danh mục /admin ──
  const KHOA_MOI = { 'hien.tb.tk': 'battat', 'hien.tb.moi': 'battat', 'tb.tk.ten': 'chu', 'tb.tk.loiIch': 'chu', 'tb.tk.chan': 'chu', 'tb.tk.themApp': 'chu', 'tb.loi': 'chu',
    'tb.moi.tieuDe': 'chu', 'tb.moi.datXong': 'chu', 'tb.moi.dangLam': 'chu', 'tb.moi.bat': 'chu', 'tb.moi.deSau': 'chu', 'tb.moi.daBat': 'chu', 'tb.sw.tieuDe': 'chu', 'tb.sw.noiDung': 'chu' };
  const thieu = Object.entries(KHOA_MOI).filter(([x, l]) => !DM[x] || DM[x].loai !== l || DM[x].man !== 'Thông báo đơn hàng').map(([x]) => x);
  k('A7 danh mục: đủ 15 mục tb.* / hien.tb.* đúng loại, nhóm "Thông báo đơn hàng" (đổi tên nhóm theo công tắc — chủ quán 11.12 15:53, KH-THONG-BAO)', thieu.length === 0, thieu.join(','));
  k('A7 chữ mặc định theo phiếu: "Thêm App ra màn hình chính để nhận thông báo", "Bật thông báo", "Để sau", câu mời sau đặt đơn',
    !!DM['tb.tk.themApp'] && DM['tb.tk.themApp'].macDinh === 'Thêm App ra màn hình chính để nhận thông báo' && !!DM['tb.moi.bat'] && DM['tb.moi.bat'].macDinh === 'Bật thông báo'
    && !!DM['tb.moi.deSau'] && DM['tb.moi.deSau'].macDinh === 'Để sau' && !!DM['tb.moi.datXong'] && DM['tb.moi.datXong'].macDinh === 'Đồ uống làm xong, App báo ngay cho bạn — không phải đứng chờ ở quầy.');
  k('A8 câu mời KHÔNG hứa nhắc lịch / Kế hoạch (App web không gửi được khi App đóng)', Object.keys(KHOA_MOI).filter((x) => x.startsWith('tb.')).every((x) => DM[x] && !/nhắc|lịch|kế hoạch/i.test(DM[x].macDinh)));
  k('A7 kiemDanhMuc sạch', ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' | '));
  k('A7 tới được ở /admin: nhóm "Thông báo đơn hàng" gắn ở tuyến taikhoan VÀ theodoi (Chữ của màn này)', MN.nhomCuaTrang('taikhoan').includes('Thông báo đơn hàng') && MN.nhomCuaTrang('theodoi').includes('Thông báo đơn hàng'));
  k('A7 tìm được ở ô Tìm chữ: "thong bao don" ra tb.tk.ten', MN.timChu(IDX.DANH_MUC, 'thong bao don', (m) => m.macDinh).some((m) => m.khoa === 'tb.tk.ten'));
  const comp = doc('src/components/ThongBaoDon.jsx');
  const khoaComp = Object.keys(KHOA_MOI).filter((x) => !x.startsWith('tb.sw.') && !comp.includes(`'${x}'`) && !comp.includes(`"${x}"`));
  k('A7 mọi khoá giao diện mới được dùng trong ThongBaoDon.jsx (Chu / ndDau / ndHien) — tb.sw.* dùng ở thongBaoDay.js', khoaComp.length === 0 && /'tb\.sw\.tieuDe'/.test(tb) && /'tb\.sw\.noiDung'/.test(tb), khoaComp.join(','));

  // ── A4: public/sw.js ──
  await thuSW();

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw, ND);
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

// ── sw.js trong vm: self giả có registration.showNotification, clients, kho đệm Map ──
const MIEN = 'https://tuquyduong.com';
function napSW() {
  const S = { tin: [], mo: [], focus: 0, dieu: [], dong: 0, cuaSo: [], navLoi: false };
  const kho = new Map();
  const khoGia = { put: async (x, r) => { kho.set(typeof x === 'string' ? x : new URL(x.url).pathname, r); }, match: async (x) => kho.get(typeof x === 'string' ? x : new URL(x.url).pathname), keys: async () => [], delete: async () => true };
  const nghe = {};
  const self = {
    location: { origin: MIEN }, addEventListener: (ten, f) => { (nghe[ten] = nghe[ten] || []).push(f); }, skipWaiting: () => {},
    registration: { showNotification: async (t, o) => { S.tin.push({ t, o }); } },
    clients: {
      claim: () => {}, openWindow: async (u) => { S.mo.push(u); return null; },
      matchAll: async () => S.cuaSo.map((url) => ({ url, focus: async () => { S.focus++; }, navigate: async (u) => { if (S.navLoi) throw new TypeError('khong dieu khien'); S.dieu.push(u); } })),
    },
  };
  const caches = { open: async () => khoGia, match: (x) => khoGia.match(x), keys: async () => [], delete: async () => true };
  const ctx = vm.createContext({ self, caches, fetch: () => new Promise(() => {}), Response, URL, setTimeout, clearTimeout, Promise, JSON });
  vm.runInContext(fs.readFileSync(path.join(GOC, 'public/sw.js'), 'utf8'), ctx, { filename: 'sw.js' });
  const phat = async (ten, e) => { const cho_ = []; (nghe[ten] || []).forEach((f) => f({ waitUntil: (p) => cho_.push(p), ...e })); await Promise.all(cho_); };
  return { S, phat, nghe };
}
const duLieu = (o) => ({ json: () => (typeof o === 'string' ? JSON.parse(o) : o), text: () => (typeof o === 'string' ? o : JSON.stringify(o)) });

async function thuSW() {
  const ND = await import(pathToFileURL(path.join(GOC, 'src/noiDung/nd.js')).href);
  const TIN = { tieu_de: 'Đơn đã sẵn sàng', noi_dung: 'Đơn 0042 đã xong, mời bạn đến quầy nhận', loai: 'don_san_sang', ma_don: 'TQD42' };
  await thu('A4 sw.js: push JSON đúng → showNotification(tieu_de, { body: noi_dung, icon, tag: ma_don, data.ma_don })', async () => {
    const { S, phat } = napSW();
    await phat('push', { data: duLieu(TIN) });
    const x = S.tin[0];
    return [S.tin.length === 1 && x.t === TIN.tieu_de && x.o.body === TIN.noi_dung && x.o.data.ma_don === 'TQD42' && x.o.tag === 'TQD42' && /^\/anh\/.+\.png$/.test(x.o.icon), JSON.stringify(S.tin)];
  });
  await thu('A4 sw.js: JSON hỏng / không dữ liệu → tin MẶC ĐỊNH (= chữ mặc định tb.sw.* của danh mục), KHÔNG mã đơn, không ném', async () => {
    const { S, phat } = napSW();
    await phat('push', { data: duLieu('{hỏng') }); await phat('push', { data: null });
    const t = ND.nd('tb.sw.tieuDe'), n = ND.nd('tb.sw.noiDung');
    return [S.tin.length === 2 && S.tin.every((x) => x.t === t && x.o.body === n && !x.o.data.ma_don && !x.o.tag), JSON.stringify(S.tin)];
  });
  await thu('A4 sw.js: thiếu tiêu đề → tiêu đề mặc định; ma_don lạ ("../x", số) → không mã', async () => {
    const { S, phat } = napSW();
    await phat('push', { data: duLieu({ noi_dung: 'abc', ma_don: 'TQD9' }) }); await phat('push', { data: duLieu({ ...TIN, ma_don: '../x' }) }); await phat('push', { data: duLieu({ ...TIN, ma_don: 42 }) });
    return [S.tin.length === 3 && S.tin[0].t === ND.nd('tb.sw.tieuDe') && S.tin[0].o.data.ma_don === 'TQD9' && !S.tin[1].o.data.ma_don && !S.tin[2].o.data.ma_don, JSON.stringify(S.tin)];
  });
  await thu('A4 sw.js: trang gửi chữ tin mặc định (message chuTin) → JSON hỏng dùng chữ đó; message sai dạng bị bỏ qua', async () => {
    const { S, phat } = napSW();
    await phat('message', { data: { loai: 'chuTin', tieuDe: 'Quán Tứ Quý', noiDung: 'Mời bạn xem đơn' }, ports: [] });
    await phat('message', { data: { loai: 'chuTin', tieuDe: 42 }, ports: [] });
    await phat('push', { data: duLieu('{hỏng') });
    return [S.tin.length === 1 && S.tin[0].t === 'Quán Tứ Quý' && S.tin[0].o.body === 'Mời bạn xem đơn', JSON.stringify(S.tin)];
  });
  await thu('A4 sw.js: chạm tin → đóng tin, không có cửa sổ App → openWindow(<miền>/don/TQD42)', async () => {
    const { S, phat } = napSW();
    await phat('notificationclick', { notification: { data: { ma_don: 'TQD42' }, close: () => { S.dong++; } } });
    return [S.dong === 1 && S.mo.length === 1 && S.mo[0] === `${MIEN}/don/TQD42`, JSON.stringify(S)];
  });
  await thu('A4 sw.js: đang có cửa sổ App → focus + chuyển tới /don/TQD42 (không mở cửa sổ thứ hai)', async () => {
    const { S, phat } = napSW(); S.cuaSo.push(`${MIEN}/menu`, 'https://khac.example/x');
    await phat('notificationclick', { notification: { data: { ma_don: 'TQD42' }, close: () => { S.dong++; } } });
    return [S.focus === 1 && S.dieu.length === 1 && S.dieu[0] === `${MIEN}/don/TQD42` && S.mo.length === 0, JSON.stringify(S)];
  });
  await thu('A4 sw.js: cửa sổ không chuyển được (navigate lỗi) → mở cửa sổ mới đúng đường', async () => {
    const { S, phat } = napSW(); S.cuaSo.push(`${MIEN}/menu`); S.navLoi = true;
    await phat('notificationclick', { notification: { data: { ma_don: 'TQD42' }, close: () => {} } });
    return [S.mo.length === 1 && S.mo[0] === `${MIEN}/don/TQD42`];
  });
  await thu('A4 sw.js: tin không mã / mã lạ → mở /trangchu (không ghép đường lạ)', async () => {
    const { S, phat } = napSW();
    await phat('notificationclick', { notification: { data: {}, close: () => {} } });
    await phat('notificationclick', { notification: { data: { ma_don: '//evil.example' }, close: () => {} } });
    await phat('notificationclick', { notification: { close: () => {} } });
    return [S.mo.length === 3 && S.mo.every((u) => u === `${MIEN}/trangchu`), JSON.stringify(S.mo)];
  });
  await thu('A4 sw.js: tin "kiemBan" cũ vẫn trả lời (không bị nhánh chuTin chặn)', async () => {
    const { nghe } = napSW();
    return [(nghe.message || []).length >= 1 && (nghe.push || []).length === 1 && (nghe.notificationclick || []).length === 1];
  });
}

// ── Phần 2: Chromium ──
// Trình duyệt giả trong trang (addInitScript): Notification (quyền + đếm lần hỏi), service worker + PushManager. Quyền / subscription giữ qua tải lại (localStorage "__tb_*").
function dayGia(cfg) {
  const L = localStorage;
  if (!sessionStorage.getItem('tb_gieo')) {
    sessionStorage.setItem('tb_gieo', '1');
    if (cfg.quyen) L.setItem('__tb_quyen', cfg.quyen);
    if (cfg.sub) L.setItem('__tb_sub', '1');
  }
  const S = window.__tb = { hoi: 0, subscribe: 0, unsub: 0, tin: [] };
  const quyen = () => L.getItem('__tb_quyen') || 'default';
  const taoSub = () => ({ endpoint: cfg.endpoint, options: { applicationServerKey: null }, toJSON: () => ({ endpoint: cfg.endpoint, expirationTime: null, keys: { p256dh: cfg.p256, auth: cfg.auth } }),
    unsubscribe: () => { S.unsub++; L.removeItem('__tb_sub'); return Promise.resolve(true); } });
  const dk = { pushManager: { getSubscription: () => Promise.resolve(L.getItem('__tb_sub') ? taoSub() : null), subscribe: () => { S.subscribe++; L.setItem('__tb_sub', '1'); return Promise.resolve(taoSub()); } },
    active: { postMessage: (m) => S.tin.push(m) } };
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { controller: null, ready: Promise.resolve(dk), getRegistration: () => Promise.resolve(dk), register: () => Promise.resolve(dk), getRegistrations: () => Promise.resolve([]), addEventListener() {} } });
  if (cfg.push === false) { try { delete window.PushManager; } catch { /* không có */ } } else window.PushManager = function PushManager() {};
  Object.defineProperty(window, 'Notification', { configurable: true, writable: true, value: { get permission() { return quyen(); }, requestPermission: () => { S.hoi++; const q = cfg.sauHoi || 'granted'; L.setItem('__tb_quyen', q); return Promise.resolve(q); } } });
}
function capGia() {
  const P = () => Promise.resolve({});
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: {
    TQDKhung: { thongTin: P, goiSanSang: P },
    LocalNotifications: { checkPermissions: () => Promise.resolve({ display: 'granted' }), requestPermissions: () => Promise.resolve({ display: 'granted' }), getPending: () => Promise.resolve({ notifications: [] }), cancel: P, schedule: P, addListener: () => Promise.resolve({ remove() {} }) },
    AppLauncher: { openUrl: P }, App: { addListener: () => Promise.resolve({ remove() {} }) },
  } };
}

async function trinhDuyet(pw, ND) {
  const { dungMay } = require('./thu_KHMUA1b.js');
  const { may, mo, chu, doi, doiChu, chup, tranNgang } = await dungMay(pw, k);
  const CFG = { endpoint: ENDPOINT, p256: P256, auth: AUTH };
  // POS giả cho /thiet-bi (đăng ký SAU máy giả → chạy TRƯỚC nó) + đơn giao TQD99 (cửa /don/TQD99 riêng).
  async function giaPos(ctx, st = {}) {
    const P = { khoa: 0, post: [], del: [], auth: [] };
    await ctx.route((u) => u.pathname.startsWith('/api/kh/thiet-bi'), (r) => {
      const req = r.request(), p = new URL(req.url()).pathname.slice('/api/kh'.length), tra = (x) => r.fulfill({ status: x.st, contentType: 'application/json', body: JSON.stringify(x.o) });
      P.auth.push(req.headers().authorization || '');
      if (p === '/thiet-bi/khoa-web') { P.khoa++; return tra(st.khoa || { st: 200, o: { success: true, khoa_cong_khai: KHOA } }); }
      if (p === '/thiet-bi' && req.method() === 'POST') { P.post.push(JSON.parse(req.postData() || '{}')); return tra({ st: 200, o: { success: true, id: 7 } }); }
      if (req.method() === 'DELETE') { P.del.push(p); return tra({ st: 200, o: { success: true, da_xoa: true } }); }
      return tra({ st: 404, o: { error: 'Không tìm thấy', code: 'KHONG_TIM_THAY' } });
    });
    await ctx.route((u) => u.pathname === '/api/kh/don/TQD99', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ success: true, don: {
      ma: 'TQD99', ngay: '2026-10-30T20:31:00', tong: 75000, da_tra: 75000, tien_trinh: 'da_tra', qr: null, tien_ve_cho_doi_soat: false,
      mon: [{ ma: 'TLB', ten: 'Trà Lục Bảo', so_luong: 1, don_gia: 60000, thanh_tien: 60000 }], giao: { trang_thai: 'dang_tim_tai_xe', dia_chi: '1 Lê Lợi', phi: 15000 } } }) }));
    return P;
  }
  const DON = (tt) => new Map([['TQD42', { ma: 'TQD42', tong: 60000, tt, qr: tt === 'cho_tra' ? { chuoi: '0002010102', het_han: '2026-10-30T20:40:00' } : null, giu: 0 }]]);
  const CA = [];
  const them = (ten, opt, f) => { if (!process.env.CHI_CA || ten.includes(process.env.CHI_CA)) CA.push(() => may(ten, opt, f)); };
  const dong = (t) => t.locator('#account .tb-dong');
  const congTac = (t) => t.locator('#account .tb-dong .switch');
  const the = (t) => t.locator('#tracking .tb-moi');
  const tb = (t) => t.evaluate(() => window.__tb || {});
  const vaoTk = async (t) => { await mo(t, '/taikhoan'); await doiChu(t, '#account', /Linh/); await t.waitForTimeout(400); };
  const vaoDon = async (t, ma = 'TQD42') => { await mo(t, `/don/${ma}`); await doiChu(t, '#tracking', /Số đơn|Đang|Đơn/); await t.waitForTimeout(500); };
  const luu = (t) => t.evaluate(() => { try { return JSON.parse(localStorage.getItem('kh_thong_bao')); } catch { return null; } });

  them('trang-chu-khong-hoi', { gio: [] }, async ({ t, ctx }) => {
    await ctx.addInitScript(dayGia, CFG); const P = await giaPos(ctx);
    await mo(t, '/trangchu'); await t.waitForTimeout(900);
    k('A6 mở App (Trang chủ, đã đăng nhập, chưa bật) → 0 lần hỏi quyền, 0 POST / DELETE /thiet-bi', (await tb(t)).hoi === 0 && P.post.length === 0 && P.del.length === 0, JSON.stringify(await tb(t)));
  });
  them('tk-404', { gio: [] }, async ({ t, ctx }) => {
    await ctx.addInitScript(dayGia, CFG); const P = await giaPos(ctx, { khoa: { st: 404, o: { error: 'Không tìm thấy', code: 'KHONG_TIM_THAY' } } });
    await vaoTk(t);
    k('A1 POS tắt công tắc (404) → Tài khoản KHÔNG có dòng thông báo, không chữ lỗi; đúng 1 GET khoa-web, 0 POST', (await dong(t).count()) === 0 && !/Thông báo đơn|Không tìm thấy/.test(await chu(t, '#account')) && P.khoa === 1 && P.post.length === 0, `${P.khoa}`);
    k('A6 Tài khoản (404) → 0 lần hỏi quyền', (await tb(t)).hoi === 0);
  });
  them('tk-null', { gio: [] }, async ({ t, ctx }) => {
    await ctx.addInitScript(dayGia, CFG); const P = await giaPos(ctx, { khoa: { st: 200, o: { success: true, khoa_cong_khai: null } } });
    await vaoTk(t);
    k('A1 khoa_cong_khai null → không có dòng; 1 GET', (await dong(t).count()) === 0 && P.khoa === 1);
  });
  for (const rong of [360, 390, 430]) {
    them(`tk-bat-${rong}`, { rong, gio: [] }, async ({ t, ctx }) => {
      await ctx.addInitScript(dayGia, CFG); const P = await giaPos(ctx);
      await vaoTk(t);
      k(`A2 [${rong}] quán bật → dòng "Thông báo đơn hàng" (KH-THONG-BAO: hai công tắc, chủ quán đặt tên 11.12 15:53) + công tắc TẮT; chưa chạm thì 0 lần hỏi quyền (A6)`, (await dong(t).count()) === 1 && /Thông báo đơn hàng/.test(await chu(t, '#account .tb-dong'))
        && (await congTac(t).getAttribute('aria-checked')) === 'false' && (await tb(t)).hoi === 0 && P.post.length === 0);
      k(`A7 [${rong}] dòng gắn data-nd (tên + câu lợi ích)`, (await t.locator('#account .tb-dong [data-nd="tb.tk.ten"]').count()) >= 1 && (await t.locator('#account .tb-dong [data-nd="tb.tk.loiIch"]').count()) === 1);
      k(`[${rong}] Tài khoản không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `tk-tat_${rong}`);
      await congTac(t).click();
      k(`A2 [${rong}] chạm công tắc → hỏi quyền 1 lần → ĐÚNG 1 POST webpush (endpoint + keys, don_hang true, ten_may ≤ 40) → công tắc BẬT`,
        await doi(t, async () => (await congTac(t).getAttribute('aria-checked')) === 'true') && (await tb(t)).hoi === 1 && P.post.length === 1 && P.post[0].loai === 'webpush'
        && P.post[0].subscription.endpoint === ENDPOINT && P.post[0].subscription.keys.p256dh === P256 && P.post[0].subscription.keys.auth === AUTH && P.post[0].cho_phep.don_hang === true
        && typeof P.post[0].ten_may === 'string' && P.post[0].ten_may.length <= 40 && P.auth.every((a) => a === 'Bearer tok-A'), JSON.stringify(P.post));
      await t.locator('#account .tb-dong').scrollIntoViewIfNeeded();
      await chup(t, `tk-bat_${rong}`);
      if (rong !== 390) return;
      await congTac(t).click();
      k('A3 chạm lần nữa → POST cho_phep false, công tắc TẮT, không hỏi quyền nữa', await doi(t, async () => (await congTac(t).getAttribute('aria-checked')) === 'false') && P.post.length === 2 && P.post[1].cho_phep.don_hang === false && (await tb(t)).hoi === 1);
      await congTac(t).click();
      await doi(t, async () => (await congTac(t).getAttribute('aria-checked')) === 'true');
      const truoc = P.post.length;
      await t.reload(); await t.waitForSelector('.phone'); await doiChu(t, '#account', /Linh/); await t.waitForTimeout(900);
      k('A3 mở lại App (tải lại) → POST lại ĐÚNG 1 lần (cho_phep true), không hỏi quyền; công tắc vẫn BẬT', P.post.length === truoc + 1 && P.post[truoc].cho_phep.don_hang === true && (await tb(t)).hoi === 0
        && (await congTac(t).getAttribute('aria-checked')) === 'true', `${truoc}→${P.post.length}`);
      const truocDel = P.del.length;
      await t.locator('#account .acc-out', { hasText: 'Đăng xuất' }).click();
      k('A3 Đăng xuất → DELETE /thiet-bi/7 (mang token khách) + gỡ đăng ký đẩy + khoá kh_thong_bao bị xoá', await doi(t, async () => P.del.length === truocDel + 1) && P.del[truocDel] === '/thiet-bi/7'
        && P.auth[P.auth.length - 1] === 'Bearer tok-A' && (await doi(t, async () => (await tb(t)).unsub === 1)) && (await luu(t)) === null, JSON.stringify(P.del));
    });
  }
  them('tk-chan', { gio: [] }, async ({ t, ctx }) => {
    await ctx.addInitScript(dayGia, { ...CFG, quyen: 'denied' }); const P = await giaPos(ctx);
    await vaoTk(t);
    k('A2 quyền đã bị chặn → dòng hiện câu hướng dẫn mở cài đặt trình duyệt, công tắc tắt', (await dong(t).count()) === 1 && (await t.locator('#account .tb-dong [data-nd="tb.tk.chan"]').count()) === 1 && (await congTac(t).getAttribute('aria-checked')) === 'false');
    await congTac(t).click({ force: true }); await t.waitForTimeout(400); // aria-disabled: Playwright không tự bấm
    k('A2 quyền bị chặn → chạm công tắc KHÔNG hỏi lại, KHÔNG POST', (await tb(t)).hoi === 0 && P.post.length === 0);
    await chup(t, 'tk-chan_390');
  });
  them('tk-khong-push', { gio: [] }, async ({ t, ctx }) => {
    await ctx.addInitScript(dayGia, { ...CFG, push: false }); const P = await giaPos(ctx);
    await vaoTk(t);
    k('A5 trình duyệt không PushManager (iPhone Safari chưa thêm App) → một dòng "Thêm App ra màn hình chính để nhận thông báo", KHÔNG công tắc, 0 POST', (await dong(t).count()) === 1
      && /Thêm App ra màn hình chính để nhận thông báo/.test(await chu(t, '#account .tb-dong')) && (await congTac(t).count()) === 0 && P.post.length === 0);
    await chup(t, 'tk-them-app_390');
  });
  them('iphone', { gio: [], S0: { don: DON('da_tra') } }, async ({ t, ctx }) => {
    await ctx.addInitScript(dayGia, { ...CFG, quyen: 'granted', sub: true }); await ctx.addInitScript(capGia); const P = await giaPos(ctx);
    await t.addInitScript(() => localStorage.setItem('kh_thong_bao', JSON.stringify({ id: 7, bat: true, lan: 0, luc: 0 })));
    await vaoTk(t);
    const coDong = await dong(t).count();
    await vaoDon(t);
    k('A5 trong khung App iPhone → Tài khoản không có dòng, Theo dõi đơn không có thẻ mời, 0 lời gọi /thiet-bi (kể cả mở App), 0 lần hỏi quyền', coDong === 0 && (await the(t).count()) === 0 && P.khoa === 0 && P.post.length === 0 && P.del.length === 0 && (await tb(t)).hoi === 0, JSON.stringify(P));
  });

  // ── A8: thẻ mời ở Theo dõi đơn ──
  for (const rong of [360, 390, 430]) {
    them(`moi-${rong}`, { rong, gio: [], S0: { don: DON('da_tra') } }, async ({ t, ctx }) => {
      await ctx.addInitScript(dayGia, CFG); const P = await giaPos(ctx);
      await vaoDon(t);
      k(`A8 [${rong}] đơn nhận tại quán vừa đặt (da_tra) → thẻ mời câu dài + "Bật thông báo" + "Để sau"; chưa bấm → 0 lần hỏi quyền`, (await the(t).count()) === 1
        && (await chu(t, '#tracking .tb-moi')).includes(ND.nd('tb.moi.datXong')) && /Bật thông báo/.test(await chu(t, '#tracking .tb-moi')) && /Để sau/.test(await chu(t, '#tracking .tb-moi')) && (await tb(t)).hoi === 0 && P.post.length === 0);
      k(`A7 [${rong}] thẻ mời gắn data-nd (tiêu đề, câu, hai nút)`, ['tb.moi.tieuDe', 'tb.moi.datXong', 'tb.moi.bat', 'tb.moi.deSau'].every(Boolean) && (await t.locator('#tracking .tb-moi [data-nd="tb.moi.bat"]').count()) === 1 && (await t.locator('#tracking .tb-moi [data-nd="tb.moi.deSau"]').count()) === 1 && (await t.locator('#tracking .tb-moi [data-nd="tb.moi.datXong"]').count()) === 1);
      k(`[${rong}] Theo dõi đơn có thẻ mời không tràn ngang`, !(await tranNgang(t)));
      await the(t).scrollIntoViewIfNeeded();
      await chup(t, `moi_${rong}`);
    });
  }
  them('moi-bat', { gio: [], S0: { don: DON('da_tra') } }, async ({ t, ctx }) => {
    await ctx.addInitScript(dayGia, CFG); const P = await giaPos(ctx);
    await vaoDon(t);
    await t.locator('#tracking .tb-moi button', { hasText: 'Bật thông báo' }).click();
    k('A8 bấm "Bật thông báo" → hỏi quyền 1 lần → 1 POST true → thẻ đổi thành "Đã bật…"', await doi(t, async () => (await t.locator('#tracking .tb-moi [data-nd="tb.moi.daBat"]').count()) === 1) && (await tb(t)).hoi === 1 && P.post.length === 1 && P.post[0].cho_phep.don_hang === true);
    await chup(t, 'moi-da-bat_390');
    await t.reload(); await t.waitForSelector('.phone'); await doiChu(t, '#tracking', /Số đơn/); await t.waitForTimeout(700);
    k('A8 đã bật → mở lại đơn KHÔNG còn thẻ mời', (await the(t).count()) === 0);
  });
  them('moi-de-sau', { gio: [], S0: { don: DON('da_tra') } }, async ({ t, ctx }) => {
    await ctx.addInitScript(dayGia, CFG); await giaPos(ctx);
    await vaoDon(t);
    await t.locator('#tracking .tb-moi button', { hasText: 'Để sau' }).click();
    await t.waitForTimeout(300);
    const l1 = await luu(t);
    k('A8 "Để sau" → thẻ ẩn ngay, nhớ lần 1 + lúc; không hỏi quyền', (await the(t).count()) === 0 && !!l1 && l1.lan === 1 && l1.luc > 0 && (await tb(t)).hoi === 0, JSON.stringify(l1));
    const lui = async (ngay, lan) => { await t.evaluate(({ ngay, lan, NGAY }) => { const l = JSON.parse(localStorage.getItem('kh_thong_bao')); l.luc -= ngay * NGAY; if (lan) l.lan = lan; localStorage.setItem('kh_thong_bao', JSON.stringify(l)); }, { ngay, lan, NGAY }); await t.reload(); await t.waitForSelector('.phone'); await doiChu(t, '#tracking', /Số đơn/); await t.waitForTimeout(700); };
    await lui(0);
    k('A8 mở lại ngay → KHÔNG hiện (chưa đủ 7 ngày)', (await the(t).count()) === 0);
    await lui(6);
    k('A8 6 ngày sau → vẫn KHÔNG hiện', (await the(t).count()) === 0);
    await lui(2);
    k('A8 8 ngày sau → hiện lại', (await the(t).count()) === 1);
    await lui(8, 3);
    k('A8 đã "Để sau" 3 lần → thôi mời (kể cả quá 7 ngày)', (await the(t).count()) === 0);
  });
  them('moi-dang-lam', { gio: [], S0: { don: DON('dang_lam') } }, async ({ t, ctx }) => {
    await ctx.addInitScript(dayGia, CFG); await giaPos(ctx);
    await vaoDon(t);
    k('A8 đơn đang làm (mở lại) → thẻ mời câu NGẮN', (await the(t).count()) === 1 && (await chu(t, '#tracking .tb-moi')).includes(ND.nd('tb.moi.dangLam')) && !(await chu(t, '#tracking .tb-moi')).includes(ND.nd('tb.moi.datXong')));
  });
  them('moi-khong', { gio: [], S0: { don: DON('cho_tra') } }, async ({ t, ctx }) => {
    await ctx.addInitScript(dayGia, CFG); const P = await giaPos(ctx);
    await vaoDon(t);
    k('K5 đơn chờ trả QR (khách đang trả tiền) → KHÔNG thẻ mời', (await the(t).count()) === 0);
    await vaoDon(t, 'TQD99');
    k('A8 đơn GIAO tận nơi → KHÔNG thẻ mời', (await the(t).count()) === 0 && /TQD99|0099|Lê Lợi|tài xế/i.test(await chu(t, '#tracking')), (await chu(t, '#tracking')).slice(0, 160));
    k('A8 không có thẻ thì không hỏi quyền, không POST', (await tb(t)).hoi === 0 && P.post.length === 0);
  });
  them('moi-da-nhan', { gio: [], S0: { don: DON('da_tra') } }, async ({ t, ctx }) => {
    await ctx.addInitScript(dayGia, { ...CFG, quyen: 'granted', sub: true }); const P = await giaPos(ctx);
    await t.addInitScript(() => { if (!sessionStorage.getItem('tb_luu')) { sessionStorage.setItem('tb_luu', '1'); localStorage.setItem('kh_thong_bao', JSON.stringify({ id: 7, bat: true, lan: 0, luc: 0 })); } });
    await vaoDon(t);
    k('A8 khách đã bật thông báo → KHÔNG thẻ mời', (await the(t).count()) === 0 && P.post.length <= 1);
  });
  them('moi-khong-ho-tro', { gio: [], S0: { don: DON('da_tra') } }, async ({ t, ctx }) => {
    await ctx.addInitScript(dayGia, { ...CFG, push: false }); const P = await giaPos(ctx);
    await vaoDon(t);
    k('A8 trình duyệt không hỗ trợ Web Push → KHÔNG thẻ mời, không hỏi POS khoá', (await the(t).count()) === 0 && P.khoa === 0);
  });

  for (const c of CA) await c();
}
