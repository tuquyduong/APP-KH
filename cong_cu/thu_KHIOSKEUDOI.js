#!/usr/bin/env node
// THỬ KH-IOS-KEU-DOI — App iPhone khung v3: nhắc mang tiếng khách ghi (`am_thanh`) thì khung tự kêu cả khi App đang mở → App web KHÔNG phát tiếng trong trang nữa
// (phiếu KH-IOS-NHO mục B; thư chat iPhone 12.12 11:00 câu 4).
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): src/iphone.js + src/tiengNhac.js + src/nhacMay.js chạy THẬT trong luồng riêng cho từng ca (khung, quyền, schedule lỗi / treo,
//   ngoài 60 nhắc, lần đồng bộ mới, công tắc đổi giữa phiên) với Capacitor + IndexedDB giả: hàm MỘT chỗ nhacMay.phatTrongTrang(mốc); bất biến "không phát trong trang ⇔ mọi
//   lần kêu của mốc đã đặt THÀNH CÔNG trên máy với chuông của tiếng"; đọc nguồn DaiNhacViec.jsx / iphone.js / App.jsx.
// Phần 2 (Chromium; không có Playwright / KHONG_TRINH_DUYET=1 → "BỎ QUA", không tính ca): App thật, tới giờ nhắc khi App đang mở — đếm HTMLMediaElement.play:
//   (a) khung v3 + tiếng + nhắc đã đặt thành công → 0 lần, dải vẫn hiện; (b) công tắc tắt → phát; (c) khung v2 → phát; (d) web → phát;
//   (soát v1) quyền denied / prompt, schedule ném lỗi, công tắc tắt giữa phiên → phát.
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

const TIENG = { id: 't1', ten: 'Uống thuốc tối' }, LAN = 3; // số lần kêu: cài đặt chung kh_chuong (KH-NHAC-3), không nằm trong việc
const VIEC = { id: 'v1', ngay: '2031-11-20', gio: '09:02', tieu: 'Uống thuốc', nhac: 542, xong: false, tieng: TIENG };
const BAY = '2031-11-20 09:00:00'; // tương lai: iphone.js bỏ nhắc đã qua theo đồng hồ máy thật
// Ca chạy trong luồng riêng: khung (cau_noi), quyền, schedule, công tắc, …
const CA = {
  ngoai: { khung: 0 }, v1: { khung: 1 }, v2: { khung: 2 }, v3: { khung: 3 },
  v3_tat: { khung: 3, tat: true }, v3_tuChoi: { khung: 3, quyen: 'denied' }, v3_chuaHoi: { khung: 3, quyen: 'prompt' },
  v3_nem: { khung: 3, schedule: 'nem' }, v3_treo: { khung: 3, schedule: 'treo' }, v3_ngoai60: { khung: 3, ngoai60: true },
  v3_lanMoi: { khung: 3, lanMoi: true }, v3_doiCongTac: { khung: 3, doiCongTac: true }, v3_thieuTieng: { khung: 3, thieuTieng: true }, v3_motLan: { khung: 3, lan: 1 },
};
const TEN = Object.keys(CA);

// ── Capacitor giả (Node): `dat` = thông báo khung đang giữ (cancel xoá, schedule thành công thêm) ──
function capGia(cfg, dat) {
  const S = { quyen: 'granted', ...cfg };
  const P = {
    TQDKhung: { thongTin: () => Promise.resolve({ cau_noi: S.khung, phien_ban_app: '1.2.0', ma_goi_web: 'abc' }), goiSanSang: () => Promise.resolve({}), xoaTieng: () => Promise.resolve({ da_xoa: 0 }) },
    LocalNotifications: {
      checkPermissions: () => Promise.resolve({ display: S.quyen }),
      getPending: () => (S.treoPending ? new Promise(() => {}) : Promise.resolve({ notifications: [...dat.keys()].map((id) => ({ id })) })),
      cancel: (t) => { t.notifications.forEach((n) => dat.delete(n.id)); return Promise.resolve({}); },
      schedule: (t) => {
        if (S.schedule === 'nem') return Promise.reject(new Error('schedule hỏng'));
        if (S.schedule === 'treo') return new Promise(() => {});
        t.notifications.forEach((n) => dat.set(n.id, { sound: n.sound || null, at: n.schedule.at.getTime() }));
        return Promise.resolve({});
      },
    },
  };
  return { cap: { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: P }, S };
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

// ═════ Luồng riêng: mỗi ca một bản mô-đun THẬT (iphone.js / tiengNhac.js / nhacMay.js) với Capacitor + IndexedDB giả ═════
async function chayLuong({ ten }) {
  const cfg = CA[ten], dat = new Map(), lan = cfg.lan || LAN;
  const g = cfg.khung ? capGia(cfg, dat) : null;
  globalThis.window = g ? { Capacitor: g.cap } : {};
  globalThis.localStorage = { getItem: (x) => (x === 'kh_chuong' ? J({ mac: null, lan }) : null), setItem() {}, removeItem() {} };
  const idb = idbGia();
  globalThis.indexedDB = idb;
  if (!cfg.thieuTieng) idb.kho.set('kh_tieng_nhac', new Map([['t1', { id: 't1', ten: TIENG.ten, giay: 2, mime: 'audio/mp4', blob: new Blob([new Uint8Array(8)]), luc: 1 }]]));
  globalThis.MediaRecorder = class {};
  Object.defineProperty(globalThis, 'navigator', { value: { mediaDevices: { getUserMedia() {} } }, configurable: true });
  const ND = await nap('src/noiDung/nd.js');
  if (cfg.tat) ND.datBanNoiDung({ so_ban: 9, gia_tri: { 'hien.ip.ghiAm': false } });
  const TN = await nap('src/tiengNhac.js'), NM = await nap('src/nhacMay.js'), IP = await nap('src/iphone.js'), KH = await nap('src/kehoach.js'), LAP = await nap('src/kehoachLap.js');
  const ra = { coHam: typeof NM.phatTrongTrang === 'function' };
  let ban = { ...KH.keHoachTrong(), viec: [{ ...VIEC }] };
  if (cfg.ngoai60) { // việc có tiếng ngày 25, 60 việc khác ngày 21 → 60 nhắc GẦN hơn chiếm hết chỗ
    ban.viec[0] = { ...VIEC, ngay: '2031-11-25' };
    ban.viec.push(...Array.from({ length: 60 }, (_, i) => ({ id: `f${i}`, ngay: '2031-11-21', gio: '', tieu: `Việc ${i}`, nhac: 480 + i, xong: false })));
  }
  const bay = LAP.phutTuGio(BAY), homNay = KH.homNayTuGio(BAY);
  // Mốc nhắc của việc có tiếng — đúng như DaiNhacViec dựng (mocNhacTrong của bangCoNhac)
  const mocCua = () => LAP.mocNhacTrong(KH.bangCoNhac(ban, homNay, undefined), bay, bay + 30 * 1440).find((x) => x.v.tieng);
  const phat = () => (ra.coHam ? NM.phatTrongTrang(mocCua()) : 'khong_co_ham');
  // "Nhắc của mốc đã đặt với chuông": mọi lần kêu (0 / 30 / 60 giây) có trong thông báo khung đang giữ với sound của tiếng
  const daDatDu = () => {
    const x = mocCua(), [y, m, d] = LAP.chuoiJd(x.j).split('-').map(Number);
    return TN.lichLap(lan).every((giay) => { const at = new Date(y, m - 1, d, 0, x.v.nhac, giay).getTime(); return [...dat.values()].some((n) => n.at === at && n.sound === 'tqd_tieng_t1.caf'); });
  };
  const dongBo = () => IP.dongBoNhacMay(NM.dsNhacMay(ban, BAY, undefined, { coTieng: TN.tiengLamChuongMay() ? TN.tiengCoTrenMay : null })); // = dungKeHoach.dongBoNhac
  await TN.hoiGhiAmMay(); // như App.jsx lúc mở App
  await TN.dsTieng(); // như DaiNhacViec lúc tới giờ
  ra.truocDongBo = phat();
  if (cfg.schedule === 'treo') {
    const p = dongBo();
    await cho(200);
    ra.dangTreo = phat();
    ra.kq = await p; // hẹn 10 giây của iphone.js
  } else ra.kq = await dongBo();
  ra.phat = phat();
  ra.daDat = !!g && daDatDu();
  ra.soDat = dat.size;
  if (cfg.lanMoi) { // lần đồng bộ MỚI bắt đầu (getPending treo) → chưa chắc nhắc nào còn → phát
    g.S.treoPending = true;
    dongBo();
    await cho(50);
    ra.lanMoi = phat();
  }
  if (cfg.doiCongTac) { // công tắc tắt giữa phiên → App đồng bộ lại (App.jsx khung3) → nhắc không còn chuông → phát
    ra.truocDoi = ra.phat;
    ND.datBanNoiDung({ so_ban: 9, gia_tri: { 'hien.ip.ghiAm': false } });
    ra.kq2 = await dongBo();
    ra.phat = phat();
    ra.daDat = daDatDu();
  }
  ra.phatRong = ra.coHam ? NM.phatTrongTrang({ v: { id: 'x', tieu: 'X', nhac: 600 }, j: mocCua().j, moc: 0 }) : 'khong_co_ham';
  return ra;
}

if (!isMainThread) {
  chayLuong(workerData).then((r) => parentPort.postMessage({ r }), (e) => parentPort.postMessage({ loi: String(e && e.stack) }));
} else chinh();

function chayTrongLuong(ten) {
  return new Promise((xong) => {
    const w = new Worker(__filename, { workerData: { ten } });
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
    console.log('Phần 1 — nhacMay.phatTrongTrang + iphone.js (tập nhắc đã đặt thành công) — luồng riêng mỗi ca, Capacitor + IndexedDB giả');
    const R = {};
    const kqs = await Promise.all(TEN.map((x) => chayTrongLuong(x)));
    TEN.forEach((x, i) => { R[x] = kqs[i].r || { loi: kqs[i].loi }; });
    const r = (x) => R[x] || {};
    k('A1 src/nhacMay.js xuất phatTrongTrang(mốc) — MỘT chỗ quyết định phát tiếng trong trang khi tới giờ', TEN.every((x) => r(x).coHam === true), J(R).slice(0, 300));
    k('A2 (a) khung v3 + quyền cho phép + đồng bộ thành công: mọi lần kêu của mốc đã đặt với chuông → KHÔNG phát trong trang', r('v3').phat === false && r('v3').daDat === true && r('v3').kq.da_dat === 3, J(r('v3')));
    k('A2 cài đặt chung 1 lần → máy đặt đúng 1 nhắc, đủ rồi nên trang không phát thêm', r('v3_motLan').phat === false && r('v3_motLan').soDat === 1, J(r('v3_motLan')));
    k('A2 trước lần đồng bộ thành công đầu tiên (mở App, chưa đặt gì) → PHÁT', r('v3').truocDongBo === true, J(r('v3')));
    k('A3 (b) khung v3, công tắc hien.ip.ghiAm TẮT (nhắc không chuông) → phát', r('v3_tat').phat === true && r('v3_tat').daDat === false, J(r('v3_tat')));
    k('A4 (c) khung v2 / v1 + việc có tiếng → phát', r('v2').phat === true && r('v1').phat === true, J([r('v2'), r('v1')]));
    k('A5 (d) ngoài App iPhone (web) → phát', r('ngoai').phat === true, J(r('ngoai')));
    k('A6 (soát v1) khung v3, iPhone TỪ CHỐI thông báo (denied): đồng bộ { loi: TU_CHOI }, máy không đặt gì → PHÁT (không câm)', r('v3_tuChoi').phat === true && r('v3_tuChoi').kq.loi === 'TU_CHOI' && r('v3_tuChoi').soDat === 0, J(r('v3_tuChoi')));
    k('A6 (soát v1) khung v3, CHƯA hỏi quyền (prompt) → PHÁT', r('v3_chuaHoi').phat === true && r('v3_chuaHoi').kq.loi === 'TU_CHOI' && r('v3_chuaHoi').soDat === 0, J(r('v3_chuaHoi')));
    k('A6 (soát v1) khung v3, schedule ném lỗi → { loi } → PHÁT', r('v3_nem').phat === true && !!r('v3_nem').kq.loi && r('v3_nem').soDat === 0, J(r('v3_nem')));
    k('A6 (soát v1) khung v3, schedule treo: đang chờ → PHÁT; hết hẹn 10 giây → { loi } → vẫn PHÁT', r('v3_treo').dangTreo === true && r('v3_treo').phat === true && !!r('v3_treo').kq.loi, J(r('v3_treo')));
    k('A6 (soát v1) khung v3, mốc nằm NGOÀI 60 nhắc gần nhất (không được đặt) → PHÁT', r('v3_ngoai60').phat === true && r('v3_ngoai60').daDat === false && r('v3_ngoai60').soDat === 60, J(r('v3_ngoai60')));
    k('A6 (soát v1) lần đồng bộ MỚI vừa bắt đầu (chưa xong) → tập cũ đã xoá → PHÁT (hỏng giữa chừng thì quay về phát trong trang)', r('v3_lanMoi').phat === false && r('v3_lanMoi').lanMoi === true, J(r('v3_lanMoi')));
    k('A6 (soát v1) công tắc tắt GIỮA PHIÊN + đồng bộ lại → nhắc mất chuông → PHÁT (trước đó không phát)', r('v3_doiCongTac').truocDoi === false && r('v3_doiCongTac').phat === true && r('v3_doiCongTac').daDat === false, J(r('v3_doiCongTac')));
    k('A6 khung v3, tiếng KHÔNG có trên máy (nhắc chuông App) → phát; mốc không tiếng → true (DaiNhacViec không phát gì như cũ)', r('v3_thieuTieng').phat === true && r('v3').phatRong === true, J(r('v3_thieuTieng')));
    k('A7 bất biến MỌI ca: "không phát trong trang" ⇔ mọi lần kêu của chính mốc đó ĐÃ ĐẶT THÀNH CÔNG trên máy với chuông của tiếng — không kêu đôi khi chắc, không câm khi không chắc',
      TEN.filter((x) => x !== 'v3_lanMoi').every((x) => r(x).coHam === true && r(x).phat === !r(x).daDat), J(TEN.map((x) => [x, r(x).phat, r(x).daDat])));

    const dnv = doc('src/components/DaiNhacViec.jsx'), nm = doc('src/nhacMay.js'), ip = doc('src/iphone.js'), app = doc('src/App.jsx');
    const thanPhat = (/const phatTiengViec = async \(moc\) => \{([\s\S]*?)\n {2}\};/.exec(dnv) || [])[1] || '';
    const viTri = (re) => { const m = re.exec(thanPhat); return m ? m.index : -1; };
    const iDs = viTri(/await dsTieng\(\)/), iChan = viTri(/if \(!phatTrongTrang\(moc\)\) return;/), iDoc = viTri(/await docTieng\(/), iPhat = viTri(/phatTieng\(t\.blob, soLanKeu\(\)\)/);
    k('B1 DaiNhacViec.phatTiengViec(mốc) hỏi phatTrongTrang(mốc) sau dsTieng / nhánh thiếu tiếng, TRƯỚC docTieng / phatTieng; dải nhắc vẫn hiện; truyền cả mốc { v, j, moc }',
      iDs >= 0 && iChan > iDs && iDoc > iChan && iPhat > iDoc && /import \{ phatTrongTrang \} from '\.\.\/nhacMay\.js'/.test(dnv) && /if \(coTieng\) phatTiengViec\(coTieng\)/.test(dnv) && /datDai\(\{ di:/.test(dnv), J({ iDs, iChan, iDoc, iPhat }));
    k('B2 một nguồn sự thật: iphone.js xoá tập NGAY khi lần đồng bộ bắt đầu (trước hàng đợi / huỷ), chỉ ghi sau schedule THÀNH CÔNG và còn là lần mới nhất; nhacMay so id + luc + chuông (cùng hàm lanNhac với dsNhacMay)',
      /const tu = \+\+thuTu;\s*daDatCoTieng = new Map\(\);[^\n]*\n\s*const kq = hang\.then/.test(ip) && /if \(d\.loi\) return d;\s*if \(!hetHan\(\)\) daDatCoTieng = new Map\(/.test(ip)
      && /nhacDaDatCoTieng\(idTuKhoa\(l\.khoa\), l\.luc, tenAmThanh\(t\.id\)\)/.test(nm) && /const l = lanNhac\(v, j, moc, giay, i\);/.test(nm));
    {
      const src = [];
      const di = (d) => { for (const t of fs.readdirSync(path.join(GOC, d), { withFileTypes: true })) { const p = path.posix.join(d, t.name); if (t.isDirectory()) di(p); else if (/\.(jsx?|mjs)$/.test(t.name)) src.push(p); } };
      di('src');
      const dungHam = src.filter((f) => /phatTrongTrang\(/.test(doc(f)) && f !== 'src/nhacMay.js');
      const dungTap = src.filter((f) => /nhacDaDatCoTieng/.test(doc(f)) && f !== 'src/iphone.js');
      const goiPhat = src.filter((f) => /phatTieng\(/.test(doc(f)) && f !== 'src/tiengNhac.js');
      k('B3 không rải điều kiện: chỉ DaiNhacViec.jsx gọi phatTrongTrang; chỉ nhacMay.js đọc tập nhắc đã đặt; nơi phát khác chỉ là "Nghe thử" (TiengNhac.jsx, ChuongCuaBan.jsx)',
        J(dungHam) === J(['src/components/DaiNhacViec.jsx']) && J(dungTap) === J(['src/nhacMay.js']) && J(goiPhat.sort()) === J(['src/components/ChuongCuaBan.jsx', 'src/components/DaiNhacViec.jsx', 'src/components/TiengNhac.jsx']), J({ dungHam, dungTap, goiPhat }));
    }
    k('B4 (soát v1) công tắc hien.ip.ghiAm đổi giữa phiên → đồng bộ lại ở MỘT chỗ: App.jsx khung3 = biet3 && ndHien(\'hien.ip.ghiAm\') trong phụ thuộc của hiệu ứng đồng bộ sẵn có',
      /const khung3 = biet3 && ndHien\('hien\.ip\.ghiAm'\);/.test(app) && /useEffect\(\(\) => \{ if \(!dangNhap\) dongBoNhacMay\(\[\]\); else if \(daBiet\) dongBoNhac\(\); \}, \[dangNhap, daBiet, khung3, dauNac\(\)\]\);/.test(app));
    k('B5 đúng ở cả gói cau_noi 2 lẫn 3: khung v3 theo số KHUNG báo (thongTin().cau_noi >= 3), không theo CAU_NOI_PHIEN_BAN — các ca v3 trên chạy với gói 2',
      /export function khungV3\(\) \{ return trongAppIphone\(\) \? cauNoiKhung\(\)\.then\(\(n\) => n >= 3\)/.test(ip) && !/CAU_NOI_PHIEN_BAN/.test((/function cauNoiKhung\(\) \{[\s\S]*?\n\}/.exec(ip) || [''])[0]) && r('v3').phat === false);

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
  const S = { cau_noi: 3, quyen: 'granted', ...cfg };
  const dat = {};
  window.__dat = dat;
  const P = (f) => (t) => Promise.resolve(f ? f(t) : {});
  const dang = () => Promise.resolve({ remove() {} });
  window.Capacitor = {
    isNativePlatform: () => true, getPlatform: () => 'ios',
    Plugins: {
      TQDKhung: { thongTin: P(() => ({ cau_noi: S.cau_noi, phien_ban_app: '1.2.0', ma_goi_web: 'abcdef0123' })), goiSanSang: P(), luuTieng: P((t) => ({ am_thanh: `tqd_tieng_${t.id}.caf`, giay: 2 })), xoaTieng: P(() => ({ da_xoa: 0 })) },
      LocalNotifications: {
        checkPermissions: P(() => ({ display: S.quyen })), requestPermissions: P(() => ({ display: S.quyen })),
        getPending: P(() => ({ notifications: Object.keys(dat).map((id) => ({ id: +id })) })),
        cancel: P((t) => { t.notifications.forEach((n) => { delete dat[n.id]; }); }),
        schedule: (t) => (S.nem ? Promise.reject(new Error('schedule hỏng')) : P((x) => { x.notifications.forEach((n) => { dat[n.id] = { id: n.id, sound: n.sound || null }; }); })(t)),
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

  async function ca(ten, { khung = null, luu = {}, banMoi = null } = {}, chay) {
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
    }, { luu: { kh_token: 'tok-' + SDT, kh_chu: LM.dauVet(SDT), kh_chuong: J({ mac: null, lan: LAN }), kh_kehoach: J({ v: 1, viec: [{ ...VIEC, ngay: '2026-11-08' }] }), ...luu } });
    if (khung) await t.addInitScript(capTrang, khung);
    await t.clock.install({ time: new Date(MOC_GIO) });
    await t.route(`${GOC_URL}/**`, async (r) => {
      const p = new URL(r.request().url()).pathname, json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (p === '/bundle.css') return r.fulfill({ contentType: 'text/css', body: css });
      if (p === '/api/nd/ban-dang-chay' && banMoi) { await banMoi.cho; return json(200, banMoi.ban); } // bản nội dung mới tới GIỮA PHIÊN (bài thả)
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
  for (const [ten, khung, nhan] of [['e_tuChoi', { cau_noi: 3, quyen: 'denied' }, 'iPhone TỪ CHỐI thông báo (denied)'], ['f_chuaHoi', { cau_noi: 3, quyen: 'prompt' }, 'CHƯA hỏi quyền (prompt)'],
    ['g_nem', { cau_noi: 3, nem: true }, 'schedule ném lỗi']]) {
    await ca(ten, { khung }, async (t, loi) => {
      const d = await toiGio(t);
      k(`C5 (soát v1) khung v3 + việc có tiếng, ${nhan}: máy không đặt nhắc nào → App web VẪN phát trong trang (3 lần), không câm`, d.phat === 3 && d.dai === 1 && Array.isArray(d.nhac) && d.nhac.length === 0, J(d));
      k(`C9 (${ten}) không lỗi JS`, loi.length === 0, loi.join(' | '));
    });
  }
  { // công tắc /admin tắt GIỮA PHIÊN: lúc mở nhắc có chuông → bản nội dung mới (hien.ip.ghiAm false) tới → App đồng bộ lại (nhắc mất chuông) → tới giờ phát trong trang
    let tha; const cho = new Promise((x) => { tha = x; });
    await ca('h_doiCongTac', { khung: { cau_noi: 3 }, banMoi: { cho, ban: { so_ban: 10, gia_tri: { 'hien.ip.ghiAm': false } } } }, async (t, loi) => {
      await t.goto(GOC_URL + '/trangchu'); await t.waitForSelector('.phone');
      let truoc = [];
      for (let i = 0; i < 40; i++) { truoc = await t.evaluate(() => Object.values(window.__dat)); if (truoc.length === 3) break; await t.waitForTimeout(100); }
      tha();
      let sau = [];
      for (let i = 0; i < 40; i++) { sau = await t.evaluate(() => Object.values(window.__dat)); if (sau.length === 1 && sau[0].sound === null) break; await t.waitForTimeout(100); }
      await t.clock.runFor(135 * 1000); await t.locator('.dai-nhac').waitFor();
      await t.clock.runFor(100); await t.waitForTimeout(300); await t.clock.runFor(100);
      await t.clock.runFor(70 * 1000); await t.waitForTimeout(200);
      const phat = await t.evaluate(() => window.__phat.length);
      k('C6 (soát v1) công tắc hien.ip.ghiAm tắt giữa phiên: nhắc trên máy đặt lại NGAY (3 nhắc có chuông → 1 nhắc chuông thường), tới giờ App web phát trong trang 3 lần',
        truoc.length === 3 && truoc.every((n) => n.sound === 'tqd_tieng_t1.caf') && sau.length === 1 && sau[0].sound === null && phat === 3, J({ truoc, sau, phat }));
      k('C9 (h) không lỗi JS', loi.length === 0, loi.join(' | '));
    });
  }
  await trinh.close();
}
