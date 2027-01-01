#!/usr/bin/env node
// THỬ KH-AND-2 phần 2 — App web nối với phần riêng của App Android: đặt nhắc, chuông, quyền, xoá khi đăng xuất / đổi khách (src/nhacAndroid.js, tiengNhac.js, nhacMay.js, dungKeHoach.js, App.jsx).
// Phần 1 (luôn chạy): mô-đun THẬT trong luồng riêng mỗi ca, với phần riêng GIẢ biết nhớ (nhắc, chuông, chỉ nhận một tiếng một lúc như máy thật), IndexedDB và localStorage giả.
// Phần 2 (Chromium; không có Playwright / KHONG_TRINH_DUYET=1 → "BỎ QUA", không tính ca): App thật, cửa giả mở sau khi trang tải xong.
// Chạy: node cong_cu/thu_KHAND2B.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads');
const GOC = path.join(__dirname, '..');
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const cho = (ms) => new Promise((x) => setTimeout(x, ms));
const choToi = async (f, ms = 3000) => { const h = Date.now() + ms; while (Date.now() < h) { if (f()) return true; await cho(5); } return false; };
const J = JSON.stringify;
const APP = 'android-app://tuquyduong.com';
const KHOA = 'kh_may_nhac_android';
const LAN = 3, BAY = '2031-11-20 09:00:00';
const viec = (id, gio, phut, them) => ({ id, ngay: '2031-11-20', gio, tieu: `Việc ${id}`, nhac: phut, xong: false, ...them });
const VIEC = [viec('v1', '09:02', 542, { tieng: { id: 't1', ten: 'Mẹ dặn' } }), viec('v2', '09:05', 545)];

/** Phần riêng giả, nhớ như máy thật. Chạy được cả trong trang (không dùng biến ngoài). */
function mayGia(S) {
  Object.assign(S, { nhac: [], tieng: [], ghi: [], quyen: 'cho_phep', dung_gio: true, bi_han_che: false, tieng_tat: [], im: false, dang: null, tre: {}, ...S });
  const HAM = ['dongBoNhacMay', 'luuTiengNhac', 'moCaiDatApp', 'quyenNhacMay', 'thongTinKhung', 'xoaTiengNhac'];
  const lam = {
    thongTinKhung: () => ({ cau_noi: 1, he: 'android', phien_ban_app: '1.1.0', ham: HAM }),
    dongBoNhacMay: ({ ds }) => {
      S.nhac = ds;
      const dung = [...new Set(ds.map((n) => n.am_thanh).filter(Boolean))], thieu = dung.filter((a) => S.luonThieu || !S.tieng.includes(a)), tat = dung.filter((a) => S.tieng_tat.includes(a));
      if (S.quyen !== 'cho_phep' && ds.length) return { loi: 'TU_CHOI' };
      return { da_dat: ds.length, ...(thieu.length ? { thieu_tieng: thieu } : {}), ...(tat.length ? { tieng_tat: tat } : {}) };
    },
    quyenNhacMay: () => ({ quyen: S.quyen, dung_gio: S.dung_gio, bi_han_che: S.bi_han_che }),
    moCaiDatApp: () => S.moCaiDat || { da_mo: true },
    luuTiengNhac: ({ id, phan, tong_phan }) => {
      if (S.khongPhat) return { loi: 'KHONG_HO_TRO' };
      if (phan === 1) S.dang = { id, ke: 1 };
      if (!S.dang || S.dang.id !== id || S.dang.ke !== phan) { S.dang = null; return { loi: 'LOI' }; }
      S.dang.ke++;
      if (phan < tong_phan) return { nhan: phan };
      S.dang = null; S.tieng = [...S.tieng.filter((t) => t !== `tqd_tieng_${id}`), `tqd_tieng_${id}`];
      return { am_thanh: `tqd_tieng_${id}`, giay: 2 };
    },
    xoaTiengNhac: ({ id, tat_ca }) => { const n = S.tieng.length; S.tieng = tat_ca ? [] : S.tieng.filter((t) => t !== `tqd_tieng_${id}`); return { da_xoa: n - S.tieng.length }; },
  };
  S.moCua = (goc) => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = (e) => {
      const t = JSON.parse(e.data);
      if (S.im || S.camHam === t.ham) return;
      S.ghi.push({ ham: t.ham, du_lieu: t.du_lieu });
      if (S.khi) S.khi(t);
      const r = lam[t.ham](t.du_lieu), tra = () => port1.postMessage(JSON.stringify({ tqd: 1, so: t.so, ...(r.loi ? { loi: r.loi } : { ket: r }) }));
      if (S.tre[t.ham]) setTimeout(tra, S.tre[t.ham]); else tra();
    };
    const ev = new Event('message'); ev.origin = goc; Object.defineProperty(ev, 'ports', { value: [port2] }); window.dispatchEvent(ev);
  };
  return S;
}
function idbGia() { // như bài KHIOSKEUDOI: đủ cho tiengNhac.js
  const kho = new Map(), tre = (f) => setTimeout(f, 0);
  const csdl = (bang) => ({ createObjectStore() {}, close() {},
    transaction() {
      const tx = {};
      const lam = (f) => { const r = {}; tre(() => { r.result = f(); if (r.onsuccess) r.onsuccess(); tre(() => tx.oncomplete && tx.oncomplete()); }); return r; };
      tx.objectStore = () => ({ put: (v) => lam(() => { bang.set(v.id, v); }), get: (id) => lam(() => { const v = bang.get(id); if (ra.khiDoc) ra.khiDoc(); return v; }), getAll: () => lam(() => [...bang.values()]), delete: (id) => lam(() => { bang.delete(id); }) });
      return tx;
    } });
  const ra = { kho,
    open(ten) { const r = {}; tre(() => { const moi = !kho.has(ten); if (moi) kho.set(ten, new Map()); r.result = csdl(kho.get(ten)); if (moi && r.onupgradeneeded) r.onupgradeneeded(); r.onsuccess(); }); return r; },
    deleteDatabase(ten) { const r = {}; tre(() => { if (!this.khongXoaDuoc) kho.delete(ten); if (r.onsuccess) r.onsuccess(); }); return r; } };
  return ra;
}
const tep = (n) => new Blob([new Uint8Array(n)], { type: 'audio/webm' });

// ═════ Mỗi ca một luồng riêng ═════
async function dungMoi({ dau = '1', tieng = ['t1'], noi = true, may = {} } = {}) {
  const w = new EventTarget(); w.document = new EventTarget(); w.document.visibilityState = 'visible'; w.location = { pathname: '/kehoach', search: '' };
  globalThis.window = w; globalThis.document = w.document;
  const ls = new Map([['kh_chuong', J({ mac: null, lan: LAN })]]); if (dau) ls.set(KHOA, dau);
  globalThis.localStorage = { getItem: (x) => (ls.has(x) ? ls.get(x) : null), setItem: (x, v) => { ls.set(x, String(v)); }, removeItem: (x) => { ls.delete(x); } };
  const idb = idbGia(); globalThis.indexedDB = idb;
  idb.kho.set('kh_tieng_nhac', new Map(tieng.map((id, i) => [id, { id, ten: id, giay: 2, blob: tep(100000), luc: i }])));
  const AM = await nap('src/androidMay.js'), NA = await nap('src/nhacAndroid.js'), TN = await nap('src/tiengNhac.js'), NM = await nap('src/nhacMay.js'), KH = await nap('src/kehoach.js'), LAP = await nap('src/kehoachLap.js');
  NA.choPhepDat(true); Object.assign(AM.HAN, { chao: 15, goi: 80 });
  AM.batDauMay(w);
  const S = mayGia({ ...may });
  const moCua = async () => { S.im = false; S.moCua(APP); await choToi(() => AM.trangThaiMay() === 'noi'); };
  const mat = async () => { S.im = true; AM.hoiLai(); await choToi(() => AM.trangThaiMay() === 'mat'); };
  if (noi) { await moCua(); await NA.lamNotLenhXoa(); }
  await TN.dsTieng();
  const ban = { ...KH.keHoachTrong(), viec: VIEC };
  const ds = (gop = true, b = ban) => NM.dsNhacMay(b, BAY, undefined, { coTieng: TN.tiengCoTrenMay, gop });
  const dat = (b = ban) => NA.dongBoMay(ds(true, b), TN.guiLaiTieng);
  const phat = () => NM.phatTrongTrang(LAP.mocNhacTrong(KH.bangCoNhac(ban, KH.homNayTuGio(BAY), undefined), LAP.phutTuGio(BAY), LAP.phutTuGio(BAY) + 1440).find((x) => x.v.tieng));
  return { AM, NA, TN, NM, KH, S, ls, idb, ban, ds, dat, phat, moCua, mat, dau: () => ls.get(KHOA) || '' };
}
const CA = {
  async A(k) {
    const d = await dungMoi(), g = d.ds(), i = d.ds(false);
    k('A1 mỗi mốc MỘT nhắc kèm số lần kêu, chuông theo tên App Android; nhắc thường không có hai trường đó', g.length === 2 && g[0].am_thanh === 'tqd_tieng_t1' && g[0].lan === LAN && g[0].luc === '2031-11-20T09:02' && !('am_thanh' in g[1]) && !('lan' in g[1]), J(g));
    k('A2 danh sách của App iPhone không đổi: ba nhắc cách 30 giây, chuông .caf, không có `lan`', i.length === 4 && i.filter((n) => n.am_thanh === 'tqd_tieng_t1.caf').length === 3 && i.every((n) => !('lan' in n)), J(i));
    k('A3 cùng một mốc thì cùng id ở hai App', g[0].id === i[0].id);
    const nhieu = { ...d.ban, viec: Array.from({ length: 70 }, (_, x) => viec(`n${x}`, '', 545 + x, { tieng: { id: 't1', ten: 'x' } })) };
    k('A4 60 suất nhắc không bị chia ba: 60 mốc khác nhau', new Set(d.ds(true, nhieu).map((n) => n.luc)).size === 60);
  },
  async B(k) {
    let d = await dungMoi({ may: { tieng: ['tqd_tieng_t1'] } });
    k('B1 chưa đặt xong thì App vẫn phát trong trang', d.phat() === true);
    await d.dat(); k('B2 máy nhận đủ, đúng giờ được, có chuông: App không phát đôi', d.phat() === false && d.S.nhac.length === 2);
    d.dat(); k('B3 lần đặt mới vừa bắt đầu: chưa chắc nên phát', d.phat() === true); await cho(40);
    for (const [ten, doi] of [['chưa có giờ chính xác (máy có thể kêu trễ)', { dung_gio: false }], ['máy hạn chế chạy nền', { bi_han_che: true }], ['khách tắt nhóm chuông đó', { tieng_tat: ['tqd_tieng_t1'] }], ['chưa cho phép thông báo', { quyen: 'chua_cho' }]]) {
      Object.assign(d.S, { dung_gio: true, bi_han_che: false, tieng_tat: [], quyen: 'cho_phep' }, doi); await d.dat(); k(`B4 ${ten}: App phát trong trang, không câm`, d.phat() === true);
    }
    Object.assign(d.S, { quyen: 'cho_phep' }); await d.dat(); await d.mat(); k('B5 máy mất nối: App phát trong trang', d.phat() === true);
  },
  async B6(k) { const d = await dungMoi({ dau: '', noi: false }); await d.dat(); k('B6 web thường: phát như cũ, không gửi gì, không ghi dấu nào lên máy', d.phat() === true && d.S.ghi.length === 0 && d.dau() === ''); d.TN.xoaKhoTieng(); await d.TN.xoaTieng('t1'); await cho(30); k('B7 web thường xoá chuông, đăng xuất: vẫn không có dấu nào', d.dau() === ''); },
  async C(k) {
    const d = await dungMoi({ may: { tieng: ['tqd_tieng_t1'] } }); await d.dat();
    d.TN.xoaKhoTieng(); await cho(40);
    k('C1 đăng xuất lúc đang nối: máy sạch cả nhắc lẫn chuông, không còn dấu dở', d.S.nhac.length === 0 && d.S.tieng.length === 0 && d.dau() === '1', J([d.S.nhac, d.S.tieng, d.dau()]));
  },
  async C2(k) {
    const d = await dungMoi({ may: { tieng: ['tqd_tieng_t1'] } }); await d.dat(); await d.mat();
    d.TN.xoaKhoTieng(); await cho(20); k('C2 đăng xuất lúc máy mất nối: nhớ là chưa xoá', d.dau() === 'xoa_het' && d.S.nhac.length === 2, d.dau());
    await d.moCua(); await d.NA.lamNotLenhXoa(); k('C3 lần nối sau xoá đủ rồi mới bỏ dấu', d.S.nhac.length === 0 && d.S.tieng.length === 0 && d.dau() === '1', J([d.S.nhac.length, d.S.tieng, d.dau()]));
  },
  async C4(k) {
    const d = await dungMoi({ dau: '1', noi: false, may: { tieng: ['tqd_tieng_t1'], nhac: [{ id: 1 }] } });
    d.TN.xoaKhoTieng(); await cho(20); k('C4 đăng xuất ở Chrome ngoài App: cũng nhớ', d.dau() === 'xoa_het', d.dau());
    d.S.tre = { xoaTiengNhac: 500 }; await d.moCua(); await d.NA.lamNotLenhXoa(); k('C5 máy chưa trả lời xong thì còn nhớ, không coi là đã xoá', d.dau() === 'xoa_het');
  },
  async C6(k) {
    const d = await dungMoi({ tieng: ['t1', 't2'], may: { tieng: ['tqd_tieng_t1', 'tqd_tieng_t2'] } }); await d.dat(); await d.mat();
    await d.TN.xoaTieng('t2'); k('C6 xoá một chuông lúc mất nối: nhớ, nhưng không xoá nhắc', d.dau() === 'xoa_tieng', d.dau());
    await d.moCua(); await d.NA.lamNotLenhXoa(); const giua = J(d.S.tieng); await d.TN.dsTieng(); await d.dat();
    k('C7 nối lại: chuông đã xoá mất hẳn, chuông còn dùng được gửi lại', giua === '[]' && J(d.S.tieng) === '["tqd_tieng_t1"]' && d.S.nhac.length === 2 && d.dau() === '1' && d.phat() === false, J([giua, d.S.tieng, d.dau()]));
    await d.mat(); d.TN.xoaKhoTieng(); await cho(10); await d.TN.xoaTieng('t1'); k('C8 đang nhớ xoá hết thì không bị hạ xuống xoá một', d.dau() === 'xoa_het');
  },
  async D(k) {
    const d = await dungMoi(); await d.dat(); const so = d.S.ghi.filter((g) => g.ham === 'dongBoNhacMay').length;
    k('D1 khách cài lại App: máy báo thiếu, App gửi lại chuông từ kho rồi đặt lại đúng một lần', J(d.S.tieng) === '["tqd_tieng_t1"]' && so === 2 && d.phat() === false, J([d.S.tieng, so]));
  },
  async D2(k) {
    const d = await dungMoi({ may: { khongPhat: true } }); await d.dat(); await d.dat();
    k('D2 máy không phát được chuông đó: thử đúng một lần, nhắc vẫn đặt', d.S.ghi.filter((g) => g.ham === 'luuTiengNhac').length === 1 && d.S.nhac.length === 2 && d.phat() === true);
  },
  async D3(k) {
    const d = await dungMoi(); d.idb.khongXoaDuoc = true; // kho của trình duyệt không xoá được: tiếng của khách trước vẫn đọc được từ kho
    let da = false; d.S.khi = (t) => { if (t.ham === 'dongBoNhacMay' && !da) { da = true; d.TN.xoaKhoTieng(); } };
    await d.dat(); await cho(120);
    k('D3 đăng xuất đúng lúc máy báo thiếu: không gửi chuông, không đặt lại nhắc của khách trước', d.S.tieng.length === 0 && d.S.nhac.length === 0 && !d.S.ghi.some((g) => g.ham === 'luuTiengNhac'), J(d.S.ghi.map((g) => g.ham)));
  },
  async D4(k) {
    const d = await dungMoi(); let da = false; d.S.khi = (t) => { if (t.ham === 'luuTiengNhac' && !da) { da = true; d.TN.xoaKhoTieng(); } };
    await d.dat(); await cho(120); k('D4 đăng xuất giữa lúc đang gửi chuông: máy vẫn sạch', d.S.tieng.length === 0 && d.S.nhac.length === 0, J([d.S.tieng, d.S.nhac.length]));
  },
  async D5(k) {
    const d = await dungMoi({ may: { tieng: ['tqd_tieng_t1'], tre: { dongBoNhacMay: 40 } } }); const cu = d.dat(); d.S.tre = {}; d.NA.xoaHetMay(); await cu; await cho(60);
    k('D5 lần đặt cũ trả lời muộn sau khi đã xoá hết: không đặt lại', d.S.nhac.length === 0 && d.phat() === true);
  },
  async D6(k) {
    for (const [ten, con] of [['D6 khách xoá việc có chuông', VIEC[1]], ['D7 khách xoá việc khác', VIEC[0]]]) {
      const d = await dungMoi(); let moi; d.S.nhac = []; d.S.tieng = []; d.S.khi = (t) => { if (t.ham === 'luuTiengNhac' && !moi) moi = d.dat({ ...d.ban, viec: [con] }); };
      await d.dat(); await moi; await cho(60);
      k(`${ten} giữa lúc đang gửi lại chuông: danh sách cũ không quay lại`, d.S.nhac.length === 1 && d.S.nhac[0].tieu_de === con.tieu && (con === VIEC[1] || d.phat() === false), J([d.S.nhac, d.S.tieng]));
      if (con === VIEC[1]) await d.NA.xoaHetMay();
    }
  },
  async D8(k) {
    for (const [ten, lam] of [['D8 đăng xuất', (d) => d.TN.xoaKhoTieng()], ['D9 hết phiên (kho trên máy vẫn còn)', (d) => d.NA.xoaHetMay()], ['D10 xoá chuông đó', (d) => d.TN.xoaTieng('t1')]]) {
      const d = await dungMoi(); d.S.nhac = []; d.S.tieng = []; d.idb.khiDoc = () => { d.idb.khiDoc = null; lam(d); };
      await d.dat(); await cho(120); k(`${ten} đúng lúc App vừa đọc chuông ra khỏi kho: không gửi nữa`, d.S.tieng.length === 0, J(d.S.tieng));
    }
  },
  async D11(k) {
    const d = await dungMoi({ tieng: ['t1', 't2'] }); const hai = { ...d.ban, viec: [VIEC[0], viec('v3', '09:07', 547, { tieng: { id: 't2', ten: 'Hai' } })] };
    let da = false; d.S.khi = (t) => { if (t.ham === 'luuTiengNhac' && !da) { da = true; d.NA.xoaHetMay(); } };
    await d.dat(hai); await cho(150); k('D11 máy thiếu hai chuông, hết phiên khi đang gửi chuông đầu: chuông sau không gửi nữa', d.S.tieng.length === 0 && d.S.nhac.length === 0, J([d.S.tieng, d.S.nhac.length]));
  },
  async D12(k) {
    const d = await dungMoi({ may: { luonThieu: true } }); await Promise.race([d.dat(), cho(1500)]); const n = d.S.ghi.filter((g) => g.ham === 'dongBoNhacMay').length;
    k('D12 máy cứ báo thiếu dù đã nhận chuông: đặt lại đúng một lần, không lặp mãi', n === 2, `${n}`);
  },
  async C9(k) {
    const d = await dungMoi({ dau: '', may: { tieng: ['tqd_tieng_cu', 'tqd_tieng_t1'], nhac: [{ id: 9 }] } }); const giua = J([d.S.nhac.length, d.S.tieng.length]); await d.dat();
    k('C9 không có dấu trên máy (vừa xoá dữ liệu trình duyệt): chuông của khách trước không nằm lại', giua === '[0,0]' && J(d.S.tieng) === '["tqd_tieng_t1"]' && d.dau() === '1', J([giua, d.S.tieng]));
  },
  async W(k) {
    const d = await dungMoi(); d.NA.choPhepDat(false); await d.dat(); k('W1 chưa biết khách là ai, hay đã hết phiên: không đặt nhắc nào', d.S.nhac.length === 0 && !d.S.ghi.some((g) => g.ham === 'dongBoNhacMay' && g.du_lieu.ds.length > 0));
  },
  async V1(k) {
    const d = await dungMoi(); const bao = []; d.AM.ngheMay(() => bao.push(d.AM.soLanNoi())); const dau = d.AM.soLanNoi();
    d.S.im = true; await d.dat(); d.S.im = false; const ok = await choToi(() => d.AM.soLanNoi() > dau);
    k('V1 máy im rồi sống lại trên CÙNG cửa: báo App làm lại một lần', ok && d.AM.trangThaiMay() === 'noi' && d.AM.soLanNoi() === dau + 1);
    d.S.camHam = 'dongBoNhacMay'; await d.dat(); await cho(80); await d.dat(); await cho(80); k('V1b máy cứ làm rơi một lệnh: không báo lại mãi', d.AM.soLanNoi() === dau + 1, `${d.AM.soLanNoi() - dau}`);
    d.S.camHam = ''; void bao;
  },
  async E(k) {
    const d = await dungMoi({ tieng: [] });
    const [a, b] = await Promise.all([d.TN.luuTieng({ ten: 'Một', blob: tep(200000), giay: 3 }), d.TN.luuTieng({ ten: 'Hai', blob: tep(200000), giay: 3 })]);
    k('E1 hai chuông lưu cùng lúc: máy chỉ nhận một tiếng một lúc, cả hai vẫn tới đủ', !!a.id && !!b.id && d.S.tieng.length === 2, J([a, b, d.S.tieng]));
    d.S.khongPhat = true; const c = await d.TN.luuTieng({ ten: 'Hỏng', blob: tep(9), giay: 1 }); k('E2 máy không phát được: báo khách, không giữ bản hỏng', c.loi === 'KHUNG' && (await d.TN.dsTieng()).length === 2, J(c));
    d.S.khongPhat = false; await d.mat(); const m = await d.TN.luuTieng({ ten: 'Lúc mất nối', blob: tep(9), giay: 1 }); k('E3 đang mất nối: vẫn lưu được vào kho, không báo hỏng', !!m.id && (await d.TN.dsTieng()).length === 3, J(m));
  },
  async L(k) {
    const { chonDai } = await nap('src/nhacAndroid.js'); const ok = { quyen: 'cho_phep', dung_gio: true, bi_han_che: false };
    const c = (x) => chonDai({ may: 'noi', quaHan: false, tungNoi: true, q: ok, chuongTat: false, daAn: false, ...x });
    k('L1 mọi thứ ổn: không hiện dải nào', c({}) === '');
    k('L2 một lúc một dải, việc cần nhất trước', c({ q: { ...ok, quyen: 'chua_hoi', bi_han_che: true, dung_gio: false }, chuongTat: true }) === 'quyen' && c({ q: { ...ok, quyen: 'tu_choi' } }) === 'tuChoi' && c({ q: { ...ok, bi_han_che: true, dung_gio: false }, chuongTat: true }) === 'hanChe'
      && c({ q: { ...ok, dung_gio: false }, chuongTat: true }) === 'chuongTat' && c({ q: { ...ok, dung_gio: false } }) === 'dungGio' && c({ q: { ...ok, dung_gio: false }, daAn: true }) === '');
    const { ANDROID } = await nap('src/noiDung/nd/android.js'); const chu = Object.fromEntries(ANDROID.map((m) => [m.khoa, m.macDinh]));
    k('L4 dải giờ chính xác đúng câu chủ quán chốt 30.12.2026 08:37 (AD1), nút Cho phép', chu['ad.dungGio.chu'] === 'Cho phép nhận báo thức để App nhắc đúng giờ bạn hẹn.' && chu['ad.dungGio.nut'] === 'Cho phép', chu['ad.dungGio.chu']);
    k('L5 còn lệnh xoá dở mà mất nối: mời xoá nốt, kể cả khi khách không có việc nào; đang nối, hay không còn gì dở thì không', [{ may: 'mat' }, { may: 'mat', coViec: false }, { may: 'khong', quaHan: true, coViec: false }].every((x) => c({ conXoa: true, ...x }) === 'xoaNot')
      && c({ conXoa: true, coViec: false }) === '' && c({ may: 'mat', coViec: false }) === '' && c({ q: { ...ok, quyen: 'tu_choi' }, coViec: false }) === '' && c({ may: 'khong', conXoa: true }) === '');
    k('L3 mất nối: mời bật lại; đang nối dở, hay App Android bản cũ (chưa từng nối) thì không', c({ may: 'mat', q: null }) === 'matNoi' && c({ may: 'khong', quaHan: true }) === 'matNoi' && c({ may: 'khong' }) === '' && c({ may: 'khong', quaHan: true, tungNoi: false }) === '' && c({ may: 'dang_noi', quaHan: true }) === '' && c({ q: null }) === '');
  },
  async X(k) {
    const d = await dungMoi(); const dau = () => localStorage.getItem(KHOA); d.S.tre.xoaTiengNhac = 30; d.AM.HAN.goi = 400;
    const a = d.NA.xoaTiengMay('t1'); k('X1 xoá một chuông: dấu ghi TRƯỚC khi máy trả lời', dau() === 'xoa_tieng', dau());
    const b = d.NA.xoaTiengMay('t2'); await a; const giua = dau(); await b; k('X2 hai lệnh liền nhau: xong cả hai mới bỏ dấu', giua === 'xoa_tieng' && dau() === '1', J([giua, dau()]));
    await d.mat(); await d.NA.xoaTiengMay('t1'); k('X3 máy chưa làm được: dấu còn', dau() === 'xoa_tieng', dau());
    await d.moCua(); d.S.tre = {}; await d.NA.xoaTiengMay('t2'); k('X4 lệnh sau xong không xoá mất dấu của lệnh trước còn dở', dau() === 'xoa_tieng', dau());
    await d.NA.lamNotLenhXoa(); k('X5 nối lại làm nốt thì bỏ dấu', dau() === '1', dau());
    d.S.im = true; const c = d.NA.xoaTiengMay('t1'), h = d.NA.xoaHetMay(); await Promise.all([c, h]); k('X6 đăng xuất giữa lúc đang xoá chuông: giữ dấu xoá HẾT', dau() === 'xoa_het' && d.NA.conXoaHet(), dau());
  },
  // KH-AND-4
  async X7(k) {
    const d = await dungMoi({ dau: 'xoa_tieng', noi: false, tieng: ['t1', 't2'], may: { tieng: ['tqd_tieng_t1', 'tqd_tieng_t2'], tre: { xoaTiengNhac: 30 } } }); await d.moCua(); d.AM.HAN.goi = 600; // máy thử bận: hạn 80 ms quá sát độ trễ 30 ms
    await Promise.all([d.NA.lamNotLenhXoa(), d.NA.xoaTiengMay('t2')]); k('X7 xoá một chuông đúng lúc đang làm nốt lệnh cũ: xong cả hai thì bỏ dấu, không ghi lại thừa', d.dau() === '1', d.dau());
    localStorage.setItem(KHOA, 'xoa_tieng'); const b = d.NA.lamNotLenhXoa(); let bo = false; d.S.khi = (t) => { if (t.ham === 'xoaTiengNhac' && !bo) { bo = true; d.S.camHam = 'xoaTiengNhac'; } }; await Promise.all([b, d.NA.xoaTiengMay('t1')]);
    k('X8 cũng lúc đó mà lệnh xoá chuông mới bị rơi: vẫn nhớ để làm nốt', bo && d.dau() === 'xoa_tieng', d.dau());
  },
  async X9(k) {
    const d = await dungMoi({ may: { tieng: ['tqd_tieng_t1'] } }); await d.dat(); await d.mat(); let bao = 0; d.NA.ngheNhacMay(() => bao++);
    const ghi = localStorage.setItem; localStorage.setItem = () => { throw new Error('kho đầy'); };
    d.TN.xoaKhoTieng(); await cho(20); k('X9 kho không ghi được mà đăng xuất lúc mất nối: trong trang vẫn nhớ, dải được báo để hiện', d.NA.conXoaHet() === true && bao > 0 && d.dau() === '1', J([d.NA.conXoaHet(), bao]));
    await d.moCua(); await d.NA.lamNotLenhXoa(); k('X10 nối lại: xoá đủ rồi thôi nhớ', d.S.nhac.length === 0 && d.S.tieng.length === 0 && d.NA.conXoaHet() === false, J([d.S.nhac.length, d.S.tieng]));
    localStorage.setItem = ghi; await d.mat(); await d.NA.xoaHetMay(); await d.moCua(); await d.NA.lamNotLenhXoa(); localStorage.setItem(KHOA, 'xoa_het'); k('X11 kho ghi lại được: đọc dấu ở kho (Chrome ngoài App có thể vừa ghi), không kẹt ở bản trong trang', d.NA.conXoaHet() === true);
  },
  async Y(k) {
    const d = await dungMoi(); const doi = async (tra, anDi) => { d.NA.datCaiDat(''); d.S.moCaiDat = tra; await d.NA.moCaiDatMay('app'); const ngay = d.NA.ketQuaCaiDat(); if (anDi) { document.visibilityState = 'hidden'; document.dispatchEvent(new Event('visibilitychange')); document.visibilityState = 'visible'; } await cho(2100); return [ngay, d.NA.ketQuaCaiDat()]; };
    const a = await doi({ da_mo: true }), b = await doi({ da_mo: true }, true), c = await doi({ da_mo: false }), e = await doi({ loi: 'LOI' });
    k('Y1 máy nói đã mở Cài đặt mà 2 giây sau trang vẫn hiện: chỉ đường', J(a) === '["","ket"]', J(a)); k('Y2 khách đã sang Cài đặt thật: không báo gì, dù quay lại nhanh', J(b) === '["",""]', J(b));
    k('Y3 phần riêng vừa bị tắt: mời bật lại', J(c) === '["mat","mat"]', J(c)); k('Y4 máy không có màn đó: chỉ đường ngay', J(e) === '["ket","ket"]', J(e));
    d.NA.datCaiDat(''); d.S.camHam = 'moCaiDatApp'; await d.NA.moCaiDatMay('app'); k('Y5 máy không trả lời: là mất nối, mời bật lại chứ không chỉ đường', d.NA.ketQuaCaiDat() === 'mat', d.NA.ketQuaCaiDat());
  },
  async Z(k) {
    const d = await dungMoi({ noi: false }); globalThis.navigator || Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true }); document.referrer = '';
    const A = await nap('src/appAndroid.js'); const truoc = A.trongAppAndroid(); await d.moCua(); const bang = A.bangDeHien({ thuoc: [1], chuKy: { bat: true } });
    k('Z1 mất mọi dấu phiên mà có cửa của phần riêng: vẫn là App Android, Uống thuốc và Chu kỳ không lọt sang máy', truoc === false && A.trongAppAndroid() === true && bang.thuoc.length === 0 && bang.chuKy.bat === false, J([truoc, bang]));
  },
  async Z2(k) {
    const d = await dungMoi({ noi: false }); globalThis.navigator || Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true }); document.referrer = '';
    const A = await nap('src/appAndroid.js'); const truoc = A.trongAppAndroid(); d.S.im = true; d.S.moCua(APP); await choToi(() => d.AM.trangThaiMay() === 'mat');
    k('Z2 có cửa mà phần riêng chưa hề trả lời: cũng đã chắc là App Android', truoc === false && d.AM.trangThaiMay() === 'mat' && A.trongAppAndroid() === true, d.AM.trangThaiMay());
  },
  // KH-AND-5
  async Z8(k) {
    const d = await dungMoi(); d.AM.HAN.goi = 2000; d.NA.choPhepDat(false); d.S.tre = { dongBoNhacMay: 120, xoaTiengNhac: 120 }; const co = !!d.NA.donMayVangLai;
    const v = co ? d.NA.donMayVangLai() : null; await cho(30); d.NA.xoaHetMay(); d.NA.choPhepDat(true); d.NA.lamNotLenhXoa(); await cho(5); d.dat(); await v; await cho(700);
    k('Z8 khách khác đăng nhập đúng lúc máy chưa trả lời lệnh dọn: nhắc của khách mới không bị xoá', co && d.S.nhac.length === 2 && d.dau() === '1', J([d.S.nhac.length, d.dau()]));
  },
  async Z9(k) {
    const d = await dungMoi({ tieng: ['t1', 't2'] }); const hai = { ...d.ban, viec: [VIEC[0], viec('v3', '09:07', 547, { tieng: { id: 't2', ten: 'Hai' } })] }; d.AM.HAN.goi = 600; const co = !!d.NA.donMayVangLai;
    let da = false; d.S.khi = (t) => { if (t.ham === 'luuTiengNhac' && !da) { da = true; d.NA.choPhepDat(false); if (co) d.NA.donMayVangLai(); } };
    await d.dat(hai); await cho(200); k('Z9 thoát theo trang khác đúng lúc đang gửi lại hai chuông: chuông sau của khách cũ không quay lại máy', co && da && d.S.tieng.length === 0 && d.S.nhac.length === 0, J([d.S.tieng, d.S.nhac.length]));
  },
  async Z10(k) {
    const d = await dungMoi({ may: { tieng: ['tqd_tieng_t1'] } }); await d.dat(); await cho(30); const truoc = d.phat(); if (d.NA.donMayVangLai) await d.NA.donMayVangLai();
    k('Z10 dọn xong thì App không còn tưởng máy sẽ tự kêu', truoc === false && d.phat() === true, J([truoc, d.phat()]));
  },
  async Z3(k) {
    const d = await dungMoi({ dau: '1', noi: false }); const A = await nap('src/api.js'); let bo = [], tra = 401;
    const co = typeof A.datKhiBoPhien === 'function'; if (co) A.datKhiBoPhien(() => { bo.push(localStorage.getItem(A.KHOA_TOKEN)); d.NA.xoaHetMay(); });
    globalThis.fetch = async () => ({ ok: false, status: tra, headers: { get: () => null }, json: async () => ({ error: 'x', code: tra === 401 ? 'HET_PHIEN' : 'TK_BI_KHOA' }) });
    for (tra of [401, 403]) { localStorage.setItem(KHOA, '1'); A.luuToken('tok'); await A.layToi().catch(() => {}); }
    k('Z3 trang này bỏ token (401, bị khoá): báo ngay sau khi token đã xoá, dấu "chưa xoá" ghi cùng lúc', co && J(bo) === '[null,null]' && d.dau() === 'xoa_het', J([co, bo, d.dau()]));
    for (const [dau, im, mong] of [['1', true, '1'], ['1', false, '1'], ['xoa_het', true, 'xoa_het'], ['xoa_het', false, '1']]) {
      const m = { nhac: [{ id: 1 }], tieng: ['tqd_tieng_t9'] }; Object.assign(d.S, m, { im: false }); if (d.AM.trangThaiMay() !== 'noi') await d.moCua(); d.AM.HAN.goi = 40; Object.assign(d.S, m, { im }); localStorage.setItem(KHOA, dau);
      if (d.NA.donMayVangLai) await d.NA.donMayVangLai(); await cho(20);
      k(`Z6 trang không có khách dọn máy, dấu ${dau}, máy ${im ? 'im (tưởng còn nối)' : 'trả lời'}: dấu ${mong}${im ? '' : ', máy sạch'}`, !!d.NA.donMayVangLai && d.dau() === mong && (im || (d.S.nhac.length === 0 && d.S.tieng.length === 0)), J([d.dau(), d.S.nhac.length, d.S.tieng.length]));
      if (im) { d.S.im = false; await choToi(() => d.AM.trangThaiMay() === 'noi'); await cho(30); }
    }
    localStorage.setItem(KHOA, '1'); d.S.tre = { xoaTiengNhac: 20 }; const dang = d.NA.donMayVangLai ? d.NA.donMayVangLai() : null; localStorage.setItem(KHOA, 'xoa_het'); await dang; d.S.tre = {};
    k('Z7 dấu "chưa xoá" của trang kia tới trong lúc đang dọn: dọn xong bỏ luôn, không kẹt', !!dang && d.dau() === '1', d.dau());
    bo = []; localStorage.setItem(KHOA, '1'); A.luuToken('tok'); localStorage.removeItem(A.KHOA_TOKEN); await cho(20); k('Z4 token bị trang KHÁC xoá: không báo, dấu giữ nguyên', co && bo.length === 0 && d.dau() === '1', J([co, bo, d.dau()]));
    const app = fs.readFileSync(path.join(GOC, 'src/App.jsx'), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
    k('Z5 App.jsx chỉ xoá nhắc ở hai chỗ: lúc trang này bỏ phiên của khách, và lúc ĐANG NỐI mà chưa đăng nhập', (app.match(/xoaHetMay\(\)/g) || []).length === 1 && (app.match(/donMayVangLai\(\)/g) || []).length === 1 && /useEffect\(\(\) => \{ datKhiBoPhien\(\(\) => \{ if \(dangNhap\) xoaHetMay\(\); \}\); \}\);/.test(app) /* không danh sách phụ thuộc: mỗi lần vẽ đặt lại, kẻo giữ `dangNhap` cũ */ && /if \(may !== 'noi'\) return undefined;/.test(app));
  },
  async F(k) {
    const d = await dungMoi({ noi: false }); const DK = await nap('src/components/dungKeHoach.js');
    const hoi = (pathname, search) => { DK.layNgayMo(); DK.nhanNgayTuDiaChi({ pathname, search }); return J(DK.layNgayMo()); };
    k('F1 chạm lời nhắc (/kehoach?ngay=…): mở đúng ngày', hoi('/kehoach', '?ngay=2031-11-20') === '{"ngay":"2031-11-20","moBang":true}');
    k('F2 ngày sai, không có ngày, trang khác: không làm gì', [['/kehoach', '?ngay=2031-13-40'], ['/kehoach', ''], ['/menu', '?ngay=2031-11-20'], ['/kehoach', '?ngay=<b>']].every(([p, s]) => hoi(p, s) === '{"ngay":null,"moBang":false}'));
    void d;
  },
};
if (!isMainThread) {
  const ra = []; CA[workerData.ten]((ten, dung, them = '') => ra.push([ten, !!dung, String(them)])).then(() => parentPort.postMessage(ra), (e) => parentPort.postMessage([...ra, [`ca ${workerData.ten} chạy trọn`, false, String(e && e.stack)]]));
} else chinh();

function chinh() {
  let dat = 0, hong = 0;
  const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 500) : ''}`); } };
  (async () => {
    console.log('Phần 1 — mô-đun thật, phần riêng giả');
    const kq = await Promise.all(Object.keys(CA).map((ten) => new Promise((xong) => { const w = new Worker(__filename, { workerData: { ten } }); w.once('message', (m) => { xong(m); w.terminate(); }); w.once('error', (e) => xong([[`ca ${ten}`, false, String(e)]])); })));
    kq.flat().forEach((x) => k(...x));
    console.log('Phần 2 — App thật trong Chromium');
    let pw = null;
    if (process.env.KHONG_TRINH_DUYET !== '1') { try { pw = require('playwright'); } catch { /* không có */ } }
    if (!pw) console.log('  BỎ QUA: không có trình duyệt — không tính ca'); else await trinhDuyet(pw, k);
    console.log(`\n${dat} đạt · ${hong} hỏng`);
    process.exit(hong ? 1 : 0);
  })().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
}

async function trinhDuyet(pw, k) {
  const esbuild = require('esbuild');
  const kq = esbuild.buildSync({ entryPoints: [path.join(GOC, 'src/main.jsx')], bundle: true, write: false, outdir: path.join(GOC, '.nhap_thu'), format: 'iife', jsx: 'automatic', logLevel: 'silent', external: ['/anh/*', '/fonts/*', '/huy_hieu/*'],
    loader: { '.json': 'json', '.svg': 'dataurl', '.webp': 'dataurl', '.png': 'dataurl', '.woff2': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' } }).outputFiles;
  const goi = kq.find((f) => f.path.endsWith('.js')).text, css = (kq.find((f) => f.path.endsWith('.css')) || { text: '' }).text;
  const html = fs.readFileSync(path.join(GOC, 'index.html'), 'utf8').replace(/<script type="module" src="\/src\/main.jsx"><\/script>/, '<script src="/bundle.js"></script>').replace(/<link[^>]*(googleapis|gstatic|preload)[^>]*>/g, '').replace('</head>', '<link rel="stylesheet" href="/bundle.css"></head>');
  const LM = await nap('src/luuMay.js');
  const SDT = '0901234567', GOC_URL = 'https://kh.test', trinh = await pw.chromium.launch(); let rot = false;
  async function ca(ten, { app = true, web = 'granted', may = {}, them = {}, pos = () => null } = {}, chay) { // pos(đường dẫn) → [mã, thân] thay câu trả lời mặc định của POS, hoặc 'rot' = đứt mạng
    const ctx = await trinh.newContext({ ignoreHTTPSErrors: true, viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    const t = await ctx.newPage(), loi = [];
    t.on('pageerror', (e) => loi.push(e.message));
    await ctx.addInitScript(({ luu, app, web }) => {
      if (!sessionStorage.getItem('da_gieo') && !window.__trangHai) {
        sessionStorage.setItem('da_gieo', '1');
        for (const [x, v] of Object.entries(luu)) localStorage.setItem(x, v);
        const r = indexedDB.open('kh_tieng_nhac', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('tieng', { keyPath: 'id' });
        r.onsuccess = () => { const tx = r.result.transaction('tieng', 'readwrite'); tx.objectStore('tieng').put({ id: 't1', ten: 'Mẹ dặn', giay: 2, blob: new Blob([new Uint8Array(100000)]), luc: 1 }); tx.oncomplete = () => r.result.close(); };
      }
      sessionStorage.setItem('kh_da_xem_man_dau', '1'); if (app) sessionStorage.setItem('kh_trong_app_android', '1');
      window.__hoi = 0; window.__quyen = web;
      Object.defineProperty(Notification, 'permission', { get: () => window.__quyen, configurable: true });
      Notification.requestPermission = () => { window.__hoi++; window.__quyen = 'granted'; if (window.__may) window.__may.quyen = 'cho_phep'; return Promise.resolve('granted'); };
    }, { app, web, luu: { kh_token: 'tok-' + SDT, kh_chu: LM.dauVet(SDT), kh_chuong: J({ mac: null, lan: LAN }), kh_kehoach: J({ v: 1, viec: VIEC, thuoc: [{ id: 'th1', ten: 'Thuốc A', gio: ['21:00'], nhac: true, tu: '2031-11-20' }] }), ...them } });
    if (app) await ctx.addInitScript(`window.__may = (${mayGia.toString()})(${J(may)}); addEventListener('load', () => setTimeout(() => window.__khongCua || window.__may.moCua('${APP}'), 50));`);
    await t.clock.install({ time: new Date('2031-11-20T02:00:00Z') }); // 09:00 giờ VN
    await ctx.route(`${GOC_URL}/**`, (r) => {
      const p = new URL(r.request().url()).pathname, json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: J(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi });
      if (p === '/bundle.css') return r.fulfill({ contentType: 'text/css', body: css });
      if (!p.startsWith('/api/')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: html });
      const rieng = pos(p); if (rieng) return rieng === 'rot' ? r.abort() : json(...rieng);
      if (p === '/api/kh/toi') return json(200, { khach: { sdt: SDT, ten: 'Khách thử', xung_ho: 'chị', ngay_tao: '2026-01-01 00:00:00', qr: 'QR' } });
      return json(500, { error: 'chưa giả', code: 'LOI_GIA' });
    });
    const lay = () => t.evaluate(() => { const m = window.__may; return { nhac: m ? m.nhac : [], tieng: m ? m.tieng : [], dau: localStorage.getItem('kh_may_nhac_android'), hoi: window.__hoi, ham: m ? m.ghi.map((g) => g.ham) : [] }; });
    const toi = async (f, ms = 8000) => { const h = Date.now() + ms; let x; do { x = await lay(); if (f(x)) return x; await t.clock.runFor(100); await cho(40); } while (Date.now() < h); return x; };
    try { await chay(t, { toi, lay }); k(`${ten}: không lỗi JS`, loi.length === 0, loi.join(' | ')); } catch (e) { k(`ca "${ten}" chạy không lỗi`, false, String(e && e.message).split('\n').slice(0, 4).join(' | ') + loi.join(' | ')); } finally { await ctx.close(); }
  }
  const dai = async (t) => { const x = t.locator('#androidNhac'); return (await x.count()) ? x.getAttribute('data-dai') : ''; };
  const choDai = async (t, ten) => { for (let i = 0; i < 130; i++) { if (await dai(t) === ten) return true; await t.clock.runFor(100); await cho(30); } return false; };
  await ca('G App Android mới', {}, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/taikhoan`);
    const x = await toi((y) => y.nhac.length > 0 && y.tieng.length > 0);
    k('G1 mở App là máy có đủ nhắc và chuông; Uống thuốc KHÔNG được gửi', x.nhac.length === 2 && x.nhac[0].am_thanh === 'tqd_tieng_t1' && x.nhac[0].lan === LAN && J(x.tieng) === '["tqd_tieng_t1"]' && !J(x.nhac).includes('Thuốc') && x.dau === '1', J(x));
    await t.getByText('Đăng xuất', { exact: true }).first().click();
    const s = await toi((y) => y.nhac.length === 0 && y.tieng.length === 0 && y.dau === '1');
    k('G2 bấm Đăng xuất: máy sạch cả nhắc lẫn chuông', s.nhac.length === 0 && s.tieng.length === 0 && s.dau === '1', J(s));
  });
  await ca('G3 hết phiên', { them: { kh_token: '' }, may: { nhac: [{ id: 1 }], tieng: ['tqd_tieng_t1'] } }, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/trangchu`); const x = await toi((y) => y.nhac.length === 0 && y.tieng.length === 0 && y.dau === '1');
    k('G3 mở App khi không còn đăng nhập: máy không giữ nhắc, chuông của người trước', x.nhac.length === 0 && x.tieng.length === 0 && x.dau === '1', J(x));
  });
  await ca('P đăng xuất lúc máy im', {}, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/taikhoan`); await toi((y) => y.nhac.length > 0 && y.tieng.length > 0);
    await t.evaluate(() => { window.__may.im = true; }); await t.getByText('Đăng xuất', { exact: true }).first().click();
    for (let i = 0; i < 60; i++) { await t.clock.runFor(100); await cho(10); }
    await t.evaluate(() => { window.__may.im = false; }); const s = await toi((y) => y.nhac.length === 0 && y.tieng.length === 0 && y.dau === '1', 12000);
    k('P1 đăng xuất đúng lúc máy im 6 giây rồi sống lại trên cùng cửa: vẫn xoá sạch, khách không phải làm gì', s.nhac.length === 0 && s.tieng.length === 0 && s.dau === '1', J(s));
  });
  await ca('Q sửa Kế hoạch ở Chrome', {}, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/trangchu`); await toi((y) => y.nhac.length > 0 && y.tieng.length > 0);
    const veApp = (f, x) => t.evaluate(([g, y]) => { new Function('x', g)(y); document.dispatchEvent(new Event('visibilitychange')); }, [f, x]);
    await veApp("localStorage.setItem('kh_kehoach', x)", J({ v: 1, viec: [VIEC[1]] })); const s = await toi((y) => y.nhac.length === 1);
    k('Q1 khách sửa Kế hoạch ở Chrome rồi quay lại App còn mở: máy theo bản mới', s.nhac.length === 1 && s.nhac[0].tieu_de === 'Việc v2', J(s.nhac));
    await veApp("localStorage.removeItem('kh_kehoach'); localStorage.setItem('kh_may_nhac_android', 'xoa_het'); indexedDB.deleteDatabase('kh_tieng_nhac')"); const z = await toi((y) => y.nhac.length === 0 && y.tieng.length === 0 && y.dau === '1');
    k('Q2 xoá Kế hoạch ở Chrome rồi quay lại: máy sạch, nhắc cũ không quay lại', z.nhac.length === 0 && z.tieng.length === 0 && z.dau === '1', J(z));
  });
  await ca('U App bị ẩn', {}, async (t, { toi }) => {
    const an = (co) => t.evaluate((x) => { Object.defineProperty(document, 'visibilityState', { get: () => (x ? 'hidden' : 'visible'), configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, co);
    await t.goto(`${GOC_URL}/kehoach`); await toi((y) => y.nhac.length === 2 && y.tieng.length > 0); await t.clock.runFor(500); await cho(50);
    await t.evaluate(() => localStorage.setItem('kh_may_nhac_android', 'xoa_het')); await an(true); await toi(() => false, 700); const a = await toi(() => true);
    k('U1 còn dấu xoá dở mà khách ẩn App: máy không bị xoá trống', a.nhac.length === 2, J([a.nhac.length, a.dau])); await an(false); await toi((y) => y.dau === '1' && y.nhac.length === 2);
    await t.locator('#calHero').click(); await t.getByLabel('Tên việc').fill('tưới cây 10h'); await t.evaluate(() => { window.__may.im = true; }); await t.locator('.nv-luu').click();
    await t.clock.runFor(300); await an(true); for (let i = 0; i < 55; i++) { await t.clock.runFor(100); await cho(5); }
    await t.evaluate(() => { window.__may.im = false; }); const s = await toi((y) => y.nhac.length === 3, 12000);
    k('U2 lưu việc đúng lúc máy im rồi về màn hình chính: máy sống lại thì việc mới vẫn tới', s.nhac.length === 3, `${s.nhac.length}`);
  });
  await ca('R hết phiên lúc hộp hỏi quyền đang mở', { web: 'default', may: { quyen: 'chua_cho' } }, async (t, { toi, lay }) => {
    await t.goto(`${GOC_URL}/kehoach`); await toi((y) => y.nhac.length > 0); await t.clock.runFor(300); await cho(50);
    await t.evaluate(() => { Notification.requestPermission = () => new Promise((x) => { window.__traLoi = () => { window.__quyen = 'granted'; window.__may.quyen = 'cho_phep'; x('granted'); }; }); });
    await t.locator('#androidNhac b').click();
    await t.evaluate(() => { localStorage.removeItem('kh_token'); window.dispatchEvent(new StorageEvent('storage', { key: 'kh_token', oldValue: 'x', newValue: null, storageArea: localStorage })); });
    const s = await toi((y) => y.nhac.length === 0); await t.evaluate(() => window.__traLoi()); await toi(() => false, 700); const z = await lay();
    k('R1 mất phiên rồi khách mới bấm Cho phép: nhắc không quay lại máy', s.nhac.length === 0 && z.nhac.length === 0, J([s.nhac.length, z.nhac.length]));
  });
  await ca('S nút Nhắc tôi', { web: 'default', may: { quyen: 'chua_cho' } }, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/kehoach`); await toi((y) => y.nhac.length > 0);
    await t.locator('#calHero').click(); await t.getByLabel('Tên việc').fill('tưới cây 10h');
    k('S1 App Android mới: không còn câu "chỉ nhắc khi đang mở App"', await t.locator('.nv-luu').count() === 1 && await t.locator('[data-nd="bn.nhacGhiChu"]').count() === 0);
    await t.locator('.nv-luu').click(); const x = await toi((y) => y.hoi === 1 && y.nhac.length === 3);
    k('S2 bấm Nhắc tôi khi máy chưa hỏi bao giờ: hộp hỏi quyền hiện luôn, việc mới tới máy', x.hoi === 1 && x.nhac.length === 3, J([x.hoi, x.nhac.length]));
  });
  await ca('T từ chối ở hộp hỏi', { web: 'default', may: { quyen: 'chua_cho' } }, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/kehoach`); await toi((y) => y.nhac.length > 0);
    await t.evaluate(() => { Notification.requestPermission = () => { window.__hoi++; window.__quyen = 'denied'; return Promise.resolve('denied'); }; });
    await t.locator('#calHero').click(); await t.getByLabel('Tên việc').fill('tưới cây 10h'); await t.locator('.nv-luu').click(); await toi((y) => y.hoi === 1);
    k('T1 khách từ chối: đúng một dải của App Android, không lẫn dải của iPhone', await choDai(t, 'tuChoi') && await t.locator('#iphoneNhac, #iphoneNhacTuChoi').count() === 0);
  });
  await ca('H chạm lời nhắc', { them: { [KHOA]: '1' } }, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/kehoach?ngay=2031-11-25`); await toi((y) => y.nhac.length > 0);
    k('H1 App Android: mở thẳng bảng việc của đúng ngày', await t.locator('.big', { hasText: '25' }).count() > 0 && await t.locator('.nv-luu').count() === 1);
  });
  await ca('H2 App Android bản cũ', { may: { im: true } }, async (t, { toi }) => {
    await t.addInitScript(() => { if (window.__may) window.__may.moCua = () => {}; }); await t.goto(`${GOC_URL}/kehoach?ngay=2031-11-25`); await toi(() => false, 1200);
    k('H2 App Android bản cũ (chưa từng nối): ?ngay= không làm gì, như trước', await t.locator('.nv-luu').count() === 0);
  });
  await ca('I quyền', { web: 'default', may: { quyen: 'chua_cho' } }, async (t, { toi, lay }) => {
    await t.goto(`${GOC_URL}/kehoach`);
    k('I1 chưa cho phép: hiện dải mời, CHƯA tự hỏi quyền', await choDai(t, 'quyen') && (await lay()).hoi === 0);
    await t.locator('#androidNhac b').click(); const x = await toi((y) => y.hoi === 1 && y.tieng.length > 0);
    k('I2 khách bấm Bật: hỏi đúng một lần, được phép thì dải biến mất, chuông tới máy', x.hoi === 1 && x.tieng.length === 1 && await choDai(t, ''), J(x));
  });
  await ca('M các dải', { web: 'denied', may: { quyen: 'chua_cho' } }, async (t, { lay }) => {
    const doi = async (o) => { await t.evaluate((x) => { Object.assign(window.__may, x); document.dispatchEvent(new Event('visibilitychange')); }, o); };
    const chup = async (ten) => { if (process.env.ANH) for (const r of [320, 390]) { await t.setViewportSize({ width: r, height: 844 }); await t.screenshot({ path: path.join(process.env.ANH, `${ten}_${r}.png`), clip: { x: 0, y: 0, width: r, height: 420 } }); } };
    const gon = async () => { const ra = []; for (const r of [320, 360, 430, 390]) { await t.setViewportSize({ width: r, height: 844 }); ra.push(await t.evaluate(() => { const b = document.getElementById('androidNhac').getBoundingClientRect(), n = document.querySelector('#androidNhac b').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && n.right <= b.right && n.height < 40 && document.documentElement.scrollWidth <= innerWidth; })); } return ra.every(Boolean); };
    const mo = () => t.locator('#androidNhac b').first().click();
    await t.goto(`${GOC_URL}/kehoach`);
    k('M1 đã từ chối: chỉ đường mở Cài đặt, không hỏi lại', await choDai(t, 'tuChoi') && (await lay()).hoi === 0); k('M1b không tràn ở 320, 360, 390, 430', await gon()); await chup('tuChoi');
    await mo(); await doi({ quyen: 'cho_phep', bi_han_che: true, dung_gio: false }); k('M2 quay lại từ Cài đặt: đổi dải ngay, báo máy chặn chạy nền', await choDai(t, 'hanChe') && await gon()); await chup('hanChe');
    await mo(); await doi({ bi_han_che: false, tieng_tat: ['tqd_tieng_t1'] }); k('M3 khách tắt một chuông trong Cài đặt: nói rõ', await choDai(t, 'chuongTat') && await gon()); await chup('chuongTat');
    await doi({ tieng_tat: [] }); k('M4 chưa có giờ chính xác: mời', await choDai(t, 'dungGio') && await gon()); await chup('dungGio');
    await mo(); await cho(30); k('M5 mỗi nút mở đúng mục Cài đặt', J(await t.evaluate(() => window.__may.ghi.filter((g) => g.ham === 'moCaiDatApp').map((g) => g.du_lieu.muc))) === '["thong_bao","app","dung_gio"]');
    await t.locator('#androidNhac i').click(); k('M6 đóng dải giờ chính xác thì không mời lại', await dai(t) === '' && await t.evaluate(() => localStorage.getItem('kh_an_dai_dung_gio')) === '1');
    await doi({ im: true }); k('M7 máy tắt phần riêng: hiện dải Bật lại với đúng liên kết', await choDai(t, 'matNoi') && await t.locator('#androidNhac a').getAttribute('href') === 'intent://tuquyduong.com/kehoach#Intent;scheme=https;package=com.tuquyduong.app;end' && await gon()); await chup('matNoi');
  });
  await ca('W đăng xuất lúc mất nối', {}, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/taikhoan`); await toi((y) => y.nhac.length > 0 && y.tieng.length > 0);
    await t.evaluate(() => { window.__may.im = true; }); await t.getByText('Đăng xuất', { exact: true }).first().click();
    const hien = await choDai(t, 'xoaNot') || await choDai(t, 'xoaNot'), con = await toi(() => true);
    k('W1 đăng xuất lúc máy im hẳn: Tài khoản hiện dải mời xoá nốt, không giấu là nhắc cũ còn trong máy', hien && con.nhac.length === 2 && con.dau === 'xoa_het', J([hien, con.nhac.length, con.dau]));
    k('W2 nút đúng liên kết bật lại, xong về lại Tài khoản', await t.locator('#androidNhac a').getAttribute('href') === 'intent://tuquyduong.com/taikhoan#Intent;scheme=https;package=com.tuquyduong.app;end');
    if (process.env.ANH) await t.screenshot({ path: path.join(process.env.ANH, 'xoaNot_390.png') });
    await t.evaluate(() => { window.__may.im = false; document.dispatchEvent(new Event('visibilitychange')); }); const s = await toi((y) => y.nhac.length === 0 && y.tieng.length === 0 && y.dau === '1', 12000);
    k('W3 máy sống lại: xoá sạch, dải mất', s.nhac.length === 0 && s.tieng.length === 0 && await choDai(t, ''), J(s));
  });
  await ca('W4 mở lại App', { them: { kh_token: '', kh_may_nhac_android: 'xoa_het' }, may: { nhac: [{ id: 1 }], im: true } }, async (t) => {
    await t.goto(`${GOC_URL}/taikhoan`); k('W4 mở lại App mà phần riêng vẫn im: dải mời xoá nốt vẫn còn', await choDai(t, 'xoaNot') || await choDai(t, 'xoaNot'));
  });
  // KH-AND-4
  const choMat = async (t) => { await t.evaluate(() => { window.__may.im = true; document.dispatchEvent(new Event('visibilitychange')); }); for (let i = 0; i < 130; i++) { await t.clock.runFor(100); await cho(8); } };
  const xoaNot = async (t) => await choDai(t, 'xoaNot') || choDai(t, 'xoaNot');
  const sang = (t, d) => t.evaluate((x) => { history.pushState({}, '', x); window.dispatchEvent(new PopStateEvent('popstate', { state: {} })); }, d);
  for (const [ma, ten, tra] of [['W5', 'hết phiên 401', [401, { error: 'hết phiên', code: 'HET_PHIEN' }]], ['W5k', 'quán khoá tài khoản', [403, { error: 'Tài khoản đang khoá', code: 'TK_BI_KHOA', khoa_den: null }]]]) {
    let het = false;
    await ca(`${ma} ${ten} lúc mất nối`, { pos: () => (het ? tra : null) }, async (t, { toi }) => {
      await t.goto(`${GOC_URL}/trangchu`); await toi((y) => y.nhac.length > 0 && y.tieng.length > 0); await choMat(t); het = true; await sang(t, '/taikhoan/donhang'); await t.clock.runFor(400000);
      const x = await toi((y) => y.dau === 'xoa_het'); k(`${ma} ${ten} lúc máy đã mất nối: nhớ là nhắc cũ còn trong máy`, x.dau === 'xoa_het' && x.nhac.length === 2 && await t.evaluate(() => !localStorage.getItem('kh_token')), J([x.dau, x.nhac.length]));
      await sang(t, '/taikhoan'); k(`${ma}b Tài khoản của khách vãng lai hiện dải "Xoá nốt"`, await xoaNot(t));
    });
  }
  // KH-AND-5: hai trang cùng trình duyệt, trang nền thoát theo MUỘN, sau khi máy đã xoá xong (trên máy thật là vậy; không làm muộn thì ca này xanh cả trên bản lỗi). A = App đang nối với máy; B = trang khác còn mở (thẻ Chrome không có cửa, hoặc trang cũ đã mất nối)
  const trangHai = async (t, cua) => {
    const b = await t.context().newPage(); await b.addInitScript((c) => {
      window.__trangHai = true; window.__khongCua = !c;
      window.addEventListener('storage', (e) => { if (window.__ngu) { e.stopImmediatePropagation(); } }); // trang nền trên điện thoại bị hãm: tin "tab khác đổi phiên" tới muộn
    }, cua);
    return b;
  };
  const moHai = async (t, toi, cua, duong = '/taikhoan') => { // cua: false = không có cửa · 'mat' = biết đã mất nối · 'tuong' = phần riêng vừa tắt mà trang chưa biết
    await t.goto(`${GOC_URL}/taikhoan`); await toi((y) => y.nhac.length > 0 && y.tieng.length > 0 && y.dau === '1');
    const b = await trangHai(t, cua); await b.goto(`${GOC_URL}${duong}`); await b.clock.runFor(1000); await cho(50);
    if (cua) { for (let i = 0; i < 20 && !(await b.evaluate(() => window.__may.ghi.some((g) => g.ham === 'dongBoNhacMay'))); i++) { await b.clock.runFor(100); await cho(20); } if (cua === 'mat') await choMat(b); else await b.evaluate(() => { window.__may.im = true; }); }
    return b;
  };
  const xuat = (x) => x.getByText('Đăng xuất', { exact: true }).first().click();
  const yen = async (t) => { for (let i = 0; i < 40; i++) { await t.clock.runFor(100); await cho(10); } };
  for (const [ma, ten, cua] of [['W10', 'thẻ Chrome', false], ['W11', 'trang cũ đã mất nối', 'mat'], ['W14', 'trang cũ tưởng còn nối', 'tuong']]) await ca(`${ma} hai trang: ${ten}`, {}, async (t, { toi }) => {
    const b = await moHai(t, toi, cua, '/trangchu'); await b.evaluate(() => { window.__ngu = true; }); await xuat(t);
    const sach = await toi((y) => y.dau === '1' && y.nhac.length === 0 && y.tieng.length === 0); await cho(100);
    await b.evaluate((kieu) => { window.__ngu = false; if (kieu) document.dispatchEvent(new Event('visibilitychange')); else window.dispatchEvent(new StorageEvent('storage', { key: 'kh_token', oldValue: 'x', newValue: null, storageArea: localStorage })); }, cua);
    await yen(t); const x = await toi(() => true);
    const bThoat = await b.evaluate(() => !localStorage.getItem('kh_token') && !document.querySelector('.tk-ten'));
    k(`${ma} đăng xuất ở App, ${ten} thoát theo muộn: máy sạch, dấu không bị ghi lại`, sach.dau === '1' && x.dau === '1' && x.nhac.length === 0 && x.tieng.length === 0 && bThoat, J([x.dau, x.nhac.length, x.tieng.length, bThoat]));
  });
  await ca('W12 đăng xuất ở Chrome lúc App đang mở', {}, async (t, { toi }) => {
    const b = await moHai(t, toi, false); await xuat(b); await yen(t); const x = await toi((y) => y.dau === '1' && y.nhac.length === 0);
    k('W12 App đang mở tự xoá nốt ngay, dấu về "từng nối", không kẹt', x.dau === '1' && x.nhac.length === 0 && x.tieng.length === 0, J([x.dau, x.nhac.length, x.tieng.length]));
  });
  await ca('W13 đăng xuất ở Chrome lúc App đóng', { app: false, them: { [KHOA]: '1' } }, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/taikhoan`); await t.locator('.tk-ten').waitFor(); await xuat(t); await yen(t); k('W13 dấu "chưa xoá" ở lại cho lần App mở sau', (await toi(() => true)).dau === 'xoa_het');
  });
  await ca('W6 khách vãng lai', { them: { kh_token: '', [KHOA]: '1' }, may: { im: true } }, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/taikhoan`); await choMat(t); const x = await toi(() => true); k('W6 chưa từng đăng nhập mà máy mất nối: không ghi dấu, không hiện oan dải "Xoá nốt"', x.dau === '1' && await dai(t) === '', J([x.dau, await dai(t)]));
  });
  await ca('W7 người khác đăng nhập sau đó', { them: { [KHOA]: 'xoa_het' }, may: { nhac: [{ id: 1 }], im: true } }, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/taikhoan`); k('W7 đã đăng nhập, lời nhắc cũ chưa xoá: Tài khoản hiện dải "Xoá nốt"', await xoaNot(t) && await t.locator('.tk-ten').count() === 1);
    for (const [r, ten] of [[320, 'xoaNotTk_320'], [390, 'xoaNotTk_390']]) { await t.setViewportSize({ width: r, height: 844 }); k(`W7b không tràn ở ${r}`, await t.evaluate(() => { const b = document.getElementById('androidNhac').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth; })); if (process.env.ANH) await t.screenshot({ path: path.join(process.env.ANH, `${ten}.png`) }); }
    await t.evaluate(() => { window.__may.im = false; document.dispatchEvent(new Event('visibilitychange')); }); const s = await toi((y) => y.dau === '1' && y.nhac.length === 2 && !y.nhac.some((n) => n.id === 1), 12000); k('W7c máy sống lại: nhắc cũ mất, nhắc của người đang đăng nhập vào thay, dải mất', s.dau === '1' && s.nhac.length === 2 && await choDai(t, ''), J([s.dau, s.nhac.length]));
  });
  const xoaTk = async (t) => { await t.locator('input[type=checkbox]').check(); await t.locator('input[type=password]').fill('x'); await t.locator('[data-nd="xtk.nut"]').click(); };
  const posXoa = (p) => (p === '/api/kh/toi' ? [200, { khach: { sdt: SDT, ten: 'Khách thử', xung_ho: 'chị', ngay_tao: '2026-01-01 00:00:00', qr: 'QR', co_mat_khau: true } }] : p === '/api/kh/toi/truoc-khi-xoa' ? [200, { so_du_vi: 0, diem: 0 }] : p === '/api/kh/toi/xoa-tai-khoan' ? [200, { da_xoa: true }] : null);
  const veTrang = async (t) => { await t.locator('[data-nd="xtk.xong.nut"]').click(); await cho(80); return t.evaluate(() => location.pathname); };
  await ca('W8 xoá tài khoản lúc mất nối', { pos: posXoa }, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/taikhoan/xoa`); await toi((y) => y.nhac.length > 0 && y.tieng.length > 0); await choMat(t);
    await xoaTk(t); await toi((y) => y.dau === 'xoa_het'); const o = await veTrang(t); k('W8 xoá tài khoản xong: về Tài khoản, nơi có dải "Xoá nốt"', o === '/taikhoan' && await xoaNot(t), J([o, await dai(t)]));
  });
  await ca('W8b xoá tài khoản lúc đang nối tốt', { pos: posXoa }, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/taikhoan/xoa`); await toi((y) => y.nhac.length > 0 && y.tieng.length > 0); await xoaTk(t); const x = await toi((y) => y.dau === '1' && y.nhac.length === 0); const o = await veTrang(t);
    k('W8b máy đang nối tốt: xoá sạch, nút "Về Trang chủ" về Trang chủ như trước', o === '/trangchu' && x.nhac.length === 0 && x.tieng.length === 0, J([o, x.nhac.length]));
  });
  await ca('W8c xoá tài khoản ở Chrome ngoài App', { app: false, pos: posXoa, them: { [KHOA]: '1' } }, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/taikhoan/xoa`); await t.locator('[data-nd="xtk.nut"]').waitFor(); await xoaTk(t); const x = await toi((y) => y.dau === 'xoa_het'); const o = await veTrang(t); k('W8c Chrome thường trên máy có App: vẫn về Trang chủ, dấu để App xoá sau', o === '/trangchu' && x.dau === 'xoa_het', J([o, x.dau]));
  });
  await ca('W9 tắt khối dải ở /admin', { them: { [KHOA]: 'xoa_het', kh_nd_ban: J({ so_ban: 5, gia_tri: { 'hien.ad.dai': false } }) }, may: { nhac: [{ id: 1 }], im: true } }, async (t) => {
    await t.goto(`${GOC_URL}/kehoach`); k('W9 quán tắt khối dải: dải "Xoá nốt" vẫn hiện', await xoaNot(t)); await t.evaluate((x) => localStorage.setItem(x, '1'), KHOA); await t.reload(); await choMat(t); k('W9b các dải khác thì tắt thật', await dai(t) === '');
  });
  await ca('V mạng rớt lúc mở App', { pos: (p) => (p === '/api/kh/toi' && rot ? 'rot' : null) }, async (t, { toi }) => {
    for (const [ten, lam] of [['khách quay lại App', () => document.dispatchEvent(new Event('visibilitychange'))], ['có mạng lại', () => window.dispatchEvent(new Event('online'))]]) { // lượt đầu máy chưa có bản tóm tắt của khách, lượt sau có
      rot = true; await t.goto(`${GOC_URL}/kehoach`); const a = await toi(() => false, 1200); rot = false; k(`V0 chưa hỏi được POS khách là ai thì chưa đặt nhắc nào (trước khi ${ten})`, a.nhac.length === 0, `${a.nhac.length}`); await t.evaluate((m) => { window.__may.nhac = []; window.__mocThu = m; }, ten); await t.evaluate(lam); const b = await toi((y) => y.nhac.length === 2);
      k(`V1 mạng rớt đúng lúc mở App, rồi ${ten}: nhận ra khách, nhắc tới máy, không phải tải lại`, b.nhac.length === 2 && !!(await t.evaluate(() => localStorage.getItem('kh_tom_tat'))) && await t.evaluate(() => window.__mocThu) === ten, J([a.nhac.length, b.nhac.length]));
      await t.locator('#calHero').click(); await t.getByLabel('Tên việc').fill('tưới cây 10h'); await t.locator('.nv-luu').click(); const c = await toi((y) => y.nhac.length === 3); k(`V2 ${ten}: Kế hoạch lưu được`, c.nhac.length === 3 && await t.evaluate(() => JSON.parse(localStorage.getItem('kh_kehoach')).viec.length) === 3, `${c.nhac.length}`);
      await t.evaluate((v) => localStorage.setItem('kh_kehoach', v), J({ v: 1, viec: VIEC }));
    }
  });
  const moHop = (t) => t.evaluate(() => window.dispatchEvent(new CustomEvent('tqd-can-quyen-nhac', { detail: { tuChoi: true } })));
  await ca('T4 hộp xin quyền trên màn tiện ích', { web: 'denied', may: { quyen: 'chua_cho', moCaiDat: { loi: 'LOI' } } }, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/kehoach/ngaycannho`); await toi((y) => y.nhac.length > 0); await moHop(t); const nut = t.locator('.bn-xong[data-nd="tb.moCaiDat"]'), chup = async (ten) => { if (process.env.ANH) await t.screenshot({ path: path.join(process.env.ANH, `${ten}_390.png`) }); }; await nut.click(); await cho(80);
    k('T4 máy không có màn Cài đặt đó: hộp còn, chỉ đường ngay tại hộp', await t.locator('p[data-nd="ad.chiDuong"]').count() === 1 && await nut.count() === 1); await chup('hopChiDuong');
    await t.evaluate(() => { window.__may.moCaiDat = { da_mo: false }; }); await nut.click(); await cho(80); const noi = t.locator('a.bn-xong[data-nd="ad.matNoi.nut"]');
    k('T5 phần riêng vừa bị máy tắt: hộp mời bật lại, về đúng màn đang đứng', await t.locator('p[data-nd="ad.matNoi.chu"]').count() === 1 && await nut.count() === 0 && await noi.getAttribute('href') === 'intent://tuquyduong.com/kehoach/ngaycannho#Intent;scheme=https;package=com.tuquyduong.app;end'); await chup('hopMatNoi');
    await t.locator('[data-nd="ip.hop.deSau"]').click(); await moHop(t); await cho(50); k('T6 mở hộp lần sau: bắt đầu lại, không giữ câu cũ', await t.locator('p[data-nd="ad.tuChoi"]').count() === 1);
    await t.evaluate(() => { window.__may.moCaiDat = { da_mo: true }; }); await nut.click(); await cho(50); await t.evaluate(() => { Object.defineProperty(document, 'visibilityState', { get: () => 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await cho(50);
    k('T7 mở được Cài đặt: hộp tự đóng', await t.locator('.bang-noi').count() === 0);
  });
  await ca('T9 hộp mời Bật mà máy mất nối', { web: 'default', may: { quyen: 'chua_cho' } }, async (t, { toi }) => {
    const hoi = () => t.evaluate(() => window.dispatchEvent(new CustomEvent('tqd-can-quyen-nhac', { detail: {} }))), noi = t.locator('a.bn-xong[data-nd="ad.matNoi.nut"]'), bat = t.locator('.bn-xong[data-nd="ip.dai.nut"]');
    await t.goto(`${GOC_URL}/kehoach/ngaycannho`); await toi((y) => y.nhac.length > 0); await hoi(); await t.evaluate(() => { window.__may.im = true; }); await bat.click(); for (let i = 0; i < 60; i++) { await t.clock.runFor(100); await cho(8); }
    k('T9 bấm "Bật" đúng lúc máy im: hộp không đóng im lặng, mời bật lại', await noi.count() === 1 && await bat.count() === 0); await t.locator('[data-nd="ip.hop.deSau"]').click(); await choMat(t); await hoi(); await cho(50); k('T10 mở hộp khi đã mất nối: mời bật lại, không có nút "Bật" vô dụng', await noi.count() === 1 && await bat.count() === 0);
  });
  await ca('T11 bấm lúc đang chào máy', { web: 'denied', may: { quyen: 'chua_cho' } }, async (t, { toi }) => {
    const nut = t.locator('.bang-noi .bn-xong'); await t.goto(`${GOC_URL}/kehoach/ngaycannho`); await toi((y) => y.nhac.length > 0); await moHop(t); await cho(50); const a = await nut.isEnabled();
    await t.evaluate((app) => { window.__may.im = true; window.__may.moCua(app); }, APP); await cho(80); const b = await nut.isDisabled();
    await t.evaluate(() => { window.__may.im = false; }); for (let i = 0; i < 20; i++) { await t.clock.runFor(100); await cho(8); }
    k('T11 đang chào máy thì nút "Mở Cài đặt" tạm mờ, nối xong bấm được lại', a && b && await nut.isEnabled(), J([a, b]));
  });
  await ca('T11b bấm "Bật" lúc đang chào máy', { web: 'default', may: { quyen: 'chua_cho' } }, async (t, { toi }) => {
    const nut = t.locator('.bn-xong[data-nd="ip.dai.nut"]'); await t.goto(`${GOC_URL}/kehoach/ngaycannho`); await toi((y) => y.nhac.length > 0);
    await t.evaluate(() => window.dispatchEvent(new CustomEvent('tqd-can-quyen-nhac', { detail: {} }))); await cho(50); const a = await nut.isEnabled();
    await t.evaluate((app) => { window.__may.im = true; window.__may.moCua(app); }, APP); await cho(80); k('T11b đang chào máy thì nút "Bật" cũng tạm mờ', a && await nut.isDisabled());
  });
  await ca('T12 máy im rồi sống lại', { web: 'default', may: { quyen: 'chua_cho' } }, async (t, { toi }) => {
    const noi = t.locator('a.bn-xong[data-nd="ad.matNoi.nut"]'), bat = t.locator('.bn-xong[data-nd="ip.dai.nut"]'); await t.goto(`${GOC_URL}/kehoach/ngaycannho`); await toi((y) => y.nhac.length > 0);
    await t.evaluate(() => { window.dispatchEvent(new CustomEvent('tqd-can-quyen-nhac', { detail: {} })); window.__may.im = true; }); await bat.click(); for (let i = 0; i < 60; i++) { await t.clock.runFor(100); await cho(8); } const a = await noi.count();
    await t.evaluate(() => { window.__may.im = false; }); for (let i = 0; i < 20; i++) { await t.clock.runFor(100); await cho(8); }
    k('T12 máy im vài giây rồi tự sống lại: hộp thôi mời "Bật lại", nút "Bật" trở về', a === 1 && await noi.count() === 0 && await bat.count() === 1, J([a, await noi.count(), await bat.count()]));
  });
  await ca('T8 mất nối lúc hộp đang mở', { web: 'denied', may: { quyen: 'chua_cho' } }, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/kehoach/ngaycannho`); await toi((y) => y.nhac.length > 0); await moHop(t); await choMat(t);
    k('T8 mất nối lúc hộp đang mở: mời bật lại, không nhảy sang chữ của iPhone', await t.locator('p[data-nd="ad.matNoi.chu"]').count() === 1 && await t.locator('[data-nd="ip.dai.tuChoi"]').count() === 0);
  });
  await ca('M8 mở Cài đặt không được', { may: { dung_gio: false } }, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/kehoach`); await toi((y) => y.nhac.length > 0); await choDai(t, 'dungGio');
    await t.locator('#androidNhac b').click(); await cho(50); const cau = t.locator('#androidNhac [data-nd="ad.chiDuong"]'); const som = await cau.count(); await t.clock.runFor(2100); await cho(50);
    k('M8 bấm mà màn Cài đặt không hiện ra sau 2 giây: đổi thành câu chỉ đường, nút còn', som === 0 && await cau.count() === 1 && await t.locator('#androidNhac b').count() === 1);
    if (process.env.ANH) await t.screenshot({ path: path.join(process.env.ANH, 'chiDuong_390.png') });
    await t.evaluate(() => { window.__may.moCaiDat = { da_mo: false }; }); await t.locator('#androidNhac b').click(); k('M9 phần riêng vừa bị máy tắt: mời bật lại', await choDai(t, 'matNoi'));
  });
  await ca('T2 hộp xin quyền khi đã từ chối', { web: 'denied', may: { quyen: 'chua_cho', moCaiDat: { da_mo: false } } }, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/kehoach`); await toi((y) => y.nhac.length > 0); await choDai(t, 'tuChoi');
    await t.locator('#calHero').click(); await t.getByLabel('Tên việc').fill('tưới cây 10h'); await t.locator('.nv-luu').click(); await toi((y) => y.nhac.length === 3);
    const hop = t.locator('p[data-nd="ad.tuChoi"]'); for (let i = 0; i < 40 && !await hop.count(); i++) { await t.clock.runFor(100); await cho(20); }
    k('T2 hộp dùng chữ riêng của App Android, có nút Mở Cài đặt', await hop.count() === 1 && await t.locator('.bn-xong[data-nd="tb.moCaiDat"]').count() === 1);
    await t.locator('.bn-xong[data-nd="tb.moCaiDat"]').click(); k('T3 bấm ở hộp mà máy không mở được: không im lặng, dải mời bật lại', await choDai(t, 'matNoi'));
  });
  await ca('K2 Chrome thường trên máy từng nối App', { app: false, them: { kh_may_nhac_android: 'xoa_het', kh_may_app_android: '1' } }, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/kehoach`); await toi(() => false, 6500); const a = await t.locator('#androidNhac').count(); await t.evaluate(() => localStorage.removeItem('kh_token')); await t.goto(`${GOC_URL}/taikhoan`); await toi(() => false, 6500);
    k('K2 mở web trong Chrome trên máy có App: không dải nào ở Kế hoạch lẫn Tài khoản', a === 0 && await t.locator('#androidNhac').count() === 0);
  });
  await ca('N chữ theo App Android', { may: { dung_gio: false } }, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/taikhoan/chuong`); await toi((y) => y.nhac.length > 0);
    k('N1 Chuông của bạn: nói đúng là kêu cả khi App đã đóng', await t.locator('[data-nd="ad.chuong.gioiHan"]').count() === 1 && await t.locator('[data-nd="tieng.gioiHan"]').count() === 0 && await t.locator('[data-nd="ad.chuong.mayLanPhu"]').count() === 1);
  });
  await ca('O App Android bản cũ', { may: { im: true }, them: {} }, async (t) => {
    await t.addInitScript(() => { if (window.__may) window.__may.moCua = () => {}; }); await t.goto(`${GOC_URL}/kehoach`); await t.clock.runFor(8000); await cho(100);
    k('O1 không có phần riêng: không dải, không dấu, như hôm nay', await dai(t) === '' && await t.evaluate(() => localStorage.getItem('kh_may_nhac_android')) === null);
  });
  await ca('K web thường', { app: false }, async (t, { toi }) => {
    await t.goto(`${GOC_URL}/kehoach?ngay=2031-11-25`); const x = await toi(() => false, 1200);
    k('K1 không dấu mới trên máy, không dải, không hỏi quyền; ?ngay= không đổi gì như trước', x.dau === null && x.hoi === 0 && await t.locator('#iphoneNhac, #androidNhac').count() === 0 && await t.locator('.nv-luu').count() === 0, J(x));
  });
  await trinh.close();
}
