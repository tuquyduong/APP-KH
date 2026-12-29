#!/usr/bin/env node
// THỬ KH-IOS-GHIAM — App iPhone: ghi âm nhắc việc (phần web của cầu nối v3, thiet_ke/HOP_DONG_CAU_NOI_IOS.md mục 2c).
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): src/iphone.js hàm 16 / 17 / 4 mở rộng / khungV3 với Capacitor GIẢ; src/nhacMay.js (lần lặp có tiếng);
//   src/tiengNhac.js + src/luuMay.js chạy THẬT trong luồng riêng cho từng loại khung (ngoài khung / v2 / v3 / v3 lỗi / v3 tắt công tắc) với IndexedDB giả;
//   đọc nguồn + danh mục nội dung.
// Phần 2 (Chromium; không có Playwright / KHONG_TRINH_DUYET=1 → "BỎ QUA", không tính ca): App thật — khối ghi âm trong khung v3 / v2 / tắt / web, Lưu → hàm 16,
//   lỗi hàm 16, nhắc trên máy có tiếng lặp 30 giây, ảnh 360 / 390 / 430.
// Chạy: node cong_cu/thu_KHIOSGHIAM.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads');

const GOC = path.join(__dirname, '..');
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const doc = (f) => boCT(docTho(f));
let lanNap = 0;
const napMoi = (f) => import(`${pathToFileURL(path.join(GOC, f)).href}?lan=${++lanNap}`);
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const cho = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (x) => JSON.stringify(x);
const b64 = (u) => Buffer.from(u).toString('base64');
const byteNgauNhien = (n, hat = 7) => { const u = new Uint8Array(n); let x = hat; for (let i = 0; i < n; i++) { x = (x * 1103515245 + 12345) >>> 0; u[i] = x >>> 24; } return u; };

// ── Capacitor giả (Node): ghi mọi lời gọi [tên, tham số]; `cau_noi` khung báo; `ham` ghi đè 'Plugin.ham' → (tham) => kết quả | ném | Promise ──
function capGia({ cau_noi = 3, ham = {}, thieu = [] } = {}) {
  const ghi = [];
  const ph = (p, m, mac) => (...a) => { ghi.push([`${p}.${m}`, a[0]]); const f = ham[`${p}.${m}`]; return f ? f(a[0]) : Promise.resolve(typeof mac === 'function' ? mac(a[0]) : mac); };
  const P = {
    TQDKhung: {
      thongTin: ph('TQDKhung', 'thongTin', { cau_noi, phien_ban_app: '1.2.0', ma_goi_web: 'abc' }), goiSanSang: ph('TQDKhung', 'goiSanSang', {}),
      luuTieng: ph('TQDKhung', 'luuTieng', (t) => ({ am_thanh: `tqd_tieng_${t.id}.caf`, giay: 3 })), xoaTieng: ph('TQDKhung', 'xoaTieng', (t) => ({ da_xoa: t.id ? 1 : 4 })),
    },
    LocalNotifications: {
      checkPermissions: ph('LocalNotifications', 'checkPermissions', { display: 'granted' }), getPending: ph('LocalNotifications', 'getPending', { notifications: [] }),
      cancel: ph('LocalNotifications', 'cancel', {}), schedule: ph('LocalNotifications', 'schedule', {}),
    },
  };
  thieu.forEach((x) => { const [p, m] = x.split('.'); if (m) delete P[p][m]; else delete P[p]; });
  return { cap: { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: P }, ghi, ten: (t) => ghi.filter((g) => g[0] === t) };
}
const datCap = (c) => { globalThis.window = c ? { Capacitor: c.cap } : {}; };

// ── IndexedDB giả (đủ cho tiengNhac.js: open / transaction / put / get / getAll / delete / deleteDatabase; mọi việc trả lời bất đồng bộ) ──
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
const khoLS = (dau = {}) => { const m = new Map(Object.entries(dau)); return { m, getItem: (x) => (m.has(x) ? m.get(x) : null), setItem: (x, v) => m.set(x, String(v)), removeItem: (x) => m.delete(x) }; };

// ═════ Luồng riêng: tiengNhac.js + luuMay.js chạy THẬT với một loại khung (mỗi luồng có bản mô-đun riêng — số cầu nối iphone.js hỏi một lần / bản) ═════
async function chayLuong({ khung }) {
  let xongLuu = null; // v3_dua: khung giữ lời hàm 16 tới khi bài cho xong
  const c = khung === 'ngoai' ? null : capGia({
    cau_noi: khung === 'v2' ? 2 : 3,
    ham: khung === 'v3_loi' ? { 'TQDKhung.luuTieng': () => Promise.resolve({ loi: 'KHONG_HO_TRO' }) }
      : khung === 'v3_dua' ? { 'TQDKhung.luuTieng': (t) => new Promise((x) => { xongLuu = () => x({ am_thanh: `tqd_tieng_${t.id}.caf`, giay: 2 }); }) } : {},
  });
  globalThis.window = c ? { Capacitor: c.cap } : {};
  const idb = idbGia();
  globalThis.indexedDB = idb;
  if (khung === 'v3_cu') idb.kho.set('kh_tieng_nhac', new Map([['tCu', { id: 'tCu', ten: 'Cũ', giay: 2, mime: 'audio/mp4', blob: new Blob([new Uint8Array(4)]), luc: 1 }]])); // tiếng ghi từ lần mở App trước
  globalThis.MediaRecorder = class {};
  Object.defineProperty(globalThis, 'navigator', { value: { mediaDevices: { getUserMedia() {} } }, configurable: true });
  const ND = await nap('src/noiDung/nd.js');
  if (khung === 'v3_tat') ND.datBanNoiDung({ so_ban: 9, gia_tri: { 'hien.ip.ghiAm': false } });
  const TN = await nap('src/tiengNhac.js'), LM = await nap('src/luuMay.js');
  const goiKhung = () => (c ? c.ghi.filter((g) => /TQDKhung\.(luuTieng|xoaTieng)/.test(g[0])).map(([t, a]) => [t.replace('TQDKhung.', ''), a && a.du_lieu ? { id: a.id, du_lieu: a.du_lieu } : a]) : []);
  const buoc = {};
  let truoc = 0;
  const chot = async (ten) => { await cho(30); const ds = goiKhung(); buoc[ten] = ds.slice(truoc); truoc = ds.length; };
  const co = (id) => (typeof TN.tiengCoTrenMay === 'function' ? TN.tiengCoTrenMay(id) : 'khong_co_ham');
  const ra = { ghiAmTruoc: TN.ghiAmDuocPhep(), lamChuongTruoc: TN.tiengLamChuongMay(), coCuTruoc: co('tCu') };
  ra.hoi = await TN.hoiGhiAmMay();
  ra.coCuSau = co('tCu');
  if (khung === 'v3_cu') return ra;
  if (khung === 'v3_dua') { // (soát vòng 2) Đăng xuất / Xoá Kế hoạch trong lúc chờ hàm 16, và ngay lúc đang ghi kho
    const kLS = khoLS(), bl = new Blob([byteNgauNhien(50)]);
    const p = TN.luuTieng({ ten: 'Đua', blob: bl, giay: 2 });
    for (let i = 0; i < 50 && !xongLuu; i++) await cho(5);
    const id = (c.ten('TQDKhung.luuTieng')[0] || [])[1]?.id;
    LM.ghiChu('0901234567', kLS); LM.xoaTatCa(kLS);
    await cho(30);
    if (xongLuu) xongLuu();
    ra.dua = { kq: await p, id, co: !!id && TN.tiengCoTrenMay(id), ds: (await TN.dsTieng()).length };
    await cho(30);
    ra.dua.xoa = c.ten('TQDKhung.xoaTieng').map((g) => g[1]);
    const truoc16 = c.ten('TQDKhung.luuTieng').length;
    const p2 = TN.luuTieng({ ten: 'Đua hai', blob: bl, giay: 2 });
    TN.xoaKhoTieng(); // ngay lúc đang ghi kho, trước hàm 16
    ra.dua2 = { kq: await p2, goi16: c.ten('TQDKhung.luuTieng').length - truoc16, ds: (await TN.dsTieng()).length };
    return ra;
  }
  ra.ghiAmSau = TN.ghiAmDuocPhep();
  ra.lamChuongSau = TN.tiengLamChuongMay();
  const r1co = (l) => !!(l && l.id) && co(l.id);
  const u = byteNgauNhien(1000), blob = new Blob([u], { type: 'audio/mp4' });
  ra.b64 = b64(u);
  await chot('dau');
  ra.luu1 = await TN.luuTieng({ ten: 'Uống thuốc', blob, giay: 3 });
  ra.coSauLuu = r1co(ra.luu1);
  ra.ds1 = (await TN.dsTieng()).map((x) => x.id);
  await chot('luu1');
  if (ra.luu1.id) { ra.xoa1 = await TN.xoaTieng(ra.luu1.id); ra.coSauXoa = co(ra.luu1.id); ra.ds2 = (await TN.dsTieng()).length; }
  await chot('xoa1');
  const kLS = khoLS();
  ra.luu2 = await TN.luuTieng({ ten: 'Hai', blob, giay: 2 });
  ra.coLuu2 = r1co(ra.luu2);
  LM.ghiChu('0901234567', kLS);
  LM.xoaTatCa(kLS);
  ra.coSauDangXuat = !!(ra.luu2 && ra.luu2.id) && co(ra.luu2.id);
  await chot('dangXuat');
  ra.dsSauDangXuat = (await TN.dsTieng()).length;
  LM.ghiChu('0901234567', kLS);
  LM.doiKhach('0901234567', kLS);
  await chot('cungKhach');
  LM.doiKhach('0999888777', kLS);
  await chot('khachKhac');
  TN.xoaKhoTieng();
  await chot('xoaKeHoach');
  ra.buoc = buoc;
  ra.soHoiThongTin = c ? c.ten('TQDKhung.thongTin').length : 0;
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
  const thu = async (ten, f) => { try { const [dung, them] = [].concat(await f()); k(ten, dung, them); } catch (e) { k(ten, false, String(e && e.stack).split('\n').slice(0, 2).join(' ')); } };

  (async () => {
    console.log('Phần 1a — hợp đồng v3 (mục 2c) + src/iphone.js hàm 16 / 17 / 4 mở rộng (Capacitor giả)');
    const hd = docTho('thiet_ke/HOP_DONG_CAU_NOI_IOS.md');
    await thu('A1 hợp đồng: mục 2c có hàm 16 luuTiengNhac → TQDKhung.luuTieng, 17 xoaTiengNhac → TQDKhung.xoaTieng (bảng + khối máy đọc), hàm 4 mở rộng am_thanh / giây / lap.giay', async () => {
      const may = JSON.parse(/<!-- HOP_DONG_CAU_NOI_MAY_DOC -->\s*```json\n([\s\S]*?)\n```/.exec(hd)[1]);
      const h = (so) => may.ham.find((x) => x.so === so) || {};
      const muc = hd.split(/^## 2c\./m)[1] || '';
      return [J(h(16).goi) === J([['TQDKhung', 'luuTieng']]) && h(16).ten === 'luuTiengNhac' && J(h(17).goi) === J([['TQDKhung', 'xoaTieng']]) && h(17).ten === 'xoaTiengNhac'
        && /`TQDKhung\.luuTieng\(\{ id, du_lieu \}\)`/.test(muc) && /`TQDKhung\.xoaTieng\(\{ id\? \}\)`/.test(muc) && /am_thanh/.test(muc) && /lap.{0,12}giay/.test(muc) && /cau_noi >= 3/.test(muc), J([h(16), h(17)])];
    });
    await thu('A1 ba số cầu nối bằng nhau (K12b) — hợp đồng PHIEN_BAN = CAU_NOI_PHIEN_BAN = public/cau_noi.json, là 2 (chưa gộp) hoặc 3 (đã gộp IOS-9)', async () => {
      const I = await napMoi('src/iphone.js');
      const so = I.CAU_NOI_PHIEN_BAN, tep = JSON.parse(docTho('public/cau_noi.json')).cau_noi;
      const dong = Number((/^PHIEN_BAN:\s*(\d+)\s*$/m.exec(hd) || [])[1]), khoi = Number((/"phien_ban":\s*(\d+)/.exec(hd) || [])[1]);
      return [[2, 3].includes(so) && tep === so && dong === so && khoi === so, J({ so, tep, dong, khoi })];
    });
    await thu('A1 src/iphone.js xuất luuTiengNhac, xoaTiengNhac, khungV3, daBietKhungV3, tenAmThanh, base64Cua', async () => {
      const I = await napMoi('src/iphone.js');
      const ten = ['luuTiengNhac', 'xoaTiengNhac', 'khungV3', 'daBietKhungV3', 'tenAmThanh', 'base64Cua'];
      return [ten.every((x) => typeof I[x] === 'function'), ten.filter((x) => typeof I[x] !== 'function').join(',')];
    });
    await thu('A2 khungV3: cau_noi 3 → true (khungV2 cũng true), hỏi TQDKhung.thongTin MỘT lần chung; daBietKhungV3 false trước khi khung trả lời, true sau', async () => {
      const c = capGia({ cau_noi: 3 }); datCap(c); const I = await napMoi('src/iphone.js');
      const truoc = I.daBietKhungV3();
      const a = await I.khungV3(), b = await I.khungV2(), c2 = await I.khungV3();
      return [truoc === false && a === true && b === true && c2 === true && I.daBietKhungV3() === true && c.ten('TQDKhung.thongTin').length === 1, J({ truoc, a, b, c2, lan: c.ten('TQDKhung.thongTin').length })];
    });
    await thu('A2 khungV3 false: khung v2 (khungV2 vẫn true) · v1 · thiếu TQDKhung · thongTin lỗi · ngoài khung — daBietKhungV3 false', async () => {
      const ra = [];
      for (const [ten, c] of [['v2', capGia({ cau_noi: 2 })], ['v1', capGia({ cau_noi: 1 })], ['thieu', capGia({ thieu: ['TQDKhung'] })], ['loi', capGia({ ham: { 'TQDKhung.thongTin': () => Promise.reject(new Error('x')) } })], ['ngoai', null]]) {
        datCap(c); const I = await napMoi('src/iphone.js');
        ra.push([ten, await I.khungV3(), await I.khungV2(), I.daBietKhungV3()]);
      }
      return [J(ra) === J([['v2', false, true, false], ['v1', false, false, false], ['thieu', false, false, false], ['loi', false, false, false], ['ngoai', false, false, false]]), J(ra)];
    });
    await thu('A3 đối chứng — NGOÀI khung và khung v2: luuTiengNhac / xoaTiengNhac → { bo_qua: true }, KHÔNG gọi TQDKhung.luuTieng / xoaTieng', async () => {
      const ra = [];
      for (const c of [null, capGia({ cau_noi: 2 }), capGia({ cau_noi: 1 })]) {
        datCap(c); const I = await napMoi('src/iphone.js');
        const kq = [await I.luuTiengNhac('t1', new Blob([new Uint8Array(9)])), await I.xoaTiengNhac('t1'), await I.xoaTiengNhac()];
        ra.push(kq.every((x) => J(x) === '{"bo_qua":true}') && (!c || (c.ten('TQDKhung.luuTieng').length + c.ten('TQDKhung.xoaTieng').length) === 0));
      }
      return [ra.every(Boolean), J(ra)];
    });
    await thu('A4 hàm 16 (khung v3): TQDKhung.luuTieng({ id, du_lieu }) — du_lieu = base64 ĐÚNG của blob (1, 2, 3, 4, 1000 byte; so Buffer) → { am_thanh: "tqd_tieng_<id>.caf", giay }', async () => {
      const sai = [];
      for (const n of [1, 2, 3, 4, 5, 1000]) {
        const c = capGia(); datCap(c); const I = await napMoi('src/iphone.js');
        const u = byteNgauNhien(n, n), r = await I.luuTiengNhac('tAb_9-x', new Blob([u], { type: 'audio/mp4' }));
        const g = c.ten('TQDKhung.luuTieng');
        if (!(g.length === 1 && J(Object.keys(g[0][1])) === '["id","du_lieu"]' && g[0][1].id === 'tAb_9-x' && g[0][1].du_lieu === b64(u) && J(r) === '{"am_thanh":"tqd_tieng_tAb_9-x.caf","giay":3}')) sai.push(`${n}: ${J(r)} ${g.length && g[0][1].du_lieu.slice(0, 12)} ≠ ${b64(u).slice(0, 12)}`);
      }
      const I = await napMoi('src/iphone.js');
      return [sai.length === 0 && I.base64Cua(new Uint8Array(0)) === '' && I.tenAmThanh('t1') === 'tqd_tieng_t1.caf', sai.join(' | ')];
    });
    await thu('A5 hàm 16: id sai (../x, 41 ký tự, số), blob rỗng / không phải blob, base64 > 2 MB → { loi: "LOI" }, KHÔNG gọi khung; đúng 2 MB (1 572 864 byte) → gọi', async () => {
      const c = capGia(); datCap(c); const I = await napMoi('src/iphone.js');
      const bl = new Blob([new Uint8Array(10)]);
      const r = [await I.luuTiengNhac('../x', bl), await I.luuTiengNhac('a'.repeat(41), bl), await I.luuTiengNhac(7, bl), await I.luuTiengNhac('t1', new Blob([])), await I.luuTiengNhac('t1', 'abc'),
        await I.luuTiengNhac('t1', new Blob([new Uint8Array(1572865)]))];
      const truoc = c.ten('TQDKhung.luuTieng').length;
      const vua = await I.luuTiengNhac('t1', new Blob([new Uint8Array(1572864)]));
      const g = c.ten('TQDKhung.luuTieng');
      return [r.every((x) => J(x) === '{"loi":"LOI"}') && truoc === 0 && g.length === 1 && g[0][1].du_lieu.length === 2097152 && vua.am_thanh === 'tqd_tieng_t1.caf', J({ r, truoc, vua })];
    });
    await thu('A6 hàm 16 lỗi khung: { loi: KHONG_HO_TRO } → KHONG_HO_TRO · { loi: LOI } → LOI · ném → LOI · thiếu hàm (khung cũ báo nhầm 3) → KHONG_CO_PLUGIN · tên chuông lạ → LOI', async () => {
      const ra = [];
      for (const ham of [{ 'TQDKhung.luuTieng': () => Promise.resolve({ loi: 'KHONG_HO_TRO' }) }, { 'TQDKhung.luuTieng': () => Promise.resolve({ loi: 'LOI' }) },
        { 'TQDKhung.luuTieng': () => Promise.reject(new Error('x')) }, null, { 'TQDKhung.luuTieng': () => Promise.resolve({ am_thanh: 'khac.caf', giay: 2 }) }]) {
        const c = ham ? capGia({ ham }) : capGia({ thieu: ['TQDKhung.luuTieng'] }); datCap(c); const I = await napMoi('src/iphone.js');
        ra.push((await I.luuTiengNhac('t1', new Blob([new Uint8Array(30)]))).loi);
      }
      return [J(ra) === J(['KHONG_HO_TRO', 'LOI', 'LOI', 'KHONG_CO_PLUGIN', 'LOI']), J(ra)];
    });
    await thu('A6 hàm 16 khung treo → { loi: "HET_GIO" } sau hẹn giờ riêng 20 000 ms (rút ngắn khi thử) — nút Lưu không treo', async () => {
      const g = globalThis.setTimeout, ms = [];
      globalThis.setTimeout = (f, t, ...x) => { ms.push(t); return g(f, t === 20000 ? 30 : t, ...x); };
      try {
        const c = capGia({ ham: { 'TQDKhung.luuTieng': () => new Promise(() => {}) } }); datCap(c); const I = await napMoi('src/iphone.js');
        const r = await I.luuTiengNhac('t1', new Blob([new Uint8Array(30)]));
        return [r.loi === 'HET_GIO' && ms.includes(20000), J({ r, ms })];
      } finally { globalThis.setTimeout = g; }
    });
    await thu('A7 hàm 17: xoaTiengNhac("t1") → TQDKhung.xoaTieng({ id: "t1" }) → { da_xoa: 1 } · xoaTiengNhac() → xoaTieng({}) → { da_xoa: n } · id sai → LOI, không gọi · khung { loi } → { loi }', async () => {
      const c = capGia(); datCap(c); const I = await napMoi('src/iphone.js');
      const a = await I.xoaTiengNhac('t1'), b = await I.xoaTiengNhac(), d = await I.xoaTiengNhac('../x');
      const g = c.ten('TQDKhung.xoaTieng').map((x) => x[1]);
      const c2 = capGia({ ham: { 'TQDKhung.xoaTieng': () => Promise.resolve({ loi: 'LOI' }) } }); datCap(c2); const I2 = await napMoi('src/iphone.js');
      const e = await I2.xoaTiengNhac();
      return [J(a) === '{"da_xoa":1}' && J(b) === '{"da_xoa":4}' && J(d) === '{"loi":"LOI"}' && J(g) === J([{ id: 't1' }, {}]) && J(e) === '{"loi":"LOI"}', J({ a, b, d, g, e })];
    });
    const NHAC = (id, them = {}) => ({ id, tieu_de: `Việc ${id}`, noi_dung: 'Nội dung', luc: '2099-12-05T08:30', duong_dan: '/kehoach', ...them });
    await thu('A8 hàm 4 mở rộng: am_thanh → sound · luc có giây → schedule.at đúng giây · lap.giay → on.second · am_thanh sai dạng → bỏ sound (nhắc vẫn đặt) · giay 60 → bỏ nhắc', async () => {
      const c = capGia(); datCap(c); const I = await napMoi('src/iphone.js');
      const r = await I.dongBoNhacMay([NHAC(1, { am_thanh: 'tqd_tieng_t1.caf', luc: '2099-12-05T08:30:30' }), NHAC(2, { luc: undefined, lap: { gio: 20, phut: 15, thu: 2, giay: 30 }, am_thanh: 'tqd_tieng_t1.caf' }),
        NHAC(3, { am_thanh: '../x.caf' }), NHAC(4, { luc: undefined, lap: { gio: 1, phut: 1, giay: 60 } }), NHAC(5, { luc: '2099-12-05T08:30:61' })]);
      const n = ((c.ten('LocalNotifications.schedule')[0] || [])[1] || {}).notifications || [];
      const at = n[0] && n[0].schedule.at;
      return [r.da_dat === 3 && n.length === 3 && n[0].sound === 'tqd_tieng_t1.caf' && at instanceof Date && at.getSeconds() === 30 && at.getMinutes() === 30 && at.getHours() === 8
        && J(n[1].schedule) === '{"on":{"hour":20,"minute":15,"weekday":2,"second":30},"repeats":true}' && n[1].sound === 'tqd_tieng_t1.caf' && n[2].id === 3 && !('sound' in n[2]), J({ r, n })];
    });
    await thu('A8 đối chứng hàm 4: nhắc dạng v2 (không am_thanh, luc "…THH:mm", lap không giay) ra Y HỆT trước — không sound, không second, giây 0', async () => {
      const c = capGia(); datCap(c); const I = await napMoi('src/iphone.js');
      await I.dongBoNhacMay([NHAC(1), NHAC(2, { luc: undefined, lap: { gio: 6, phut: 0 } })]);
      const n = c.ten('LocalNotifications.schedule')[0][1].notifications;
      return [J(Object.keys(n[0])) === J(['id', 'title', 'body', 'extra', 'schedule']) && n[0].schedule.at.getSeconds() === 0 && J(n[1].schedule) === '{"on":{"hour":6,"minute":0},"repeats":true}' && !('sound' in n[1]), J(n)];
    });

    console.log('Phần 1b — src/nhacMay.js: việc có tiếng → lần lặp cách 30 giây, am_thanh, ≤ 60 tổng');
    const KH = await nap('src/kehoach.js');
    const LAP = await nap('src/kehoachLap.js');
    let N = null;
    try { N = await nap('src/nhacMay.js'); } catch (e) { k('B0 nạp được src/nhacMay.js', false, String(e.message).split('\n')[0]); }
    const BAY = '2026-10-30 20:30:00';
    const trong = () => KH.keHoachTrong();
    const viec = (b, v) => ({ ...b, viec: [...b.viec, { id: 'v' + b.viec.length, gio: '', nhac: null, xong: false, ...v }] });
    const ds = (b, co, bay = BAY, lan = 3) => N.dsNhacMay(b, bay, undefined, co === undefined ? undefined : { lan, coTieng: co === true ? () => true : co || null }); // co: true = mọi tiếng có trên máy · false = khung cũ / tắt · hàm = hỏi từng id
    const coTieng = (id = 't1') => ({ id, ten: 'Uống thuốc tối' }); // số lần kêu là cài đặt chung (KH-NHAC-3): tham số `lan` của ds(), mặc định 3
    await thu('B1 việc có tiếng (có trên máy) lan 3 → 3 nhắc "…T09:02", "…T09:02:30", "…T09:03:00", cùng am_thanh tqd_tieng_t1.caf, cùng chữ / đường dẫn; id khác nhau, lần 1 giữ id cũ', async () => {
      const b = viec(trong(), { ngay: '2026-10-31', gio: '09:02', tieu: 'Uống thuốc', nhac: 542, tieng: coTieng() });
      const r = ds(b, true), cu = ds(b, false);
      return [r.length === 3 && J(r.map((x) => x.luc)) === J(['2026-10-31T09:02', '2026-10-31T09:02:30', '2026-10-31T09:03:00']) && r.every((x) => x.am_thanh === 'tqd_tieng_t1.caf' && x.tieu_de === 'Uống thuốc' && x.noi_dung === r[0].noi_dung && x.duong_dan === '/kehoach?ngay=2026-10-31')
        && new Set(r.map((x) => x.id)).size === 3 && r[0].id === cu[0].id, J(r)];
    });
    await thu('B1 cài đặt chung 2 lần → 2 nhắc (…:00 phút, …:30) · 1 lần → 1 nhắc có am_thanh, không giây · việc KHÔNG tiếng cùng bản → 1 nhắc, không am_thanh, không giây', async () => {
      let b = viec(trong(), { ngay: '2026-10-31', gio: '09:02', tieu: 'Hai', nhac: 542, tieng: coTieng() });
      b = viec(b, { ngay: '2026-10-31', gio: '11:00', tieu: 'Không', nhac: 660 });
      const r = ds(b, true, BAY, 2), r1 = ds(b, true, BAY, 1), t = (y0, x) => y0.filter((y) => y.tieu_de === x);
      return [J(t(r, 'Hai').map((x) => x.luc)) === J(['2026-10-31T09:02', '2026-10-31T09:02:30']) && t(r1, 'Hai').length === 1 && t(r1, 'Hai')[0].am_thanh === 'tqd_tieng_t1.caf' && t(r1, 'Hai')[0].luc === '2026-10-31T09:02'
        && t(r, 'Không').length === 1 && !('am_thanh' in t(r, 'Không')[0]) && t(r, 'Không')[0].luc === '2026-10-31T11:00', J(r)];
    });
    await thu('B2 đối chứng (khung v2 / công tắc tắt → coTieng null, và gọi KHÔNG có tham số): việc có tiếng vẫn MỘT nhắc như cũ — không am_thanh, không giây', async () => {
      const b = viec(trong(), { ngay: '2026-10-31', gio: '09:02', tieu: 'Uống thuốc', nhac: 542, tieng: coTieng() });
      const a = ds(b, false), c = ds(b);
      return [J(a) === J(c) && a.length === 1 && J(Object.keys(a[0])) === J(['id', 'tieu_de', 'noi_dung', 'luc', 'duong_dan']) && a[0].luc === '2026-10-31T09:02', J(a)];
    });
    await thu('B3 ≤ 60 nhắc TỔNG, cắt nhắc XA nhất: 25 việc 08:00 rải 25 ngày, mỗi việc lan 3 → đúng 60 = 3 lần × 20 ngày đầu, tăng dần theo giờ; không ngày 21+', async () => {
      let b = trong();
      for (let i = 0; i < 25; i++) b = viec(b, { ngay: LAP.chuoiJd(LAP.jdChuoi('2026-11-01') + i), gio: '08:00', tieu: `V${i}`, nhac: 480, tieng: coTieng() });
      const r = ds(b, true), ten = [...new Set(r.map((x) => x.tieu_de))];
      const khoa = r.map((x) => x.luc.length === 16 ? x.luc + ':00' : x.luc);
      return [r.length === 60 && ten.length === 20 && ten[0] === 'V0' && ten[19] === 'V19' && [...khoa].sort().join() === khoa.join() && new Set(r.map((x) => x.id)).size === 60, `${r.length} ${ten.length} ${ten.slice(-1)}`];
    });
    await thu('B3 cắt giữa nhóm: 59 nhắc không tiếng sớm hơn + 1 việc lan 3 → giữ lần 1 của việc có tiếng, bỏ lần 2–3 (xa nhất)', async () => {
      let b = trong();
      for (let i = 0; i < 59; i++) b = viec(b, { ngay: LAP.chuoiJd(LAP.jdChuoi('2026-11-01') + i), gio: '07:00', tieu: `K${i}`, nhac: 420 });
      b = viec(b, { ngay: LAP.chuoiJd(LAP.jdChuoi('2026-11-01') + 59), gio: '08:00', tieu: 'Tiếng', nhac: 480, tieng: coTieng() });
      const r = ds(b, true), t = r.filter((x) => x.tieu_de === 'Tiếng');
      return [r.length === 60 && t.length === 1 && !/:\d\d:\d\d$/.test(t[0].luc), `${r.length} ${J(t)}`];
    });
    await thu('B4 qua nửa đêm: nhắc 23:59 lan 3 → "…-31T23:59", "…-31T23:59:30", "2026-11-01T00:00:00" (đúng ngày mới)', async () => {
      const b = viec(trong(), { ngay: '2026-10-31', gio: '23:59', tieu: 'Khuya', nhac: 1439, tieng: coTieng() });
      const r = ds(b, true);
      return [J(r.map((x) => x.luc)) === J(['2026-10-31T23:59', '2026-10-31T23:59:30', '2026-11-01T00:00:00']), J(r.map((x) => x.luc))];
    });
    await thu('B5 id ổn định: hai lần gọi → cùng id; số nguyên dương < 2^31; không trùng giữa việc có tiếng và việc thường', async () => {
      let b = viec(trong(), { ngay: '2026-10-31', gio: '09:02', tieu: 'A', nhac: 542, tieng: coTieng() });
      b = viec(b, { ngay: '2026-10-31', gio: '09:02', tieu: 'B', nhac: 542 });
      const r1 = ds(b, true), r2 = ds(b, true), id = r1.map((x) => x.id);
      return [J(id) === J(r2.map((x) => x.id)) && new Set(id).size === 4 && id.every((x) => Number.isInteger(x) && x > 0 && x < 2 ** 31), J(id)];
    });
    await thu('B6 khớp hàm 4: dsNhacMay(coTieng) → dongBoNhacMay (khung v3) → 3 thông báo sound tqd_tieng_t1.caf, at cách nhau đúng 30 000 ms', async () => {
      const b = viec(trong(), { ngay: '2031-10-31', gio: '09:02', tieu: 'Uống thuốc', nhac: 542, tieng: coTieng() });
      const c = capGia(); datCap(c); const I = await napMoi('src/iphone.js');
      const r = await I.dongBoNhacMay(N.dsNhacMay(b, '2031-10-30 20:30:00', undefined, { coTieng: () => true, lan: 3 }));
      const n = c.ten('LocalNotifications.schedule')[0][1].notifications, at = n.map((x) => x.schedule.at.getTime());
      return [r.da_dat === 3 && n.every((x) => x.sound === 'tqd_tieng_t1.caf') && at[1] - at[0] === 30000 && at[2] - at[1] === 30000, J({ r, at })];
    });

    await thu('B7 (soát vòng 1) tiếng KHÔNG có trên máy (tệp chuyển dữ liệu mang việc có tiếng, hoặc tiếng đã xoá mà việc khác còn trỏ) → MỘT nhắc, chuông App, không am_thanh, không giây — như web (chonTiengPhat)', async () => {
      let b = viec(trong(), { ngay: '2026-10-31', gio: '09:02', tieu: 'Có tệp', nhac: 542, tieng: coTieng('t1') });
      b = viec(b, { ngay: '2026-10-31', gio: '10:00', tieu: 'Thiếu tệp', nhac: 600, tieng: coTieng('t9') });
      const r = ds(b, (id) => id === 't1'), t = (x) => r.filter((y) => y.tieu_de === x);
      return [t('Có tệp').length === 3 && t('Có tệp').every((x) => x.am_thanh === 'tqd_tieng_t1.caf') && t('Thiếu tệp').length === 1 && !('am_thanh' in t('Thiếu tệp')[0]) && t('Thiếu tệp')[0].luc === '2026-10-31T10:00', J(r)];
    });
    await thu('B7 tiếng thiếu KHÔNG ăn chỗ trong 60: 60 việc trỏ tiếng đã mất (lan 3) → đúng 60 việc, mỗi việc một nhắc', async () => {
      let b = trong();
      for (let i = 0; i < 70; i++) b = viec(b, { ngay: LAP.chuoiJd(LAP.jdChuoi('2026-11-01') + i), gio: '08:00', tieu: `M${i}`, nhac: 480, tieng: coTieng('mat') });
      const r = ds(b, () => false);
      return [r.length === 60 && new Set(r.map((x) => x.tieu_de)).size === 60 && r.every((x) => !('am_thanh' in x)), `${r.length} ${new Set(r.map((x) => x.tieu_de)).size}`];
    });

    await thu('B6 (KH-NHAC-4) việc có tiếng mà khách bấm "10 phút nữa" → lần nhắc lại vẫn kêu bằng tiếng đó, đủ số lần, mở đúng ngày của việc gốc', async () => {
      const NH = await nap('src/nhacHoan.js'), b = viec(trong(), { ngay: '2026-10-30', gio: '20:30', tieu: 'Uống thuốc', nhac: 1230, tieng: coTieng() }), bay = LAP.phutTuGio(BAY);
      const r = ds(NH.hoanNhac(b, { v: b.viec[0], j: LAP.jdChuoi('2026-10-30') }, bay, 10), true, BAY, 2);
      return [J(r.map((x) => x.luc)) === J(['2026-10-30T20:40', '2026-10-30T20:40:30']) && r.every((x) => x.am_thanh === 'tqd_tieng_t1.caf' && x.duong_dan === '/kehoach?ngay=2026-10-30'), J(r)];
    });

    console.log('Phần 1c — src/tiengNhac.js + src/luuMay.js chạy thật theo từng loại khung (luồng riêng, IndexedDB giả)');
    {
      const TN = await nap('src/tiengNhac.js');
      const ok = { coMediaRecorder: true, coMic: true };
      const m = [TN.ghiAmDuocPhep({ ...ok, iphone: false }), TN.ghiAmDuocPhep({ ...ok, iphone: false, v3: false, batIp: false }), TN.ghiAmDuocPhep({ ...ok, iphone: true, v3: true, batIp: true }),
        TN.ghiAmDuocPhep({ ...ok, iphone: true, v3: true, batIp: false }), TN.ghiAmDuocPhep({ ...ok, iphone: true, v3: false, batIp: true }), TN.ghiAmDuocPhep({ ...ok, iphone: true }),
        TN.ghiAmDuocPhep({ iphone: true, v3: true, batIp: true, coMediaRecorder: false, coMic: true }), TN.ghiAmDuocPhep({ iphone: true, v3: true, batIp: true, coMediaRecorder: true, coMic: false })];
      k('C1 ghiAmDuocPhep: web → hiện (v3 / công tắc iPhone không đổi web) · iPhone v3 + bật → hiện · iPhone tắt / khung < 3 / thiếu MediaRecorder / micro → ẩn', J(m) === J([true, true, true, false, false, false, false, false]), J(m));
    }
    const L = {};
    for (const x of ['ngoai', 'v2', 'v3', 'v3_loi', 'v3_tat', 'v3_cu', 'v3_dua']) L[x] = await chayTrongLuong(x);
    const loiL = Object.entries(L).filter(([, v]) => v.loi).map(([x, v]) => `${x}: ${v.loi.split('\n').slice(0, 2).join(' ')}`);
    k('C0 bảy luồng (ngoài khung / v2 / v3 / v3 lỗi / v3 tắt / v3 có tiếng cũ / v3 đua xoá kho) chạy hết không lỗi', loiL.length === 0, loiL.join(' | '));
    const R = (x) => (L[x] && L[x].r) || { buoc: {} };
    const so = (x, b) => (R(x).buoc[b] || []).length;
    {
      const r = R('ngoai');
      k('C2 đối chứng NGOÀI khung (web): ghi âm hiện như cũ, tiếng không làm chuông máy; Lưu → { id } trong kho; xoá / Đăng xuất / khách khác / xoá Kế hoạch: 0 lời gọi khung',
        r.ghiAmTruoc === true && r.ghiAmSau === true && r.lamChuongSau === false && !!(r.luu1 && r.luu1.id) && J(r.ds1) === J([r.luu1.id]) && r.dsSauDangXuat === 0
        && Object.values(r.buoc).every((x) => x.length === 0), J(r));
    }
    {
      const r = R('v2');
      k('C2 đối chứng khung v2: ghi âm ẨN như trước (trước và sau khi khung trả lời), tiếng không làm chuông; 0 lời gọi luuTieng / xoaTieng ở mọi bước',
        r.ghiAmTruoc === false && r.ghiAmSau === false && r.lamChuongSau === false && r.hoi === false && Object.values(r.buoc).every((x) => x.length === 0) && r.soHoiThongTin === 1, J(r));
    }
    {
      const r = R('v3'), b = r.buoc || {};
      k('C3 khung v3: ghi âm ẩn khi CHƯA biết khung, hiện sau khi khung báo cau_noi 3 (công tắc hien.ip.ghiAm mặc định bật); tiếng làm chuông máy; hỏi thongTin 1 lần',
        r.ghiAmTruoc === false && r.lamChuongTruoc === false && r.hoi === true && r.ghiAmSau === true && r.lamChuongSau === true && r.soHoiThongTin === 1, J({ ...r, buoc: undefined, b64: undefined }));
      const g = (b.luu1 || [])[0];
      k('C3 Lưu tiếng → { id } trong IndexedDB VÀ hàm 16 với CÙNG id, du_lieu = base64 của đúng tệp đã ghi',
        !!(r.luu1 && r.luu1.id) && J(r.ds1) === J([r.luu1.id]) && so('v3', 'luu1') === 1 && g[0] === 'luuTieng' && g[1].id === r.luu1.id && g[1].du_lieu === r.b64, J(b.luu1 && b.luu1.map((x) => [x[0], x[1].id])));
      k('C4 xoá một tiếng → kho trống + hàm 17({ id }) đúng id', r.xoa1 === true && r.ds2 === 0 && J(b.xoa1) === J([['xoaTieng', { id: r.luu1 && r.luu1.id }]]), J(b.xoa1));
      k('C4 Đăng xuất (luuMay.xoaTatCa) → kho tiếng trống + hàm 17({}) xoá HẾT chuông của App', r.dsSauDangXuat === 0 && J(b.dangXuat.filter((x) => x[0] === 'xoaTieng')) === J([['xoaTieng', {}]]), J(b.dangXuat));
      k('C4 cùng khách đăng nhập lại (doiKhach cùng số) → KHÔNG xoá (0 lời gọi) · khách KHÁC → hàm 17({}) · "Xoá toàn bộ dữ liệu Kế hoạch" (xoaKhoTieng) → hàm 17({})',
        so('v3', 'cungKhach') === 0 && J(b.khachKhac) === J([['xoaTieng', {}]]) && J(b.xoaKeHoach) === J([['xoaTieng', {}]]), J({ cung: b.cungKhach, khac: b.khachKhac, kh: b.xoaKeHoach }));
    }
    {
      const r = R('v3_loi'), b = r.buoc || {};
      const g = b.luu1 || [];
      k('C5 hàm 16 lỗi (KHONG_HO_TRO) → luuTieng trả { loi: "KHUNG" } (KHÔNG có id — màn không báo "đã lưu"), bản trong kho bị bỏ, hàm 17 dọn đúng id',
        r.luu1 && r.luu1.loi === 'KHUNG' && !r.luu1.id && J(r.ds1) === '[]' && g.length === 2 && g[0][0] === 'luuTieng' && g[1][0] === 'xoaTieng' && g[1][1].id === g[0][1].id, J({ luu1: r.luu1, ds1: r.ds1, g: g.map((x) => [x[0], x[1].id]) }));
    }
    {
      const r = R('v3_tat'), b = r.buoc || {};
      k('C6 công tắc /admin hien.ip.ghiAm TẮT (khung v3): ghi âm ẩn, tiếng KHÔNG làm chuông (nhắc về chuông thường); Đăng xuất vẫn dọn chuông cũ (hàm 17({}))',
        r.hoi === true && r.ghiAmSau === false && r.lamChuongSau === false && J((b.dangXuat || []).filter((x) => x[0] === 'xoaTieng')) === J([['xoaTieng', {}]]), J({ ...r, buoc: undefined, b64: undefined }));
    }

    {
      const r = R('v3'), l = R('v3_loi'), c = R('v3_cu');
      k('C7 (soát vòng 1) tiengCoTrenMay — tập id tiếng trên máy, đọc NGAY: Lưu → có · xoá → không · Đăng xuất (xoaKhoTieng) → không · hàm 16 lỗi → không',
        r.coSauLuu === true && r.coSauXoa === false && r.coLuu2 === true && r.coSauDangXuat === false && l.coSauLuu === false, J({ v3: [r.coSauLuu, r.coSauXoa, r.coLuu2, r.coSauDangXuat], loi: l.coSauLuu }));
      k('C7 mở App (khung v3) có tiếng ghi từ lần trước: CHƯA biết trước khi hỏi, hoiGhiAmMay() nạp tập id từ IndexedDB → có (đồng bộ nhắc sau đó dùng đúng tiếng)',
        c.coCuTruoc === false && c.hoi === true && c.coCuSau === true, J({ truoc: c.coCuTruoc, hoi: c.hoi, sau: c.coCuSau }));
    }

    {
      const d = R('v3_dua').dua || {}, d2 = R('v3_dua').dua2 || {};
      k('C8 (soát vòng 2) Đăng xuất TRONG LÚC chờ hàm 16, rồi khung lưu xong → luuTieng trả { loi } (không id), tiếng KHÔNG vào tập, kho trống, hàm 17({ id }) dọn chuông vừa lưu (§8)',
        !!d.kq && !!d.kq.loi && !d.kq.id && d.co === false && d.ds === 0 && (d.xoa || []).some((x) => J(x) === '{}') && (d.xoa || []).some((x) => x && x.id === d.id), J(d));
      k('C8 xoá cả kho NGAY lúc đang ghi kho (trước hàm 16) → { loi }, KHÔNG gọi hàm 16, kho trống', !!d2.kq && !!d2.kq.loi && d2.goi16 === 0 && d2.ds === 0, J(d2));
    }

    console.log('Phần 1d — đọc nguồn + danh mục nội dung (CLAUDE.md §11, K9, K10, K12)');
    const DM = await nap('src/noiDung/nd/index.js');
    const NDM = await nap('src/noiDung/nd.js');
    const MN = await nap('src/noiDung/manNhom.js');
    const muc = (x) => DM.DANH_MUC.find((m) => m.khoa === x);
    {
      const b = muc('hien.ip.ghiAm'), l = muc('tieng.loiMay'), g = muc('tieng.gioiHanIp');
      k('D1 danh mục: hien.ip.ghiAm (battat, mặc định BẬT) + tieng.loiMay + tieng.gioiHanIp ở nhóm "Kế hoạch › Tiếng nhắc"; kiemDanhMuc sạch',
        !!b && b.loai === 'battat' && b.macDinh === true && b.man === 'Kế hoạch › Tiếng nhắc' && !!l && l.man === b.man && /[À-ỹ]/.test(l.macDinh) && !!g && g.man === b.man && /[À-ỹ]/.test(g.macDinh)
        && NDM.kiemDanhMuc(DM.DANH_MUC).length === 0, J({ b, l, g }));
      k('D1 mục mới TỚI ĐƯỢC ở /admin: nhóm "Kế hoạch › Tiếng nhắc" gắn tuyến kehoach + tienich trong manNhom.js', MN.NHOM_THEO_TRANG.kehoach.includes('Kế hoạch › Tiếng nhắc') && MN.NHOM_THEO_TRANG.tienich.includes('Kế hoạch › Tiếng nhắc'));
    }
    const tn = doc('src/tiengNhac.js'), tj = doc('src/components/ChuongCuaBan.jsx'), dg = doc('src/components/dungGhiAm.js'), dk = doc('src/components/dungKeHoach.js'), app = doc('src/App.jsx');
    k('D2 tiengNhac.js: điều kiện iPhone đọc ndHien("hien.ip.ghiAm") + daBietKhungV3 ở MỘT chỗ (tuMay → ghiAmDuocPhep; tiengLamChuongMay); gọi khung chỉ qua iphone.js',
      /ndHien\('hien\.ip\.ghiAm'\)/.test(tn) && /daBietKhungV3\(\)/.test(tn) && /export const tiengLamChuongMay/.test(tn) && !/Capacitor/.test(tn + tj) && /from '\.\/iphone\.js'/.test(tn));
    k('D2 dungGhiAm.js hỏi khung trong useEffect (hoiGhiAmMay) rồi vẽ lại; ChuongCuaBan.jsx: lỗi KHUNG → tieng.loiMay; iPhone → tieng.gioiHanIp, web giữ tieng.gioiHan',
      /useEffect\([\s\S]*hoiGhiAmMay\(\)\.then/.test(dg) && /const duoc = dungGhiAm\(\)/.test(tj) && /r\.loi === 'KHUNG' \? 'tieng\.loiMay' : 'tieng\.khongLuu'/.test(tj) && /const ip = trongAppIphone\(\), gioiHan = ip \? 'tieng\.gioiHanIp' : 'tieng\.gioiHan'/.test(tj));
    k('D2 (soát vòng 1) Lưu chống bấm đôi: ref dangLuu chặn lần hai; Lưu / Ghi lại / Nghe thử disabled khi đang lưu; chữ "Đang lưu…" là mục tieng.dangLuu; Ghi âm không chạy khi đang lưu',
      /if \(dangLuu\.current\) return/.test(tj) && (tj.match(/disabled=\{luuDang\}/g) || []).length === 3 && /'tieng\.dangLuu'/.test(tj) && !!muc('tieng.dangLuu') && /const ghiAm = async \(\) => \{\s*if \(dangXin\.current \|\| ghi\.current \|\| dangLuu\.current\) return/.test(tj));
    k('D2 (soát vòng 1) câu báo của khối (role=status) gắn data-nd đúng khoá đang hiện (ndDau(tb.khoa)) — tieng.loiMay, tieng.daLuu… sửa được từ chỗ hiện',
      /<small className=\{tb\.loi \? 'bn-loi' : ''\} role="status" \{\.\.\.ndDau\(tb\.khoa\)\}>/.test(tj) && !/bao\(nd\(/.test(tj));
    k('D3 dungKeHoach.dongBoNhac truyền { coTieng: tiengLamChuongMay() ? tiengCoTrenMay : null } ĐỒNG BỘ (không chờ hỏi khung — lần đăng xuất [] không bị lần cũ đè)',
      /dongBoNhacMay\(dsNhacMay\(b, bayGio\(\), hoSoKhach\(\)\.xung_ho, \{ coTieng: tiengLamChuongMay\(\) \? tiengCoTrenMay : null \}\)\)/.test(dk) && !/function dongBoNhac[^}]*(await|\.then)/.test(dk));
    k('D3 (soát vòng 2) ChuongCuaBan.jsx: xoá chuông xong → lanRa sửa mọi việc đang dùng rồi đồng bộ (lưu bảng tự đồng bộ; bảng không đổi / không ghi được → tự gọi dongBoNhac) — nhắc đã đặt về chuông App ngay', /if \(await xoaTieng\(t\.id\)\) \{[^}]*lanRa\(t\.id, ''\)/.test(tj) && /if \(moi === bangMoi\.current \|\| !luuBang\(moi\)\) dongBoNhac\(\);/.test(tj));
    k('D3 App.jsx: hỏi hoiGhiAmMay() (khung v3 + nạp tập id tiếng) một lần lúc mở; xong → đồng bộ nhắc lại (khung3 trong phụ thuộc của hiệu ứng đồng bộ)',
      /hoiGhiAmMay\(\)\.then/.test(app) && /\[dangNhap, daBiet, khung3, dauNac\(\)\]/.test(app));
    {
      const H = require(path.join(GOC, 'cong_cu/ha_no_chu.js'));
      const sai = ['src/iphone.js', 'src/tiengNhac.js', 'src/nhacMay.js', 'src/components/dungKeHoach.js'].filter((f) => H.demChuCung(docTho(f)) > 0);
      k('D4 K10: iphone.js / tiengNhac.js / nhacMay.js / dungKeHoach.js 0 chữ tiếng Việt viết thẳng; ChuongCuaBan.jsx mọi chữ qua nd()', sai.length === 0 && !/[À-ỹ]/.test(tj.replace(/\{\/\*[\s\S]*?\*\/\}/g, '')), sai.join(', '));
    }
    k('D5 không gửi âm thanh đi đâu ngoài khung: tiengNhac.js / iphone.js phần 16 không fetch / sendBeacon / XMLHttpRequest / api.js; iphone.js không btoa / atob (K2c)',
      !/fetch\(|sendBeacon|XMLHttpRequest|api\.js/.test(tn) && !/\b(btoa|atob)\b/.test(doc('src/iphone.js')));

    console.log('Phần 2 — Chromium (App thật, Capacitor giả, micro giả)');
    let pw = null;
    if (process.env.KHONG_TRINH_DUYET !== '1') { try { pw = require('playwright'); } catch { /* không có */ } } // CLAUDE.md §9
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này (hoặc KHONG_TRINH_DUYET=1) — các ca trình duyệt CHƯA chạy');
    else await trinhDuyet(pw, k);

    console.log(`\n${dat} đạt · ${hong} hỏng`);
    process.exit(hong ? 1 : 0);
  })().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
}

// ── Capacitor giả trong trang (addInitScript): ghi mọi lời gọi vào window.__ghi; nhắc đã đặt ở window.__dat ──
function capTrang(cfg) {
  const S = { cau_noi: 3, loiLuu: null, ...cfg };
  const ghi = [], dat = {};
  window.__ghi = ghi; window.__dat = dat;
  const P = (ten, f) => (t) => { ghi.push({ ten, t: t === undefined ? null : JSON.parse(JSON.stringify(t)) }); return Promise.resolve(f ? f(t) : {}); };
  const dang = (p) => (ev) => { ghi.push({ ten: `${p}.addListener`, t: ev }); return Promise.resolve({ remove() {} }); };
  window.Capacitor = {
    isNativePlatform: () => true, getPlatform: () => 'ios',
    Plugins: {
      TQDKhung: {
        thongTin: P('TQDKhung.thongTin', () => ({ cau_noi: S.cau_noi, phien_ban_app: '1.2.0', ma_goi_web: 'abcdef0123' })), goiSanSang: P('TQDKhung.goiSanSang'),
        luuTieng: P('TQDKhung.luuTieng', (t) => { const kq = S.loiLuu ? { loi: S.loiLuu } : { am_thanh: `tqd_tieng_${t.id}.caf`, giay: 2 }; return S.hoan ? new Promise((x) => { window.__xongLuu = () => x(kq); }) : kq; }), xoaTieng: P('TQDKhung.xoaTieng', (t) => ({ da_xoa: t && t.id ? 1 : 0 })),
      },
      LocalNotifications: {
        checkPermissions: P('LN.check', () => ({ display: 'granted' })), requestPermissions: P('LN.xin', () => ({ display: 'granted' })),
        getPending: P('LN.getPending', () => ({ notifications: Object.keys(dat).map((id) => ({ id: +id })) })),
        cancel: P('LN.cancel', (t) => { t.notifications.forEach((n) => { delete dat[n.id]; }); }),
        schedule: P('LN.schedule', (t) => { t.notifications.forEach((n) => { dat[n.id] = { id: n.id, title: n.title, sound: n.sound || null, at: n.schedule.at ? new Date(n.schedule.at).getTime() : null }; }); }),
        addListener: dang('LN'),
      },
      PushNotifications: { checkPermissions: P('PN.check', () => ({ receive: 'prompt' })), addListener: dang('PN') },
      AppLauncher: { openUrl: P('AL.openUrl', () => ({ completed: true })) },
      App: { addListener: dang('App') },
    },
  };
}

async function trinhDuyet(pw, k) {
  const esbuild = require('esbuild');
  const chung = { bundle: true, write: false, outdir: path.join(GOC, '.nhap_thu'), format: 'iife', jsx: 'automatic', logLevel: 'silent', external: ['/anh/*', '/fonts/*'],
    loader: { '.json': 'json', '.svg': 'dataurl', '.webp': 'dataurl', '.png': 'dataurl', '.woff2': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' } };
  const kq = esbuild.buildSync({ ...chung, entryPoints: [path.join(GOC, 'src/main.jsx')] }).outputFiles;
  const goi = kq.find((f) => f.path.endsWith('.js')).text, css = (kq.find((f) => f.path.endsWith('.css')) || { text: '' }).text;
  const html = doc('index.html').replace(/<script type="module" src="\/src\/main.jsx"><\/script>/, '<script src="/bundle.js"></script>').replace(/<link[^>]*(googleapis|gstatic|preload)[^>]*>/g, '').replace('</head>', '<link rel="stylesheet" href="/bundle.css"></head>');
  const LM = await nap('src/luuMay.js');
  const SDT = '0901234567', GOC_URL = 'https://kh.test';
  const trinh = await pw.chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const MOC_GIO = '2026-11-08T02:00:00Z'; // = 09:00 ngày 8.11.2026 giờ VN
  const VIEC_TIENG = JSON.stringify({ v: 1, viec: [{ id: 'v1', ngay: '2026-11-08', gio: '09:02', tieu: 'Uống thuốc', nhac: 542, xong: false, tieng: { id: 't1', ten: 'Uống thuốc tối' } }] });

  async function ca(ten, { rong = 390, luu = {}, khung = null, gieoTieng = false } = {}, chay) {
    const ctx = await trinh.newContext({ ignoreHTTPSErrors: true, viewport: { width: rong, height: 844 }, permissions: ['microphone'], timezoneId: 'Asia/Ho_Chi_Minh' });
    const t = await ctx.newPage(), loi = [];
    t.on('pageerror', (e) => loi.push(e.message)); t.on('dialog', (d) => d.dismiss());
    await t.addInitScript(({ luu, gieo }) => {
      if (!sessionStorage.getItem('da_gieo')) {
        sessionStorage.setItem('da_gieo', '1');
        for (const [x, v] of Object.entries(luu)) localStorage.setItem(x, v);
        if (gieo) {
          const r = indexedDB.open('kh_tieng_nhac', 1);
          r.onupgradeneeded = () => r.result.createObjectStore('tieng', { keyPath: 'id' });
          r.onsuccess = () => { const tx = r.result.transaction('tieng', 'readwrite'); tx.objectStore('tieng').put({ id: 't1', ten: 'Uống thuốc tối', giay: 2, mime: 'audio/mp4', blob: new Blob([new Uint8Array(512)], { type: 'audio/mp4' }), luc: 1 }); tx.oncomplete = () => r.result.close(); };
        }
      }
      HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
    }, { luu: { kh_token: 'tok-' + SDT, kh_chu: LM.dauVet(SDT), kh_chuong: J({ mac: null, lan: 3 }), ...luu }, gieo: gieoTieng });
    if (khung) await t.addInitScript(capTrang, khung);
    await t.clock.install({ time: new Date(MOC_GIO) });
    await t.route(`${GOC_URL}/**`, async (r) => {
      const p = new URL(r.request().url()).pathname, json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (p === '/bundle.css') return r.fulfill({ contentType: 'text/css', body: css });
      if (p === '/trong') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>x</title>' });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: html });
      if (p === '/api/kh/toi') return json(200, { khach: { sdt: SDT, ten: 'Khách thử', ngay_tao: '2026-01-01 00:00:00', qr: 'QR' } });
      return json(500, { error: 'chưa giả', code: 'LOI_GIA' });
    });
    try { await chay(t, loi); } catch (e) { k(`ca "${ten}" chạy không lỗi`, false, String(e && e.message).split('\n').slice(0, 3).join(' | ')); } finally { await ctx.close(); }
  }
  const mo = async (t, duong) => { await t.goto(GOC_URL + duong); await t.waitForSelector('.phone'); };
  const bangNgay = (t) => t.locator('[role=dialog]');
  const moKhungNhac = async (t) => {
    await mo(t, '/kehoach'); await t.getByText('Tháng 11 · 2026').waitFor();
    await t.locator('.cd.today').first().click(); await bangNgay(t).waitFor();
    await t.getByLabel('Tên việc').fill('Uống thuốc tối');
    await t.locator('.bn-hang .filter-pill').nth(1).click(); // nút chuông (KH-NHAC-4)
    await t.waitForTimeout(400);
  };
  const ghiTen = (t, ten) => t.evaluate((n) => window.__ghi.filter((g) => g.ten === n), ten);
  const dsKho = (t) => t.evaluate(() => new Promise((xong, loi) => {
    const r = indexedDB.open('kh_tieng_nhac', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('tieng', { keyPath: 'id' });
    r.onsuccess = () => { const q = r.result.transaction('tieng').objectStore('tieng').getAll(); q.onsuccess = () => { r.result.close(); xong(q.result.map((x) => ({ id: x.id, ten: x.ten, co: x.blob && x.blob.size }))); }; q.onerror = () => loi(q.error); };
    r.onerror = () => loi(r.error);
  }));
  const doiDen = async (t, f, ms = 6000) => { for (let i = 0; i < ms / 100; i++) { if (await f()) return true; await t.waitForTimeout(100); } return false; };
  const moQuanLy = async (t) => { await t.locator('.bn-tieng .tn-dan button').last().click(); const q = t.locator('.tn-quan-ly'); await q.waitFor(); return q; }; // KH-NHAC-3: ghi âm, xoá ở bảng "Chuông của bạn"
  const ghiVaLuu = async (t, khoi) => {
    await khoi.getByRole('button', { name: /Bắt đầu ghi âm/ }).click(); await khoi.getByRole('button', { name: /Dừng/ }).waitFor();
    await t.waitForTimeout(1200); await khoi.getByRole('button', { name: /Dừng/ }).click();
    await khoi.getByLabel('Tên chuông').fill('Tiếng iPhone');
    await khoi.getByRole('button', { name: 'Lưu', exact: true }).click();
  };

  // ----- 1. Khung v3: khối hiện, Lưu → IndexedDB + hàm 16 cùng id; chọn 3 lần; dòng giới hạn của iPhone
  await ca('v3', { khung: { cau_noi: 3 } }, async (t, loi) => {
    await moKhungNhac(t);
    const khoi = t.locator('.bn-tieng');
    k('E1 khung v3 + công tắc mặc định bật: CÓ khối "Chuông nhắc" trong App iPhone', (await khoi.count()) === 1);
    const ql = await moQuanLy(t), chu = await ql.innerText();
    k('E1 dòng giới hạn của App iPhone (tieng.gioiHanIp, có data-nd) thay câu "chỉ kêu khi App đang mở" của web', /kêu cả khi App đang đóng/.test(chu) && !/chỉ kêu khi App đang mở/.test(chu) && (await t.locator('.tn-quan-ly [data-nd="tieng.gioiHanIp"]').count()) === 1, chu);
    await ghiVaLuu(t, ql);
    await khoi.locator('.filter-pill.active', { hasText: 'Tiếng iPhone' }).waitFor();
    const kho = await dsKho(t), g = await ghiTen(t, 'TQDKhung.luuTieng');
    k('E2 Lưu tiếng → bản trong IndexedDB + TQDKhung.luuTieng ĐÚNG MỘT lần, cùng id, du_lieu là base64 dài đúng cỡ tệp', kho.length === 1 && g.length === 1 && g[0].t.id === kho[0].id && /^[A-Za-z0-9+/]+=*$/.test(g[0].t.du_lieu) && g[0].t.du_lieu.length === Math.ceil(kho[0].co / 3) * 4, J({ kho, g: g.map((x) => ({ id: x.t.id, dai: x.t.du_lieu.length })) }));
    k('E2 lưu xong bảng chuông tự đóng, chuông mới được chọn', (await t.locator('.tn-quan-ly').count()) === 0 && (await khoi.locator('.filter-pill.active').innerText()) === 'Tiếng iPhone');
    k('E9 không lỗi JS', loi.length === 0, loi.join(' | '));
  });
  // ----- 2. Khung v3: việc có tiếng lan 3 → nhắc trên máy 3 lần cách 30 giây, sound = chuông của tiếng
  await ca('v3_nhac', { khung: { cau_noi: 3 }, luu: { kh_kehoach: VIEC_TIENG }, gieoTieng: true }, async (t, loi) => {
    await mo(t, '/kehoach');
    const co = await doiDen(t, () => t.evaluate(() => Object.keys(window.__dat).length === 3));
    const d = await t.evaluate(() => Object.values(window.__dat).sort((a, b) => a.at - b.at));
    k('E3 mở App (khung v3): việc 09:02 có tiếng lan 3 → 3 nhắc 09:02:00 / 09:02:30 / 09:03:00 giờ máy, cùng sound tqd_tieng_t1.caf', co && d.every((x) => x.sound === 'tqd_tieng_t1.caf' && x.title === 'Uống thuốc') && d[1].at - d[0].at === 30000 && d[2].at - d[1].at === 30000
      && new Date(d[0].at).toISOString() === '2026-11-08T02:02:00.000Z', J(d));
    k('E9 không lỗi JS', loi.length === 0, loi.join(' | '));
  });
  // ----- 3. Đối chứng khung v2 / công tắc tắt: không khối, nhắc như cũ
  for (const [ten, opt] of [['v2', { khung: { cau_noi: 2 } }], ['v3_tat', { khung: { cau_noi: 3 }, luu: { kh_nd_ban: JSON.stringify({ so_ban: 9, gia_tri: { 'hien.ip.ghiAm': false } }) } }]]) {
    await ca(`${ten}_khoi`, opt, async (t) => {
      await moKhungNhac(t);
      k(`E4 ${ten === 'v2' ? 'khung v2' : 'khung v3 + công tắc hien.ip.ghiAm TẮT'}: KHÔNG có khối ghi âm, khung nhắc vẫn dùng được`, (await t.locator('.bn-tieng').count()) === 0 && (await t.locator('.bn-khung').count()) === 1);
    });
    await ca(`${ten}_nhac`, { ...opt, luu: { ...(opt.luu || {}), kh_kehoach: VIEC_TIENG }, gieoTieng: true }, async (t) => {
      await mo(t, '/kehoach');
      const co = await doiDen(t, () => t.evaluate(() => Object.keys(window.__dat).length >= 1));
      await t.waitForTimeout(500);
      const d = await t.evaluate(() => Object.values(window.__dat));
      const lt = (await ghiTen(t, 'TQDKhung.luuTieng')).length + (await ghiTen(t, 'TQDKhung.xoaTieng')).length;
      k(`E4 ${ten}: việc có tiếng → MỘT nhắc 09:02 như cũ, không sound; 0 lời gọi hàm 16 / 17`, co && d.length === 1 && d[0].sound === null && new Date(d[0].at).toISOString() === '2026-11-08T02:02:00.000Z' && lt === 0, J(d));
    });
  }
  // ----- 4. Hàm 16 lỗi → câu tieng.loiMay, không chip, kho trống, hàm 17 dọn
  await ca('v3_loi', { khung: { cau_noi: 3, loiLuu: 'KHONG_HO_TRO' } }, async (t, loi) => {
    await moKhungNhac(t);
    const chon = t.locator('.bn-tieng'); await chon.waitFor();
    const khoi = await moQuanLy(t);
    await ghiVaLuu(t, khoi);
    await khoi.getByText(/iPhone chưa nhận được bản ghi này/).waitFor();
    const kho = await dsKho(t), g = await ghiTen(t, 'TQDKhung.luuTieng'), x = await ghiTen(t, 'TQDKhung.xoaTieng');
    k('E5 hàm 16 lỗi → câu "iPhone chưa nhận được bản ghi này…" (tieng.loiMay), KHÔNG "Đã lưu", không thêm chip, chip "Chuông của App" vẫn chọn',
      !/Đã lưu/.test(await t.locator('body').innerText()) && (await khoi.locator('.tn-dong').count()) === 1 && (await chon.locator('.filter-pill', { hasText: 'Tiếng iPhone' }).count()) === 0 && (await chon.locator('.filter-pill.active').innerText()) === 'Chuông của App');
    k('E5 (soát vòng 1) câu lỗi gắn data-nd="tieng.loiMay" (sửa được từ chỗ hiện ở /admin)', (await khoi.locator('[role=status][data-nd="tieng.loiMay"]').count()) === 1);
    k('E5 kho IndexedDB trống (bản đã bỏ) + hàm 17 dọn đúng id vừa gửi', kho.length === 0 && g.length === 1 && x.some((y) => y.t && y.t.id === g[0].t.id), J({ kho, g: g.map((y) => y.t.id), x }));
    k('E9 không lỗi JS', loi.length === 0, loi.join(' | '));
  });
  // ----- 4b. (soát vòng 1) Lưu chờ khung lâu: bấm đôi / Ghi lại trong lúc chờ không tạo bản thứ hai
  await ca('v3_cho', { khung: { cau_noi: 3, hoan: true } }, async (t, loi) => {
    await moKhungNhac(t);
    const khoi = await moQuanLy(t);
    await ghiVaLuu(t, khoi);
    for (let i = 0; i < 30 && !(await t.evaluate(() => !!window.__xongLuu)); i++) await t.waitForTimeout(100);
    const nut = (re) => khoi.getByRole('button', { name: re });
    const tat = { luu: await nut(/Đang lưu/).isDisabled().catch(() => 'khong'), ghiLai: await nut(/Ghi lại/).isDisabled(), nghe: await nut(/Nghe thử/).isDisabled() };
    await nut(/Đang lưu/).dispatchEvent('click'); await nut(/Ghi lại/).dispatchEvent('click'); await t.waitForTimeout(300);
    k('E10 đang chờ khung: nút đổi chữ "Đang lưu…" (data-nd tieng.dangLuu); Lưu / Ghi lại / Nghe thử bị khoá', tat.luu === true && tat.ghiLai === true && tat.nghe === true && (await khoi.locator('[data-nd="tieng.dangLuu"]').count()) === 1, J(tat));
    await t.evaluate(() => window.__xongLuu());
    await t.locator('.bn-tieng .filter-pill.active', { hasText: 'Tiếng iPhone' }).waitFor();
    await t.waitForTimeout(300);
    const kho = await dsKho(t), g = await ghiTen(t, 'TQDKhung.luuTieng');
    k('E10 bấm thêm Lưu + Ghi lại trong lúc chờ → vẫn ĐÚNG MỘT bản IndexedDB + MỘT lần hàm 16; không mở micro lần hai; khối về trạng thái thường', kho.length === 1 && g.length === 1 && (await khoi.count()) === 0 && (await t.evaluate(() => !document.querySelector('.tn-do'))), J({ kho: kho.length, g: g.length }));
    k('E9 không lỗi JS', loi.length === 0, loi.join(' | '));
  });
  await ca('v3_dong_som', { khung: { cau_noi: 3, hoan: true }, gieoTieng: true }, async (t) => {
    await moKhungNhac(t); const chon = t.locator('.bn-tieng'), khoi = await moQuanLy(t);
    await ghiVaLuu(t, khoi);
    for (let i = 0; i < 30 && !(await t.evaluate(() => !!window.__xongLuu)); i++) await t.waitForTimeout(100);
    await t.keyboard.press('Escape'); await chon.locator('.filter-pill', { hasText: 'Uống thuốc tối' }).click();
    await t.evaluate(() => window.__xongLuu()); await chon.locator('.filter-pill', { hasText: 'Tiếng iPhone' }).waitFor();
    k('E10 (soát v2) đóng bảng lúc đang lưu rồi chọn chuông khác → chuông mới hiện trong danh sách, KHÔNG đè lựa chọn của khách', (await chon.locator('.filter-pill.active').innerText()) === 'Uống thuốc tối');
  });
  // ----- 5. Xoá tiếng qua giao diện → hàm 17(id)
  await ca('v3_xoa', { khung: { cau_noi: 3 }, gieoTieng: true, luu: { kh_kehoach: VIEC_TIENG } }, async (t) => {
    await mo(t, '/kehoach');
    const truoc = await doiDen(t, () => t.evaluate(() => Object.keys(window.__dat).length === 3));
    await moKhungNhac(t);
    const khoi = await moQuanLy(t), nutXoa = khoi.getByRole('button', { name: 'Xoá', exact: true });
    await nutXoa.click(); await nutXoa.click(); await khoi.locator('.tn-dong').nth(1).waitFor({ state: 'detached' });
    const x = await ghiTen(t, 'TQDKhung.xoaTieng');
    k('E6 xoá tiếng qua giao diện → kho trống + TQDKhung.xoaTieng({ id: "t1" })', (await dsKho(t)).length === 0 && x.some((y) => J(y.t) === '{"id":"t1"}'), J(x));
    const sau = await doiDen(t, () => t.evaluate(() => { const d = Object.values(window.__dat); return d.length === 1 && d[0].sound === null; }));
    k('E6 (soát vòng 2) nhắc ĐÃ ĐẶT của việc trỏ tiếng t1 (3 nhắc có sound) đặt lại NGAY thành MỘT nhắc chuông App 09:02 — không chờ lần đồng bộ sau', truoc && sau, J(await t.evaluate(() => Object.values(window.__dat))));
  });
  // ----- 5b. KH-NHAC-3: đổi số lần kêu ở Chuông của bạn → nhắc đã đặt đổi theo NGAY; tắt lời nhắc trong App → các lần kêu còn lại trong máy bỏ luôn
  await ca('v3_solan', { khung: { cau_noi: 3 }, gieoTieng: true, luu: { kh_kehoach: VIEC_TIENG } }, async (t) => {
    const so = (n) => doiDen(t, () => t.evaluate((x) => Object.keys(window.__dat).length === x, n));
    await mo(t, '/taikhoan/chuong'); const truoc = await so(3);
    await t.locator('.tn-lap .filter-pill', { hasText: '1 lần' }).click(); const sau = await so(1);
    k('E11 đổi 3 lần → 1 lần: nhắc trong máy từ 3 còn 1, không cần mở lại App', truoc && sau, J(await t.evaluate(() => Object.values(window.__dat))));
  });
  await ca('v3_tat_nhac', { khung: { cau_noi: 3 }, gieoTieng: true, luu: { kh_kehoach: VIEC_TIENG } }, async (t) => {
    await mo(t, '/trangchu'); const co = await doiDen(t, () => t.evaluate(() => Object.keys(window.__dat).length === 3));
    await t.clock.runFor(135000); await t.locator('.dai-nhac').waitFor(); await t.locator('.dai-nhac .bao-don-tat').click();
    const het = await doiDen(t, () => t.evaluate(() => Object.keys(window.__dat).length === 0));
    k('E12 tới giờ lúc App đang mở, bấm tắt → không còn lần kêu nào chờ trong máy', co && het, J(await t.evaluate(() => Object.values(window.__dat))));
  });
  // ----- 6. Web (không khung): như cũ
  await ca('web', {}, async (t, loi) => {
    await moKhungNhac(t);
    const khoi = await moQuanLy(t), chu = await khoi.innerText();
    k('E7 đối chứng web: bảng ghi âm có câu "chỉ kêu khi App đang mở" (tieng.gioiHan), không câu của iPhone', (await khoi.count()) === 1 && /chỉ kêu khi App đang mở/.test(chu) && !/kêu cả khi App đang đóng/.test(chu), chu);
    k('E9 không lỗi JS', loi.length === 0, loi.join(' | '));
  });
  // ----- 7. Ảnh khung v3 ở 360 / 390 / 430: không tràn ngang
  for (const rong of [360, 390, 430]) {
    await ca(`anh${rong}`, { rong, khung: { cau_noi: 3 } }, async (t) => {
      await moKhungNhac(t);
      const khoi = t.locator('.bn-tieng'); await khoi.waitFor();
      const kich = await t.evaluate(() => { const e = document.querySelector('.bn-tieng'), r = e.getBoundingClientRect(); return { phai: r.right, rong: innerWidth, sw: document.documentElement.scrollWidth }; });
      k(`E8 ${rong}px (khung v3): khối tiếng nằm trong màn, không tràn ngang`, kich.phai <= kich.rong + 1 && kich.sw <= kich.rong + 1, J(kich));
      if (process.env.LUU_ANH) { fs.mkdirSync(process.env.LUU_ANH, { recursive: true }); await khoi.scrollIntoViewIfNeeded(); await t.screenshot({ path: path.join(process.env.LUU_ANH, `iphone_v3_tieng_${rong}.png`) }); }
    });
  }
  await trinh.close();
}
