#!/usr/bin/env node
// THỬ KH-AND-2 — cầu nối App web ↔ phần riêng App Android (src/androidMay.js) theo thiet_ke/HOP_DONG_CAU_NOI_ANDROID.md.
// Phần riêng GIẢ ở đầu kia của một MessageChannel thật của Node. Không cần trình duyệt, không cần mạng.
// Chạy: node cong_cu/thu_KHAND2.js → dòng cuối "n đạt · m hỏng".
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0, lanNap = 0;
const k = (ten, ok, them = '') => { if (ok) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten} ${them}`); } };
const J = JSON.stringify;
const cho = (ms) => new Promise((x) => setTimeout(x, ms));
const choToi = async (f, ms = 3000) => { const h = Date.now() + ms; while (Date.now() < h) { if (f()) return true; await cho(5); } return false; };
const APP = 'android-app://tuquyduong.com/com.tuquyduong.app', APP_MOI = 'android-app://tuquyduong.com';
const HAM = ['dongBoNhacMay', 'luuTiengNhac', 'moCaiDatApp', 'quyenNhacMay', 'thongTinKhung', 'xoaTiengNhac'];

/** Một trang + phần riêng giả. `lam` ghi đè từng hàm: (du_lieu, so) → ket | { loi } | undefined (im, không trả lời). */
async function dung({ lam = {}, ham = HAM } = {}) {
  const M = await import(`${pathToFileURL(path.join(GOC, 'src/androidMay.js')).href}?lan=${++lanNap}`);
  Object.assign(M.HAN, { chao: 15, goi: 60 });
  const w = new EventTarget(); w.document = new EventTarget(); w.document.visibilityState = 'visible';
  const go = M.batDauMay(w), ghi = [], cong = [];
  const may = { im: false };
  const mac = { thongTinKhung: () => ({ cau_noi: 1, he: 'android', phien_ban_app: '1.1.0', ham }), dongBoNhacMay: (d) => ({ da_dat: d.ds.length }), xoaTiengNhac: (d) => ({ da_xoa: d.tat_ca ? 3 : 1 }),
    luuTiengNhac: (d) => (d.phan < d.tong_phan ? { nhan: d.phan } : { am_thanh: `tqd_tieng_${d.id}`, giay: 6 }), quyenNhacMay: () => ({ quyen: 'cho_phep', dung_gio: false, bi_han_che: false }), moCaiDatApp: () => ({ da_mo: true }) };
  const moCua = (goc = APP) => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = (e) => {
      const t = JSON.parse(e.data); ghi.push({ ...t, chu: e.data.length });
      if (may.im) return;
      const r = (lam[t.ham] || mac[t.ham] || (() => ({ loi: 'KHONG_CO_PLUGIN' })))(t.du_lieu, t.so);
      if (r) port1.postMessage(J({ tqd: 1, so: t.so, ...(r.loi ? { loi: r.loi } : { ket: r }) }));
    };
    cong.push(port1, port2);
    const ev = new Event('message'); ev.origin = goc; ev.ports = [port2]; w.dispatchEvent(ev);
  };
  return { M, w, ghi, may, moCua, ten: (h) => ghi.filter((g) => g.ham === h), dong: () => { go(); cong.forEach((c) => c.close()); } };
}
const noi = async (tuy) => { const d = await dung(tuy); d.moCua(); await choToi(() => d.M.trangThaiMay() === 'noi'); return d; };
const tep = (n) => new Blob([new Uint8Array(n).map((_, i) => i % 251)]);
const nhac = (id, them) => ({ id, tieu_de: 'a', noi_dung: 'b', luc: '2027-01-01T08:00', duong_dan: '/kehoach', ...them });

(async () => {
  let d = await dung();
  const M0 = d.M;
  const ngoai = await Promise.all([M0.dongBoNhacMay([nhac(1)]), M0.quyenNhacMay(), M0.xinQuyenNhacMay(() => { throw new Error('khong duoc hoi'); }), M0.moCaiDatApp('app'), M0.luuTiengNhac('a', tep(9)), M0.xoaTiengNhac()]);
  k('A1 không có cửa (web thường, App iPhone, App Android cũ): mọi hàm bỏ qua, không hỏi quyền', ngoai.every((r) => r.bo_qua === true && !r.loi) && M0.trangThaiMay() === 'khong', J(ngoai));
  for (const goc of ['https://tuquyduong.com', 'android-app://com.la', 'android-app://tuquyduong.com.la', `${APP}x`, 'null', '']) d.moCua(goc);
  d.w.dispatchEvent(Object.assign(new Event('message'), { origin: APP, ports: [] })); await cho(60);
  k('A2 cửa của người gửi lạ, hay tin không kèm cửa: không nhận, không gửi gì', M0.trangThaiMay() === 'khong' && d.ghi.length === 0, J(d.ghi)); d.dong();
  for (const goc of [APP, APP_MOI]) { d = await dung(); d.moCua(goc); k(`A3 nhận cửa của App: ${goc}`, await choToi(() => d.M.trangThaiMay() === 'noi')); d.dong(); }

  d = await dung(); d.may.im = true; const doi = []; d.M.ngheMay((x) => doi.push(x)); d.moCua(); await cho(50); d.may.im = false;
  k('B1 tin đầu bị mất: chào lại tới khi có trả lời, số mỗi lần một khác', await choToi(() => d.M.trangThaiMay() === 'noi') && d.ghi.length > 2 && new Set(d.ghi.map((g) => g.so)).size === d.ghi.length && d.ghi.every((g) => g.ham === 'thongTinKhung' && g.tqd === 1), J(d.ghi));
  k('B2 báo cho App biết từng lần đổi trạng thái', J(doi) === '["dang_noi","noi"]', J(doi)); d.dong();
  d = await dung(); d.may.im = true; d.moCua(); k('B3 không ai trả lời: chào đúng 20 lần rồi thành "mat"', await choToi(() => d.M.trangThaiMay() === 'mat') && d.ghi.length === 20, `${d.ghi.length}`);
  k('B4 đang "mat": gọi hàm trả HET_GIO, không gửi thêm', (await d.M.dongBoNhacMay([])).loi === 'HET_GIO' && d.ghi.length === 20);
  d.may.im = false; d.w.document.dispatchEvent(new Event('visibilitychange')); k('B5 trang hiện ra lại: hỏi lại, máy trả lời thì "noi"', await choToi(() => d.M.trangThaiMay() === 'noi')); d.dong();
  d = await noi(); d.may.im = true; const r6 = await d.M.dongBoNhacMay([nhac(1)]); k('B6 đang nối mà máy im: trả HET_GIO rồi tự chào lại, hết 20 lần thì "mat"', r6.loi === 'HET_GIO' && await choToi(() => d.M.trangThaiMay() === 'mat')); d.dong();
  d = await noi(); d.may.im = true; const n7b = d.ghi.length; d.M.hoiLai(); const lucDau = Date.now(); const chen = setInterval(() => d.M.hoiLai(), 40); await choToi(() => d.M.trangThaiMay() === 'mat'); clearInterval(chen);
  k('B10 hỏi chồng nhiều lần không làm chậm: vẫn chào đúng 20 lần là biết đã mất', d.M.trangThaiMay() === 'mat' && Date.now() - lucDau < 5000 && d.ghi.length - n7b === 20, `${d.ghi.length - n7b}`); d.dong();
  d = await noi(); d.w.document.visibilityState = 'hidden'; const n7 = d.ghi.length; d.w.document.dispatchEvent(new Event('visibilitychange')); await cho(40); k('B7 trang bị ẩn đi thì không hỏi', d.ghi.length === n7);
  d.w.document.visibilityState = 'visible'; d.moCua(); await choToi(() => d.M.trangThaiMay() === 'noi'); k('B8 cửa mới thay cửa cũ: lời gọi vẫn được trả lời', (await d.M.dongBoNhacMay([nhac(1), nhac(2)])).da_dat === 2); d.dong();
  k('B9 liên kết Nối lại đúng hợp đồng', M0.duongNoiLai('/kehoach?ngay=2027-01-01') === 'intent://tuquyduong.com/kehoach?ngay=2027-01-01#Intent;scheme=https;package=com.tuquyduong.app;end');

  d = await noi();
  await d.M.dongBoNhacMay([nhac(1, { am_thanh: 'tqd_tieng_a', lan: 3, thua: 'x' }), nhac(2, { am_thanh: 'tqd_tieng_a.caf', lan: 1 }), nhac(3, { am_thanh: undefined, lan: undefined })]);
  k('C1 nhắc gửi đúng trường; chuông kiểu iPhone, `lan` 1, trường lạ không gửi', J(d.ten('dongBoNhacMay')[0].du_lieu.ds) === J([{ ...nhac(1), am_thanh: 'tqd_tieng_a', lan: 3 }, nhac(2), nhac(3)]), J(d.ten('dongBoNhacMay')[0]));
  await d.M.dongBoNhacMay(Array.from({ length: 70 }, (_, i) => nhac(i + 1))); k('C2 nhiều nhất 60 nhắc, giữ các nhắc đầu', d.ten('dongBoNhacMay')[1].du_lieu.ds.length === 60 && d.ten('dongBoNhacMay')[1].du_lieu.ds[59].id === 60);
  d.M.dongBoNhacMay([nhac(1)]); await d.M.dongBoNhacMay([]); k('C3 đăng xuất ngay sau khi lưu: danh sách rỗng tới SAU CÙNG', J(d.ten('dongBoNhacMay').slice(-2).map((g) => g.du_lieu.ds.length)) === '[1,0]'); d.dong();
  d = await noi({ ham: ['thongTinKhung', 'dongBoNhacMay'] }); k('C4 App bản chưa có hàm chuông, quyền: bỏ qua, không gửi', (await d.M.luuTiengNhac('a', tep(9))).bo_qua && (await d.M.quyenNhacMay()).bo_qua && d.ten('luuTiengNhac').length === 0 && d.M.mayCo('dongBoNhacMay') && !d.M.mayCo('luuTiengNhac')); d.dong();

  let q = 'chua_cho'; d = await noi({ lam: { quyenNhacMay: () => ({ quyen: q, dung_gio: true, bi_han_che: false }) } });
  const quyen = async (web) => (await d.M.quyenNhacMay(web)).quyen;
  k('D1 chưa cho: web "default" là chưa hỏi; "denied" và cả "granted" (Chrome cũ) là phải mở Cài đặt', J([await quyen('default'), await quyen('denied'), await quyen('granted')]) === '["chua_hoi","tu_choi","tu_choi"]');
  const hoi = async () => 'granted';
  k('D2 Chrome cũ: khách bấm Cho phép mà máy vẫn chưa cho → KHÔNG báo là đã được', (await d.M.xinQuyenNhacMay(hoi)).quyen === 'tu_choi');
  q = 'cho_phep'; const rq = await d.M.xinQuyenNhacMay(hoi); k('D3 máy đã cho: báo được phép, kèm giờ chính xác và hạn chế', J(rq) === J({ quyen: 'cho_phep', dung_gio: true, bi_han_che: false }), J(rq));
  await d.M.moCaiDatApp('dung_gio'); k('D4 mở đúng mục Cài đặt', J(d.ten('moCaiDatApp')[0].du_lieu) === '{"muc":"dung_gio"}'); d.dong();

  d = await noi(); const e1 = await d.M.luuTiengNhac('t1', tep(200000)); const ds = d.ten('luuTiengNhac');
  const ghep = Buffer.concat(ds.map((g) => Buffer.from(g.du_lieu.du_lieu, 'base64')));
  k('E1 tiếng 200.000 byte: ba phần, ghép lại nguyên vẹn, mỗi tin dưới 100.000 chữ', J(e1) === '{"am_thanh":"tqd_tieng_t1","giay":6}' && J(ds.map((g) => [g.du_lieu.phan, g.du_lieu.tong_phan])) === '[[1,3],[2,3],[3,3]]' && ghep.equals(Buffer.from(await tep(200000).arrayBuffer())) && ds.every((g) => g.chu < 100000), J(e1)); d.dong();
  const luuVoi = async (f, n = 200000) => { const x = await noi({ lam: { luuTiengNhac: f } }); const r = await x.M.luuTiengNhac('t1', tep(n)); const p = x.ten('luuTiengNhac').map((g) => g.du_lieu.phan); x.dong(); return [r, J(p)]; };
  let lan = 0; const xong = (t) => (t.phan < t.tong_phan ? { nhan: t.phan } : { am_thanh: `tqd_tieng_${t.id}`, giay: 6 });
  let [r, p] = await luuVoi((t) => (t.phan === 2 && !lan++ ? { loi: 'LOI' } : xong(t))); k('E2 máy mất phần đã nhận giữa chừng: gửi lại từ phần 1 một lần', r.giay === 6 && p === '[1,2,1,2,3]', p);
  [r, p] = await luuVoi((t) => (t.phan === 2 ? { loi: 'LOI' } : xong(t))); k('E3 hỏng lần hai thì thôi, không gửi hoài', r.loi === 'LOI' && p === '[1,2,1,2]', p);
  [r, p] = await luuVoi(() => ({ loi: 'LOI' })); k('E4 bị từ chối ngay phần 1 (quá 10 tiếng): không gửi lại', r.loi === 'LOI' && p === '[1]', p);
  [r, p] = await luuVoi((t) => (t.phan === 3 ? { loi: 'KHONG_HO_TRO' } : xong(t))); k('E5 máy không đọc được âm thanh: không gửi lại', r.loi === 'KHONG_HO_TRO' && p === '[1,2,3]', p);
  [r] = await luuVoi(() => ({ am_thanh: 'tqd_tieng_khac', giay: 1 }), 9); k('E6 máy trả tên chuông khác: coi là hỏng', r.loi === 'LOI');
  let xoaGiua; d = await noi({ lam: { luuTiengNhac: (t) => { if (t.phan === 1) xoaGiua(); return xong(t); } } }); xoaGiua = () => d.M.xoaTiengNhac(); const e7 = await d.M.luuTiengNhac('t1', tep(200000)); await cho(30);
  k('E7 đăng xuất giữa lúc gửi tiếng: bỏ hẳn, không phần nào tới máy sau lệnh xoá hết', e7.loi === 'HUY' && d.ghi[d.ghi.length - 1].ham === 'xoaTiengNhac' && J(d.ghi[d.ghi.length - 1].du_lieu) === '{"tat_ca":true}', J(e7)); d.dong();
  d = await noi({ lam: { luuTiengNhac: (t) => { if (t.phan === 1) xoaGiua(); return xong(t); } } }); xoaGiua = () => d.M.xoaTiengNhac('khac'); k('E8 xoá một tiếng KHÁC thì lần lưu vẫn chạy tiếp', (await d.M.luuTiengNhac('t1', tep(200000))).giay === 6);
  const n9 = d.ghi.length, sai = [await d.M.luuTiengNhac('../a', tep(9)), await d.M.luuTiengNhac('a', tep(0)), await d.M.luuTiengNhac('a', tep(1500001)), await d.M.luuTiengNhac('a', null), await d.M.xoaTiengNhac(null), await d.M.xoaTiengNhac('../a')];
  k('E9 mã sai, tệp rỗng, quá nặng; xoá với mã rỗng KHÔNG thành xoá hết: không gửi gì', sai.every((x) => x.loi === 'LOI') && d.ghi.length === n9, J(sai)); d.dong();

  console.log(`${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.log(`  ✗ bài dừng giữa chừng: ${e.message.split('\n')[0]}`); console.log(`${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
