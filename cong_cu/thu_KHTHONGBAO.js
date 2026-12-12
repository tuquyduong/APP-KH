#!/usr/bin/env node
// THỬ KH-THONG-BAO (bước 1–2 của POS THONG-BAO-KM-1, hợp đồng /api/kh v49 — thiet_ke/HOP_DONG_API_KH.md "Ghi chú v49", chép ở KH-HD-52):
// hai công tắc "Đơn hàng" / "Ưu đãi & tin mới" (cho_phep { don_hang, uu_dai } + nen_tang), hộp tin 🔔 (/thong-bao, /thong-bao/chung, /cham), mở theo `mo`,
// chạm tin đẩy (sw.js + App iPhone hàm 10) → `/trangchu?mo=&tin=`.
// Phần 1–5 chạy ở mọi nơi (fetch / localStorage / Capacitor / sw GIẢ). Phần 6 = App thật trong Chromium + POS giả (viec/KH-THU-TONG-1/pos_gia.js) —
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → BỎ QUA (không tính hỏng). Ảnh: LUU_ANH_DIR=<thư mục>. Chạy: node cong_cu/thu_KHTHONGBAO.js → "n đạt · m hỏng".
'use strict';
// Trạng thái chính sách App đang dùng (KH-CS-2-BAT 19:30 12.12: bản 1 → 2, Điều kiện giao dịch chung bật) — ca trình duyệt theo tệp, không ghi cứng trạng thái tắt.
const CS_TT = (() => { try { return require('fs').readFileSync(require('path').join(__dirname, '../src/chinhSach.js'), 'utf8'); } catch { return ''; } })();
const PB = Number((/export const PHIEN_BAN_CHINH_SACH = (\d+);/.exec(CS_TT) || [])[1]) || 1;
const BAT_DK = /export const BAT_DIEU_KIEN = true;/.test(CS_TT);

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
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const thu = async (ten, f) => { try { const [dung, them] = [].concat(await f()); k(ten, dung, them); } catch (e) { k(ten, false, String(e && e.stack).split('\n').slice(0, 2).join(' ')); } };
const cho = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (x) => JSON.stringify(x);
const TOKEN_APNS = 'AB'.repeat(32);

// ── localStorage + fetch (POS giả nhỏ) ──
const khoMay = new Map();
globalThis.localStorage = { getItem: (x) => (khoMay.has(x) ? khoMay.get(x) : null), setItem: (x, v) => khoMay.set(x, String(v)), removeItem: (x) => khoMay.delete(x) };
const GOI = [];
const POS = { hop: 200, tin: [], chung: [] }; // hop: mã trả của 3 cửa hộp tin (404 = quán tắt; 0 = mất mạng)
globalThis.fetch = async (url, o) => {
  const p = String(url).replace(/^.*\/api\/kh/, '');
  GOI.push({ pt: o.method, p, than: o.body ? JSON.parse(o.body) : null, auth: (o.headers && o.headers.Authorization) || '' });
  if (p.startsWith('/thong-bao')) {
    if (POS.hop === 0) throw new TypeError('mất mạng');
    if (POS.hop !== 200) return { ok: false, status: POS.hop, json: async () => ({ error: 'x', code: POS.hop === 404 ? 'KHONG_TIM_THAY' : 'QUA_NHIEU_LAN' }) };
    const x = p === '/thong-bao' ? { data: POS.tin } : p === '/thong-bao/chung' ? { data: POS.chung } : {};
    return { ok: true, status: 200, json: async () => x };
  }
  const x = p === '/thiet-bi/khoa-web' ? { khoa_cong_khai: null } : o.method === 'DELETE' ? { da_xoa: true } : { id: 7 };
  return { ok: true, status: 200, json: async () => x };
};
const goi = (re) => GOI.filter((g) => re.test(g.p));

// ── Capacitor giả (khung v2) — rút gọn từ thu_KHMAYCHUNG.js ──
function capGia() {
  const S = { nhan: 'granted' }, nghe = {};
  const ph = (v) => () => Promise.resolve(typeof v === 'function' ? v() : v);
  const P = {
    TQDKhung: { thongTin: ph({ cau_noi: 2, phien_ban_app: '1.1.0', ma_goi_web: 'abc' }), goiSanSang: ph({}), moCaiDat: ph({ da_mo: true }) },
    LocalNotifications: { checkPermissions: ph({ display: 'granted' }), addListener: () => Promise.resolve({ remove() {} }) },
    App: { addListener: () => Promise.resolve({ remove() {} }) },
    PushNotifications: {
      checkPermissions: ph(() => ({ receive: S.nhan })), requestPermissions: ph(() => { S.nhan = 'granted'; return { receive: 'granted' }; }),
      register: () => { setTimeout(() => (nghe.registration || []).forEach((f) => f({ value: TOKEN_APNS })), 5); return Promise.resolve(); },
      addListener: (ev, cb) => { (nghe[ev] = nghe[ev] || []).push(cb); return Promise.resolve({ remove() {} }); },
    },
  };
  return { cap: { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: P }, S, nghe };
}

// ── sw.js trong vm (khuôn của thu_KHTBWEB.js) ──
const MIEN = 'https://tuquyduong.com';
function napSW() {
  const S = { tin: [], mo: [] };
  const kho = new Map();
  const khoGia = { put: async (x, r) => { kho.set(String(x), r); }, match: async (x) => kho.get(String(x)), keys: async () => [], delete: async () => true };
  const nghe = {};
  const self = {
    location: { origin: MIEN }, addEventListener: (ten, f) => { (nghe[ten] = nghe[ten] || []).push(f); }, skipWaiting: () => {},
    registration: { showNotification: async (t, o) => { S.tin.push({ t, o }); } },
    clients: { claim: () => {}, openWindow: async (u) => { S.mo.push(u); return null; }, matchAll: async () => [] },
  };
  const caches = { open: async () => khoGia, match: (x) => khoGia.match(x), keys: async () => [], delete: async () => true };
  vm.runInContext(docTho('public/sw.js'), vm.createContext({ self, caches, fetch: () => new Promise(() => {}), Response, URL, URLSearchParams, setTimeout, clearTimeout, Promise, JSON }), { filename: 'sw.js' });
  const phat = async (ten, e) => { const c = []; (nghe[ten] || []).forEach((f) => f({ waitUntil: (p) => c.push(p), ...e })); await Promise.all(c); };
  return { S, phat };
}
const duLieu = (o) => ({ json: () => o });

const TIN = (id, luc, them = {}) => ({ id, nhom: 'uu_dai', tieu_de: `Tin ${id}`, noi_dung: `Nội dung ${id}`, luc, het_han: null, mo: 'menu', ...them });
const BAY = '2026-12-09 10:30:00';

(async () => {
  console.log('Phần 1 — moTin.js (thuần)');
  const M = await nap('src/moTin.js');
  k('A4 dichCuaMo: 8 chỗ mở của hợp đồng v49 (trang_chu · menu · vi · uu_dai · gio_vang · mon: · ct: · don:) + ma: (v53, KH-SAN-SALE)',
    J(['trang_chu', 'menu', 'vi', 'uu_dai', 'gio_vang', 'mon:tea_12', 'ct:sinh_nhat', 'don:A123', 'ma:SALE10'].map(M.dichCuaMo))
    === J([{ trang: 'trangchu' }, { trang: 'menu' }, { trang: 'vi' }, { trang: 'uudai' }, { gioVang: true }, { mon: 'tea_12' }, { ct: 'sinh_nhat' }, { don: 'A123' }, { ma: 'SALE10' }]));
  const la = ['', 'abc', 'mon:', 'mon:../x', 'ma:', 'https://x.com', '/uudai', 'menu:x', 'don:a/b', null, 42, 'mon:' + 'x'.repeat(65), 'constructor', '__proto__', 'toString', 'hasOwnProperty'];
  k('A4 mã trong `mo` dài tới 64 ký tự (= MA_MO_TOI_DA của POS) vẫn hợp lệ; 65 → lạ', J(M.dichCuaMo('mon:' + 'a'.repeat(64))) === J({ mon: 'a'.repeat(64) }) && M.MA_TOI_DA === 64 && M.idTin('9'.repeat(64)) === '9'.repeat(64));
  k('A4 `mo` lạ / mã sai dạng / tên thuộc tính của Object → Trang chủ', la.every((x) => J(M.dichCuaMo(x)) === J({ trang: 'trangchu', la: true })), J(la.map(M.dichCuaMo)));
  k('A5 duongTinDay → docTinDay khứ hồi; ?mo= lạ → đọc thành trang_chu (vẫn xoá địa chỉ + /cham — soát vòng 1); không có ?mo → null; tin id sai dạng bỏ', M.duongTinDay('mon:tea_12', '12') === '/trangchu?mo=mon%3Atea_12&tin=12'
    && J(M.docTinDay('?mo=mon%3Atea_12&tin=12')) === J({ mo: 'mon:tea_12', tin: '12' }) && M.duongTinDay('la', 1) === '' && J(M.docTinDay('?mo=la&tin=5')) === J({ mo: 'trang_chu', tin: '5' }) && M.docTinDay('?tin=5') === null
    && J(M.docTinDay('?mo=menu&tin=../x')) === J({ mo: 'menu', tin: '' }) && M.boTinKhoiTruyVan('?a=1&mo=menu&tin=3') === '?a=1' && M.boTinKhoiTruyVan('?mo=menu') === '');
  k('A4 idTin / laTinDon: số dương, chuỗi mã; "d12" là tin đơn; rác → ""', M.idTin(12) === '12' && M.idTin('d5') === 'd5' && M.idTin(-1) === '' && M.idTin('a b') === '' && M.laTinDon('d5') && !M.laTinDon('12'));

  console.log('Phần 2 — hopTin.js (hộp tin, đã đọc, /cham)');
  globalThis.window = {}; Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 (Windows NT 10.0) Chrome/120' }, configurable: true, writable: true });
  const H = await nap('src/hopTin.js');
  const L = await nap('src/luuMay.js');
  await thu('A3 docDanhSach: bỏ phần tử hỏng, chỉ 30 ngày, mới trước, không trùng id, ≤ 50', () => {
    const dl = { data: [TIN('1', '2026-12-01T09:00:00'), TIN('2', '2026-12-08T09:00:00'), TIN('3', '2026-11-01T09:00:00') /* quá 30 ngày */, { id: '4', luc: 'x', tieu_de: 'a' }, null,
      TIN('2', '2026-12-08T09:00:00'), TIN('d7', '2026-12-09T08:00:00', { nhom: 'don_hang', mo: 'don:A7' }), { ...TIN('5', '2026-12-02T09:00:00'), tieu_de: '' }] };
    const ds = H.docDanhSach(dl, BAY);
    const nhieu = H.docDanhSach({ data: Array.from({ length: 60 }, (_, i) => TIN(String(i + 1), `2026-12-0${(i % 9) + 1}T09:00:00`)) }, BAY);
    return [J(ds.map((t) => t.id)) === J(['d7', '2', '1']) && ds[0].nhom === 'don_hang' && ds[1].tieuDe === 'Tin 2' && nhieu.length === 50, J(ds)];
  });
  k('A3 daHetHan (giờ POS) · soChuaDoc bỏ tin đã đọc / hết hạn · chuSoChuong "" / "3" / "9+"', (() => {
    const ds = H.docDanhSach({ data: [TIN('1', '2026-12-08T09:00:00', { het_han: '2026-12-09T10:00:00' }), TIN('2', '2026-12-08T09:00:00', { het_han: '2026-12-10T00:00:00' }), TIN('3', '2026-12-08T09:00:00')] }, BAY);
    return H.daHetHan(ds.find((t) => t.id === '1'), BAY) && !H.daHetHan(ds.find((t) => t.id === '2'), BAY) && H.soChuaDoc(ds, new Set(['3']), BAY) === 1
      && H.chuSoChuong(0) === '' && H.chuSoChuong(3) === '3' && H.chuSoChuong(10) === '9+';
  })());
  await thu('A3 chưa đăng nhập → GET /thong-bao/chung KHÔNG token; đã đăng nhập → GET /thong-bao CÓ token (đổi phiên hỏi lại ngay)', async () => {
    GOI.length = 0; khoMay.clear(); khoMay.set('kh_token', 'tok-A'); H.quenHopTin(); POS.hop = 200; POS.chung = [TIN('1', '2026-12-08T09:00:00')]; POS.tin = [TIN('9', '2026-12-08T09:00:00')];
    const a = await H.taiHopTin(false, BAY, false, 1000);
    const b = await H.taiHopTin(true, BAY, false, 2000);
    const g = goi(/^\/thong-bao/);
    return [g.length === 2 && g[0].p === '/thong-bao/chung' && g[0].auth === '' && g[1].p === '/thong-bao' && g[1].auth === 'Bearer tok-A' && a.ds[0].id === '1' && b.ds[0].id === '9' && H.laCuaPhien(b, true) && !H.laCuaPhien(b, false), J(g)];
  });
  await thu('A3 hỏi lại trong GIAY_HOI_LAI giây → không gọi POS; ep = true → gọi', async () => {
    GOI.length = 0;
    await H.taiHopTin(true, BAY, false, 2000 + 10000); const n1 = goi(/^\/thong-bao/).length;
    await H.taiHopTin(true, BAY, true, 2000 + 20000); const n2 = goi(/^\/thong-bao/).length;
    return [n1 === 0 && n2 === 1, J({ n1, n2 })];
  });
  await thu('A3 quán tắt công tắc (404) → trangThai "tat" (ẩn chuông), không hỏi lại trong lần mở này', async () => {
    H.quenHopTin(); POS.hop = 404; GOI.length = 0;
    const a = await H.taiHopTin(false, BAY, true, 1); const b = await H.taiHopTin(false, BAY, true, 999999);
    return [a.trangThai === 'tat' && b.trangThai === 'tat' && goi(/^\/thong-bao/).length === 1, J({ a, n: goi(/^\/thong-bao/).length })];
  });
  await thu('A3 mất mạng / 429 → GIỮ danh sách đang có, cờ loi', async () => {
    H.quenHopTin(); POS.hop = 200; await H.taiHopTin(false, BAY, true, 1);
    POS.hop = 0; const a = await H.taiHopTin(false, BAY, true, 2);
    POS.hop = 429; const b = await H.taiHopTin(false, BAY, true, 3);
    POS.hop = 200;
    return [a.trangThai === 'co' && a.ds.length === 1 && a.loi === true && b.ds.length === 1, J({ a, b })];
  });
  // ── Bảo mật (soát độc lập vòng 1 + 2): danh sách hộp tin gắn với PHIÊN (đời phiên của api.js) — khách B không bao giờ thấy tin của khách A; gia hạn / đổi mật khẩu
  //    (luuToken, cùng khách) KHÔNG đổi phiên ──
  const A = await nap('src/api.js');
  const tinA = [TIN('d5', '2026-12-09T09:00:00', { nhom: 'don_hang', tieu_de: 'Đơn APP0005 của A', mo: 'don:A5' })], tinB = [TIN('d9', '2026-12-09T09:30:00', { nhom: 'don_hang', tieu_de: 'Đơn APP0009 của B', mo: 'don:A9' })];
  await thu('S1 A tải hộp tin → "Để sau" (xoaToken; KHÔNG qua màn khách, kể cả khi quên kho không chạy) → B đăng nhập TRONG 60 giây: kho của A KHÔNG thuộc phiên B; hỏi lại /thong-bao bằng token B, chỉ thấy tin B', async () => {
    H.quenHopTin(); A.luuToken('tok-A'); POS.tin = tinA; GOI.length = 0;
    const a = await H.taiHopTin(true, BAY, false, 5000);
    A.xoaToken(); A.luuToken('tok-B'); POS.tin = tinB;
    const truocKhiHoi = H.laCuaPhien(H.khoHopTin.lay(), true);
    const b = await H.taiHopTin(true, BAY, false, 5000 + 10000);
    const g = goi(/^\/thong-bao$/);
    return [a.ds[0].tieuDe === 'Đơn APP0005 của A' && truocKhiHoi === false && g.length === 2 && g[1].auth === 'Bearer tok-B' && J(b.ds.map((x) => x.id)) === J(['d9']) && H.laCuaPhien(b, true), J({ truocKhiHoi, g: g.map((x) => x.auth), b: b.ds.map((x) => x.id) })];
  });
  await thu('S2 thoát phiên (donPhien → quenHopTin) rồi B đăng nhập: không còn tin A trong kho; lời hỏi của A về MUỘN sau khi đổi sang B → bỏ', async () => {
    H.quenHopTin(); A.luuToken('tok-A'); POS.tin = tinA;
    const pA = H.taiHopTin(true, BAY, true, 1); // chưa chờ: lời của A đang bay
    A.xoaToken(); H.quenHopTin(); const rong = H.khoHopTin.lay().ds.length === 0;
    A.luuToken('tok-B'); POS.tin = tinB;
    await pA; const sauA = H.khoHopTin.lay();
    const b = await H.taiHopTin(true, BAY, false, 2);
    return [rong && !(sauA.ds || []).some((x) => x.id === 'd5') && J(b.ds.map((x) => x.id)) === J(['d9']), J({ sauA: sauA.ds, b: b.ds })];
  });
  await thu('S5 (soát vòng 2) tự gia hạn / đổi mật khẩu — luuToken token MỚI của CÙNG khách: kho VẪN thuộc phiên (chuông không mất), không hỏi lại trong 60 giây, tin giữ nguyên', async () => {
    H.quenHopTin(); A.luuToken('tok-A'); POS.tin = tinA; GOI.length = 0;
    const a = await H.taiHopTin(true, BAY, false, 7000);
    A.luuToken('tok-A-gia-han');
    const van = H.laCuaPhien(H.khoHopTin.lay(), true);
    const b = await H.taiHopTin(true, BAY, false, 7000 + 5000);
    return [a.ds.length === 1 && van && J(b.ds.map((x) => x.id)) === J(['d5']) && goi(/^\/thong-bao$/).length === 1, J({ van, n: goi(/^\/thong-bao$/).length })];
  });
  k('S3 laCuaPhien: đã đăng nhập mà không có token → false; khách vãng lai chỉ nhận kho chu ""; phiên = "dn:<đời phiên của api.js>"', (() => {
    A.xoaToken(); const x = H.laCuaPhien({ chu: '' }, true) || H.laCuaPhien({ chu: H.phienHopTin(true) }, true); A.luuToken('tok-B');
    return x === false && H.laCuaPhien({ chu: '' }, false) === true && H.laCuaPhien({ chu: 'tok-A' }, false) === false && H.laCuaPhien({ chu: 'tok-A' }, true) === false
      && H.phienHopTin(true) === `dn:${A.docDoiPhien()}` && H.phienHopTin(false) === '';
  })());
  POS.tin = [TIN('9', '2026-12-08T09:00:00')];
  await thu('A4 chamMotTin: lần ĐẦU → POST /thong-bao/12/cham { nen_tang, tu: "hop" } KHÔNG token; lần hai → không gọi; ghi "đã đọc"', async () => {
    GOI.length = 0; khoMay.delete(L.KHOA_TIN_DA_DOC);
    const a = H.chamMotTin('12', 'hop'), b = H.chamMotTin('12', 'hop'); await cho(5);
    const g = goi(/\/cham$/);
    return [a === true && b === false && g.length === 1 && g[0].p === '/thong-bao/12/cham' && g[0].pt === 'POST' && J(g[0].than) === J({ nen_tang: 'web', tu: 'hop' }) && g[0].auth === ''
      && H.docDaDoc().has('12'), J(g)];
  });
  await thu('A4 tin đơn "d…" → ghi đã đọc, KHÔNG gọi /cham; `tu` lạ → không gọi; id rác → không gì', async () => {
    GOI.length = 0;
    H.chamMotTin('d7', 'hop'); H.chamMotTin('13', 'la'); H.chamMotTin('../x', 'hop'); await cho(5);
    return [goi(/\/cham$/).length === 0 && H.docDaDoc().has('d7') && H.docDaDoc().has('13'), J(GOI)];
  });
  await thu('A4 lỗi /cham (404 tin cũ) → nuốt, không ném, không thử lại', async () => {
    POS.hop = 404; GOI.length = 0; const a = H.chamMotTin('14', 'day'); await cho(5); POS.hop = 200;
    return [a === true && goi(/\/cham$/).length === 1];
  });
  k('A4 "đã đọc" giữ tối đa SO_DA_DOC_TOI_DA id (cũ nhất bỏ trước)', (() => { khoMay.delete(L.KHOA_TIN_DA_DOC); for (let i = 1; i <= H.SO_DA_DOC_TOI_DA + 5; i++) H.ghiDaDoc(String(i)); const d = H.docDaDoc(); return d.size === H.SO_DA_DOC_TOI_DA && !d.has('1') && d.has(String(H.SO_DA_DOC_TOI_DA + 5)); })());
  k('A4 khoá kh_tin_da_doc trong KHOA_DU_LIEU (Đăng xuất / khách khác xoá) + KHOA_VANG_LAI (khách vãng lai đọc tin không làm xoá dữ liệu lúc đăng nhập lần đầu)',
    L.KHOA_TIN_DA_DOC === 'kh_tin_da_doc' && L.KHOA_DU_LIEU.includes('kh_tin_da_doc') && /KHOA_VANG_LAI = \[[^\]]*KHOA_TIN_DA_DOC/.test(docTho('src/luuMay.js')));
  k('A4 xoaTatCa (Đăng xuất) xoá kh_tin_da_doc; doiKhach lần đầu khi CHỈ có kh_tin_da_doc → không coi là dữ liệu lạ (không xoá)', (() => {
    khoMay.clear(); khoMay.set('kh_tin_da_doc', '["1"]'); khoMay.set('kh_gio', '[]');
    const xoa = L.doiKhach('0909123456'); const con = khoMay.has('kh_tin_da_doc');
    L.xoaTatCa(); return xoa === false && con && !khoMay.has('kh_tin_da_doc');
  })());
  k('A4 tệp chuyển dữ liệu KHÔNG mang kh_tin_da_doc (gắn với máy)', !/KHOA_TIN_DA_DOC|kh_tin_da_doc/.test(docTho('src/chuyenDuLieu.js')));

  console.log('Phần 3 — thongBaoDay.js: hai công tắc (App iPhone giả + ngoài khung)');
  const c = capGia(); globalThis.window = { Capacitor: c.cap, dispatchEvent: () => true };
  const T = await nap('src/thongBaoDay.js');
  const post = () => goi(/^\/thiet-bi$/).filter((g) => g.pt === 'POST');
  const luu = () => JSON.parse(khoMay.get('kh_thong_bao') || '{}');
  const moi = () => { GOI.length = 0; khoMay.clear(); khoMay.set('kh_token', 'tok-B'); };
  await thu('A1 bật "Đơn hàng" → POST cho_phep { don_hang: true, uu_dai: false } + nen_tang "ios"; nhớ bat true, uu false', async () => {
    moi(); await T.layKhoa(); const r = await T.batNhan('apns', globalThis, 'don'); const p = post();
    return [r.dangNhan === true && p.length === 1 && J(p[0].than) === J({ loai: 'apns', token: TOKEN_APNS, ten_may: 'App iPhone', cho_phep: { don_hang: true, uu_dai: false }, nen_tang: 'ios' })
      && luu().bat === true && luu().uu === false, J({ p, l: luu() })];
  });
  await thu('A1 rồi bật "Ưu đãi & tin mới" → { true, true } (Đơn hàng giữ); tắt "Đơn hàng" → { false, true }; tắt "Ưu đãi" → { false, false }', async () => {
    GOI.length = 0;
    await T.batNhan('apns', globalThis, 'uu'); await T.tatNhan(globalThis, 'don'); await T.tatNhan(globalThis, 'uu');
    const cp = post().map((g) => g.than.cho_phep);
    return [J(cp) === J([{ don_hang: true, uu_dai: true }, { don_hang: false, uu_dai: true }, { don_hang: false, uu_dai: false }]) && luu().bat === false && luu().uu === false, J(cp)];
  });
  await thu('A1 dangNhanMay(w, loai) đọc đúng từng loại', async () => {
    moi(); await T.batNhan('apns', globalThis, 'uu');
    return [T.dangNhanMay(globalThis, 'uu') === true && T.dangNhanMay(globalThis, 'don') === false && T.dangNhanMay() === false];
  });
  await thu('A1 loại lạ → không gọi gì; chỉ bật "uu" từ cú chạm (không chỗ nào tự gửi uu_dai true)', async () => {
    moi(); const r = await T.batNhan('apns', globalThis, 'khac'); const t2 = await T.tatNhan(globalThis, 'khac');
    const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
    const tuGoiUu = [...boCT(docTho('src/components/ThongBaoDon.jsx') + docTho('src/components/HopQuyenNhac.jsx') + docTho('src/App.jsx')).matchAll(/batNhan\([^)]*'uu'\)/g)].length; // chỉ ô tích ở hộp xin quyền
    const src = boCT(docTho('src/thongBaoDay.js') + docTho('src/App.jsx'));
    return [J(r) === '{}' && J(t2) === '{}' && post().length === 0 && !/uu_dai:\s*true/.test(src) && tuGoiUu === 1, J({ r, tuGoiUu })];
  });
  await thu('A2 máy cũ (bản lưu chỉ { id, bat: true }) mở App → POST { don_hang: true, uu_dai: false } (máy cũ không nhận tin ưu đãi)', async () => {
    moi(); khoMay.set('kh_thong_bao', J({ id: 7, bat: true })); await T.guiLaiKhiMo(globalThis, true); const p = post();
    return [p.length === 1 && J(p[0].than.cho_phep) === J({ don_hang: true, uu_dai: false }) && p[0].than.nen_tang === 'ios', J(p)];
  });
  await thu('A2 khách chưa đồng ý Chính sách (đã bật cả hai) → POS nhận { false, false }, máy GIỮ { bat, uu }; đồng ý xong → { true, true }', async () => {
    moi(); khoMay.set('kh_thong_bao', J({ id: 7, bat: true, uu: true }));
    await T.guiLaiKhiMo(globalThis, false); const a = post()[0]; const la = luu();
    GOI.length = 0; await T.guiLaiKhiMo(globalThis, true); const b = post()[0];
    return [J(a.than.cho_phep) === J({ don_hang: false, uu_dai: false }) && la.bat === true && la.uu === true && J(b.than.cho_phep) === J({ don_hang: true, uu_dai: true }), J({ a, la, b })];
  });
  await thu('A2 máy dùng chung: khách KHÁC đăng nhập trên máy từng bật (chỉ ưu đãi) → POST { false, false }, không nhớ id (vẫn được mời)', async () => {
    moi(); khoMay.set('kh_may_tung_bat', '1'); await T.guiLaiKhiMo(globalThis, true); const p = post();
    return [p.length === 1 && J(p[0].than.cho_phep) === J({ don_hang: false, uu_dai: false }) && luu().id === null, J({ p, l: luu() })];
  });
  await thu('A2 bật chỉ "Ưu đãi" → máy ghi cờ từng bật (KH-MAY-CHUNG áp cả tin ưu đãi)', async () => {
    moi(); await T.batNhan('apns', globalThis, 'uu');
    return [khoMay.get('kh_may_tung_bat') === '1'];
  });
  globalThis.window = {};
  k('A1 nenTang ngoài khung: UA Android → "android"; máy tính / iPhone Safari → "web"',
    T.nenTang({ navigator: { userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome/120' } }) === 'android' && T.nenTang({ navigator: { userAgent: 'Mozilla/5.0 (Windows NT 10.0) Chrome/120' } }) === 'web'
    && T.nenTang({ navigator: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0) Safari/604.1' } }) === 'web' && T.nenTang({}) === 'web');
  k('A1 choPhep luôn gửi ĐỦ hai trường (thiếu don_hang POS hiểu là BẬT)', J(T.choPhep({})) === J({ don_hang: false, uu_dai: false }) && J(T.choPhep({ bat: true })) === J({ don_hang: true, uu_dai: false }));

  console.log('Phần 4 — chạm tin đẩy: App iPhone (duongTuTin) + sw.js');
  globalThis.window = { Capacitor: c.cap };
  const I = await nap('src/iphone.js');
  k('A5 iPhone duongTuTin: tin khuyen_mai { id, mo } → /trangchu?mo=&tin=; mo lạ → mo trang_chu; tin đơn cũ → /don/<mã>; `mo` đường dẫn nội bộ vẫn thắng',
    I.duongTuTin({ loai: 'khuyen_mai', id: '12', nhom: 'uu_dai', mo: 'mon:tea_12' }) === '/trangchu?mo=mon%3Atea_12&tin=12'
    && I.duongTuTin({ loai: 'khuyen_mai', id: '13', mo: 'ma:SALE' }) === '/trangchu?mo=ma%3ASALE&tin=13' /* v53: ma: là chỗ mở (KH-SAN-SALE) */
    && I.duongTuTin({ loai: 'don_san_sang', ma_don: 'D7' }) === '/don/D7' && I.duongTuTin({ mo: '/uudai', loai: 'khuyen_mai' }) === '/uudai' && I.duongTuTin({ loai: 'la' }) === ''
    && I.duongTuTin({ mo: 'la_moi', id: '15' }) === '/trangchu?mo=trang_chu&tin=15' && I.duongTuTin({ loai: 'don_san_sang', ma_don: 'D7', mo: 'la' }) === '/don/D7',
    J([I.duongTuTin({ loai: 'khuyen_mai', id: '12', mo: 'mon:tea_12' }), I.duongTuTin({ loai: 'khuyen_mai', id: '13', mo: 'ma:SALE' })]));
  k('A5 KHÔNG thêm hàm cầu nối mới: iphone.js vẫn chỉ nghe pushNotificationActionPerformed (hàm 10); App.jsx moDuongKhung đọc ?mo= → datTinCho tu "day"',
    (docTho('src/iphone.js').match(/addListener\('pushNotificationActionPerformed'/g) || []).length === 1 && /const tinDay = docTinDay\(u\.search\);/.test(docTho('src/App.jsx'))
    && /datTinCho\(\{ \.\.\.tinDay, tu: 'day' \}\)/.test(docTho('src/App.jsx')));
  globalThis.window = {};
  await thu('A5 sw.js: tin khuyen_mai → showNotification (tag tin-<id>, data { mo, tin }); chạm → openWindow /trangchu?mo=&tin=', async () => {
    const { S, phat } = napSW();
    await phat('push', { data: duLieu({ tieu_de: 'Giờ vàng', noi_dung: 'Giảm 20%', loai: 'khuyen_mai', id: '21', nhom: 'uu_dai', mo: 'gio_vang' }) });
    const x = S.tin[0];
    await phat('notificationclick', { notification: { data: x.o.data, close: () => {} } });
    return [x.t === 'Giờ vàng' && x.o.tag === 'tin-21' && x.o.data.mo === 'gio_vang' && x.o.data.tin === '21' && S.mo[0] === `${MIEN}/trangchu?mo=gio_vang&tin=21`, J(S)];
  });
  await thu('A5 sw.js: khuyen_mai `mo` hỏng / tin không loại có `mo` hỏng → mo trang_chu (vẫn báo chạm); tin đơn cũ vẫn /don/<mã>; `mo` rác không ghép vào đường', async () => {
    const { S, phat } = napSW();
    await phat('push', { data: duLieu({ tieu_de: 'A', loai: 'khuyen_mai', id: 22, mo: '//evil' }) });
    await phat('push', { data: duLieu({ tieu_de: 'B', loai: 'don_san_sang', ma_don: 'TQD9' }) });
    await phat('push', { data: duLieu({ tieu_de: 'C', id: '23', mo: 'https://evil' }) });
    for (const x of S.tin) await phat('notificationclick', { notification: { data: x.o.data, close: () => {} } });
    await phat('notificationclick', { notification: { data: { mo: 'a/../b', tin: '1' }, close: () => {} } });
    return [J(S.mo) === J([`${MIEN}/trangchu?mo=trang_chu&tin=22`, `${MIEN}/don/TQD9`, `${MIEN}/trangchu?mo=trang_chu&tin=23`, `${MIEN}/trangchu`]), J(S.mo)];
  });

  console.log('Phần 5 — nguồn, danh mục /admin, đường dẫn, hợp đồng');
  const ND = await nap('src/noiDung/nd.js');
  const IDX = await nap('src/noiDung/nd/index.js');
  const MN = await nap('src/noiDung/manNhom.js');
  const DD = await nap('src/duongDan.js');
  const CT = await nap('src/kiemKhop/canTuPos.js');
  const DM = Object.fromEntries(IDX.DANH_MUC.map((m) => [m.khoa, m]));
  const MOI = ['hien.tb.uu', 'tb.tk.uu.ten', 'tb.tk.uu.loiIch', 'hien.tin.chuong', 'tin.chuong', 'tieuDe.thongbao', 'tin.tieuDe', 'tin.phu', 'tin.tatCa', 'tin.nhom.uu_dai', 'tin.nhom.don_hang',
    'tin.nhom.tin_quan', 'tin.rong', 'tin.hetHan', 'tin.chuaDoc', 'tin.khach', 'tin.khach.nut', 'tin.loi', 'tin.thuLai', 'tin.monHet', 'tin.gvHet', 'tin.pos', 'ip.hop.uu'];
  k('A6 danh mục: đủ mục mới (sửa được ở /admin; tin.pos khoá 🔒 POS); kiemDanhMuc sạch', MOI.every((x) => DM[x]) && DM['tin.pos'].khoaBoi === 'pos' && ND.kiemDanhMuc(IDX.DANH_MUC).length === 0,
    MOI.filter((x) => !DM[x]).join(',') + ' ' + ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 2).join(' | '));
  k('A1 câu xin phép nói rõ tin khuyến mãi (Apple 4.5.4), KHÔNG nêu số tin / ngày: dưới công tắc = câu chủ quán chốt 11.12 + ô ở hộp xin quyền; tên hai công tắc: "Thông báo đơn hàng" (chủ quán 11.12 15:53) · "Ưu đãi & tin mới" (QĐ 08.12)',
    DM['tb.tk.uu.loiIch'].macDinh === 'Bật để không bỏ lỡ khuyến mãi và quà tặng bất ngờ từ quán' && /khuyến mãi/.test(DM['ip.hop.uu'].macDinh) && ![DM['tb.tk.uu.loiIch'], DM['ip.hop.uu']].some((m) => /\d+ tin|tin mỗi ngày|tin \/ ngày/.test(m.macDinh)) && DM['tb.tk.ten'].macDinh === 'Thông báo đơn hàng' && DM['tb.tk.uu.ten'].macDinh === 'Ưu đãi & tin mới');
  k('A6 tới được ở /admin: nhóm "Hộp tin" ở tuyến trangchu + thongbao (Chữ của màn này); Tìm chữ "hop tin" ra tin.tieuDe',
    MN.nhomCuaTrang('trangchu').includes('Hộp tin') && MN.nhomCuaTrang('thongbao').includes('Hộp tin') && MN.timChu(IDX.DANH_MUC, 'hop tin', (m) => m.macDinh).some((m) => m.khoa === 'tin.tieuDe'));
  k('A3 đường dẫn thật /thongbao (ai cũng xem, cha /trangchu), có trong "Đi tới màn"', (() => { const r = DD.docDuongDan('/thongbao'); return r.trang === 'thongbao' && !r.canDN && r.cha === '/trangchu' && DD.DS_MAN.some((e) => e.trang === 'thongbao'); })());
  const api = docTho('src/api.js');
  k('A3 api.js: /thong-bao/chung + /cham KHÔNG token (cửa công khai); /thong-bao có token; ba lời gọi ngầm (không vòng chờ)',
    /CUA_CONG_KHAI = \[[^\]]*'\/thong-bao\/chung'/.test(api) && /CUA_CONG_KHAI_MAU = \/\^\\\/thong-bao\\\/\[\^\/\]\+\\\/cham\$\//.test(api)
    && /layHopTin = \(\) => ngam\(\(\) => goi\('GET', '\/thong-bao'\)\)/.test(api) && /chamTin = \(id, than\) => ngam\(/.test(api));
  const HD = docTho('thiet_ke/HOP_DONG_API_KH.md');
  k('K8 ba cửa hộp tin ĐÃ ở hợp đồng v49 (bảng cửa + khối máy đọc), DA_HEN_POS rỗng; canTuPos co:true viec_pos THONG-BAO-KM-1; /kiemkhop gọi hai cửa GET (không gọi /cham)',
    /DA_HEN_POS = \[\]/.test(docTho('kiem_tra_truoc_khi_giao.js'))
    && ['"duong": "/thong-bao", "token": true', '"duong": "/thong-bao/chung", "token": false', '"duong": "/thong-bao/:id/cham", "token": false'].every((x) => HD.includes(x))
    && ['GET /thong-bao', 'GET /thong-bao/chung', 'POST /thong-bao/:id/cham'].every((cua) => CT.CAN_TU_POS.some((x) => x.cua === cua && x.co === true && x.viec_pos === 'THONG-BAO-KM-1'))
    && /'GET \/thong-bao': layHopTin, 'GET \/thong-bao\/chung': layHopTinChung/.test(docTho('src/pages/KiemKhop.jsx')) && !/chamTin/.test(docTho('src/pages/KiemKhop.jsx')));
  k('A3 trường data[] App đọc = đúng trường hợp đồng v49 { id, nhom, tieu_de, noi_dung, luc, het_han, mo }; /cham gửi { nen_tang, tu }; /thiet-bi cho_phep { don_hang, uu_dai } + nen_tang',
    /`data\[\] \{ id, nhom, tieu_de, noi_dung, luc, het_han, mo \}`/.test(HD) && /POST \/thong-bao\/:id\/cham` \| không \| `\{ nen_tang: "ios" \\\| "android" \\\| "web", tu\?: "day" \\\| "hop" \}`/.test(HD)
    && /cho_phep\? \{ don_hang\?, uu_dai\?, don_san_sang\? \}, nen_tang\? \}/.test(HD)
    && ['t.id', 't.tieu_de', 't.luc', 't.nhom', 't.noi_dung', 't.het_han', 't.mo'].every((x) => docTho('src/hopTin.js').includes(x)) && /chamTin\(ma, \{ nen_tang: nenTang\(\), tu \}\)/.test(docTho('src/hopTin.js')));
  const hq = docTho('src/components/HopQuyenNhac.jsx');
  k('A1 hộp xin quyền App iPhone: ô "khuyến mãi và quà tặng" KHÔNG tích sẵn, chỉ khi quán bật + máy chưa bật ưu đãi; Bật + được quyền + tích → batNhan(…, "uu")',
    /const \[uu, datUu\] = useState\(false\)/.test(hq) && /const coUu = !!khoa && !docLuu\(\)\.uu/.test(hq) && /if \(coUu && uu\) batNhan\(khoa, globalThis, 'uu'\)/.test(hq) && /data-nd|ndDau\('ip\.hop\.uu'\)/.test(hq));
  const app = docTho('src/App.jsx');
  k('S4 App.jsx donPhien (Đăng xuất · "Để sau" · hết phiên 401) gọi quenHopTin; chuông (ChuongTin) + màn HopTin + /thongbao tắt chỉ dùng kho của phiên đang có (laCuaPhien)',
    /const donPhien = \(\) => \{[^\n]*quenHopTin\(\)/.test(app) && /const dangXuat = \(\) => \{[^\n]*donPhien\(\)/.test(app) && /const deSauDongY = \(\) => \{[^\n]*donPhien\(\)/.test(app) && /const hetPhien = \(\) => \{[^\n]*donPhien\(\)/.test(app)
    && /cua: laCuaPhien\(k, dangNhap\)/.test(docTho('src/components/ChuongTin.jsx')) && /const hien = k\.cua && /.test(docTho('src/components/ChuongTin.jsx'))
    && /const k = kho\.cua \? kho :/.test(docTho('src/pages/HopTin.jsx')) && /laCuaPhien\(khoTin, dangNhap\) && khoTin\.trangThai === 'tat'/.test(app));
  k('A5 App.jsx: ?mo=&tin= đọc MỘT lần lúc nạp, xoá khỏi thanh địa chỉ (replaceState) trước khi điều hướng', /const TIN_TU_LINK = docVaXoaTinTrenDiaChi\(\);/.test(app) && /boTinKhoiTruyVan\(window\.location\.search\)/.test(app));
  k('A4 App.jsx: món chờ menu về mới mở; món không còn → Menu + tin.monHet; Giờ vàng hết → tin.gvHet; tin đẩy báo /cham "day"',
    /if \(d\.mon && !menu\.dl && !menu\.loi\) return;/.test(app) && /datThongBao\(nd\('tin\.monHet'\)\)/.test(app) && /datThongBao\(nd\('tin\.gvHet'\)\)/.test(app) && /chamMotTin\(tinCho\.tin, 'day'\)/.test(app));

  console.log('Phần 6 — App thật trong Chromium + POS giả');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw).catch((e) => k('Phần 6 chạy không lỗi', false, e && e.stack));
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js'));
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luuAnh = process.env.LUU_ANH_DIR;
  const tin = () => [
    TIN('31', '2026-12-09T09:00:00', { tieu_de: 'Giờ vàng 14:00 — giảm 20%', noi_dung: 'Trà Lục Bảo, Phổ Nhĩ giảm 20% từ 14:00 đến 16:00 hôm nay.', mo: 'gio_vang' }),
    TIN('30', '2026-12-08T15:00:00', { tieu_de: 'Món mới: Trà Lục Bảo', noi_dung: 'Thanh nhẹ, hậu ngọt — mời bạn thử.', mo: 'mon:TLB' }),
    TIN('29', '2026-12-07T09:00:00', { tieu_de: 'Quán nghỉ Tết Dương lịch', nhom: 'tin_quan', noi_dung: 'Quán nghỉ 01.01, mở lại 02.01.', mo: 'trang_chu' }),
    TIN('28', '2026-12-05T09:00:00', { tieu_de: 'Ưu đãi cuối tuần đã qua', noi_dung: 'Giảm 10% mọi món thứ Bảy.', mo: 'uu_dai', het_han: '2026-12-06T22:00:00' }),
    TIN('27', '2026-12-04T09:00:00', { tieu_de: 'Món đã ngừng', noi_dung: 'x', mo: 'mon:KHONGCO' }),
  ];
  for (const rong of [390, 1440, ...(luuAnh ? [360, 430] : [])]) {
    const pos = taoPos(); pos.tinh.hopTin = true; pos.tinChung = tin();
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(() => { localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); });
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    const goiKh = (re) => pos.goi.filter((g) => re.test(g.duong));
    const chuong = t.locator('#home .tin-chuong');
    try {
      await t.goto(URL0 + '/trangchu'); await chuong.waitFor();
      k(`B1 [${rong}] khách chưa đăng nhập: chuông + số chưa đọc "4" (tin hết hạn không đếm); gọi /thong-bao/chung KHÔNG token, không gọi /thong-bao`,
        (await t.locator('#home .tin-chuong .tin-so').innerText()) === '4' && goiKh(/^\/thong-bao\/chung$/).every((g) => !g.auth) && goiKh(/^\/thong-bao$/).length === 0);
      k(`A6 [${rong}] chuông gắn data-nd tin.chuong`, (await t.locator('#home .tin-chuong[data-nd="tin.chuong"]').count()) === 1);
      await chuong.click(); await t.locator('#hoptin .tin-o').first().waitFor();
      const ds = await t.locator('#hoptin .tin-o .t').allInnerTexts();
      k(`B2 [${rong}] /thongbao: tin mới trước; tin hết hạn mờ + "Đã hết hạn"; chấm chưa đọc; lời mời đăng nhập`,
        new URL(t.url()).pathname === '/thongbao' && ds[0] === 'Giờ vàng 14:00 — giảm 20%' && ds.length === 5
        && (await t.locator('#hoptin .tin-o.dim').count()) === 1 && /Đã hết hạn/.test(await t.locator('#hoptin .tin-o.dim').innerText())
        && (await t.locator('#hoptin .tin-o:not(.da) .tin-cham').count()) === 5 && (await t.locator('#hoptin [data-nd="tin.khach"]').count()) === 1, J(ds));
      k(`B2 [${rong}] lọc nhóm: Tất cả · Ưu đãi · Tin quán (chỉ nhóm có tin)`, J(await t.locator('#hoptin .tin-loc button').allInnerTexts()) === J(['Tất cả', 'Ưu đãi', 'Tin quán']));
      if (luuAnh) { fs.mkdirSync(luuAnh, { recursive: true }); await t.screenshot({ path: path.join(luuAnh, `hop_tin_${rong}.png`) }); }
      await t.locator('#hoptin .tin-o', { hasText: 'Món mới: Trà Lục Bảo' }).click();
      await t.waitForURL(/\/mon\//);
      await cho(200);
      const c1 = pos.cham.slice();
      k(`B3 [${rong}] chạm tin "mon:TLB" → Trang món Trà Lục Bảo; POST /cham { nen_tang: web, tu: hop } KHÔNG token`, /\/mon\/tra-luc-bao$/.test(new URL(t.url()).pathname) && c1.length === 1 && c1[0].id === '30'
        && c1[0].nen_tang === 'web' && c1[0].tu === 'hop' && !c1[0].auth, J(c1));
      await t.goto(URL0 + '/thongbao'); await t.locator('#hoptin .tin-o').first().waitFor();
      k(`B3 [${rong}] quay lại hộp tin: tin vừa chạm đã đọc (chấm ẩn), chuông còn "3"`, (await t.locator('#hoptin .tin-o.da').count()) === 1
        && (await t.locator('#hoptin .tin-o.da .t').innerText()) === 'Món mới: Trà Lục Bảo');
      await t.locator('#hoptin .tin-o.da').click(); await t.waitForURL(/\/mon\//); await cho(200);
      k(`B3 [${rong}] chạm lại tin đã đọc → KHÔNG gọi /cham lần hai (mỗi máy một lần / tin)`, pos.cham.length === 1);
      await t.goto(URL0 + '/thongbao'); await t.locator('#hoptin .tin-o', { hasText: 'Món đã ngừng' }).click();
      await t.waitForURL(/\/menu/); await cho(200);
      k(`B4 [${rong}] tin món không còn trong menu → Menu + "Món này tạm hết…"`, new URL(t.url()).pathname === '/menu' && /Món này tạm hết/.test(await t.locator('.toast').innerText().catch(() => '')));
      await t.goto(URL0 + '/thongbao'); await t.locator('#hoptin .tin-o', { hasText: 'Giờ vàng 14:00' }).click();
      await t.waitForURL(/\/menu\/gio-vang/); await cho(200);
      k(`B4 [${rong}] tin gio_vang → Menu › Giờ vàng; POS báo Giờ vàng không chạy → "Giờ vàng hôm nay đã kết thúc"`, /Giờ vàng hôm nay đã kết thúc/.test(await t.locator('.toast').innerText().catch(() => '')));
      await t.goto(URL0 + '/trangchu?mo=uu_dai&tin=29'); await t.waitForURL(/\/uudai|\/dangnhap/); await cho(300);
      const c2 = pos.cham.filter((x) => x.id === '29');
      k(`B5 [${rong}] mở từ tin đẩy /trangchu?mo=uu_dai&tin=29 → Ưu đãi; ?mo / ?tin xoá khỏi địa chỉ; /cham tu "day"`, !/mo=|tin=/.test(t.url()) && /\/uudai/.test(t.url())
        && c2.length === 1 && c2[0].tu === 'day', t.url() + ' ' + J(c2));
      await t.goto(URL0 + '/trangchu?mo=ma%3ASALE10&tin=28'); await cho(600);
      const c3 = pos.cham.filter((x) => x.id === '28');
      k(`B5 [${rong}] \`mo\` ma:SALE10 mà POS không có mã (v53, KH-SAN-SALE) → Trang chủ + "Mã đã hết"; ?mo / ?tin XOÁ khỏi thanh địa chỉ; vẫn /cham tu "day"`, new URL(t.url()).pathname === '/trangchu'
        && /Mã đã hết/.test(await t.locator('.toast').innerText().catch(() => ''))
        && !/mo=|tin=/.test(t.url()) && c3.length === 1 && c3[0].tu === 'day', t.url() + ' ' + J(c3));
      pos.tinh.hopTin = false;
      const t2 = await ctx.newPage(); t2.setDefaultTimeout(8000); t2.on('pageerror', (e) => loi.push(e.message));
      await t2.goto(URL0 + '/trangchu'); await t2.locator('#home .topbar').waitFor(); await cho(800);
      k(`B6 [${rong}] quán tắt công tắc (404) → không chuông`, (await t2.locator('#home .tin-chuong').count()) === 0);
      await t2.goto(URL0 + '/thongbao'); await cho(800);
      k(`B6 [${rong}] quán tắt → /thongbao về Trang chủ`, new URL(t2.url()).pathname === '/trangchu');
      await t2.close();
      // đã đăng nhập: /thong-bao có token + tin đơn d… (không /cham) + hai công tắc ở Tài khoản
      pos.tinh.hopTin = true; pos.tinh.thongBao = true;
      pos.tin = [TIN('d5', '2026-12-09T10:00:00', { nhom: 'don_hang', tieu_de: 'Đơn APP0005 đã sẵn sàng', mo: 'don:A5' }), ...tin()];
      pos.token.set('tok-tb', '0909123456');
      const t3 = await ctx.newPage(); t3.setDefaultTimeout(8000); t3.on('pageerror', (e) => loi.push(e.message));
      const vet = (await nap('src/luuMay.js')).dauVet('0909123456'); // khách mẫu đã thấy bảng Quà chào mừng (không che hộp tin)
      await t3.goto(URL0 + '/trangchu'); await t3.evaluate((v) => { localStorage.setItem('kh_token', 'tok-tb'); localStorage.setItem('kh_chu', v); localStorage.setItem('kh_qua_bao', '1'); }, vet);
      await t3.goto(URL0 + '/thongbao'); await t3.locator('#hoptin .tin-o', { hasText: 'APP0005' }).waitFor();
      k(`B7 [${rong}] đã đăng nhập: GET /thong-bao CÓ token; tin đơn có nhãn "Đơn hàng"; không lời mời đăng nhập`, goiKh(/^\/thong-bao$/).some((g) => g.auth === 'Bearer tok-tb')
        && /Đơn hàng/.test(await t3.locator('#hoptin .tin-o', { hasText: 'APP0005' }).innerText()) && (await t3.locator('#hoptin [data-nd="tin.khach"]').count()) === 0);
      if (luuAnh) await t3.screenshot({ path: path.join(luuAnh, `hop_tin_dang_nhap_${rong}.png`) });
      const n0 = pos.cham.length;
      await t3.locator('#hoptin .tin-o', { hasText: 'APP0005' }).click(); await t3.waitForURL(/\/don\/A5/); await cho(300);
      k(`B7 [${rong}] chạm tin đơn "d5" → Theo dõi đơn A5; KHÔNG gọi /cham`, pos.cham.length === n0);
      await t3.goto(URL0 + '/taikhoan'); await t3.locator('#account .tb-dong-uu').waitFor();
      k(`B8 [${rong}] Tài khoản (quán bật): hai dòng "Thông báo đơn hàng" + "Ưu đãi & tin mới" (data-nd), câu xin phép "khuyến mãi và quà tặng", công tắc TẮT, chưa POST gì`,
        /Thông báo đơn hàng/.test(await t3.locator('#account .tb-dong').innerText()) && /Ưu đãi & tin mới/.test(await t3.locator('#account .tb-dong-uu').innerText())
        && /khuyến mãi và quà tặng/.test(await t3.locator('#account .tb-dong-uu [data-nd="tb.tk.uu.loiIch"]').innerText())
        && (await t3.locator('#account .tb-dong-uu .switch').getAttribute('aria-checked')) === 'false' && pos.thietBi.length === 0);
      if (luuAnh) { await t3.locator('#account .tb-dong-uu').scrollIntoViewIfNeeded(); await t3.screenshot({ path: path.join(luuAnh, `tai_khoan_hai_cong_tac_${rong}.png`) }); }
      await t3.close();
      // B9 (soát vòng 1): khách A xem hộp tin (tin đơn của A) → "Để sau" ở màn Đồng ý (về Menu, KHÔNG qua Trang chủ) → khách B đăng nhập NGAY (trong 60 giây) → chuông / hộp tin chỉ có tin của B
      pos.tin = []; pos.tinKhach = { '0909123456': [TIN('d5', '2026-12-09T10:00:00', { nhom: 'don_hang', tieu_de: 'Đơn APP0005 của Linh', mo: 'don:A5' })],
        '0912000111': [TIN('d9', '2026-12-09T10:05:00', { nhom: 'don_hang', tieu_de: 'Đơn APP0009 của Nam', mo: 'don:A9' })] };
      pos.khach.get('0909123456').dong_y = 0; pos.token.set('tok-a', '0909123456');
      const t4 = await ctx.newPage(); t4.setDefaultTimeout(8000); t4.on('pageerror', (e) => loi.push(e.message));
      await t4.goto(URL0 + '/trangchu'); await t4.evaluate((v) => { localStorage.clear(); localStorage.setItem('kh_token', 'tok-a'); localStorage.setItem('kh_chu', v); localStorage.setItem('kh_qua_bao', '1'); localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); }, vet);
      await t4.goto(URL0 + '/thongbao'); await t4.locator('.dy-man').getByText('Để sau', { exact: true }).waitFor();
      await t4.waitForFunction(() => document.querySelectorAll('#hoptin .tin-o').length > 0 || true); await cho(500);
      const daHoiA = goiKh(/^\/thong-bao$/).some((g) => g.auth === 'Bearer tok-a');
      await t4.locator('.dy-man').getByText('Để sau', { exact: true }).click(); await t4.waitForURL(/\/menu/);
      await t4.locator('.tabbar, .mr-tren nav').getByText('Tài khoản').filter({ visible: true }).first().click();
      await t4.locator('#account .the-moi .nut').click(); await t4.locator('#mat-khau').waitFor(); // KH-CHAN-TRANG-3: Tài khoản rút gọn → thẻ mời Đăng nhập
      await t4.fill('#sdt', '0912000111'); await t4.fill('#mat-khau', 'matkhau2'); await t4.click('form button[type="submit"]');
      await t4.waitForURL(/\/taikhoan/); await cho(300);
      await t4.locator('.tabbar, .mr-tren nav').getByText('Trang chủ').filter({ visible: true }).first().click(); await t4.locator('#home .tin-chuong').waitFor();
      await t4.locator('#home .tin-chuong').click(); await t4.locator('#hoptin .tin-o').first().waitFor();
      const tieuDeB = await t4.locator('#hoptin .tin-o .t').allInnerTexts();
      const tokB = goiKh(/^\/thong-bao$/).filter((g) => g.auth && g.auth !== 'Bearer tok-a');
      k(`B9 [${rong}] A xem hộp tin → "Để sau" → B đăng nhập ngay: hộp tin CHỈ có tin của B (không "APP0005 của Linh"), có gọi /thong-bao bằng token B`,
        daHoiA && J(tieuDeB) === J(['Đơn APP0009 của Nam']) && tokB.length >= 1, J({ daHoiA, tieuDeB, tokB: tokB.length }));
      await t4.close();
      // B10 (soát vòng 2): đã đăng nhập, CHƯA có kh_gia_han → App tự gia hạn (POST /gia-han, luuToken token MỚI) trong lúc đứng yên ở Trang chủ → chuông VẪN còn, /thongbao vẫn có tin
      pos.khach.get('0909123456').dong_y = PB; pos.token.set('tok-g', '0909123456'); pos.tinh.chamGiaHan = 2500; // gia hạn về SAU khi chuông đã hiện
      const t5 = await ctx.newPage(); t5.setDefaultTimeout(8000); t5.on('pageerror', (e) => loi.push(e.message));
      await t5.goto(URL0 + '/trangchu'); await t5.evaluate((v) => { localStorage.clear(); localStorage.setItem('kh_token', 'tok-g'); localStorage.setItem('kh_chu', v); localStorage.setItem('kh_qua_bao', '1'); localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); }, vet);
      const giaHan0 = pos.goi.filter((g) => g.duong === '/gia-han').length;
      await t5.goto(URL0 + '/trangchu'); await t5.locator('#home .tin-chuong').waitFor();
      const chuongTruoc = (await t5.evaluate(() => localStorage.getItem('kh_token'))) === 'tok-g'; // chuông hiện khi CHƯA gia hạn xong
      await t5.waitForFunction(() => localStorage.getItem('kh_token') !== 'tok-g' && !!localStorage.getItem('kh_gia_han'), null, { timeout: 8000 });
      await cho(1200);
      const hoiTin = () => pos.goi.filter((g) => g.duong === '/thong-bao').length;
      const h0 = hoiTin();
      // vẽ lại Trang chủ sau gia hạn (sang Menu rồi về): chuông phải còn NGAY, không bỏ danh sách / hỏi lại POS (cùng khách, trong 60 giây)
      await t5.locator('.tabbar, .mr-tren nav').getByText('Menu').filter({ visible: true }).first().click(); await t5.waitForURL(/\/menu/);
      await t5.locator('.tabbar, .mr-tren nav').getByText('Trang chủ').filter({ visible: true }).first().click(); await t5.waitForURL(/\/trangchu/); await cho(150);
      const conChuong = (await t5.locator('#home .tin-chuong').count()) === 1;
      await t5.locator('#home .tin-chuong').click(); await t5.locator('#hoptin .tin-o').first().waitFor({ timeout: 4000 }).catch(() => {});
      const tinSau = await t5.locator('#hoptin .tin-o .t').allInnerTexts();
      const h1 = hoiTin();
      k(`B10 [${rong}] tự gia hạn (token mới, cùng khách) khi đứng ở Trang chủ → vẽ lại Trang chủ: chuông VẪN còn ngay, /thongbao vẫn có tin của khách, KHÔNG bỏ danh sách / hỏi lại POS (cùng phiên)`,
        chuongTruoc && pos.goi.filter((g) => g.duong === '/gia-han').length > giaHan0 && conChuong && h1 === h0 && J(tinSau) === J(['Đơn APP0005 của Linh']), J({ chuongTruoc, conChuong, tinSau, h0, h1 }));
      pos.tinh.chamGiaHan = 0;
      await t5.close();
    } catch (e) { k(`[${rong}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${rong}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  await trinh.close();
}
