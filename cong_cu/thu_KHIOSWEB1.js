#!/usr/bin/env node
// THỬ KH-IOS-WEB-1 — App web chạy đúng trong khung App iPhone: src/iphone.js theo hợp đồng cầu nối v1 (thiet_ke/HOP_DONG_CAU_NOI_IOS.md),
// nhắc việc trên máy (src/nhacMay.js), link ngoài, không sw / không /admin trong khung; NGOÀI khung App y hệt trước.
// Phần 1: hàm thuần + đọc nguồn + danh mục với window.Capacitor GIẢ (chạy ở mọi nơi) · Phần 2: App thật trong Chromium (POS giả của thu_KHMUA1b.js, Capacitor giả tiêm bằng addInitScript).
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng).
// Chạy: node cong_cu/thu_KHIOSWEB1.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const MOC_PHIEU = 'f249d71'; // commit phiếu — cây "trước" để so ảnh (ngoài khung phải y hệt)
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
let dem = 0;
const napMoi = (f) => import(`${pathToFileURL(path.join(GOC, f)).href}?n=${++dem}`); // mỗi lần một bản mới của mô-đun (cờ "đã báo sẵn sàng" về 0)
const thu = async (ten, f) => { try { const [dung, them] = [].concat(await f()); k(ten, dung, them); } catch (e) { k(ten, false, String(e && e.message).split('\n')[0]); } };
const J = (x) => JSON.stringify(x);

// ── Capacitor giả cho Phần 1 ──
// `ghi` = mọi lời gọi plugin [tên, tham số]; `nghe` = bộ nghe đã đăng ký; `ham` ghi đè { 'Plugin.ham': (tham) => kết quả | ném | Promise }; `thieu` = plugin vắng mặt.
function capGia({ nen = 'ios', native = true, thieu = [], ham = {}, quyen = 'granted', cho = [] } = {}) {
  const ghi = [], nghe = {}, go = [];
  const ph = (p, m, mac) => (...a) => { ghi.push([`${p}.${m}`, a[0]]); const f = ham[`${p}.${m}`]; return f ? f(a[0]) : Promise.resolve(mac); };
  const dang = (p) => (ev, cb) => { ghi.push([`${p}.addListener`, ev]); (nghe[`${p}:${ev}`] = nghe[`${p}:${ev}`] || []).push(cb); const h = { remove: () => { go.push(`${p}:${ev}`); } }; return Promise.resolve(h); };
  const P = {
    TQDKhung: { thongTin: ph('TQDKhung', 'thongTin', { cau_noi: 1, phien_ban_app: '1.0.0', ma_goi_web: 'abcdef0123' }), goiSanSang: ph('TQDKhung', 'goiSanSang', {}) },
    LocalNotifications: {
      checkPermissions: ph('LocalNotifications', 'checkPermissions', { display: quyen }), requestPermissions: ph('LocalNotifications', 'requestPermissions', { display: 'granted' }),
      getPending: ph('LocalNotifications', 'getPending', { notifications: cho.map((id) => ({ id })) }), cancel: ph('LocalNotifications', 'cancel', {}), schedule: ph('LocalNotifications', 'schedule', { notifications: [] }),
      addListener: dang('LocalNotifications'),
    },
    AppLauncher: { openUrl: ph('AppLauncher', 'openUrl', { completed: true }) },
    App: { addListener: dang('App') },
    Geolocation: {
      checkPermissions: ph('Geolocation', 'checkPermissions', { location: 'granted' }), requestPermissions: ph('Geolocation', 'requestPermissions', { location: 'granted' }),
      getCurrentPosition: ph('Geolocation', 'getCurrentPosition', { coords: { latitude: 10.77, longitude: 106.69, accuracy: 12 } }),
    },
  };
  thieu.forEach((x) => delete P[x]);
  const phat = (p, ev, d) => (nghe[`${p}:${ev}`] || []).forEach((f) => f(d));
  return { cap: { isNativePlatform: () => native, getPlatform: () => nen, Plugins: P }, ghi, nghe, go, phat, goiTen: (ten) => ghi.filter((g) => g[0] === ten) };
}
const datCap = (c) => { globalThis.window = c ? { Capacitor: c.cap } : {}; };
/** Chạy f với setTimeout 16000 ms rút còn 30 ms (ghi lại các độ trễ đã xin). */
async function nhanhHen(f) {
  const g = globalThis.setTimeout, ms = [];
  globalThis.setTimeout = (fn, t, ...r) => { ms.push(t); return g(fn, t === 16000 || t === 10000 ? 30 : t, ...r); };
  try { return [await f(), ms]; } finally { globalThis.setTimeout = g; }
}
const treo = () => new Promise(() => {});
const trongGiay = (p, ms = 3000) => Promise.race([p, new Promise((x) => setTimeout(() => x('QUA_GIO'), ms))]);
const lap = (n, f) => Array.from({ length: n }, (_, i) => f(i));

(async () => {
  console.log('Phần 1 — hàm thuần, đọc nguồn, danh mục (Capacitor giả)');
  const NM = (f) => napMoi('src/iphone.js').then((m) => f(m));

  // ----- A1 · A2 -----
  // Số cầu nối đọc từ MÃ (KH-IOS-GHIAM: lần gộp v3 chỉ đổi số ở mã + hợp đồng, bài này không phải sửa): ≥ 2 (từ KH-TB-IOS) và cau_noi.json = CAU_NOI_PHIEN_BAN
  const SO_CAU_NOI = Number((/CAU_NOI_PHIEN_BAN\s*=\s*(\d+)/.exec(docTho('src/iphone.js')) || [])[1]);
  k('A1 public/cau_noi.json = { "cau_noi": CAU_NOI_PHIEN_BAN } (≥ 2 từ KH-TB-IOS — khung bản 9)', SO_CAU_NOI >= 2 && J(JSON.parse(docTho('public/cau_noi.json') || 'null')) === J({ cau_noi: SO_CAU_NOI }), String(SO_CAU_NOI));
  await thu('A1 CAU_NOI_PHIEN_BAN ≥ 2 (KH-TB-IOS) và đủ hàm 1–8 + 13 + trongAppIphone + batDauKhung', async () => {
    const I = await napMoi('src/iphone.js');
    const ten = ['thongTinKhung', 'baoGoiSanSang', 'quyenNhacMay', 'xinQuyenNhacMay', 'dongBoNhacMay', 'khiChamNhac', 'moNgoai', 'khiMoTuLink', 'khiQuayLaiApp', 'layViTri', 'trongAppIphone', 'batDauKhung'];
    return [I.CAU_NOI_PHIEN_BAN >= 2 && I.CAU_NOI_PHIEN_BAN === SO_CAU_NOI && ten.every((x) => typeof I[x] === 'function'), ten.filter((x) => typeof I[x] !== 'function').join(',')];
  });
  await thu('A2 trongAppIphone: chỉ khi isNativePlatform() === true VÀ getPlatform() === "ios"', async () => {
    const I = await napMoi('src/iphone.js'), ra = [];
    datCap(null); ra.push(I.trongAppIphone());
    datCap(capGia({ nen: 'android' })); ra.push(I.trongAppIphone());
    datCap(capGia({ nen: 'web', native: false })); ra.push(I.trongAppIphone());
    datCap(capGia({ nen: 'ios', native: false })); ra.push(I.trongAppIphone());
    globalThis.window = { Capacitor: { getPlatform: () => 'ios' } }; ra.push(I.trongAppIphone()); // thiếu isNativePlatform
    globalThis.window = { navigator: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)' } }; ra.push(I.trongAppIphone()); // dò user-agent KHÔNG được
    datCap(capGia()); ra.push(I.trongAppIphone());
    return [J(ra) === J([false, false, false, false, false, false, true]), J(ra)];
  });
  await thu('A2 ngoài khung (không / android / web): MỌI hàm trả { bo_qua: true } ngay, không đụng plugin; hàm nghe trả hàm gỡ rỗng; không ném', async () => {
    const I = await napMoi('src/iphone.js'), bao = [];
    for (const kieu of [null, { nen: 'android' }, { nen: 'web', native: false }]) {
      const c = kieu ? capGia(kieu) : null; datCap(c);
      const kq = [await I.thongTinKhung(), await I.baoGoiSanSang(), await I.quyenNhacMay(), await I.xinQuyenNhacMay(), await I.dongBoNhacMay([{ id: 1 }]), await I.moNgoai('tel:1'), await I.layViTri()];
      if (kq.some((x) => J(x) !== '{"bo_qua":true}')) bao.push(`bo_qua ${J(kq)}`);
      const gỡ = [I.khiChamNhac(() => {}), I.khiMoTuLink(() => {}), I.khiQuayLaiApp(() => {}), I.batDauKhung({ moDuong: () => {} })];
      if (gỡ.some((x) => typeof x !== 'function')) bao.push('hàm gỡ');
      gỡ.forEach((x) => x());
      if (c && (c.ghi.length || Object.keys(c.nghe).length)) bao.push(`đụng plugin ${J(c.ghi)}`);
    }
    return [bao.length === 0, bao.join(' | ')];
  });

  // ----- A1 (từng hàm đúng cặp plugin.hàm + tham số + trả về) -----
  await thu('A1 thongTinKhung → TQDKhung.thongTin() ; trả { cau_noi, phien_ban_app, ma_goi_web }', async () => {
    const c = capGia(); datCap(c); const I = await napMoi('src/iphone.js');
    const r = await I.thongTinKhung();
    return [J(r) === '{"cau_noi":1,"phien_ban_app":"1.0.0","ma_goi_web":"abcdef0123"}' && c.ghi.length === 1 && c.ghi[0][0] === 'TQDKhung.thongTin', J(r)];
  });
  await thu('A1 baoGoiSanSang → TQDKhung.goiSanSang() ĐÚNG MỘT lần dù gọi nhiều lần', async () => {
    const c = capGia(); datCap(c); const I = await napMoi('src/iphone.js');
    await I.baoGoiSanSang(); await I.baoGoiSanSang(); await I.baoGoiSanSang();
    return [c.goiTen('TQDKhung.goiSanSang').length === 1, String(c.goiTen('TQDKhung.goiSanSang').length)];
  });
  await thu('A1 quyenNhacMay / xinQuyenNhacMay: granted → cho_phep · denied → tu_choi · prompt / prompt-with-rationale → chua_hoi', async () => {
    const ra = [];
    for (const [d, mong] of [['granted', 'cho_phep'], ['denied', 'tu_choi'], ['prompt', 'chua_hoi'], ['prompt-with-rationale', 'chua_hoi']]) {
      const c = capGia({ ham: { 'LocalNotifications.checkPermissions': () => Promise.resolve({ display: d }), 'LocalNotifications.requestPermissions': () => Promise.resolve({ display: d }) } });
      datCap(c); const I = await napMoi('src/iphone.js');
      const a = await I.quyenNhacMay(), b = await I.xinQuyenNhacMay();
      if (a.quyen !== mong || b.quyen !== mong) ra.push(`${d}→${J(a)}${J(b)}`);
      if (c.goiTen('LocalNotifications.checkPermissions').length !== 1 || c.goiTen('LocalNotifications.requestPermissions').length !== 1) ra.push('số lời gọi');
    }
    return [ra.length === 0, ra.join(' | ')];
  });
  const NHAC = (id, them = {}) => ({ id, tieu_de: `Việc ${id}`, noi_dung: 'Nội dung', luc: '2099-12-05T08:30', duong_dan: '/kehoach', ...them });
  await thu('A1 dongBoNhacMay: getPending → cancel({notifications:[{id}]}) → schedule(...) ; luc → schedule.at (Date giờ máy) ; lap → schedule.on + repeats ; extra.duong_dan ; trả { da_dat }', async () => {
    const c = capGia({ cho: [7, 9] }); datCap(c); const I = await napMoi('src/iphone.js');
    const r = await I.dongBoNhacMay([NHAC(1), NHAC(2, { luc: undefined, lap: { gio: 20, phut: 15, thu: 2 } }), NHAC(3, { luc: undefined, lap: { gio: 6, phut: 0 } })]);
    const ten = c.ghi.map((g) => g[0]);
    const sch = (c.goiTen('LocalNotifications.schedule')[0] || [])[1];
    const n = sch && sch.notifications || [];
    const at = n[0] && n[0].schedule && n[0].schedule.at;
    return [J(ten.filter((x) => /getPending|cancel|schedule|checkPerm|request/.test(x))) === J(['LocalNotifications.getPending', 'LocalNotifications.cancel', 'LocalNotifications.checkPermissions', 'LocalNotifications.schedule'])
      && J(c.goiTen('LocalNotifications.cancel')[0][1]) === '{"notifications":[{"id":7},{"id":9}]}' && r.da_dat === 3 && n.length === 3
      && n[0].id === 1 && n[0].title === 'Việc 1' && n[0].body === 'Nội dung' && J(n[0].extra) === '{"duong_dan":"/kehoach"}'
      && at instanceof Date && at.getFullYear() === 2099 && at.getMonth() === 11 && at.getDate() === 5 && at.getHours() === 8 && at.getMinutes() === 30
      && J(n[1].schedule) === '{"on":{"hour":20,"minute":15,"weekday":2},"repeats":true}' && J(n[2].schedule) === '{"on":{"hour":6,"minute":0},"repeats":true}', J(ten) + ' ' + J(r)];
  });
  await thu('A1 dongBoNhacMay: không có nhắc chờ → KHÔNG gọi cancel ; [] → huỷ hết, không schedule, { da_dat: 0 }', async () => {
    const c = capGia(); datCap(c); const I = await napMoi('src/iphone.js');
    await I.dongBoNhacMay([NHAC(1)]);
    const c2 = capGia({ cho: [5] }); datCap(c2); const r = await I.dongBoNhacMay([]);
    return [c.goiTen('LocalNotifications.cancel').length === 0 && c2.goiTen('LocalNotifications.cancel').length === 1 && c2.goiTen('LocalNotifications.schedule').length === 0 && r.da_dat === 0, J(r)];
  });
  await thu('A1 dongBoNhacMay: chưa có quyền → { loi: "TU_CHOI" }, KHÔNG xin quyền, không schedule', async () => {
    const ra = [];
    for (const q of ['denied', 'prompt']) {
      const c = capGia({ quyen: q }); datCap(c); const I = await napMoi('src/iphone.js');
      const r = await I.dongBoNhacMay([NHAC(1)]);
      if (J(r) !== '{"loi":"TU_CHOI"}' || c.goiTen('LocalNotifications.requestPermissions').length || c.goiTen('LocalNotifications.schedule').length) ra.push(`${q}:${J(r)}`);
    }
    return [ra.length === 0, ra.join(' | ')];
  });
  await thu('A1 dongBoNhacMay: ≤ 60 nhắc đầu; bỏ nhắc sai (id ≤ 0, thiếu / đủ cả luc + lap, duong_dan không bắt đầu "/" hoặc "//", luc trong quá khứ)', async () => {
    const c = capGia(); datCap(c); const I = await napMoi('src/iphone.js');
    const tot = lap(65, (i) => NHAC(i + 1));
    const xau = [NHAC(0), NHAC(-3), NHAC(901, { luc: undefined }), NHAC(902, { lap: { gio: 1, phut: 1 } }), NHAC(903, { duong_dan: '//evil.com' }), NHAC(904, { duong_dan: 'kehoach' }), NHAC(905, { luc: '2001-01-01T00:00' })];
    const r1 = await I.dongBoNhacMay(tot);
    const c2 = capGia(); datCap(c2);
    const r2 = await I.dongBoNhacMay([...xau, NHAC(77)]);
    const n2 = (c2.goiTen('LocalNotifications.schedule')[0] || [])[1];
    return [r1.da_dat === 60 && c.goiTen('LocalNotifications.schedule')[0][1].notifications.length === 60 && r2.da_dat === 1 && n2.notifications[0].id === 77, `${J(r1)} ${J(r2)}`];
  });
  await thu('A1 dongBoNhacMay: lần cũ quá hẹn giờ rồi trả lời MUỘN không đặt lại nhắc sau lần huỷ của đăng xuất ([]) — máy không báo nhắc của người trước', async () => {
    const dat = new Set(); let lan = 0;
    const c = capGia({ ham: {
      'LocalNotifications.getPending': () => (++lan === 1 ? new Promise((x) => setTimeout(() => x({ notifications: [...dat].map((id) => ({ id })) }), 400)) : Promise.resolve({ notifications: [...dat].map((id) => ({ id })) })),
      'LocalNotifications.cancel': (t) => { t.notifications.forEach((n) => dat.delete(n.id)); return Promise.resolve({}); },
      'LocalNotifications.schedule': (t) => { t.notifications.forEach((n) => dat.add(n.id)); return Promise.resolve({}); },
    } });
    datCap(c); const I = await napMoi('src/iphone.js');
    const [[r1, r2]] = await nhanhHen(async () => { const r1x = await trongGiay(I.dongBoNhacMay([NHAC(1)]), 2000); /* quá hẹn giờ 10 s (rút còn 30 ms) */ return [r1x, await trongGiay(I.dongBoNhacMay([]), 2000)]; });
    await new Promise((x) => setTimeout(x, 600)); // lần cũ trả lời muộn ở đây
    return [dat.size === 0 && c.goiTen('LocalNotifications.schedule').length === 0 && J(r2) === '{"da_dat":0}', `${J(r1)} ${J(r2)} dat=${[...dat]}`];
  });
  // Máy giả CÓ TRẠNG THÁI (id → nhắc đang chờ) cho ba ca "lần cũ trả lời muộn / lần mới thoát sớm" — mỗi ca khoá MỘT chốt hetHan() của dongBo
  const capCoTrangThai = ({ quyen = 'granted', dat0 = [], chamGetPending = 0, chamCancel = 0 } = {}) => {
    const dat = new Set(dat0); let lanG = 0, lanC = 0;
    const doi = (ms, v) => new Promise((x) => setTimeout(() => x(typeof v === 'function' ? v() : v), ms)); // v hàm → tính LÚC trả lời (nhắc chờ thật tại thời điểm đó)
    const dsCho = () => ({ notifications: [...dat].map((id) => ({ id })) });
    const c = capGia({ quyen, ham: {
      'LocalNotifications.getPending': () => (++lanG === 1 && chamGetPending ? doi(chamGetPending, dsCho) : Promise.resolve(dsCho())),
      'LocalNotifications.cancel': (t) => { t.notifications.forEach((n) => dat.delete(n.id)); return ++lanC === 1 && chamCancel ? doi(chamCancel, {}) : Promise.resolve({}); },
      'LocalNotifications.schedule': (t) => { t.notifications.forEach((n) => dat.add(n.id)); return Promise.resolve({}); },
    } });
    return { c, dat };
  };
  await thu('A1 dongBoNhacMay: lần cũ kẹt ở getPending quá hẹn giờ, lần mới ĐẶT nhắc, rồi lần cũ trả lời muộn → không huỷ nhắc của lần mới (chốt sau getPending)', async () => {
    const { c, dat } = capCoTrangThai({ chamGetPending: 400, dat0: [5] }); datCap(c); const I = await napMoi('src/iphone.js');
    await nhanhHen(async () => { await trongGiay(I.dongBoNhacMay([NHAC(1)]), 2000); await trongGiay(I.dongBoNhacMay([NHAC(2)]), 2000); });
    await new Promise((x) => setTimeout(x, 600));
    return [J([...dat]) === '[2]', J([...dat])];
  });
  await thu('A1 dongBoNhacMay: lần cũ kẹt ở cancel quá hẹn giờ, rồi lần mới là [] (đăng xuất) → lần cũ không đặt lại nhắc khi cancel trả lời muộn (chốt trước schedule)', async () => {
    const { c, dat } = capCoTrangThai({ chamCancel: 400, dat0: [5] }); datCap(c); const I = await napMoi('src/iphone.js');
    await nhanhHen(async () => { await trongGiay(I.dongBoNhacMay([NHAC(1)]), 2000); await trongGiay(I.dongBoNhacMay([]), 2000); });
    await new Promise((x) => setTimeout(x, 600));
    return [dat.size === 0 && c.goiTen('LocalNotifications.schedule').length === 0, `${J([...dat])} schedule=${c.goiTen('LocalNotifications.schedule').length}`];
  });
  await thu('A1 dongBoNhacMay: [] (đăng xuất) bị lần mới thay mà lần mới THOÁT SỚM vì chưa có quyền → vẫn huỷ nhắc của người trước (huỷ không cần quyền)', async () => {
    const { c, dat } = capCoTrangThai({ quyen: 'prompt', dat0: [5] }); datCap(c); const I = await napMoi('src/iphone.js');
    const a = I.dongBoNhacMay([]), b = I.dongBoNhacMay([NHAC(7)]);
    const [ra, rb] = [await trongGiay(a, 2000), await trongGiay(b, 2000)];
    return [dat.size === 0 && rb.loi === 'TU_CHOI' && ra.bo_qua === true, `${J(ra)} ${J(rb)} dat=${J([...dat])}`];
  });
  await thu('A1 dongBoNhacMay gọi chồng nhau: xếp hàng nối đuôi (lần sau chỉ chạy khi lần trước xong); lần mới hơn thay lần cũ → chỉ lần gọi cuối đặt nhắc', async () => {
    const dsGiai = [];
    const c = capGia({ ham: { 'LocalNotifications.getPending': () => new Promise((x) => dsGiai.push(() => x({ notifications: [] }))) } });
    datCap(c); const I = await napMoi('src/iphone.js');
    const p1 = I.dongBoNhacMay([NHAC(1)]);
    await new Promise((x) => setTimeout(x, 30)); // lần 1 đang chờ getPending
    const p2 = I.dongBoNhacMay([NHAC(2)]);
    await new Promise((x) => setTimeout(x, 30));
    const dangCho = c.goiTen('LocalNotifications.getPending').length; // 1: lần hai xếp hàng, chưa chạy
    dsGiai.shift()(); const r1 = await p1; await new Promise((x) => setTimeout(x, 30));
    dsGiai.shift()(); const r2 = await p2;
    const sch = c.goiTen('LocalNotifications.schedule').map((g) => g[1].notifications[0].id);
    return [dangCho === 1 && J(sch) === '[2]' && r1.bo_qua === true && r2.da_dat === 1, `${dangCho} ${J(sch)} ${J(r1)} ${J(r2)}`];
  });
  await thu('A1 khiChamNhac: addListener("localNotificationActionPerformed"); cb(duong_dan) chỉ khi bắt đầu "/" không "//"; hàm gỡ gọi remove()', async () => {
    const c = capGia(); datCap(c); const I = await napMoi('src/iphone.js'), got = [];
    const go = I.khiChamNhac((d) => got.push(d));
    const ev = (d) => ({ actionId: 'tap', notification: { extra: { duong_dan: d } } });
    await Promise.resolve();
    ['/kehoach', '//evil.com', 'https://x.y/z', 'kehoach', '/\\evil', undefined].forEach((d) => c.phat('LocalNotifications', 'localNotificationActionPerformed', ev(d)));
    c.phat('LocalNotifications', 'localNotificationActionPerformed', { notification: {} });
    go(); await new Promise((x) => setTimeout(x, 20));
    return [J(got) === '["/kehoach"]' && c.go.length === 1 && c.goiTen('LocalNotifications.addListener')[0][1] === 'localNotificationActionPerformed', J(got) + J(c.go)];
  });
  await thu('A1 khiMoTuLink: addListener("appUrlOpen"); CHỈ https://tuquyduong.com → cb(pathname + search); host lạ / http / host giả → bỏ qua', async () => {
    const c = capGia(); datCap(c); const I = await napMoi('src/iphone.js'), got = [];
    const go = I.khiMoTuLink((d) => got.push(d));
    ['https://tuquyduong.com/mathanhvien', 'https://tuquyduong.com/uudai?ma=AB12', 'https://tuquyduong.com', 'https://evil.example/mathanhvien', 'http://tuquyduong.com/menu', 'https://tuquyduong.com.evil.example/menu', 'https://tuquyduong.com@evil.example/menu', 'khong-phai-url', '', 'capacitor://localhost/menu']
      .forEach((u) => c.phat('App', 'appUrlOpen', { url: u }));
    c.phat('App', 'appUrlOpen', {}); c.phat('App', 'appUrlOpen', undefined);
    go();
    return [J(got) === '["/mathanhvien","/uudai?ma=AB12","/"]' && c.goiTen('App.addListener')[0][1] === 'appUrlOpen', J(got)];
  });
  await thu('A1 khiQuayLaiApp: addListener("appStateChange"); cb(isActive là bool)', async () => {
    const c = capGia(); datCap(c); const I = await napMoi('src/iphone.js'), got = [];
    I.khiQuayLaiApp((x) => got.push(x));
    c.phat('App', 'appStateChange', { isActive: true }); c.phat('App', 'appStateChange', { isActive: false });
    return [J(got) === '[true,false]' && c.goiTen('App.addListener')[0][1] === 'appStateChange', J(got)];
  });

  // ----- A3 · lỗi -----
  await thu('A3 plugin ném / từ chối → { loi: "LOI" } (không trả lỗi thô, không ném): thongTin, quyen, xin quyền, dongBo, moNgoai', async () => {
    const boom = () => Promise.reject(new Error('plugin hỏng'));
    const c = capGia({ ham: { 'TQDKhung.thongTin': boom, 'LocalNotifications.checkPermissions': boom, 'LocalNotifications.requestPermissions': () => { throw new Error('ném đồng bộ'); }, 'LocalNotifications.getPending': boom, 'AppLauncher.openUrl': boom } });
    datCap(c); const I = await napMoi('src/iphone.js');
    const r = [await I.thongTinKhung(), await I.quyenNhacMay(), await I.xinQuyenNhacMay(), await I.moNgoai('tel:123')];
    const c2 = capGia({ ham: { 'LocalNotifications.getPending': boom } }); datCap(c2);
    r.push(await I.dongBoNhacMay([NHAC(1)]));
    return [r.every((x) => J(x) === '{"loi":"LOI"}'), J(r)];
  });
  await thu('A3 thiếu plugin (vắng mặt / "UNIMPLEMENTED") → { loi: "KHONG_CO_PLUGIN" }', async () => {
    const r = [];
    for (const thieu of ['TQDKhung', 'LocalNotifications', 'AppLauncher', 'Geolocation']) {
      datCap(capGia({ thieu: [thieu] })); const I = await napMoi('src/iphone.js');
      r.push(thieu === 'TQDKhung' ? await I.thongTinKhung() : thieu === 'LocalNotifications' ? await I.quyenNhacMay() : thieu === 'AppLauncher' ? await I.moNgoai('tel:1') : await I.layViTri());
    }
    datCap(capGia({ ham: { 'TQDKhung.thongTin': () => Promise.reject(Object.assign(new Error('"thongTin" is not implemented on ios'), { code: 'UNIMPLEMENTED' })) } }));
    r.push(await (await napMoi('src/iphone.js')).thongTinKhung());
    return [r.every((x) => J(x) === '{"loi":"KHONG_CO_PLUGIN"}'), J(r)];
  });
  const VI = (o = {}) => capGia({ quyen: 'granted', ...o });
  await thu('A3 layViTri: granted → lấy luôn (KHÔNG xin) ; tham số getCurrentPosition = { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 } ; trả { lat, lng, sai_so_m } số', async () => {
    const c = VI(); datCap(c); const I = await napMoi('src/iphone.js');
    const [r] = await nhanhHen(() => I.layViTri());
    const tp = c.goiTen('Geolocation.getCurrentPosition')[0];
    return [J(r) === '{"lat":10.77,"lng":106.69,"sai_so_m":12}' && J(tp[1]) === '{"enableHighAccuracy":true,"timeout":15000,"maximumAge":0}' && c.goiTen('Geolocation.requestPermissions').length === 0
      && c.goiTen('Geolocation.checkPermissions').length === 1, J(r)];
  });
  await thu('A3 layViTri: prompt / prompt-with-rationale → xin ĐÚNG MỘT lần { permissions: ["location"] } rồi lấy ; xin xong vẫn không granted → TU_CHOI', async () => {
    const ra = [];
    for (const q of ['prompt', 'prompt-with-rationale']) {
      const c = capGia({ ham: { 'Geolocation.checkPermissions': () => Promise.resolve({ location: q }) } }); datCap(c); const I = await napMoi('src/iphone.js');
      const [r] = await nhanhHen(() => I.layViTri());
      const x = c.goiTen('Geolocation.requestPermissions');
      if (!(r.lat === 10.77 && x.length === 1 && J(x[0][1]) === '{"permissions":["location"]}')) ra.push(`${q}:${J(r)}`);
    }
    const c = capGia({ ham: { 'Geolocation.checkPermissions': () => Promise.resolve({ location: 'prompt' }), 'Geolocation.requestPermissions': () => Promise.resolve({ location: 'denied' }) } });
    datCap(c); const I = await napMoi('src/iphone.js');
    const [r] = await nhanhHen(() => I.layViTri());
    if (J(r) !== '{"loi":"TU_CHOI"}' || c.goiTen('Geolocation.getCurrentPosition').length) ra.push(`xin xong từ chối:${J(r)}`);
    return [ra.length === 0, ra.join(' | ')];
  });
  await thu('A3 layViTri: denied từ đầu → TU_CHOI NGAY, không xin, không lấy vị trí', async () => {
    const c = capGia({ ham: { 'Geolocation.checkPermissions': () => Promise.resolve({ location: 'denied' }) } }); datCap(c); const I = await napMoi('src/iphone.js');
    const [r] = await nhanhHen(() => I.layViTri());
    return [J(r) === '{"loi":"TU_CHOI"}' && c.goiTen('Geolocation.requestPermissions').length === 0 && c.goiTen('Geolocation.getCurrentPosition').length === 0, J(r)];
  });
  await thu('A3 layViTri: plugin treo → HET_GIO sau hẹn giờ riêng 16000 ms (nút không treo) ; kết quả muộn của plugin không đè', async () => {
    const c = capGia({ ham: { 'Geolocation.getCurrentPosition': treo } }); datCap(c); const I = await napMoi('src/iphone.js');
    const [r, ms] = await nhanhHen(() => trongGiay(I.layViTri(), 2000));
    return [J(r) === '{"loi":"HET_GIO"}' && ms.includes(16000), J(r) + ' ' + J(ms)];
  });
  await thu('A3 layViTri: hẹn giờ 16 s KHÔNG bao hộp thoại xin quyền — khách trả lời quyền chậm hơn hẹn giờ vẫn lấy được vị trí (không HET_GIO, không lấy vị trí hai lần)', async () => {
    const c = capGia({ ham: { 'Geolocation.checkPermissions': () => Promise.resolve({ location: 'prompt' }), 'Geolocation.requestPermissions': () => new Promise((x) => setTimeout(() => x({ location: 'granted' }), 150)) } });
    datCap(c); const I = await napMoi('src/iphone.js');
    const [r] = await nhanhHen(() => trongGiay(I.layViTri(), 3000)); // hẹn giờ rút còn 30 ms, quyền trả lời sau 150 ms
    return [r.lat === 10.77 && c.goiTen('Geolocation.getCurrentPosition').length === 1, J(r)];
  });
  await thu('A3 layViTri: lỗi ở checkPermissions / requestPermissions cũng đọc theo bảng mã (định vị máy tắt = KHONG_HO_TRO · từ chối = TU_CHOI · lạ = LOI)', async () => {
    const sai = [];
    for (const [mu, e, mong] of [['check', new Error('Location services are not enabled'), 'KHONG_HO_TRO'], ['check', new Error('chuyện lạ'), 'LOI'], ['xin', new Error('User denied location permission'), 'TU_CHOI'], ['xin', new Error('Location services are not enabled'), 'KHONG_HO_TRO']]) {
      const c = capGia({ ham: { 'Geolocation.checkPermissions': () => (mu === 'check' ? Promise.reject(e) : Promise.resolve({ location: 'prompt' })), 'Geolocation.requestPermissions': () => Promise.reject(e) } });
      datCap(c); const I = await napMoi('src/iphone.js');
      const [r] = await nhanhHen(() => I.layViTri());
      if (r.loi !== mong) sai.push(`${mu}:${e.message}→${J(r)} (mong ${mong})`);
    }
    return [sai.length === 0, sai.join(' | ')];
  });
  await thu('A1 dongBoNhacMay: một lời gọi plugin treo không chặn các lần sau — đăng xuất ([]) vẫn huỷ nhắc cũ sau hẹn giờ 10 s (xếp hàng có hẹn giờ)', async () => {
    let lan = 0;
    const c = capGia({ cho: [5], ham: { 'LocalNotifications.getPending': () => (++lan === 1 ? treo() : Promise.resolve({ notifications: [{ id: 5 }] })) } });
    datCap(c); const I = await napMoi('src/iphone.js');
    const [[r1, r2]] = await nhanhHen(async () => { const a = I.dongBoNhacMay([NHAC(1)]); await new Promise((x) => setTimeout(x, 10)); /* lần 1 đã kẹt ở getPending */ const b = I.dongBoNhacMay([]); return [await trongGiay(a, 2000), await trongGiay(b, 2000)]; });
    return [J(r1) === '{"loi":"HET_GIO"}' && J(r2) === '{"da_dat":0}' && c.goiTen('LocalNotifications.cancel').length === 1, `${J(r1)} ${J(r2)}`];
  });
  await thu('A5 bộ nghe bấm (Node, sự kiện giả): link tel: → preventDefault + openUrl ; khung báo lỗi → đi như web (location.href) ; link cùng máy chủ / tuquyduong.com / http → không đụng', async () => {
    const dsNghe = [];
    globalThis.document = { addEventListener: (t, f) => dsNghe.push([t, f]), removeEventListener() {} };
    try {
      const baiBam = async (href, ham) => {
        const c = capGia({ ham }); globalThis.window = { Capacitor: c.cap, location: { host: 'localhost', href: 'capacitor://localhost/menu' } };
        dsNghe.length = 0;
        const I = await napMoi('src/iphone.js'); const tat = I.batDauKhung({ moDuong: () => {} });
        const e = { defaultPrevented: false, target: { closest: () => ({ href }) }, preventDefault() { this.defaultPrevented = true; } };
        dsNghe.find((x) => x[0] === 'click')[1](e);
        await new Promise((x) => setTimeout(x, 30)); tat();
        return { chan: e.defaultPrevented, mo: c.goiTen('AppLauncher.openUrl').map((g) => g[1].url), chuyen: globalThis.window.location.href };
      };
      const a = await baiBam('tel:0900111222', {}), b = await baiBam('https://zalo.me/1', { 'AppLauncher.openUrl': () => Promise.reject(new Error('hỏng')) });
      const c = await baiBam('https://tuquyduong.com/uudai', {}), d = await baiBam('capacitor://localhost/menu', {}), e = await baiBam('http://x.example/y', {});
      return [a.chan && J(a.mo) === '["tel:0900111222"]' && a.chuyen === 'capacitor://localhost/menu' && b.chan && b.chuyen === 'https://zalo.me/1' && [c, d, e].every((x) => !x.chan && x.mo.length === 0), J([a, b, c, d, e])];
    } finally { delete globalThis.document; }
  });
  await thu('A3 layViTri: lỗi của plugin → hết giờ = HET_GIO · định vị cả máy tắt = KHONG_HO_TRO · bị từ chối giữa chừng = TU_CHOI · lỗi khác = LOI', async () => {
    const bang = [
      [{ code: 'TIMEOUT', message: 'Timeout expired' }, 'HET_GIO'], [new Error('Location request timed out'), 'HET_GIO'],
      [new Error('Location services are not enabled'), 'KHONG_HO_TRO'], [{ code: 'LOCATION_DISABLED', message: 'Location disabled' }, 'KHONG_HO_TRO'],
      [new Error('User denied location permission'), 'TU_CHOI'], [{ code: 'PERMISSION_DENIED' }, 'TU_CHOI'],
      [new Error('chuyện lạ'), 'LOI'], ['chuỗi trần', 'LOI'], [undefined, 'LOI'],
    ];
    const sai = [];
    for (const [e, mong] of bang) {
      const c = capGia({ ham: { 'Geolocation.getCurrentPosition': () => Promise.reject(e) } }); datCap(c); const I = await napMoi('src/iphone.js');
      const [r] = await nhanhHen(() => I.layViTri());
      if (r.loi !== mong) sai.push(`${J(e)}→${J(r)} (mong ${mong})`);
    }
    return [sai.length === 0, sai.join(' | ')];
  });

  // ----- A4 · A5 -----
  await thu('A4 moNgoai: tel: mailto: https: zalo: → AppLauncher.openUrl({ url }) → { da_mo: true } ; mọi thứ khác → { loi: "URL_LA" } và KHÔNG gọi plugin', async () => {
    const c = capGia(); datCap(c); const I = await napMoi('src/iphone.js'), sai = [];
    for (const u of ['tel:0900111222', 'mailto:a@b.co', 'https://zalo.me/0900111222', 'https://maps.google.com/?q=1', 'zalo://conversation?id=1', 'TEL:123']) {
      const r = await I.moNgoai(u); if (J(r) !== '{"da_mo":true}') sai.push(`${u}→${J(r)}`);
    }
    const mo = c.goiTen('AppLauncher.openUrl').length;
    for (const u of ['http://x.y', 'javascript:alert(1)', 'data:text/html,x', 'capacitor://localhost/', 'file:///etc/passwd', 'sms:123', '', 'tuquyduong.com', null, undefined, 42, { toString: () => 'tel:1' }]) {
      const r = await I.moNgoai(u); if (J(r) !== '{"loi":"URL_LA"}') sai.push(`${String(u)}→${J(r)}`);
    }
    return [sai.length === 0 && mo === 6 && c.goiTen('AppLauncher.openUrl').length === 6, sai.join(' | ') + ` mo=${mo}`];
  });
  await thu('A4 moNgoai: plugin báo không mở được → { da_mo: false }', async () => {
    datCap(capGia({ ham: { 'AppLauncher.openUrl': () => Promise.resolve({ completed: false }) } }));
    const r = await (await napMoi('src/iphone.js')).moNgoai('tel:1');
    return [J(r) === '{"da_mo":false}', J(r)];
  });
  await thu('A5 batDauKhung trong khung: nghe appUrlOpen + localNotificationActionPerformed → moDuong ; MỘT bộ nghe click ở document (pha capture) ; hàm gỡ tháo hết', async () => {
    const c = capGia(); datCap(c);
    const dsNghe = [], gỡ = [];
    globalThis.document = { addEventListener: (t, f, o) => dsNghe.push([t, f, o]), removeEventListener: (t, f, o) => gỡ.push([t, f, o]) };
    try {
      const I = await napMoi('src/iphone.js'), got = [];
      const tat = I.batDauKhung({ moDuong: (d) => got.push(d) });
      c.phat('App', 'appUrlOpen', { url: 'https://tuquyduong.com/mathanhvien' });
      c.phat('LocalNotifications', 'localNotificationActionPerformed', { notification: { extra: { duong_dan: '/kehoach' } } });
      c.phat('App', 'appUrlOpen', { url: 'https://evil.example/x' });
      const bam = dsNghe.filter((x) => x[0] === 'click');
      tat(); await new Promise((x) => setTimeout(x, 20));
      return [J(got) === '["/mathanhvien","/kehoach"]' && bam.length === 1 && (bam[0][2] === true || (bam[0][2] && bam[0][2].capture === true)) && gỡ.filter((x) => x[0] === 'click').length === 1 && c.go.length === 2, J(got) + ' ' + dsNghe.length];
    } finally { delete globalThis.document; }
  });

  // ----- C1 · C4: dsNhacMay -----
  const KH = await nap('src/kehoach.js');
  const XE = await nap('src/kehoachXe.js');
  const LAP = await nap('src/kehoachLap.js');
  const DM = await nap('src/noiDung/nd/index.js');
  const NDM = await nap('src/noiDung/nd.js');
  let N = null;
  try { N = await nap('src/nhacMay.js'); } catch (e) { k('C1 nạp được src/nhacMay.js', false, String(e.message).split('\n')[0]); }
  const BAY = '2026-10-30 20:30:00';
  const trong = () => KH.keHoachTrong();
  const viec = (b, v) => ({ ...b, viec: [...b.viec, { id: 'v' + b.viec.length, gio: '', nhac: null, xong: false, ...v }] });
  const ds = (b, bay = BAY, xung) => (N ? N.dsNhacMay(b, bay, xung) : null);
  const MAU_XE = [{ loai: 'xm', lich: 'Thay nhớt:1500:3', giay: 'Bảo hiểm' }];
  await thu('C1 việc: có nhắc → luc đúng phút (gio − nhắc) ; không nhắc / đã xong / quá khứ → không ; chữ từ danh mục ; duong_dan mở ngày đó', async () => {
    let b = trong();
    b = viec(b, { ngay: '2026-10-30', gio: '22:00', tieu: 'Uống trà', nhac: 1305 });          // 21:45 hôm nay
    b = viec(b, { ngay: '2026-10-31', gio: '', tieu: 'Đi chợ', nhac: 480 });                  // 08:00 mai, việc cả ngày
    b = viec(b, { ngay: '2026-11-03', gio: '09:00', tieu: 'Khám', nhac: -3840 });            // 08:00 trước 3 ngày = 31/10 08:00? (-3840 = 3 ngày trước 8:00) → 31/10 08:00
    b = viec(b, { ngay: '2026-10-29', gio: '08:00', tieu: 'Đã qua', nhac: 480 });
    b = viec(b, { ngay: '2026-11-01', gio: '10:00', tieu: 'Xong rồi', nhac: 540, xong: true });
    b = viec(b, { ngay: '2026-11-01', gio: '10:00', tieu: 'Không nhắc', nhac: null });
    b = viec(b, { ngay: '2026-10-30', gio: '20:00', tieu: 'Mốc đã trôi', nhac: 1200 });      // 20:00 < 20:30 → quá khứ
    const r = ds(b);
    const t = (x) => r.find((y) => y.tieu_de === x);
    return [r.length === 3 && r.map((x) => x.tieu_de).join('|') === 'Uống trà|Đi chợ|Khám' && t('Uống trà').luc === '2026-10-30T21:45' && t('Đi chợ').luc === '2026-10-31T08:00' && t('Khám').luc === '2026-10-31T08:00'
      && r.every((x) => !('lap' in x) && Number.isInteger(x.id) && x.id > 0 && /^\/kehoach\?ngay=\d{4}-\d{2}-\d{2}$/.test(x.duong_dan) && x.noi_dung && x.tieu_de)
      && t('Uống trà').duong_dan === '/kehoach?ngay=2026-10-30' && t('Khám').duong_dan === '/kehoach?ngay=2026-11-03' && /22:00/.test(t('Uống trà').noi_dung) && /30\/10/.test(t('Uống trà').noi_dung) && !/22:00/.test(t('Đi chợ').noi_dung), J(r)];
  });
  await thu('C1 việc lặp hằng ngày: lần xong (31/10) bị bỏ, lần quá khứ bị bỏ, đúng 60 nhắc đầu, tăng dần, id khác nhau', async () => {
    const b = viec(trong(), { ngay: '2026-10-28', gio: '09:00', tieu: 'Bổ', nhac: 540, lap: { k: 'ngay', n: 1, den: '' }, lanXong: ['2026-10-31'], moc: '2026-10-29' });
    const r = ds(b), luc = r.map((x) => x.luc), id = new Set(r.map((x) => x.id));
    return [r.length === 60 && luc[0] === '2026-11-01T09:00' && luc[1] === '2026-11-02T09:00' && [...luc].sort().join() === luc.join() && id.size === 60, `${r.length} ${luc.slice(0, 2)}`];
  });
  await thu('C1 ≤ 60 nhắc GẦN NHẤT: 80 việc rải ngày → 60 việc sớm nhất, bỏ 20 việc xa nhất', async () => {
    let b = trong();
    for (let i = 0; i < 80; i++) b = viec(b, { ngay: LAP.chuoiJd(LAP.jdChuoi('2026-11-01') + i), gio: '08:00', tieu: `V${i}`, nhac: 480 });
    const r = ds(b), ten = r.map((x) => x.tieu_de);
    return [r.length === 60 && ten[0] === 'V0' && ten[59] === 'V59' && !ten.includes('V60'), `${r.length} ${ten[0]} ${ten[ten.length - 1]}`];
  });
  await thu('C1 id ổn định: hai lần gọi → cùng id; sửa nhắc khác thì id khác ; không trùng giữa các nhắc ; số nguyên dương trong 2^31', async () => {
    let b = viec(trong(), { ngay: '2026-11-02', gio: '09:00', tieu: 'A', nhac: 480 }); b = viec(b, { ngay: '2026-11-02', gio: '09:00', tieu: 'B', nhac: 480 });
    const x1 = ds(b), x2 = ds(b);
    return [J(x1.map((x) => x.id)) === J(x2.map((x) => x.id)) && new Set(x1.map((x) => x.id)).size === 2 && x1.every((x) => Number.isInteger(x.id) && x.id > 0 && x.id < 2 ** 31), J(x1.map((x) => x.id))];
  });
  await thu('C1 thuốc: chỉ giờ CHƯA uống hôm nay, còn trong đợt, bật nhắc ; chữ không có tên thuốc ; mở tiện ích Uống thuốc', async () => {
    let b = XE.themThuoc(trong(), { ten: 'Thuốc BÍ MẬT', lieu: '1 viên', ghi: '', gio: ['21:00', '23:00'], trong: 7 }, '2026-10-30');
    const id = b.thuoc[0].id;
    b = XE.doiUong(b, id, '21:00', '2026-10-30');
    const r = ds(b), s = J(r);
    const b2 = XE.doiNhacThuoc(b, id);
    return [r.length === 1 && r[0].luc === '2026-10-30T23:00' && r[0].duong_dan === '/kehoach/uongthuoc' && !/BÍ MẬT/.test(s) && ds(b2).length === 0, s];
  });
  await thu('C1 xe: hạng mục tới hạn + giấy tờ có ngày → nhắc 08:00 trước 7 ngày ; tắt nhắc xe → không ; mở tiện ích Xe cộ', async () => {
    let b = XE.themXe(trong(), { ten: 'Wave', bien: '59A', loai: 'xm', km: 1000 }, MAU_XE);
    b = XE.datNgayGiay(b, b.xe[0].id, 0, '2026-12-20');
    const r = ds(b), g = r.find((x) => /Bảo hiểm/.test(x.tieu_de));
    return [!!g && g.luc === '2026-12-13T08:00' && g.duong_dan === '/kehoach/xeco' && ds(XE.doiNhacXe(b, b.xe[0].id)).length === 0, J(r)];
  });
  await thu('C1 sinh nhật / giỗ người thân: theo nhắc đã chọn (8h cùng ngày) ; không chọn nhắc → không ; mở ngày đó', async () => {
    let b = KH.themNguoi(trong(), { loai: 'sn', ten: 'Bà Tư', cal: 'duong', d: 5, m: 11, nam: 1950, nhac: 480 });
    b = KH.themNguoi(b, { loai: 'gio', ten: 'Ông Năm', cal: 'am', d: 6, m: 11, nam: null, nhac: null }); // 08.12: giỗ luôn âm lịch
    const r = ds(b);
    return [r.length >= 1 && r[0].luc === '2026-11-05T08:00' && /Bà Tư/.test(r[0].tieu_de) && r[0].duong_dan === '/kehoach?ngay=2026-11-05' && !r.some((x) => /Ông Năm/.test(x.tieu_de)), J(r.slice(0, 2))];
  });
  await thu('C1 dịp văn khấn bật nhắc (Mùng 1 & Rằm, lặp âm lịch) → nhắc 20:00 hôm trước ; chưa bật → không', async () => {
    const b = KH.doiNhacDip(trong(), 'r');
    const r = ds(b);
    return [r.length >= 2 && r.every((x) => /T20:00$/.test(x.luc)) && ds(trong()).length === 0 && [...r.map((x) => x.luc)].sort().join() === r.map((x) => x.luc).join(), J(r.slice(0, 2))];
  });
  await thu('C1 chu kỳ: nhắc trước kỳ 2 ngày 08:00, lời nhắc KHÔNG chữ kinh / chu kỳ ; ẩn khi xưng anh / chú / bác / ông ; tắt nhắc → không', async () => {
    const b = LAP.batChuKy(trong(), '2026-10-20', '2026-10-30');
    const r = ds(b, BAY, 'chi'), s = J(r);
    return [r.length === 1 && r[0].luc === '2026-11-15T08:00' && r[0].duong_dan === '/kehoach/chuky' && !/kinh|chu kỳ/i.test(s) && ds(b, BAY, 'anh').length === 0 && ds(b, BAY, 'bac').length === 0 && ds(LAP.doiNhacChuKy(b), BAY, 'chi').length === 0, s];
  });
  await thu('C1 khớp màn Kế hoạch: mọi nhắc dsNhacMay ↔ đúng tập (việc, ngày) của mocNhacTrong(bangCoNhac(...)) ; không nhắc nào ngoài tập đó', async () => {
    let b = viec(trong(), { ngay: '2026-11-02', gio: '09:00', tieu: 'A', nhac: 480 });
    b = KH.themNguoi(b, { loai: 'sn', ten: 'Cô Sáu', cal: 'duong', d: 9, m: 11, nam: null, nhac: -240 });
    b = KH.doiNhacDip(b, 'r');
    b = XE.themThuoc(b, { ten: 'T', lieu: '1', ghi: '', gio: ['22:00'], trong: 0 }, '2026-10-30');
    const homNay = KH.homNayTuGio(BAY), bay = LAP.phutTuGio(BAY);
    const mong = LAP.mocNhacTrong(KH.bangCoNhac(b, homNay, undefined), bay, bay + 1100 * 1440).slice(0, 60).map((x) => `${x.v.tieu}|${x.moc}`);
    const co = ds(b).map((x) => { const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(x.luc); return `${x.tieu_de}|${LAP.jd({ y: +m[1], m: +m[2], d: +m[3] }) * 1440 + +m[4] * 60 + +m[5]}`; });
    return [co.length > 3 && J(co) === J(mong), `${co.length} vs ${mong.length}`];
  });
  await thu('C1 dsNhacMay rỗng / hỏng: bản trống → [] ; giờ hỏng → [] ; không ném', async () => [J(ds(trong())) === '[]' && J(ds(trong(), 'hỏng')) === '[]' && J(ds(viec(trong(), { ngay: '2026-11-02', gio: '09:00', tieu: 'A', nhac: 480 }), '')) === '[]']);
  await thu('C4 danh mục nd/iphone.js đã khai ở nd/index.js; kiemDanhMuc sạch; mọi khoá ip.* / hien.ip.* dùng trong mã có trong danh mục', async () => {
    const loi = NDM.kiemDanhMuc(DM.DANH_MUC);
    const theo = new Set(DM.DANH_MUC.map((m) => m.khoa)), la = [];
    for (const f of ['src/nhacMay.js', 'src/iphone.js', 'src/App.jsx', 'src/pages/TaiKhoan.jsx', 'src/pages/KeHoach.jsx', 'src/components/dungKeHoach.js']) {
      for (const m of docTho(f).matchAll(/['"`]((?:hien\.)?ip\.[\w.]+)['"`]/g)) if (!theo.has(m[1])) la.push(`${f}:${m[1]}`);
    }
    const coMuc = DM.DANH_MUC.filter((m) => /^(hien\.)?ip\./.test(m.khoa)).length;
    return [loi.length === 0 && la.length === 0 && coMuc >= 6 && /from '\.\/iphone\.js'/.test(docTho('src/noiDung/nd/index.js')), `${loi.slice(0, 3)} ${la.slice(0, 3)} ${coMuc}`];
  });
  await thu('C4 K10 chữ cứng: nhacMay.js / iphone.js / nd/iphone.js không thêm chữ tiếng Việt viết thẳng ngoài noiDung (đếm = 0)', async () => {
    const H = require(path.join(GOC, 'cong_cu/ha_no_chu.js'));
    const sai = ['src/nhacMay.js', 'src/iphone.js'].filter((f) => !docTho(f) || H.demChuCung(docTho(f)) > 0);
    return [sai.length === 0, sai.join(', ')];
  });

  // ----- B (đọc nguồn — phần chắc chắn không cần trình duyệt) -----
  await thu('B1/B2/B3/B4 nguồn: App.jsx gọi batDauKhung + baoGoiSanSang + khiQuayLaiApp ; dangKySW.js · QuanTri.jsx · TaiKhoan.jsx dùng iphone.js', async () => {
    // bỏ chú thích trước khi dò (một chú thích có chữ khoá không được làm ca xanh); nối dây thật còn được kiểm trong Chromium ở phần 2
    const bo = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
    const a = bo(docTho('src/App.jsx')), sw = bo(docTho('src/dangKySW.js')), qt = bo(docTho('src/pages/QuanTri.jsx')), tk = bo(docTho('src/pages/TaiKhoan.jsx')), dk = bo(docTho('src/components/dungKeHoach.js'));
    const loi = [[/useEffect\(\(\) => \{ baoGoiSanSang\(\);[^\n]*batDauKhung\(\{ moDuong/.test(a), 'App: baoGoiSanSang + batDauKhung trong useEffect'], [/khiQuayLaiApp\(\(dangMo\) =>/.test(a), 'App: khiQuayLaiApp'],
      [/if \(trongAppIphone\(\)\) \{[^}]*getRegistrations\(\)[^}]*unregister/.test(sw), 'dangKySW: gỡ bản cũ trong khung'], [/return trongAppIphone\(\) \? <VeTrangChu \/>/.test(qt), 'QuanTri: VeTrangChu'],
      [/<PhienBanApp \/>/.test(tk) && /thongTinKhung\(\)\.then/.test(tk), 'TaiKhoan: PhienBanApp'], [/if \(ok\) \{ dongBoNhac\(moi\); moiQuyenNeuCan\(truoc, moi, xinNgay\); \}/.test(dk) && /if \(ok\) dongBoNhac\(KHONG\)/.test(dk), 'dungKeHoach: luu / xoaHet gọi dongBoNhac']].filter(([dung]) => !dung).map(([, ten]) => ten);
    return [loi.length === 0, loi.join(' | ')];
  });

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw);
  }
  console.log(`  (chạy hết ${Math.round(process.uptime())} giây)`);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

// ── Capacitor giả trong trang (addInitScript): ghi mọi lời gọi plugin vào window.__cap.goi; nhắc đang chờ ở S.dat (id → nhắc) ──
function capKhung(cfg) {
  const goi = [], nghe = {};
  const S = { quyen: 'prompt', sauXin: 'granted', dat: {}, tt: { cau_noi: 1, phien_ban_app: '1.0.0', ma_goi_web: 'abcdef0123456789' }, ttLoi: false, ...cfg };
  window.__cap = { goi, nghe, S };
  const ghi = (ten, tham) => goi.push({ ten, tham: tham === undefined ? null : JSON.parse(JSON.stringify(tham)) });
  const P = (ten, f) => (tham) => { ghi(ten, tham); return Promise.resolve(f ? f(tham) : {}); };
  const dang = (p) => (ev, cb) => { ghi(`${p}.addListener`, ev); const x = `${p}:${ev}`; (nghe[x] = nghe[x] || []).push(cb); return Promise.resolve({ remove: () => { nghe[x] = nghe[x].filter((y) => y !== cb); } }); };
  window.Capacitor = {
    isNativePlatform: () => true, getPlatform: () => 'ios',
    Plugins: {
      TQDKhung: { thongTin: P('TQDKhung.thongTin', () => { if (S.ttLoi) throw new Error('x'); return S.tt; }), goiSanSang: P('TQDKhung.goiSanSang') },
      LocalNotifications: {
        checkPermissions: P('LN.check', () => ({ display: S.quyen })), requestPermissions: P('LN.xin', () => { S.quyen = S.sauXin; return { display: S.quyen }; }),
        getPending: P('LN.getPending', () => ({ notifications: Object.keys(S.dat).map((id) => ({ id: +id })) })),
        cancel: P('LN.cancel', (t) => { t.notifications.forEach((n) => { delete S.dat[n.id]; }); }),
        schedule: P('LN.schedule', (t) => { t.notifications.forEach((n) => { S.dat[n.id] = n; }); }), addListener: dang('LN'),
      },
      AppLauncher: { openUrl: P('AL.openUrl', () => ({ completed: true })) },
      App: { addListener: dang('App') },
    },
  };
  const pad = (x) => String(x).padStart(2, '0');
  window.__ds = () => Object.values(S.dat).map((n) => { const a = n.schedule && n.schedule.at && new Date(n.schedule.at); return { id: n.id, tieu: n.title, body: n.body, extra: n.extra, luc: a ? `${a.getFullYear()}-${pad(a.getMonth() + 1)}-${pad(a.getDate())}T${pad(a.getHours())}:${pad(a.getMinutes())}` : null }; }).sort((x, y) => String(x.luc).localeCompare(String(y.luc)));
  window.__phat = (p, ev, d) => (nghe[`${p}:${ev}`] || []).slice().forEach((f) => f(d));
  window.__vis = 0; document.addEventListener('visibilitychange', () => { window.__vis++; });
}
// SW giả (kh.test không phải ngữ cảnh an toàn nên trình duyệt không có navigator.serviceWorker)
function swGia() {
  window.__sw = { dangKy: [], goUnreg: 0 };
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: {
    controller: null, register: (u) => { window.__sw.dangKy.push(u); return Promise.resolve({}); },
    getRegistrations: () => Promise.resolve([{ scope: location.origin + '/', unregister: () => { window.__sw.goUnreg++; return Promise.resolve(true); } }]), addEventListener() {},
  } });
}
const SDT = '0909123456';
const KE_HOACH = { v: 1, viec: [
  { id: 'v1', ngay: '2026-10-30', gio: '22:00', tieu: 'Uống trà', nhac: 1305, xong: false },
  { id: 'v2', ngay: '2026-10-31', gio: '', tieu: 'Đi chợ', nhac: 480, xong: false },
  { id: 'v3', ngay: '2026-11-02', gio: '09:00', tieu: 'Đã xong', nhac: 480, xong: true },
  { id: 'v4', ngay: '2026-11-03', gio: '09:00', tieu: 'Không nhắc', nhac: null, xong: false },
], leNhac: {}, nguoi: [], vk: {}, xe: [], thuoc: [], thuocXong: {}, chuKy: {} };

async function trinhDuyet(pw) {
  const { dungMay } = require('./thu_KHMUA1b.js');
  const esbuild = require('esbuild');
  const LM = await nap('src/luuMay.js');
  const { trinh, may, mo, doi } = await dungMay(pw, k);
  const dungBo = async (goc, prod) => (await esbuild.build({
    stdin: { contents: `import './main.jsx';`, resolveDir: path.join(goc, 'src'), loader: 'jsx' },
    bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent', loader: { '.css': 'empty', '.json': 'json' },
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""', ...(prod ? { 'import.meta.env.PROD': 'true' } : {}) },
  })).outputFiles[0].text;
  const boProd = await dungBo(GOC, true);
  // Cây "trước" để so ảnh ngoài khung: BỎ (KH-THU-2 — bài thử không gọi git / đọc .git; chat gộp 05.12). Các ca dùng boGoc tự BỎ QUA có ghi.
  const boGoc = null;

  const luu = (them = {}) => ({ kh_chu: LM.dauVet(SDT), kh_kehoach: JSON.stringify(KE_HOACH), ...them });
  const gieo = (t, l) => t.addInitScript((luuMay) => { if (sessionStorage.getItem('da_gieo2')) return; sessionStorage.setItem('da_gieo2', '1'); for (const [x, v] of Object.entries(luuMay)) localStorage.setItem(x, v); }, l);
  const goiTen = (t, ten) => t.evaluate((n) => window.__cap.goi.filter((g) => g.ten === n), ten);
  const dsDat = (t) => t.evaluate(() => window.__ds());
  const bamDom = (t, sel) => t.evaluate((s) => document.querySelector(s).click(), sel); // bấm bằng DOM: bài thử nạp CSS rút gọn nên phần tử có thể nằm ngoài khung nhìn
  const cho = (t, f, ms) => doi(t, f, ms);
  const khung = async (ctx, t, cfg = {}, luuMay = luu()) => { await ctx.addInitScript(capKhung, cfg); await gieo(t, luuMay); };
  const CA = [];
  const them = (ten, opt, f) => { if (!process.env.CHI_CA || ten.includes(process.env.CHI_CA)) CA.push(() => may(ten, { gio: [], ...opt }, async (a) => { try { await f(a); } catch (e) { if (process.env.LUU_ANH_DIR) await a.t.screenshot({ path: path.join(process.env.LUU_ANH_DIR, `iosweb1_loi_${ten}.png`) }).catch(() => {}); throw e; } })); };
  const sapXep = (ds) => ds.map((x) => `${x.tieu}@${x.luc}`);
  const MONG2 = ['Uống trà@2026-10-30T21:45', 'Đi chợ@2026-10-31T08:00'];

  for (const rong of [360, 390, 430]) {
    them(`mo-app-${rong}`, { rong }, async ({ t, ctx }) => {
      await khung(ctx, t, { quyen: 'granted', dat: { 999: { id: 999 } } });
      await mo(t, '/trangchu');
      await cho(t, async () => (await dsDat(t)).length === 2, 8000);
      const ds = await dsDat(t), goi = await t.evaluate(() => window.__cap.goi.map((g) => g.ten));
      k(`C2 [${rong}] mở App có Kế hoạch: nhắc cũ (999) bị huỷ, đặt đúng 2 nhắc (việc có nhắc, chưa xong, chưa qua)`, J(sapXep(ds)) === J(MONG2) && !ds.some((x) => x.id === 999), J(sapXep(ds)));
      const i = (n) => goi.indexOf(n);
      k(`C2 [${rong}] thứ tự lời gọi: getPending → cancel → schedule ; KHÔNG xin quyền lúc mở App`, i('LN.getPending') >= 0 && i('LN.getPending') < i('LN.cancel') && i('LN.cancel') < i('LN.schedule') && !goi.includes('LN.xin'), J(goi));
      k(`C2 [${rong}] nhắc có tiêu đề + nội dung (giờ · ngày) + extra.duong_dan mở đúng ngày`, ds.every((x) => x.tieu && x.body && x.extra && /^\/kehoach\?ngay=/.test(x.extra.duong_dan)) && /22:00/.test(ds[0].body) && ds[0].extra.duong_dan === '/kehoach?ngay=2026-10-30', J(ds[0]));
      await t.waitForTimeout(400);
      await t.locator('.tabbar [data-tab="menu"], nav [data-tab="menu"], #tab-menu').first().click({ timeout: 1500 }).catch(() => {});
      await t.waitForTimeout(300);
      k(`B1 [${rong}] goiSanSang ĐÚNG MỘT lần sau lần vẽ đầu (kể cả đã đổi màn)`, (await goiTen(t, 'TQDKhung.goiSanSang')).length === 1, String((await goiTen(t, 'TQDKhung.goiSanSang')).length));
    });
  }

  them('tick-xoa-het', { rong: 390 }, async ({ t, ctx }) => {
    await khung(ctx, t, { quyen: 'granted' });
    await mo(t, '/kehoach');
    await cho(t, async () => (await dsDat(t)).length === 2, 8000);
    await bamDom(t, '#calAgenda .ag .ck');
    const dong = await cho(t, async () => (await dsDat(t)).length === 1, 6000);
    k('C2 lưu Kế hoạch (tick xong "Uống trà") → đồng bộ lại: còn 1 nhắc', dong && (await dsDat(t))[0].tieu === 'Đi chợ', J(sapXep(await dsDat(t))));
    await bamDom(t, '.tl-acts span');
    await bamDom(t, '.tl-acts span');
    k('C2 "Xoá toàn bộ dữ liệu Kế hoạch" (xoaHet) → huỷ hết nhắc trên máy', await cho(t, async () => (await dsDat(t)).length === 0, 6000), J(sapXep(await dsDat(t))));
  });

  them('dang-xuat', { rong: 390 }, async ({ t, ctx }) => {
    await khung(ctx, t, { quyen: 'granted' });
    await mo(t, '/taikhoan');
    k('C2 trước khi Đăng xuất: máy đang có đúng 2 nhắc của khách', await cho(t, async () => (await dsDat(t)).length === 2, 8000));
    const truoc = (await goiTen(t, 'LN.schedule')).length;
    await t.locator('#account .acc-out').click();
    k('C2 Đăng xuất → huỷ hết nhắc, KHÔNG đặt lại', await cho(t, async () => (await dsDat(t)).length === 0, 6000) && (await goiTen(t, 'LN.schedule')).length === truoc, J(sapXep(await dsDat(t))));
    k('C2 Đăng xuất: kế hoạch trên máy cũng xoá (luật luuMay có sẵn)', (await t.evaluate(() => localStorage.getItem('kh_kehoach'))) === null);
  });

  them('khach-khac', { rong: 390, S0: { sdt: '0911222333' } }, async ({ t, ctx }) => {
    await khung(ctx, t, { quyen: 'granted', dat: { 555: { id: 555, title: 'Nhắc của người trước' } } });
    await mo(t, '/trangchu');
    k('C2 khách KHÁC đăng nhập (kh_chu khác) → nhắc của người trước bị huỷ hết, không đặt nhắc nào', await cho(t, async () => (await goiTen(t, 'LN.cancel')).length >= 1, 8000) && (await dsDat(t)).length === 0 && (await goiTen(t, 'LN.schedule')).length === 0, J(await dsDat(t)));
  });

  them('khong-dang-nhap', { rong: 390, dn: false }, async ({ t, ctx }) => {
    await khung(ctx, t, { quyen: 'granted', dat: { 777: { id: 777 } } }, {});
    await mo(t, '/trangchu');
    k('C2 chưa đăng nhập (mở App không có phiên) → huỷ nhắc còn sót, không đặt', await cho(t, async () => (await dsDat(t)).length === 0, 8000) && (await goiTen(t, 'LN.schedule')).length === 0);
    k('B1 chưa đăng nhập vẫn báo goiSanSang đúng 1 lần', (await goiTen(t, 'TQDKhung.goiSanSang')).length === 1);
  });

  them('quay-lai-app', { rong: 390 }, async ({ t, ctx }) => {
    await khung(ctx, t, { quyen: 'granted' });
    await mo(t, '/mathanhvien'); // ManQR cũng nghe visibilitychange (khoá màn hình) — phát lại sự kiện không được gây lỗi
    await cho(t, async () => (await dsDat(t)).length === 2, 8000);
    await t.evaluate(() => { window.__cap.goi.length = 0; window.__vis = 0; });
    await t.evaluate(() => window.__phat('App', 'appStateChange', { isActive: true }));
    await t.waitForTimeout(1700);
    const v1 = await t.evaluate(() => window.__vis), dongBo = (await goiTen(t, 'LN.getPending')).length;
    k('B1 appStateChange(true) mà không có visibilitychange thật → phát ĐÚNG MỘT visibilitychange (cùng hàm làm mới)', v1 === 1, String(v1));
    k('C2 quay lại App → đồng bộ nhắc lại', dongBo >= 1, String(dongBo));
    await t.evaluate(() => { window.__vis = 0; document.dispatchEvent(new Event('visibilitychange')); window.__phat('App', 'appStateChange', { isActive: true }); });
    await t.waitForTimeout(1700);
    k('B1 cả visibilitychange thật lẫn appStateChange cùng bắn → KHÔNG nhân đôi (chỉ 1 sự kiện)', (await t.evaluate(() => window.__vis)) === 1, String(await t.evaluate(() => window.__vis)));
    await t.evaluate(() => { window.__vis = 0; window.__phat('App', 'appStateChange', { isActive: false }); });
    await t.waitForTimeout(1500);
    k('B1 appStateChange(false) (ra nền) → không làm gì', (await t.evaluate(() => window.__vis)) === 0);
  });

  for (const [ten, cfg, hanh, mong] of [
    ['bat-duoc', { quyen: 'prompt', sauXin: 'granted' }, 'bat', 'dat'],
    ['tu-choi', { quyen: 'prompt', sauXin: 'denied' }, 'bat', 'huongdan'],
    ['da-cho-phep', { quyen: 'granted' }, '', 'khong'],
    ['da-tu-choi-tu-dau', { quyen: 'denied' }, '', 'khong'],
  ]) {
    them(`dai-quyen-${ten}`, { rong: 390 }, async ({ t, ctx }) => {
      await khung(ctx, t, cfg);
      await mo(t, '/kehoach');
      await t.waitForTimeout(700);
      const dai = t.locator('#iphoneNhac');
      if (mong === 'khong') { k(`C3 [${ten}] không hiện dải "Nhắc trên điện thoại"`, (await dai.count()) === 0); return; }
      k(`C3 [${ten}] có ≥ 1 việc có nhắc + chưa hỏi → hiện dải + nút Bật ; chưa xin quyền`, (await dai.count()) === 1 && (await dai.locator('[role="button"]').count()) === 1 && (await goiTen(t, 'LN.xin')).length === 0 && (await dsDat(t)).length === 0);
      await dai.locator('[role="button"]').click();
      await cho(t, async () => (await goiTen(t, 'LN.xin')).length === 1, 4000);
      if (mong === 'dat') {
        k(`C3 [${ten}] Bật → xin quyền ĐÚNG MỘT lần → được thì đồng bộ ngay (2 nhắc) và dải biến mất`, await cho(t, async () => (await dsDat(t)).length === 2, 6000) && (await dai.count()) === 0, J(sapXep(await dsDat(t))));
      } else {
        const hd = await t.locator('#iphoneNhacTuChoi').count();
        k(`C3 [${ten}] Bật → từ chối → một dòng hướng dẫn mở Cài đặt, không còn nút, không hỏi lại, không đặt nhắc`, hd === 1 && (await t.locator('#iphoneNhac [role="button"]').count()) === 0 && (await goiTen(t, 'LN.xin')).length === 1 && (await dsDat(t)).length === 0 && /Cài đặt/.test(await t.locator('#iphoneNhacTuChoi').innerText()));
      }
    });
  }
  them('dai-quyen-khong-viec', { rong: 390 }, async ({ t, ctx }) => {
    await khung(ctx, t, { quyen: 'prompt' }, luu({ kh_kehoach: JSON.stringify({ ...KE_HOACH, viec: KE_HOACH.viec.filter((v) => v.nhac === null) }) }));
    await mo(t, '/kehoach'); await t.waitForTimeout(700);
    k('C3 không có việc nào có nhắc → không dải', (await t.locator('#iphoneNhac').count()) === 0);
  });
  them('dai-quyen-ngoai-khung', { rong: 390 }, async ({ t, ctx }) => {
    await gieo(t, luu());
    await mo(t, '/kehoach'); await t.waitForTimeout(700);
    k('C3 ngoài khung → không dải', (await t.locator('#iphoneNhac').count()) === 0);
  });

  them('link-ngoai', { rong: 390, lienHe: true }, async ({ t, ctx }) => {
    await khung(ctx, t, { quyen: 'granted' });
    await mo(t, '/taikhoan/hotro');
    await t.evaluate(() => {
      window.__bam = [];
      window.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a'); if (a) window.__bam.push({ id: a.id, chan: e.defaultPrevented }); e.preventDefault(); }); // pha nổi bọt: chỉ ghi + không cho đi thật
      const them = (id, href) => { const a = document.createElement('a'); a.id = id; a.href = href; a.textContent = id; a.style.cssText = 'position:fixed;top:0;left:0;z-index:99999'; document.body.append(a); };
      them('zalo', 'https://zalo.me/0900111222'); them('mail', 'mailto:a@b.co'); them('khac', 'https://evil.example/x'); them('nha', 'https://tuquyduong.com/uudai'); them('trong', '/menu'); them('http', 'http://x.example/y');
    });
    await bamDom(t, 'a[href^="tel:"]');
    for (const id of ['zalo', 'mail', 'khac', 'nha', 'trong', 'http']) await bamDom(t, `#${id}`);
    const bam = await t.evaluate(() => window.__bam), mo2 = (await goiTen(t, 'AL.openUrl')).map((g) => g.tham.url);
    const chan = (id) => (bam.find((x) => x.id === id) || {}).chan;
    k('A5 bấm <a href> tel: / zalo.me / mailto: / https khác máy chủ → chặn đi thật + AppLauncher.openUrl đúng địa chỉ', [bam[0].chan, chan('zalo'), chan('mail'), chan('khac')].every((x) => x === true) && J(mo2) === J(['tel:0900111222', 'https://zalo.me/0900111222', 'mailto:a@b.co', 'https://evil.example/x']), J(mo2) + J(bam));
    k('A5 link tuquyduong.com · link nội bộ · http thường → KHÔNG chặn (đi như cũ)', ['nha', 'trong', 'http'].every((id) => chan(id) === false) && mo2.length === 4, J(bam));
  });
  them('link-ngoai-ngoai-khung', { rong: 390, lienHe: true }, async ({ t }) => {
    await mo(t, '/taikhoan/hotro');
    const r = await t.evaluate(() => { let chan = null; window.addEventListener('click', (e) => { chan = e.defaultPrevented; e.preventDefault(); }); document.querySelector('a[href^="tel:"]').click(); return chan; });
    k('A5 ngoài khung: bấm tel: không bị chặn (không bộ nghe)', r === false, String(r));
  });

  them('mo-tu-link', { rong: 390 }, async ({ t, ctx }) => {
    await khung(ctx, t, { quyen: 'granted' });
    await mo(t, '/trangchu');
    await cho(t, async () => (await t.evaluate(() => (window.__cap.nghe['App:appUrlOpen'] || []).length)) >= 1 && (await t.evaluate(() => (window.__cap.nghe['LN:localNotificationActionPerformed'] || []).length)) >= 1, 6000);
    const di = async (p, ev, d) => { await t.evaluate(([a, b, c]) => window.__phat(a, b, c), [p, ev, d]); await t.waitForTimeout(250); };
    const duong = () => t.evaluate(() => location.pathname + location.search);
    await di('App', 'appUrlOpen', { url: 'https://tuquyduong.com/mathanhvien' });
    k('A5 appUrlOpen https://tuquyduong.com/mathanhvien → màn Mã thành viên', (await duong()) === '/mathanhvien' && (await t.locator('#member.active').count()) === 1, await duong());
    await di('App', 'appUrlOpen', { url: 'https://evil.example/taikhoan' });
    k('A5 appUrlOpen host lạ → bỏ qua (không đổi màn)', (await duong()) === '/mathanhvien', await duong());
    await di('LN', 'localNotificationActionPerformed', { notification: { extra: { duong_dan: '//evil.example' } } });
    k('A5 chạm nhắc có duong_dan "//…" → bỏ qua', (await duong()) === '/mathanhvien', await duong());
    await di('LN', 'localNotificationActionPerformed', { notification: { extra: { duong_dan: '/kehoach?ngay=2026-11-05' } } });
    const chonNgay = await t.locator('#lich .cd.sel b').first().innerText().catch(() => '');
    k('A5 chạm nhắc /kehoach?ngay=2026-11-05 → màn Kế hoạch mở bảng việc ngày 5/11 (đường dẫn sạch)', (await duong()) === '/kehoach' && chonNgay === '5' && (await t.locator('.sheet.show, .panel').count()) >= 1, `${await duong()} ${chonNgay}`);
    await di('LN', 'localNotificationActionPerformed', { notification: { extra: { duong_dan: '/kehoach/uongthuoc' } } });
    k('A5 chạm nhắc thuốc /kehoach/uongthuoc → tiện ích Uống thuốc', (await duong()) === '/kehoach/uongthuoc', await duong());
    await di('App', 'appUrlOpen', { url: 'https://tuquyduong.com/uudai?ma=ab12cd' });
    await t.waitForTimeout(300); const maDien = await t.evaluate(() => { const i = document.querySelector('#nmb-o'); return i ? i.value : null; });
    k('A5 (luật KH-NHAP-MA-2) Universal Link kèm ?ma= → vào Nhập mã hoá đơn, mã bị xoá khỏi thanh địa chỉ (§7) và được giữ để nhận (ô điền sẵn "AB12 CD")', (await duong()) === '/nhapma' && maDien === 'AB12 CD', `${await duong()} ${maDien}`);
    await di('App', 'appUrlOpen', { url: 'https://tuquyduong.com/uudai/hang?h=2&lạ=1' });
    k('A5 appUrlOpen giữ tham số truy vấn hợp lệ của trang (/uudai/hang?h=2), bỏ tham số lạ', (await duong()) === '/uudai/hang?h=2', await duong());
    await di('LN', 'localNotificationActionPerformed', { notification: { extra: { duong_dan: '/.//evil.example' } } });
    k('A5 chạm nhắc "/.//evil.example" → bỏ qua (không pushState ra ngoài)', (await duong()) === '/uudai/hang?h=2', await duong());
    await di('App', 'appUrlOpen', { url: 'https://tuquyduong.com/admin' });
    k('A5 appUrlOpen /admin → về Trang chủ (không có khu quản trị trong khung), không màn trống', (await duong()) === '/trangchu' && (await t.locator('.phone .screen.active').count()) >= 1, await duong());
    await di('App', 'appUrlOpen', { url: 'https://tuquyduong.com/menu?ngay=2026-11-05' });
    await di('App', 'appUrlOpen', { url: 'https://tuquyduong.com/kehoach' });
    k('A5 ?ngay= ở trang không phải Kế hoạch không để lại cờ mở bảng ngày cho lần vào Kế hoạch sau', (await duong()) === '/kehoach' && (await t.locator('.sheet.show').count()) === 0, await duong());
  });

  for (const [ten, duong] of [['admin', '/admin'], ['admin-lichsu', '/admin/lichsu'], ['admin-kiemkhop', '/admin/kiemkhop'], ['admin-tiep', '/admin?tiep=%2Fmenu']]) {
    them(`admin-trong-khung-${ten}`, { rong: 390, dn: false }, async ({ t, ctx }) => {
      await khung(ctx, t, { quyen: 'granted' }, {});
      await t.goto('http://kh.test' + duong);
      await cho(t, async () => (await t.evaluate(() => location.pathname)) === '/trangchu', 6000);
      await t.waitForSelector('.phone');
      k(`B3 trong khung ${duong} → về Trang chủ, không thấy ô đăng nhập quản trị`, (await t.evaluate(() => location.pathname)) === '/trangchu' && (await t.locator('#qt-dang-nhap, #qt-bang').count()) === 0);
    });
  }
  them('admin-ngoai-khung', { rong: 390, dn: false }, async ({ t }) => {
    await t.goto('http://kh.test/admin'); await t.waitForSelector('.phone');
    k('B3 ngoài khung /admin y hệt hôm nay: còn ô đăng nhập quản trị', (await t.locator('#qt-dang-nhap').count()) === 1 && (await t.evaluate(() => location.pathname)) === '/admin');
  });

  for (const [ten, cfg, mong] of [['co', {}, 'Phiên bản App 1.0.0 · abcdef0'], ['loi', { ttLoi: true }, null], ['thieu-plugin', { tt: null }, null]]) {
    them(`phien-ban-${ten}`, { rong: 390 }, async ({ t, ctx }) => {
      await khung(ctx, t, { quyen: 'granted', ...cfg });
      await mo(t, '/taikhoan');
      await t.waitForTimeout(900);
      const x = t.locator('[data-nd="ip.phienBan"]');
      if (mong) k('B4 Tài khoản trong khung: dòng "Phiên bản App 1.0.0 · abcdef0" (7 ký tự đầu của ma_goi_web), nằm cuối trang', (await x.count()) === 1 && (await x.innerText()).trim() === mong && (await t.evaluate(() => { const e = document.querySelector('[data-nd="ip.phienBan"]'), c = document.querySelector('#account .trong-man'); return !!e && c.lastElementChild.contains(e); })), await x.count() ? await x.innerText() : '(không có)');
      else k(`B4 thongTin lỗi (${ten}) → ẩn dòng phiên bản`, (await x.count()) === 0);
    });
  }
  them('phien-ban-ngoai-khung', { rong: 390 }, async ({ t }) => {
    await mo(t, '/taikhoan'); await t.waitForTimeout(600);
    k('B4 ngoài khung: không có dòng phiên bản', (await t.locator('[data-nd="ip.phienBan"]').count()) === 0);
  });

  them('sw', { rong: 390, dn: false }, async ({ t, ctx }) => {
    await ctx.route('http://kh.test/bundle.js', (r) => r.fulfill({ contentType: 'text/javascript', body: boProd }));
    await ctx.addInitScript(swGia);
    await mo(t, '/trangchu'); await t.waitForTimeout(500);
    const ngoai = await t.evaluate(() => window.__sw);
    k('B2 ngoài khung (bản dựng PROD): vẫn đăng ký /sw.js đúng 1 lần như cũ, không gỡ gì', J(ngoai.dangKy) === '["/sw.js"]' && ngoai.goUnreg === 0, J(ngoai));
  });
  them('sw-trong-khung', { rong: 390, dn: false }, async ({ t, ctx }) => {
    await ctx.route('http://kh.test/bundle.js', (r) => r.fulfill({ contentType: 'text/javascript', body: boProd }));
    await ctx.addInitScript(swGia);
    await khung(ctx, t, { quyen: 'granted' }, {});
    await mo(t, '/trangchu'); await t.waitForTimeout(500);
    const trong = await t.evaluate(() => window.__sw);
    k('B2 trong khung (bản dựng PROD): KHÔNG đăng ký sw.js, gỡ bản đăng ký cũ của gói', trong.dangKy.length === 0 && trong.goUnreg >= 1, J(trong));
  });

  // Ngoài khung: ảnh các màn chính y hệt cây "trước" (commit phiếu), từng điểm ảnh.
  const anh = new Map();
  for (const [goc, ten] of [[false, 'sau'], [true, 'truoc']]) {
    if (goc && !boGoc) continue;
    for (const rong of [360, 390, 430]) {
      them(`anh-${ten}-${rong}`, { rong }, async ({ t, ctx }) => {
        if (goc) await ctx.route('http://kh.test/bundle.js', (r) => r.fulfill({ contentType: 'text/javascript', body: boGoc }));
        await gieo(t, luu());
        for (const d of ['/trangchu', '/menu', '/kehoach', '/taikhoan', '/uudai']) {
          await mo(t, d); await t.waitForTimeout(900);
          anh.set(`${ten}|${rong}|${d}`, (await t.screenshot({ animations: 'disabled', caret: 'hide' })).toString('base64'));
        }
      });
    }
  }

  for (const c of CA) await c();

  if (boGoc && anh.size) {
    const doc = await trinh.newPage();
    await doc.setContent('<canvas id=c></canvas>');
    const lech = async (a, b) => doc.evaluate(async ([x, y]) => {
      const ve = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); ok(g.getImageData(0, 0, i.width, i.height)); }; i.src = 'data:image/png;base64,' + s; });
      const [p, q] = await Promise.all([ve(x), ve(y)]);
      if (p.width !== q.width || p.height !== q.height) return -1;
      let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let i = 0; i < p.data.length; i += 4) if (Math.abs(p.data[i] - q.data[i]) > 16 || Math.abs(p.data[i + 1] - q.data[i + 1]) > 16 || Math.abs(p.data[i + 2] - q.data[i + 2]) > 16) { n++; /* dưới 16/255 = nhiễu của bộ dựng nền mờ: hai lần dựng cùng một cây cũng lệch cỡ này */ const px = (i / 4) % p.width, py = Math.floor(i / 4 / p.width); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
      return n > p.width * p.height * 0.0005 ? `${n} điểm lệch trong khung x ${x0}–${x1}, y ${y0}–${y1}` : 0;
    }, [a, b]);
    const sai = [];
    for (const rong of [360, 390, 430]) for (const d of ['/trangchu', '/menu', '/kehoach', '/taikhoan', '/uudai']) {
      const a = anh.get(`truoc|${rong}|${d}`), b = anh.get(`sau|${rong}|${d}`);
      if (!a || !b) { sai.push(`${rong}${d}: thiếu ảnh`); continue; }
      const n = await lech(a, b);
      if (n !== 0) sai.push(`${rong}${d}: ${n}`);
      if (process.env.LUU_ANH_DIR) for (const [ten, x] of [['truoc', a], ['sau', b]]) fs.writeFileSync(path.join(process.env.LUU_ANH_DIR, `iosweb1_${ten}_${rong}${d.replace(/\//g, '_')}.png`), Buffer.from(x, 'base64'));
    }
    k(`D1 ngoài khung: 5 màn chính × 360 · 390 · 430 giống (không quá 0,05% điểm ảnh lệch quá 16/255 — nhiễu của bộ dựng; hai lần dựng cùng cây cũng lệch lẻ tẻ) so với cây ${MOC_PHIEU} (trước khi làm)`, sai.length === 0, sai.slice(0, 4).join(' · '));
    await doc.close();
  } else console.log('  BỎ QUA ca so ảnh trước / sau (không dựng được cây của commit phiếu)');
  try { fs.rmSync(thuGoc, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  await trinh.close();
}
