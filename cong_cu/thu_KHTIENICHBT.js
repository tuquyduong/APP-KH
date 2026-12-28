#!/usr/bin/env node
// THỬ KH-TIENICH-BT — sáu tiện ích trong Lịch có ba nấc Bật · Sắp ra mắt · Ẩn ngay ở /admin (chủ quán 27.12.2026 07:30).
// Phần 1 (luôn chạy): hàm thuần + danh mục. Phần 2: /admin và màn Kế hoạch thật trong Chromium, kho nội dung giả CÓ TRẠNG THÁI. Chạy: node cong_cu/thu_KHTIENICHBT.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 400) : ''}`); } };
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href).catch((e) => ({ loi: String(e && e.message) }));
const J = JSON.stringify;
const SDT = '0900000000', NAY = '2026-11-08', HOM = { d: 8, m: 11, y: 2026 };
const SAU = { theomua: 'hien.ocTheoMua', vankhan: 'hien.ocVanKhan', ngaycannho: 'hien.ocNgayNho', xeco: 'hien.ocXe', uongthuoc: 'hien.ocThuoc', chuky: 'hien.ocChuKy' };
const KE = { v: 1, viec: [{ id: 'v1', ngay: '2026-11-09', gio: '10:00', tieu: 'Việc của tôi', nhac: -60, xong: false }], leNhac: {},
  nguoi: [{ id: 'n1', loai: 'gio', ten: 'Cụ Thử', cal: 'duong', d: 15, m: 11, nam: null, nhac: -240 }], vk: { nhac: { r: true } },
  xe: [{ id: 'x1', ten: 'Xe Thử', loai: 'xm', km: 0, nhac: true, lich: [], giayTo: [{ ten: 'Bảo hiểm', ngay: '2026-11-20' }] }],
  thuoc: [{ id: 't1', ten: 'Thuốc thử', lieu: '1 viên', ghi: '', gio: ['20:00'], bd: '2026-11-01', den: '', nhac: true }], thuocXong: {},
  chuKy: { bat: true, bd: '2026-10-18', dai: 28, hanh: 5, ls: [], nhac: true } };

(async () => {
  const DM = (await nap('src/noiDung/nd/index.js')).DANH_MUC || [], ND = await nap('src/noiDung/nd.js'), QT = await nap('src/noiDung/quanTri.js');
  const KH = await nap('src/kehoach.js'), DK = await nap('src/components/dungKeHoach.js'), NM = await nap('src/nhacMay.js'), TI = await nap('src/tienIchNac.js');
  const m = (x) => DM.find((y) => y.khoa === x) || {}, dat1 = (gt) => ND.datBanNoiDung(gt ? { so_ban: 1, gia_tri: gt } : null), nac = (id, xung = 'chi') => (DK.ocNac ? DK.ocNac(id, xung) : '?');
  k('A1 đủ sáu công tắc ba nấc, mặc định Bật (như đang chạy); danh mục hợp lệ; nhãn "Sắp ra mắt" sửa được', Object.values(SAU).every((x) => m(x).loai === 'battat' && m(x).baNac === true && m(x).macDinh === true) && m('kh.sapRaMat').macDinh === 'Sắp ra mắt' && ND.kiemDanhMuc(DM).length === 0, ND.kiemDanhMuc(DM).join());
  k('A2 giá trị: true · false · "sap" đúng luật; chữ khác thì không; công tắc thường KHÔNG nhận "sap"', [true, false, 'sap'].every((x) => ND.hopLe(m('hien.ocXe'), x)) && !['an', 'mo', '', 1, null].some((x) => ND.hopLe(m('hien.ocXe'), x)) && ND.hopLe(m('hien.dq'), 'sap') === false);
  const ba = Object.entries(SAU).map(([id, x]) => { const ra = [nac(id)]; dat1({ [x]: 'sap' }); ra.push(nac(id), Object.keys(SAU).filter((y) => nac(y) !== 'mo').join()); dat1({ [x]: false }); ra.push(nac(id)); dat1({ [x]: 'lạ' }); ra.push(nac(id)); dat1(null); return ra.join('|') === `mo|sap|${id}|an|mo`; });
  k('A3 từng ô đủ ba nấc, không kéo theo ô khác; giá trị lạ → như mặc định; bản đã lưu kiểu cũ (false) vẫn là Ẩn', ba.every(Boolean), ba.join());
  dat1({ 'hien.ocNgayNho': 'sap', 'hien.ocChuKy': 'sap' });
  k('A4 Ngày lễ đi theo Ngày cần nhớ; Sắp tới luôn mở; "Sắp ra mắt" không thắng luật xưng hô (anh → vẫn ẩn Chu kỳ)', nac('ngayle') === 'sap' && nac('saptoi') === 'mo' && nac('chuky', 'anh') === 'an' && nac('chuky', 'chi') === 'sap'); dat1(null);

  // Sắp tới + nhắc: ô không mở → mất đúng phần của ô đó
  const bang = (() => { const s = { kh_kehoach: J(KE) }; globalThis.localStorage = { getItem: (x) => (x in s ? s[x] : null), setItem(x, v) { s[x] = v; }, removeItem(x) { delete s[x]; } }; return KH.docKeHoach(); })();
  const LOAI = { ngaycannho: ['nguoi', 'le'], vankhan: ['cung'], xeco: ['xe'], uongthuoc: ['thuoc'], chuky: ['chuky'] }, ID = { ngaycannho: /^ng/, vankhan: /^vk/, xeco: /^xe/, uongthuoc: /^th:/, chuky: /^ck$/ };
  const sapToi = () => new Set(KH.upList(HOM, bang, 'chi').map((e) => e.di)), nhac = () => KH.bangCoNhac(bang, HOM, 'chi').viec.map((v) => v.id), may = () => [...new Set(NM.dsNhacMay(bang, `${NAY} 09:00:00`, 'chi').map((x) => x.tieu_de))];
  const s0 = sapToi(), n0 = nhac(), m0 = may();
  const TIN = { ngaycannho: ND.nd('kh.gioTen', { ten: 'Cụ Thử' }), vankhan: ND.nd('vkd.r.ten'), xeco: 'Bảo hiểm · Xe Thử', uongthuoc: ND.nd('thuoc.nhacTieu'), chuky: ND.nd('chuky.loiNhac') };
  k('A5 mặc định: Sắp tới có đủ việc · người · lễ · cúng · xe · thuốc · chu kỳ; nhắc có đủ năm loại', ['viec', 'nguoi', 'le', 'cung', 'xe', 'thuoc', 'chuky'].every((x) => s0.has(x)) && Object.values(ID).every((r) => n0.some((x) => r.test(x))) && m0.length === 6 && Object.values(TIN).every((x) => m0.includes(x)), m0.join() + ' / ' + [...s0].join() + ' / ' + n0.join());
  for (const v of ['sap', false]) {
    const xau = Object.keys(LOAI).filter((id) => {
      dat1({ [SAU[id]]: v });
      const s = sapToi(), n = nhac(), con = [...s0].filter((x) => !LOAI[id].includes(x)), nCon = n0.filter((x) => !ID[id].test(x));
      const giu = id === 'ngaycannho' ? nCon.every((x) => n.includes(x)) : J(n) === J(nCon);
      return !(J([...s].sort()) === J(con.sort()) && giu && !n.some((x) => ID[id].test(x)) && J(may()) === J(m0.filter((x) => x !== TIN[id])) && s.has('viec'));
    });
    k(`A6 nấc ${v === 'sap' ? 'Sắp ra mắt' : 'Ẩn'}: mất đúng phần của ô đó ở Sắp tới, lời nhắc và nhắc trên iPhone; phần khác và việc của khách còn nguyên`, xau.length === 0, xau.join());
  }
  dat1(Object.fromEntries(Object.values(SAU).map((x) => [x, false])));
  const truoc = J(bang); const b2 = TI.bangDangMo ? TI.bangDangMo(bang) : bang;
  k('A7 đóng cả sáu: chỉ còn việc của khách; dữ liệu khách trên máy KHÔNG bị đụng; mở lại → như cũ', [...sapToi()].join() === 'viec' && nhac().join() === 'v1' && b2 !== bang && J(bang) === truoc && (dat1(null), J(nhac()) === J(n0) && (TI.bangDangMo || (() => 0))(bang) === bang), nhac().join());
  k('A8 iPhone: đổi nấc giữa phiên thì đặt lại nhắc (App.jsx theo dấu sáu nấc)', /dongBoNhac\(\); \}, \[dangNhap, daBiet, khung3, dauNac\(\)\]\)/.test(doc('src/App.jsx')) && (dat1({ 'hien.ocXe': 'sap' }), TI.dauNac && TI.dauNac().split(',')[3] === 'sap')); dat1(null);
  k('A9 trang /admin có đủ sáu tên ngắn; bảng sửa và trang /admin dùng chung một bảng ba nấc', J(Object.keys(QT.TIEN_ICH_BAT_TAT || {})) === J(Object.values(SAU)) && /baNac\(\)/.test(doc('src/components/QuanTriNhanh.jsx')) && /export const baNac/.test(doc('src/components/CheDoSuaBang.jsx')));

  console.log('Phần 2 — Chromium');
  let pw = null; try { pw = process.env.KHONG_TRINH_DUYET === '1' ? null : require('playwright'); } catch { /* không có */ }
  if (!pw) console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 hoặc không có Playwright');
  else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const LM = await nap('src/luuMay.js');
  // Gói cả CSS mà từng màn tự nạp (ke_hoach.css, che_do_sua.css…) — thiếu là các ca đo tràn thành vô nghĩa.
  const kq = (await require('esbuild').build({ stdin: { contents: "import './main.jsx'; import { datBanNoiDung } from './noiDung/nd.js'; window.__datBan = datBanNoiDung;", resolveDir: path.join(GOC, 'src'), loader: 'jsx' }, bundle: true, write: false, outdir: path.join(GOC, '.nhap_thu'), format: 'iife', jsx: 'automatic', logLevel: 'silent', external: ['/anh/*', '/fonts/*'], loader: { '.svg': 'dataurl', '.webp': 'dataurl', '.png': 'dataurl', '.woff2': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' } })).outputFiles;
  const app = kq.find((f) => f.path.endsWith('.js')).text, css = kq.find((f) => f.path.endsWith('.css')).text;
  const LOAI_TEP = { svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2' };
  const HTML = doc('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${css}</style></head>`);
  const b = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const khoMoi = () => ({ ban: [{ so_ban: 4, gia_tri: { 'hien.ocXe': false } }], nhap: {}, loi: null, goi: [] });
  const mo = async (K, { rong = 390, duong = '/admin', xung = 'chi', ua } = {}) => {
    const quanTri = duong.startsWith('/admin'), quyen = ['nd_xem', 'nd_sua', 'nd_cap_nhat', 'nd_xuat_nhap'];
    const ctx = await b.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', ...(ua ? { userAgent: ua } : {}) });
    await ctx.addInitScript(({ q, vet, sdt, ke, coVe }) => { if (sessionStorage.getItem('gieo')) return; sessionStorage.setItem('gieo', '1'); sessionStorage.setItem('kh_da_xem_man_dau', '1'); localStorage.setItem('kh_token', 'tok-' + sdt); localStorage.setItem('kh_chu', vet); localStorage.setItem('kh_kehoach', ke); if (coVe) sessionStorage.setItem('nd_ve', JSON.stringify({ ve: 'v', het_han: '2099-01-01T00:00:00', quyen: q, nguoi: { ten_dang_nhap: 'chuquan', ten_hien: 'Chủ quán' } })); }, { q: quyen, vet: LM.dauVet(SDT), sdt: SDT, ke: J(KE), coVe: quanTri });
    await ctx.route('http://kh.test/**', (r) => {
      const q = r.request(), u = new URL(q.url()), p = u.pathname, pt = q.method(), j = (o, status = 200) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: app });
      if (p.startsWith('/api/nd/')) {
        const d = p.slice(7), chay = K.ban[K.ban.length - 1]; if (pt !== 'GET') K.goi.push(`${pt} ${d}`);
        if (pt !== 'GET' && K.loi) { const l = K.loi; K.loi = null; if (l.code === 'CO_BAN_MOI_HON') K.ban.push({ so_ban: chay.so_ban + 1, gia_tri: { ...chay.gia_tri, 'hien.dq': false } }); return j({ error: l.error, code: l.code }, l.status); }
        if (d === '/ban-dang-chay') return Number(u.searchParams.get('co')) === chay.so_ban ? j({ success: true, khong_doi: true, so_ban: chay.so_ban }) : j({ success: true, ...chay });
        if (d === '/hen') return j({ success: true, data: [] }); // KH-HEN-1
        if (d === '/nhap' && pt === 'GET' && K.hongDoc) return j({ error: 'Máy chủ bận', code: 'LOI_MAY_CHU' }, 500);
        if (d === '/nhap' && pt === 'GET') return j({ success: true, so_ban: chay.so_ban, nhap: Object.values(K.nhap) });
        if (d === '/nhap') { const t = q.postDataJSON(); K.nhap[t.khoa] = { khoa: t.khoa, gia_tri: t.gia_tri, nguoi: 'chuquan', luc: `2026-12-26T20:3${K.goi.length % 10}:00`, ban_goc: t.ban_goc }; return j({ success: true }); }
        if (pt === 'DELETE') { const x = decodeURIComponent(d.slice(6)); const co = x in K.nhap; delete K.nhap[x]; return co ? j({ success: true }) : j({ error: 'Không tìm thấy', code: 'KHONG_TIM_THAY' }, 404); }
        if (d === '/cap-nhat') { const t = q.postDataJSON(); if (t.ban_goc !== chay.so_ban) return j({ error: 'cũ', code: 'CO_BAN_MOI_HON' }, 409); K.ban.push({ so_ban: chay.so_ban + 1, gia_tri: { ...chay.gia_tri, ...Object.fromEntries(Object.values(K.nhap).map((x) => [x.khoa, x.gia_tri])) } }); K.nhap = {}; return j({ success: true, so_ban: chay.so_ban + 1 }); }
      }
      if (p === '/api/kh/toi') return j({ khach: { sdt: SDT, ten: 'Khách Thử', xung_ho: xung, ngay_tao: '2026-01-01 00:00:00', qr: 'TQD-THU', dia_chi: '', ngay_sinh: null, so_du_vi: 0, hang: null } });
      if (p === '/api/kh/gio-hoat-dong') return j({ success: true, bay_gio: `${NAY}T09:00:00`, dang_mo: true, nhan_don: true, hom_nay: { mo: '08:00', dong: '22:00' }, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] });
      if (p.startsWith('/api/kh/voucher')) return j({ ma_khach_moi: [], data: [] });
      if (p.startsWith('/api/kh')) return j({ success: true, data: [], tong: 0 });
      const tepAnh = path.join(GOC, 'public', p), duoi = p.split('.').pop();
      if (LOAI_TEP[duoi] && fs.existsSync(tepAnh)) return r.fulfill({ contentType: LOAI_TEP[duoi], body: fs.readFileSync(tepAnh) });
      return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
    });
    const t = await ctx.newPage(), loi = []; t.on('pageerror', (e) => loi.push(e.message)); t.setDefaultTimeout(5000);
    await t.goto('http://kh.test' + duong); await t.locator(quanTri ? '#qt-hay-dung' : '.phone').waitFor().catch(() => {});
    return { t, ctx, loi };
  };
  const doi = async (t, f) => { for (let i = 0; i < 60; i++) { if (await f().catch(() => false)) return true; await t.waitForTimeout(50); } return false; };
  const ct = (t, x) => t.locator(`[data-cong-tac="${x}"]`).first(), chu = (t, s) => t.locator(s).first().textContent().catch(() => '');
  const bam = (t, x, i) => ct(t, x).locator('button').nth(i).click({ timeout: 2000 }).catch(() => {}); // 0 = Bật, 1 = Sắp ra mắt, 2 = Ẩn
  const dang = (t, x) => ct(t, x).locator('button[aria-checked="true"]').textContent().catch(() => '');
  const anh = async (t, ten) => { if (process.env.LUU_ANH) await t.screenshot({ path: path.join(process.env.LUU_ANH, ten + '.png') }); };
  const luoi = (t) => t.evaluate(() => [...document.querySelectorAll('#toolGrid .tl')].map((e) => `${e.querySelector('b').textContent}${e.classList.contains('sap') ? '*' : ''}`).join());
  const tran = (t) => t.evaluate(() => document.documentElement.scrollWidth > window.innerWidth || [...document.querySelectorAll('.qn-hang')].some((e) => e.scrollWidth > e.clientWidth + 1));
  try {
    const K = khoMoi(), { t, ctx, loi } = await mo(K);
    k('B1 /admin có nhóm "Tiện ích trong Lịch" đủ sáu dòng, mỗi dòng ba nút Bật · Sắp ra mắt · Ẩn; bản cũ lưu false → Xe cộ đang Ẩn', (await t.locator('#qt-tien-ich [data-cong-tac]').count()) === 6 && (await t.locator('#qt-tien-ich button').allTextContents()).join('|') === Array(6).fill('Bật|Sắp ra mắt|Ẩn').join('|') && (await dang(t, 'hien.ocXe')) === 'Ẩn' && (await dang(t, 'hien.ocVanKhan')) === 'Bật');
    await t.locator('#qt-tien-ich').scrollIntoViewIfNeeded().catch(() => {}); await anh(t, 'admin_tien_ich_390');
    await bam(t, 'hien.ocXe', 1);
    k('B2 chọn Sắp ra mắt → nháp đúng giá trị, khối chờ đăng ghi "Ẩn" → "Sắp ra mắt"; khách chưa đổi', await doi(t, async () => (await dang(t, 'hien.ocXe')) === 'Sắp ra mắt') && (K.nhap['hien.ocXe'] || {}).gia_tri === 'sap' && /Xe cộẨnSắp ra mắt/.test(await chu(t, '[data-cho="hien.ocXe"]')) && K.ban.length === 1, await chu(t, '#qt-cho'));
    await bam(t, 'hien.ocXe', 2);
    k('B3 chọn lại đúng nấc đang chạy → bỏ nháp', await doi(t, async () => !K.nhap['hien.ocXe'] && (await t.locator('[data-cho]').count()) === 0));
    await bam(t, 'hien.ocXe', 1); await doi(t, async () => !!K.nhap['hien.ocXe']); await bam(t, 'hien.ocVanKhan', 2); await doi(t, async () => !!K.nhap['hien.ocVanKhan'] && (await t.locator('#qt-cho .cs-pub').isEnabled()));
    await t.click('#qt-cho .cs-pub').catch(() => {});
    k('B4 Đăng cho khách → bản 5 có đúng hai nấc mới', await doi(t, async () => K.ban.length === 2) && K.ban[1].gia_tri['hien.ocXe'] === 'sap' && K.ban[1].gia_tri['hien.ocVanKhan'] === false);
    k('B5 không lỗi trang', loi.length === 0, loi.join(' | ')); await ctx.close();
    for (const rong of [320, 360, 768]) { const x = await mo(khoMoi(), { rong }); k(`B6 /admin rộng ${rong}: không tràn ngang`, !(await tran(x.t)) && (await x.t.locator('#qt-tien-ich').count()) === 1); await x.t.locator('#qt-tien-ich').scrollIntoViewIfNeeded().catch(() => {}); await anh(x.t, `admin_tien_ich_${rong}`); await x.ctx.close(); }

    const kx = await mo(K, { duong: '/kehoach' }), s = kx.t;
    await s.waitForSelector('#toolGrid .tl'); await doi(s, async () => (await luoi(s)).includes('*'));
    k('B7 khách: Văn khấn mất ô, Xe cộ là ô mờ "Sắp ra mắt", bốn ô kia như cũ', (await luoi(s)) === 'Theo mùa,Ngày cần nhớ,Xe cộ*,Uống thuốc,Chu kỳ' && (await chu(s, '.tl.sap small')) === 'Sắp ra mắt', await luoi(s));
    await anh(s, 'khach_ke_hoach_390');
    await s.locator('.tl.sap').click().catch(() => {}); await s.waitForTimeout(200);
    k('B8 bấm ô mờ: không đi đâu, không phải nút (không nhận phím Tab)', new URL(s.url()).pathname === '/kehoach' && (await s.locator('.tl.sap').getAttribute('tabindex')) === null && (await s.locator('.tl.sap').getAttribute('role')) === null);
    await s.goto('http://kh.test/kehoach/saptoi'); await s.waitForSelector('#toolBody .tl-row').catch(() => {}); const st = await chu(s, '#toolBody');
    k('B9 màn Sắp tới: còn việc, giỗ, thuốc; không còn dòng của xe (Sắp ra mắt)', /Việc của tôi/.test(st) && /Cụ Thử/.test(st) && !/Xe Thử/.test(st), st);
    for (const d of ['xeco', 'vankhan', 'vankhan/r']) { await s.goto(`http://kh.test/kehoach/${d}`); k(`B10 mở thẳng /kehoach/${d} → về /kehoach`, await doi(s, async () => new URL(s.url()).pathname === '/kehoach' && (await s.locator('#toolGrid .tl').count()) === 5)); }
    await s.goto('http://kh.test/kehoach/ngaycannho'); await s.waitForSelector('#toolBody .tl-row').catch(() => {});
    k('B11 Ngày cần nhớ vẫn mở; dòng giỗ không còn nút sang Văn khấn (đang ẩn)', /Cụ Thử/.test(await chu(s, '#toolBody')) && (await s.locator('[data-nd="ngt.vkGio"]').count()) === 0);
    await s.evaluate(() => window.__datBan({ so_ban: 9, gia_tri: {} }));
    const coVk = await doi(s, async () => (await s.locator('[data-nd="ngt.vkGio"]').count()) === 1);
    await s.evaluate(() => { history.pushState({ kh: 1 }, '', '/kehoach/xeco'); window.dispatchEvent(new PopStateEvent('popstate')); });
    k('B12 bật lại hết → nút Văn khấn có lại; mở Xe cộ thấy nguyên xe khách đã ghi', coVk && await doi(s, async () => /Xe Thử/.test(await chu(s, '#tool'))));
    await s.evaluate(() => { history.pushState({ kh: 2 }, '', '/kehoach/ngaycannho'); window.dispatchEvent(new PopStateEvent('popstate')); }); await s.waitForSelector('#toolBody .tl-row').catch(() => {});
    await s.evaluate(() => window.__datBan({ so_ban: 10, gia_tri: { 'hien.ocNgayNho': 'sap' } }));
    k('B13 đang đứng trong màn mà quán chuyển sang Sắp ra mắt → về /kehoach', await doi(s, async () => new URL(s.url()).pathname === '/kehoach'));
    await s.evaluate((x) => window.__datBan({ so_ban: 11, gia_tri: Object.fromEntries(x.map((y) => [y, false])) }), Object.values(SAU));
    k('B14 ẩn cả sáu: hết ô, hết tiêu đề "Tiện ích", lịch và Sắp tới vẫn chạy', await doi(s, async () => (await s.locator('#toolGrid .tl').count()) === 0) && (await s.locator('[data-nd="kh.tienIch"]').count()) === 0 && /Việc của tôi/.test(await chu(s, '.up-strip')) && (await s.locator('.cal-grid').count()) === 1);
    // GHI trong lúc cả sáu ô đang ẩn (soát v1: thử hàm thuần không đủ) → so TOÀN BỘ dữ liệu trên máy
    const KHx = await nap('src/kehoach.js'), docMay = async () => { const o = await s.evaluate(() => localStorage.getItem('kh_kehoach')); globalThis.localStorage = { getItem: () => o, setItem() {}, removeItem() {} }; return KHx.docKeHoach(); };
    const cu = await docMay(); await s.evaluate(() => { history.pushState({ kh: 3 }, '', '/kehoach/saptoi'); window.dispatchEvent(new PopStateEvent('popstate')); });
    await s.locator('#toolBody .tl-row', { hasText: 'Việc của tôi' }).click().catch(() => {}); await s.locator('#calAgenda [role=button], #calAgenda [role=checkbox]').first().click().catch(() => {});
    await doi(s, async () => J((await docMay()).viec) !== J(cu.viec)); const sau = await docMay();
    k('B18 khách đánh dấu một việc khi cả sáu ô đang ẩn → chỉ việc đó đổi; xe, thuốc, chu kỳ, người thân, văn khấn trên máy còn nguyên', Object.keys(cu).filter((x) => J(cu[x]) !== J(sau[x])).join() === 'viec' && sau.xe.length === 1 && sau.thuoc.length === 1 && sau.nguoi.length === 1 && sau.chuKy.bat === true, Object.keys(cu).filter((x) => J(cu[x]) !== J(sau[x])).join());
    await s.evaluate(() => { const o = JSON.parse(localStorage.getItem('kh_kehoach')); o.nguoi = []; localStorage.setItem('kh_kehoach', JSON.stringify(o)); });
    for (const [gt, co] of [[true, true], ['sap', false]]) { K.ban.push({ so_ban: K.ban.length + 20, gia_tri: { 'hien.ocXe': 'sap', 'hien.ocNgayNho': gt } }); await s.goto('http://kh.test/kehoach'); await doi(s, async () => (await s.evaluate(() => JSON.parse(localStorage.getItem('kh_nd_ban')).so_ban)) === K.ban[K.ban.length - 1].so_ban); await s.goto('http://kh.test/kehoach/vankhan'); await s.waitForSelector('#toolBody .tl-row').catch(() => {}); k(`B19 Văn khấn, chưa có ngày giỗ, Ngày cần nhớ ${co ? 'Bật → có' : 'Sắp ra mắt → KHÔNG'} lời chỉ sang Ngày cần nhớ`, await doi(s, async () => (await s.locator('#toolBody .tl-row').count()) > 3 && /Ngày cần nhớ/.test(await chu(s, '#toolBody')) === co)); }
    K.ban.length = 2;
    k('B15 không lỗi trang', kx.loi.length === 0, kx.loi.join(' | ')); await kx.ctx.close();
    for (const rong of [320, 360, 430, 768, 1280]) { const y = await mo(K, { duong: '/kehoach', rong }); await y.t.waitForSelector('.tl.sap'); const v = await y.t.evaluate(() => { const e = document.querySelector('.tl.sap small'); if (getComputedStyle(document.querySelector('.tl-g')).display !== 'grid') return { cat: true, tran: 'thiếu CSS' }; return { cat: e.scrollWidth > e.clientWidth, tran: document.documentElement.scrollWidth > innerWidth }; }); k(`B16 màn Kế hoạch rộng ${rong}: không tràn, nhãn không bị cắt`, !v.cat && !v.tran, J(v)); await anh(y.t, `khach_ke_hoach_${rong}`); await y.ctx.close(); }
    { const y = await mo(K, { duong: '/kehoach', xung: 'anh' }); await y.t.waitForSelector('.tl.sap'); k('B17 khách xưng "anh": Chu kỳ vẫn ẩn', (await luoi(y.t)) === 'Theo mùa,Ngày cần nhớ,Xe cộ*,Uống thuốc', await luoi(y.t)); await y.ctx.close(); }
    // Chế độ sửa: bảng sửa cũng ba nấc; vào được tiện ích chưa mở để soạn chữ
    { const y = await mo(K), c = y.t; await c.evaluate(() => { sessionStorage.setItem('nd_sua', '1'); }); await c.goto('http://kh.test/kehoach/xeco'); await c.waitForSelector('#tool').catch(() => {}); await c.waitForTimeout(400);
      k('B20 đang ở Chế độ sửa: vào được Xe cộ dù đang "Sắp ra mắt" (khách thì không — B10)', new URL(c.url()).pathname === '/kehoach/xeco' && /Xe cộ/.test(await chu(c, '.topbar h1')));
      await c.locator('button', { hasText: 'Chữ của màn này' }).first().click().catch(() => {}); await c.locator('button, [role=button]', { hasText: 'ô Xe cộ ở lưới' }).first().click().catch(() => {}); const ds = c.locator('.cs-chon.ba button');
      await ds.first().waitFor().catch(() => {}); // bảng mở sau khi đọc lại nháp — allTextContents không tự chờ
      const chuNut = (await ds.allTextContents()).join('|'), dg = await c.locator('.cs-chon.ba button.on').textContent().catch(() => ''); await ds.nth(0).click().catch(() => {});
      const doiDuoc = await c.locator('.cs-chon.ba button.on').textContent().catch(() => ''); await c.locator('.cs-next', { hasText: 'Lưu' }).first().click().catch(() => {});
      k('B21 bảng sửa có ba nút, đúng nấc đang chạy; chọn Bật rồi Lưu → nháp true', chuNut === 'Bật|Sắp ra mắt|Ẩn' && dg === 'Sắp ra mắt' && doiDuoc === 'Bật' && await doi(c, async () => (K.nhap['hien.ocXe'] || {}).gia_tri === true), [chuNut, dg, doiDuoc, J(K.nhap)].join(' / '));
      k('B22 không lỗi trang', y.loi.length === 0, y.loi.join(' | ')); await y.ctx.close(); }
  } finally { await b.close(); }
}
