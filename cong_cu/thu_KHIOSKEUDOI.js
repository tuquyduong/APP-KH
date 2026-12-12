#!/usr/bin/env node
// THỬ KH-IOS-KEU-DOI — App iPhone khung v3: nhắc mang tiếng khách ghi (`am_thanh`) thì khung tự kêu cả khi App đang mở → App web KHÔNG phát tiếng trong trang nữa
// (phiếu KH-IOS-NHO mục B; thư chat iPhone 12.12 11:00 câu 4).
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): src/tiengNhac.js + src/nhacMay.js chạy THẬT trong luồng riêng cho từng loại khung (ngoài khung / v1 / v2 / v3 / v3 tắt công tắc)
//   với Capacitor + IndexedDB giả: hàm MỘT chỗ phatTrongTrang(tieng), bất biến "không phát trong trang ⇔ nhắc trên máy có am_thanh"; đọc nguồn DaiNhacViec.jsx.
// Phần 2 (Chromium; không có Playwright / KHONG_TRINH_DUYET=1 → "BỎ QUA", không tính ca): App thật, tới giờ nhắc khi App đang mở — đếm HTMLMediaElement.play:
//   (a) khung v3 + tiếng → 0 lần, dải vẫn hiện; (b) khung v3 công tắc tắt → phát; (c) khung v2 → phát; (d) web → phát.
// Chạy: node cong_cu/thu_KHIOSKEUDOI.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads');

const GOC = path.join(__dirname, '..');
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const doc = (f) => boCT(docTho(f));
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const cho = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (x) => JSON.stringify(x);

const TIENG = { id: 't1', ten: 'Uống thuốc tối', lan: 3 };
const KE_HOACH = { v: 1, viec: [{ id: 'v1', ngay: '2026-11-08', gio: '09:02', tieu: 'Uống thuốc', nhac: 542, xong: false, tieng: TIENG }] };
const KHUNG = ['ngoai', 'v1', 'v2', 'v3', 'v3_tat'];

// ── Capacitor giả (Node) ──
function capGia(cau_noi) {
  const P = {
    TQDKhung: { thongTin: () => Promise.resolve({ cau_noi, phien_ban_app: '1.2.0', ma_goi_web: 'abc' }), goiSanSang: () => Promise.resolve({}), xoaTieng: () => Promise.resolve({ da_xoa: 0 }) },
    LocalNotifications: { checkPermissions: () => Promise.resolve({ display: 'granted' }) },
  };
  return { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: P };
}
// ── IndexedDB giả (đủ cho tiengNhac.js) ──
function idbGia() {
  const kho = new Map();
  const tre = (f) => setTimeout(f, 0);
  const csdl = (bang) => ({
    createObjectStore() {}, close() {},
    transaction() {
      const tx = {};
      const viec = (f) => { const r = {}; tre(() => { r.result = f(); if (r.onsuccess) r.onsuccess(); tre(() => tx.oncomplete && tx.oncomplete()); }); return r; };
      tx.objectStore = () => ({ put: (v) => viec(() => { bang.set(v.id, v); }), get: (id) => viec(() => bang.get(id)), getAll: () => viec(() => [...bang.values()]), delete: (id) => viec(() => { bang.delete(id); }) });
      return tx;
    },
  });
  return {
    kho,
    open(ten) { const r = {}; tre(() => { const moi = !kho.has(ten); if (moi) kho.set(ten, new Map()); r.result = csdl(kho.get(ten)); if (moi && r.onupgradeneeded) r.onupgradeneeded(); r.onsuccess(); }); return r; },
    deleteDatabase(ten) { const r = {}; tre(() => { kho.delete(ten); if (r.onsuccess) r.onsuccess(); }); return r; },
  };
}

// ═════ Luồng riêng: mỗi loại khung một bản mô-đun (iphone.js hỏi số cầu nối một lần / bản) ═════
async function chayLuong({ khung }) {
  globalThis.window = khung === 'ngoai' ? {} : { Capacitor: capGia({ v1: 1, v2: 2, v3: 3, v3_tat: 3 }[khung]) };
  const idb = idbGia();
  globalThis.indexedDB = idb;
  idb.kho.set('kh_tieng_nhac', new Map([['t1', { id: 't1', ten: TIENG.ten, giay: 2, mime: 'audio/mp4', blob: new Blob([new Uint8Array(8)]), luc: 1 }]])); // tiếng khách đã ghi trên máy
  globalThis.MediaRecorder = class {};
  Object.defineProperty(globalThis, 'navigator', { value: { mediaDevices: { getUserMedia() {} } }, configurable: true });
  const ND = await nap('src/noiDung/nd.js');
  if (khung === 'v3_tat') ND.datBanNoiDung({ so_ban: 9, gia_tri: { 'hien.ip.ghiAm': false } });
  const TN = await nap('src/tiengNhac.js'), NM = await nap('src/nhacMay.js');
  const ra = { coHam: typeof TN.phatTrongTrang === 'function' };
  await TN.hoiGhiAmMay(); // như App.jsx lúc mở App
  await TN.dsTieng(); // như DaiNhacViec.phatTiengViec lúc tới giờ (nạp lại tập id trên máy)
  const phat = (t) => (ra.coHam ? TN.phatTrongTrang(t) : 'khong_co_ham');
  ra.phat = phat(TIENG); // việc có tiếng có trên máy
  ra.phatThieu = phat({ id: 'tKhac', ten: 'Đã xoá', lan: 2 }); // việc trỏ tiếng KHÔNG có trên máy (khung không có chuông này)
  ra.phatRong = phat(null);
  // Nhắc trên máy đúng như dungKeHoach.dongBoNhac đặt (cùng tham số)
  const KH = await nap('src/kehoach.js');
  const ban = { ...KH.keHoachTrong(), viec: KE_HOACH.viec.map((v) => ({ ...v })) };
  const ds = NM.dsNhacMay(ban, '2026-11-08 09:00:00', undefined, { coTieng: TN.tiengLamChuongMay() ? TN.tiengCoTrenMay : null });
  ra.amThanh = ds.some((n) => !!n.am_thanh);
  ra.soNhac = ds.length;
  return ra;
}

if (!isMainThread) {
  chayLuong(workerData).then((r) => parentPort.postMessage({ r }), (e) => parentPort.postMessage({ loi: String(e && e.stack) }));
} else chinh();

function chayTrongLuong(khung) {
  return new Promise((xong) => {
    const w = new Worker(__filename, { workerData: { khung } });
    w.once('message', (m) => { xong(m); w.terminate(); });
    w.once('error', (e) => xong({ loi: String(e && e.stack) }));
  });
}

function chinh() {
  let dat = 0, hong = 0;
  const k = (ten, dung, them = '') => {
    if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 400) : ''}`); }
  };

  (async () => {
    console.log('Phần 1 — tiengNhac.phatTrongTrang (luồng riêng mỗi loại khung, Capacitor + IndexedDB giả) + nguồn');
    const R = {};
    for (const x of KHUNG) { const m = await chayTrongLuong(x); R[x] = m.r || { loi: m.loi }; }
    const r = (x) => R[x] || {};
    k('A1 src/tiengNhac.js xuất phatTrongTrang(tieng) — MỘT chỗ quyết định phát tiếng trong trang khi tới giờ', KHUNG.every((x) => r(x).coHam === true), J(R).slice(0, 300));
    k('A2 (a) khung v3 + việc có tiếng (nhắc trên máy mang am_thanh) → KHÔNG phát trong trang', r('v3').phat === false && r('v3').amThanh === true, J(r('v3')));
    k('A3 (b) khung v3 nhưng công tắc hien.ip.ghiAm TẮT (nhắc KHÔNG am_thanh) → phát như cũ', r('v3_tat').phat === true && r('v3_tat').amThanh === false, J(r('v3_tat')));
    k('A4 (c) khung v2 + việc có tiếng (khung v2 không nhận chuông) → phát như cũ', r('v2').phat === true && r('v2').amThanh === false, J(r('v2')));
    k('A4 khung v1 + việc có tiếng → phát như cũ', r('v1').phat === true && r('v1').amThanh === false, J(r('v1')));
    k('A5 (d) ngoài App iPhone (web) + việc có tiếng → phát như cũ', r('ngoai').phat === true && r('ngoai').amThanh === false, J(r('ngoai')));
    k('A6 khung v3: việc trỏ tiếng KHÔNG có trên máy (nhắc chuông App, không am_thanh) → không chặn (phatTrongTrang true; dải tự báo thiếu tiếng như cũ); không tiếng → true',
      r('v3').phatThieu === true && r('v3').phatRong === true, J(r('v3')));
    k('A7 bất biến mọi loại khung: "không phát trong trang" ⇔ nhắc trên máy (dsNhacMay như dongBoNhac) có am_thanh — không kêu đôi, không câm',
      KHUNG.every((x) => r(x).coHam === true && r(x).phat === !r(x).amThanh), J(KHUNG.map((x) => [x, r(x).phat, r(x).amThanh])));

    const dnv = doc('src/components/DaiNhacViec.jsx'), tn = doc('src/tiengNhac.js'), ip = doc('src/iphone.js');
    const thanPhat = (/const phatTiengViec = async \(tieng\) => \{([\s\S]*?)\n {2}\};/.exec(dnv) || [])[1] || '';
    const viTri = (re) => { const m = re.exec(thanPhat); return m ? m.index : -1; };
    const iDs = viTri(/await dsTieng\(\)/), iChan = viTri(/if \(!phatTrongTrang\(tieng\)\) return;/), iDoc = viTri(/await docTieng\(/), iPhat = viTri(/phatTieng\(t\.blob, tieng\.lan\)/);
    k('B1 DaiNhacViec.phatTiengViec hỏi phatTrongTrang(tieng) SAU khi nạp tập id (dsTieng) và TRƯỚC docTieng / phatTieng; dải nhắc vẫn hiện (datDai không đổi)',
      iDs >= 0 && iChan > iDs && iDoc > iChan && iPhat > iDoc && /import \{[^}]*\bphatTrongTrang\b[^}]*\} from '\.\.\/tiengNhac\.js'/.test(dnv) && /datDai\(\{ di:/.test(dnv), J({ iDs, iChan, iDoc, iPhat }));
    k('B2 điều kiện ở MỘT chỗ: phatTrongTrang = !(tieng && tiengLamChuongMay() && tiengCoTrenMay(tieng.id)) — đúng điều kiện dungKeHoach.dongBoNhac gắn am_thanh',
      /export const phatTrongTrang = \(tieng\) => !\(tieng && tiengLamChuongMay\(\) && tiengCoTrenMay\(tieng\.id\)\);/.test(tn)
      && /\{ coTieng: tiengLamChuongMay\(\) \? tiengCoTrenMay : null \}/.test(doc('src/components/dungKeHoach.js')));
    {
      const src = [];
      const di = (d) => { for (const t of fs.readdirSync(path.join(GOC, d), { withFileTypes: true })) { const p = path.posix.join(d, t.name); if (t.isDirectory()) di(p); else if (/\.(jsx?|mjs)$/.test(t.name)) src.push(p); } };
      di('src');
      const dungHam = src.filter((f) => /phatTrongTrang\(/.test(doc(f)) && f !== 'src/tiengNhac.js');
      const goiPhat = src.filter((f) => /phatTieng\(/.test(doc(f)) && f !== 'src/tiengNhac.js');
      const raiKhung = src.filter((f) => f !== 'src/tiengNhac.js' && f !== 'src/iphone.js' && /phatTieng\(/.test(doc(f)) && /daBietKhungV3|khungV3\(/.test(doc(f)));
      k('B3 không rải điều kiện: chỉ DaiNhacViec.jsx gọi phatTrongTrang; nơi phát khác chỉ là "Nghe thử" của TiengNhac.jsx (khách tự bấm); không tệp phát nào tự dò khung v3',
        J(dungHam) === J(['src/components/DaiNhacViec.jsx']) && J(goiPhat.sort()) === J(['src/components/DaiNhacViec.jsx', 'src/components/TiengNhac.jsx']) && raiKhung.length === 0, J({ dungHam, goiPhat, raiKhung }));
    }
    k('B4 đúng ở cả cầu nối gói web 2 lẫn 3: khung v3 nhận theo số KHUNG báo (thongTin().cau_noi >= 3), không theo CAU_NOI_PHIEN_BAN của gói web — luồng v3 trên chạy với gói cau_noi 2',
      /export function khungV3\(\) \{ return trongAppIphone\(\) \? cauNoiKhung\(\)\.then\(\(n\) => n >= 3\)/.test(ip) && /export const daBietKhungV3 = \(\) => trongAppIphone\(\) && soCauNoi >= 3;/.test(ip)
      && !/CAU_NOI_PHIEN_BAN/.test((/function cauNoiKhung\(\) \{[\s\S]*?\n\}/.exec(ip) || [''])[0]) && r('v3').phat === false);
    k('B5 không đổi nhacMay.js / cầu nối: nhắc trên máy của việc có tiếng ở khung v3 vẫn đủ 3 lần có am_thanh; khung v2 / web một nhắc', r('v3').soNhac === 3 && r('v2').soNhac === 1 && r('ngoai').soNhac === 1, J([r('v3').soNhac, r('v2').soNhac, r('ngoai').soNhac]));

    console.log('Phần 2 — Chromium (App thật, Capacitor giả, tới giờ nhắc khi App đang mở)');
    let pw = null;
    if (process.env.KHONG_TRINH_DUYET !== '1') { try { pw = require('playwright'); } catch { /* không có */ } } // CLAUDE.md §9
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này (hoặc KHONG_TRINH_DUYET=1) — các ca trình duyệt CHƯA chạy');
    else await trinhDuyet(pw, k);

    console.log(`\n${dat} đạt · ${hong} hỏng`);
    process.exit(hong ? 1 : 0);
  })().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
}

// ── Capacitor giả trong trang: nhắc đã đặt ở window.__dat ──
function capTrang(cfg) {
  const S = { cau_noi: 3, ...cfg };
  const dat = {};
  window.__dat = dat;
  const P = (f) => (t) => Promise.resolve(f ? f(t) : {});
  const dang = () => Promise.resolve({ remove() {} });
  window.Capacitor = {
    isNativePlatform: () => true, getPlatform: () => 'ios',
    Plugins: {
      TQDKhung: { thongTin: P(() => ({ cau_noi: S.cau_noi, phien_ban_app: '1.2.0', ma_goi_web: 'abcdef0123' })), goiSanSang: P(), luuTieng: P((t) => ({ am_thanh: `tqd_tieng_${t.id}.caf`, giay: 2 })), xoaTieng: P(() => ({ da_xoa: 0 })) },
      LocalNotifications: {
        checkPermissions: P(() => ({ display: 'granted' })), requestPermissions: P(() => ({ display: 'granted' })),
        getPending: P(() => ({ notifications: Object.keys(dat).map((id) => ({ id: +id })) })),
        cancel: P((t) => { t.notifications.forEach((n) => { delete dat[n.id]; }); }),
        schedule: P((t) => { t.notifications.forEach((n) => { dat[n.id] = { id: n.id, sound: n.sound || null }; }); }),
        addListener: dang,
      },
      PushNotifications: { checkPermissions: P(() => ({ receive: 'prompt' })), addListener: dang },
      AppLauncher: { openUrl: P(() => ({ completed: true })) },
      App: { addListener: dang },
    },
  };
}

async function trinhDuyet(pw, k) {
  const esbuild = require('esbuild');
  const chung = { bundle: true, write: false, outdir: path.join(GOC, '.nhap_thu'), format: 'iife', jsx: 'automatic', logLevel: 'silent', external: ['/anh/*', '/fonts/*', '/huy_hieu/*'],
    loader: { '.json': 'json', '.svg': 'dataurl', '.webp': 'dataurl', '.png': 'dataurl', '.woff2': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' } };
  const kq = esbuild.buildSync({ ...chung, entryPoints: [path.join(GOC, 'src/main.jsx')] }).outputFiles;
  const goi = kq.find((f) => f.path.endsWith('.js')).text, css = (kq.find((f) => f.path.endsWith('.css')) || { text: '' }).text;
  const html = doc('index.html').replace(/<script type="module" src="\/src\/main.jsx"><\/script>/, '<script src="/bundle.js"></script>').replace(/<link[^>]*(googleapis|gstatic|preload)[^>]*>/g, '').replace('</head>', '<link rel="stylesheet" href="/bundle.css"></head>');
  const LM = await nap('src/luuMay.js');
  const SDT = '0901234567', GOC_URL = 'https://kh.test';
  const trinh = await pw.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const MOC_GIO = '2026-11-08T02:00:00Z'; // = 09:00 ngày 8.11.2026 giờ VN; việc nhắc 09:02

  async function ca(ten, { khung = null, luu = {} } = {}, chay) {
    const ctx = await trinh.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    const t = await ctx.newPage(), loi = [];
    t.on('pageerror', (e) => loi.push(e.message)); t.on('dialog', (d) => d.dismiss());
    await t.addInitScript(({ luu }) => {
      if (!sessionStorage.getItem('da_gieo')) {
        sessionStorage.setItem('da_gieo', '1');
        for (const [x, v] of Object.entries(luu)) localStorage.setItem(x, v);
        const r = indexedDB.open('kh_tieng_nhac', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('tieng', { keyPath: 'id' });
        r.onsuccess = () => { const tx = r.result.transaction('tieng', 'readwrite'); tx.objectStore('tieng').put({ id: 't1', ten: 'Uống thuốc tối', giay: 2, mime: 'audio/mp4', blob: new Blob([new Uint8Array(512)], { type: 'audio/mp4' }), luc: 1 }); tx.oncomplete = () => r.result.close(); };
      }
      sessionStorage.setItem('kh_da_xem_man_dau', '1');
      window.__phat = []; // đếm mọi lần phát trong trang (không phát thật)
      HTMLMediaElement.prototype.play = function () { window.__phat.push(Date.now()); return Promise.resolve(); };
      HTMLMediaElement.prototype.pause = function () {};
    }, { luu: { kh_token: 'tok-' + SDT, kh_chu: LM.dauVet(SDT), kh_kehoach: J(KE_HOACH), ...luu } });
    if (khung) await t.addInitScript(capTrang, khung);
    await t.clock.install({ time: new Date(MOC_GIO) });
    await t.route(`${GOC_URL}/**`, async (r) => {
      const p = new URL(r.request().url()).pathname, json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (p === '/bundle.css') return r.fulfill({ contentType: 'text/css', body: css });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: html });
      if (p === '/api/kh/toi') return json(200, { khach: { sdt: SDT, ten: 'Khách thử', ngay_tao: '2026-01-01 00:00:00', qr: 'QR' } });
      return json(500, { error: 'chưa giả', code: 'LOI_GIA' });
    });
    try { await chay(t, loi); } catch (e) { k(`ca "${ten}" chạy không lỗi`, false, String(e && e.message).split('\n').slice(0, 3).join(' | ')); } finally { await ctx.close(); }
  }
  const toiGio = async (t) => { // 09:00 → 09:02:15: bộ hỏi 15 giây thấy mốc 09:02 → dải nhắc; rồi đủ 70 giây cho 3 lần lặp (0 / 30 / 60 giây)
    await t.goto(GOC_URL + '/trangchu'); await t.waitForSelector('.phone');
    await t.clock.runFor(135 * 1000); await t.locator('.dai-nhac').waitFor();
    await t.clock.runFor(100); await t.waitForTimeout(300); await t.clock.runFor(100);
    await t.clock.runFor(70 * 1000); await t.waitForTimeout(200);
    return { phat: await t.evaluate(() => window.__phat.length), dai: await t.locator('.dai-nhac').count(), nhac: await t.evaluate(() => (window.__dat ? Object.values(window.__dat) : null)) };
  };
  const tatCongTac = { kh_nd_ban: JSON.stringify({ so_ban: 9, gia_tri: { 'hien.ip.ghiAm': false } }) };

  await ca('a_v3', { khung: { cau_noi: 3 } }, async (t, loi) => {
    const d = await toiGio(t);
    k('C1 (a) khung v3 + việc có tiếng: nhắc trên máy mang sound tqd_tieng_t1.caf (khung kêu) — App web phát trong trang 0 lần; dải nhắc VẪN hiện',
      d.phat === 0 && d.dai === 1 && Array.isArray(d.nhac) && d.nhac.length === 3 && d.nhac.every((n) => n.sound === 'tqd_tieng_t1.caf'), J(d));
    k('C9 (a) không lỗi JS', loi.length === 0, loi.join(' | '));
  });
  await ca('b_v3_tat', { khung: { cau_noi: 3 }, luu: tatCongTac }, async (t) => {
    const d = await toiGio(t);
    k('C2 (b) khung v3 + công tắc hien.ip.ghiAm TẮT: nhắc trên máy KHÔNG sound → App web phát trong trang như cũ (3 lần, lan 3)', d.phat === 3 && d.dai === 1 && Array.isArray(d.nhac) && d.nhac.every((n) => n.sound === null), J(d));
  });
  await ca('c_v2', { khung: { cau_noi: 2 } }, async (t) => {
    const d = await toiGio(t);
    k('C3 (c) khung v2 + việc có tiếng → App web phát trong trang như cũ (3 lần)', d.phat === 3 && d.dai === 1, J(d));
  });
  await ca('d_web', {}, async (t, loi) => {
    const d = await toiGio(t);
    k('C4 (d) ngoài App iPhone (web) + việc có tiếng → phát trong trang như cũ (3 lần)', d.phat === 3 && d.dai === 1, J(d));
    k('C9 (d) không lỗi JS', loi.length === 0, loi.join(' | '));
  });
  await trinh.close();
}
