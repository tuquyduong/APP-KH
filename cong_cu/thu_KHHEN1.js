#!/usr/bin/env node
// THỬ KH-HEN-1 — hẹn giờ đăng nội dung ở /admin (hợp đồng /api/nd v2, ND-HEN-1). Điều quan trọng nhất: đăng việc khác KHÔNG làm lộ nội dung đang chờ lịch, và không mất nháp nào.
// Phần 1 (luôn chạy): khoNoiDung + kho giả làm đúng luật v2. Phần 2: /admin và bảng Xem lại thật trong Chromium. Chạy: node cong_cu/thu_KHHEN1.js → "n đạt · m hỏng".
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
const SDT = '0900000000', NAY = '2026-12-27';

/** Kho nội dung giả theo hợp đồng v2: đăng = bản đang chạy + MỌI nháp; `luc` = chụp giá trị mọi nháp, nháp giữ nguyên; tới giờ gộp vào bản đang chạy lúc đó. `hong(pt, duong)` → lỗi mạng cho lần gọi đó. */
function khoGia() {
  const K = { ban: [{ so_ban: 4, gia_tri: {} }], nhap: {}, hen: [], goi: [], hong: () => false, bay: `${NAY}T20:00:00`, dem: 0, quyen: ['nd_xem', 'nd_sua', 'nd_cap_nhat'] };
  const chay = () => K.ban[K.ban.length - 1], ok = (o) => ({ st: 200, o: { success: true, ...o } }), loi = (st, code, error = code) => ({ st, o: { error, code } });
  const taoBan = (gt) => { K.ban.push({ so_ban: chay().so_ban + 1, gia_tri: { ...chay().gia_tri, ...gt } }); return chay().so_ban; };
  const chup = () => Object.fromEntries(Object.values(K.nhap).map((x) => [x.khoa, x.gia_tri]));
  K.toiGio = (id) => { const h = K.hen.find((x) => x.id === id); taoBan(h.gt); for (const x of Object.keys(h.gt)) if (K.nhap[x] && J(K.nhap[x].gia_tri) === J(h.gt[x])) delete K.nhap[x]; K.hen = K.hen.filter((x) => x !== h); };
  K.tra = (pt, d, tv, than) => {
    if (pt !== 'GET') K.goi.push(`${pt} ${d}${than && than.luc !== undefined ? ' luc=' + than.luc : ''}`);
    if (K.truoc) K.truoc(pt, d);
    if (K.ban409 && K.ban409(pt, d)) return loi(409, 'KHO_BAN', 'Máy chủ đang bận');
    if (K.hong(pt, d)) return loi(500, 'LOI_MAY_CHU', 'Máy chủ bận');
    const can = pt === 'GET' ? 'nd_xem' : /^\/(cap-nhat|hen)/.test(d) ? 'nd_cap_nhat' : 'nd_sua';
    if (d !== '/ban-dang-chay' && !K.quyen.includes(can)) return loi(403, 'KHONG_CO_QUYEN', 'Tài khoản không có quyền này');
    if (d === '/ban-dang-chay') return Number(tv.get('co')) === chay().so_ban ? ok({ khong_doi: true, so_ban: chay().so_ban }) : ok(chay());
    if (d === '/nhap' && pt === 'GET') return ok({ so_ban: chay().so_ban, nhap: Object.values(K.nhap) });
    if (d === '/nhap') { K.dem++; K.nhap[than.khoa] = { khoa: than.khoa, gia_tri: than.gia_tri, nguoi: 'chuquan', luc: `${NAY}T19:${String(K.dem % 60).padStart(2, '0')}:00`, ban_goc: than.ban_goc }; return ok({ khoa: than.khoa }); }
    if (d.startsWith('/nhap/')) { const x = decodeURIComponent(d.slice(6)); if (!K.nhap[x]) return loi(404, 'KHONG_TIM_THAY'); delete K.nhap[x]; return ok({ khoa: x }); }
    if (d === '/hen') return ok({ data: [...K.hen.filter((h) => h.trang_thai === 'cho').sort((a, b) => a.luc.localeCompare(b.luc)), ...K.hen.filter((h) => h.trang_thai === 'loi')].map(({ gt, ...h }) => h) });
    if (d.startsWith('/hen/')) { const h = K.hen.find((x) => String(x.id) === d.slice(5) && x.trang_thai === 'cho'); if (!h) return loi(404, 'KHONG_TIM_THAY', 'Không tìm thấy lịch'); K.hen = K.hen.filter((x) => x !== h); return ok({ id: h.id }); }
    if (d === '/cap-nhat') {
      if ('luc' in than && (typeof than.luc !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(than.luc) || than.luc <= K.bay)) return loi(400, 'GIO_HEN_SAI', 'Giờ hẹn phải sau bây giờ');
      if (than.ban_goc !== chay().so_ban) return loi(409, 'CO_BAN_MOI_HON');
      if (!Object.keys(K.nhap).length) return loi(400, 'KHONG_CO_NHAP');
      K.ghiChu = than.ghi_chu || '';
      if ('luc' in than) {
        const gt = chup(), h = { id: ++K.dem + 100, luc: than.luc, nguoi: 'chuquan', so_muc: Object.keys(gt).length, khoa: Object.keys(gt), ghi_chu: than.ghi_chu || '', trang_thai: 'cho', ly_do: null, gt };
        K.hen.push(h); return ok({ hen: { id: h.id, luc: h.luc, so_muc: h.so_muc } });
      }
      const so = taoBan(chup()), n = Object.keys(K.nhap).length; K.nhap = {}; return ok({ so_ban: so, tu_ban: null, so_khoa: n });
    }
    return loi(404, 'KHONG_TIM_THAY');
  };
  return K;
}

(async () => {
  const kho = {}; const S = () => ({ getItem: (x) => (x in kho ? kho[x] : null), setItem(x, v) { kho[x] = v; }, removeItem(x) { delete kho[x]; } });
  globalThis.localStorage = S(); globalThis.sessionStorage = S();
  let K = khoGia();
  globalThis.fetch = async (u, o = {}) => { const x = new URL(u, 'http://kh.test'), r = K.tra(o.method || 'GET', x.pathname.replace('/api/nd', ''), x.searchParams, o.body ? JSON.parse(o.body) : null); return { ok: r.st < 400, status: r.st, headers: { get: () => null }, json: async () => r.o, text: async () => J(r.o) }; };
  const KN = await nap('src/noiDung/khoNoiDung.js'), DND = doc('src/components/DangNoiDung.jsx');
  KN.luuVe && KN.luuVe({ ve: 'v', quyen: ['nd_xem', 'nd_sua', 'nd_cap_nhat'], nguoi: {} });
  const co = typeof KN.dangNoiDung === 'function';
  const dat1 = async (o) => { K = khoGia(); for (const [x, v] of Object.entries(o)) await KN.luuNhap(x, v, 4); K.goi = []; };
  const thu = async (ten, f) => { try { const r = co ? await f() : [false, 'chưa có dangNoiDung']; k(ten, ...(Array.isArray(r) ? r : [r])); } catch (e) { k(ten, false, e && e.message); } };
  const HEN = `${NAY}T23:00:00`.replace('27', '30');

  await thu('A1 đăng ngay KHÔNG gửi trường luc; hẹn gửi đúng dạng, chưa tạo bản, nháp còn nguyên', async () => {
    await dat1({ a: 1 }); const h = await KN.dangNoiDung({ soBan: 4, luc: HEN }); const saoHen = K.ban.length === 1 && K.nhap.a && h.hen.so_muc === 1 && K.goi.join() === `POST /cap-nhat luc=${HEN}`;
    K.goi = []; const r = await KN.dangNoiDung({ soBan: 4 }); return saoHen && r.so_ban === 5 && K.goi.join() === 'POST /cap-nhat' && r.mat === 0;
  });
  await thu('A2 để riêng nháp đã hẹn: khách chỉ thấy phần kia; nháp đã hẹn lưu trả đúng giá trị; tới giờ lịch vẫn đăng', async () => {
    await dat1({ tet: 'Chúc Tết' }); await KN.dangNoiDung({ soBan: 4, luc: HEN }); await KN.luuNhap('gio', '8h', 4);
    const r = await KN.dangNoiDung({ soBan: 4, giu: [K.nhap.tet] }); const ban5 = J(K.ban[1].gia_tri) === '{"gio":"8h"}' && r.so_ban === 5 && Object.keys(K.nhap).join() === 'tet' && K.nhap.tet.gia_tri === 'Chúc Tết' && K.nhap.tet.ban_goc === 5;
    K.toiGio(K.hen[0].id); return [ban5 && J(K.ban[2].gia_tri) === '{"gio":"8h","tet":"Chúc Tết"}' && !K.nhap.tet, J(K.ban)];
  });
  await thu('A3 nháp đã sửa tiếp sau khi hẹn: giữ bản SỬA, không về bản trong lịch', async () => { await dat1({ tet: 'cũ' }); await KN.dangNoiDung({ soBan: 4, luc: HEN }); await KN.luuNhap('tet', 'mới', 4); await KN.luuNhap('b', 1, 4); await KN.dangNoiDung({ soBan: 4, giu: [K.nhap.tet] }); return K.nhap.tet.gia_tri === 'mới' && K.hen[0].gt.tet === 'cũ'; });
  await thu('A4 đăng lỗi (409 / máy chủ hỏng) → nháp để riêng vẫn được trả lại, lỗi ném ra ngoài', async () => { await dat1({ a: 1, b: 2 }); let ma = ''; try { await KN.dangNoiDung({ soBan: 3, giu: [K.nhap.a] }); } catch (e) { ma = e.code; } return [ma === 'CO_BAN_MOI_HON' && K.ban.length === 1 && K.nhap.a.gia_tri === 1 && K.nhap.b.gia_tri === 2, ma + J(K.nhap)]; });
  await thu('A5 không bỏ tạm được (mạng hỏng giữa chừng) → KHÔNG đăng gì, những nháp đã bỏ được trả lại', async () => { await dat1({ a: 1, b: 2, c: 3 }); K.hong = (pt, d) => pt === 'DELETE' && d === '/nhap/b'; let nem = false; try { await KN.dangNoiDung({ soBan: 4, giu: [K.nhap.a, K.nhap.b] }); } catch { nem = true; } return nem && K.ban.length === 1 && Object.keys(K.nhap).sort().join() === 'a,b,c' && K.nhap.a.gia_tri === 1; });
  await thu('A6 trả lại hỏng một lần → tự thử lại; hỏng cả hai → báo số nháp chưa trả được', async () => { await dat1({ a: 1, c: 3 }); let lan = 0; K.hong = (pt, d) => pt === 'PUT' && ++lan === 1; const r1 = await KN.dangNoiDung({ soBan: 4, giu: [K.nhap.a] }); const mot = r1.mat === 0 && K.nhap.a.gia_tri === 1; await dat1({ a: 1, c: 3 }); const na = K.nhap.a; K.hong = (pt) => pt === 'PUT'; const r2 = await KN.dangNoiDung({ soBan: 4, giu: [na] }); return mot && r2.mat === 1 && r2.so_ban === 5; });
  await thu('A7 máy chủ hỏng liền: đăng hỏng và cả hai lần lưu trả hỏng → lỗi nói còn 1 nháp chưa trả, máy này cất giữ; lần đọc nháp sau tự lấy lại đúng giá trị', async () => {
    await dat1({ a: 1, c: 3 }); K.hong = (pt) => pt === 'POST' || pt === 'PUT'; let e = {}; try { await KN.dangNoiDung({ soBan: 4, giu: [K.nhap.a] }); } catch (x) { e = x; }
    const bao = e.mat === 1 && e.giuMay === true && !K.nhap.a; K.hong = () => false; const [d, d2] = await Promise.all([KN.layNhap(), KN.layNhap()]);
    return [bao && d.daTra === 1 && d.nhap.length === 2 && d2.nhap.length === 2 && K.nhap.a.gia_tri === 1 && !('nd_giu' in kho), J([e.mat, d, kho])];
  });
  await thu('A8 đóng trang giữa chừng (đã bỏ, chưa trả): 60 giây đầu chưa đụng (tab kia có thể đang đăng), sau đó tự lấy lại', async () => {
    await dat1({ c: 3 }); const cat = (luc) => { kho.nd_giu = J([{ khoa: 'a', gia_tri: 1, luc }]); };
    cat(Date.now()); const d0 = await KN.layNhap(); const cho = !K.nhap.a && 'nd_giu' in kho && d0.conLai === 1; cat(Date.now() - 61000); const d = await KN.layNhap(); return cho && d.daTra === 1 && K.nhap.a.gia_tri === 1 && !('nd_giu' in kho);
  });
  await thu('A9 chỗ ấy đã có người lưu nháp mới → giữ bản của họ, không đè', async () => { await dat1({ a: 'mới' }); kho.nd_giu = J([{ khoa: 'a', gia_tri: 'cũ', luc: 0 }]); const d = await KN.layNhap(); return K.nhap.a.gia_tri === 'mới' && !d.daTra && !('nd_giu' in kho); });
  await thu('A10 lệnh bỏ tạm mất câu trả lời (máy chủ đã bỏ, mạng đứt) → vẫn lưu trả; không đăng gì', async () => { await dat1({ a: 1, c: 3 }); K.truoc = (pt, d) => { if (pt === 'DELETE') { delete K.nhap[d.slice(6)]; K.hong = () => { K.hong = () => false; return true; }; } }; let nem = false; try { await KN.dangNoiDung({ soBan: 4, giu: [K.nhap.a] }); } catch { nem = true; } return nem && K.ban.length === 1 && K.nhap.a.gia_tri === 1 && !('nd_giu' in kho); });
  await thu('A11 kho trên máy bị chặn → không vỡ, báo mất mà KHÔNG hứa "máy đang cất giữ"', async () => { await dat1({ a: 1, c: 3 }); const cu = globalThis.localStorage; globalThis.localStorage = { getItem() { throw new Error('chặn'); }, setItem() { throw new Error('chặn'); }, removeItem() { throw new Error('chặn'); } }; K.hong = (pt) => pt === 'PUT'; const r = await KN.dangNoiDung({ soBan: 4, giu: [K.nhap.a] }); globalThis.localStorage = cu; return r.mat === 1 && r.giuMay === false; });
  await thu('A12 máy chủ bận (409 KHO_BAN) cả khi đọc lại → nháp vẫn cất trên máy, báo còn 1; hết bận thì lấy lại', async () => {
    await dat1({ a: 1, c: 3 }); const na = K.nhap.a; K.ban409 = (pt) => pt === 'PUT'; const r = await KN.dangNoiDung({ soBan: 4, giu: [na] }); const d = await KN.layNhap(); const con = r.mat === 1 && r.giuMay && d.conLai === 1 && !d.daTra && 'nd_giu' in kho;
    K.ban409 = null; const d2 = await KN.layNhap(); return [con && d2.daTra === 1 && K.nhap.a.gia_tri === 1 && !('nd_giu' in kho), J([r, d.conLai, kho.nd_giu])];
  });
  await thu('A13 giá trị sai luật (400) → thôi cất, không thử mãi; không có quyền Sửa → không đụng tới phần cất', async () => {
    await dat1({ c: 3 }); kho.nd_giu = J([{ khoa: 'a', gia_tri: 1, luc: 0 }]); K.ban409 = null; const cu = K.tra; K.tra = (pt, ...x) => (pt === 'PUT' ? { st: 400, o: { error: 'sai', code: 'GIA_TRI_KHONG_HOP_LE' } } : cu(pt, ...x)); await KN.layNhap(); const bo = !('nd_giu' in kho); K.tra = cu;
    kho.nd_giu = J([{ khoa: 'a', gia_tri: 1, luc: 0 }]); KN.luuVe({ ve: 'v', quyen: ['nd_xem', 'nd_cap_nhat'], nguoi: {} }); const n = K.goi.length; await KN.layNhap(); const yen = 'nd_giu' in kho && K.goi.length === n; KN.luuVe({ ve: 'v', quyen: ['nd_xem', 'nd_sua', 'nd_cap_nhat'], nguoi: {} }); delete kho.nd_giu; return bo && yen;
  });
  await thu('A14 hai tab: tab này đăng xong KHÔNG đụng nháp tab kia đang cất; hạn chờ được làm mới ở mỗi lệnh', async () => {
    await dat1({ a: 1, b: 2, c: 3 }); const T = Date.now(); kho.nd_giu = J([{ khoa: 'z', gia_tri: 9, luc: T }]); const moc = []; K.truoc = () => moc.push(JSON.parse(kho.nd_giu || '[]').filter((x) => x.khoa !== 'z').map((x) => x.luc)[0]); const cuNow = Date.now; let g = T; Date.now = () => (g += 40000);
    try { await KN.dangNoiDung({ soBan: 4, giu: [K.nhap.a, K.nhap.b] }); } finally { Date.now = cuNow; } const z = JSON.parse(kho.nd_giu); delete kho.nd_giu; return [z.length === 1 && z[0].khoa === 'z' && z[0].luc === T && moc[0] < moc[1] && moc[1] < moc[2], J([z, moc])];
  });
  k('B1 cả hai chỗ đăng (trang /admin, bảng Xem lại) dùng CHUNG DangNoiDung; không chỗ nào còn gọi thẳng cap-nhat', ['QuanTriNhanh', 'CheDoSua'].every((f) => { const d = doc(`src/components/${f}.jsx`); return /<DangNoiDung /.test(d) && /dangNoiDung\(\{/.test(d) && !/\bcapNhat\(/.test(d); }) && /layHen\(\)/.test(DND) && /await taiLai\(\)/.test(DND));
  k('B2 hợp đồng v2 trong kho: có GET /hen, DELETE /hen/:id, GIO_HEN_SAI', /"phien_ban": 2/.test(doc('thiet_ke/HOP_DONG_API_ND.md')) && /DELETE \/hen\/:id/.test(doc('thiet_ke/HOP_DONG_API_ND.md')) && /GIO_HEN_SAI/.test(doc('thiet_ke/HOP_DONG_API_ND.md')));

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
  const khoMoi = () => khoGia();
  const mo = async (K, { rong = 390, duong = '/admin', xung = 'chi', ua, quyen = ['nd_xem', 'nd_sua', 'nd_cap_nhat', 'nd_xuat_nhap'] } = {}) => {
    const quanTri = duong.startsWith('/admin');
    const ctx = await b.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', ...(ua ? { userAgent: ua } : {}) });
    await ctx.addInitScript(({ q, vet, sdt, ke, coVe }) => { if (sessionStorage.getItem('gieo')) return; sessionStorage.setItem('gieo', '1'); sessionStorage.setItem('kh_da_xem_man_dau', '1'); localStorage.setItem('kh_token', 'tok-' + sdt); localStorage.setItem('kh_chu', vet); localStorage.setItem('kh_kehoach', ke); if (coVe) sessionStorage.setItem('nd_ve', JSON.stringify({ ve: 'v', het_han: '2099-01-01T00:00:00', quyen: q, nguoi: { ten_dang_nhap: 'chuquan', ten_hien: 'Chủ quán' } })); }, { q: quyen, vet: LM.dauVet(SDT), sdt: SDT, ke: '{}', coVe: quanTri });
    await ctx.route('http://kh.test/**', (r) => {
      const q = r.request(), u = new URL(q.url()), p = u.pathname, pt = q.method(), j = (o, status = 200) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: app });
      if (p.startsWith('/api/nd/')) { const x = K.tra(pt, p.slice(7), u.searchParams, pt === 'GET' || pt === 'DELETE' ? null : q.postDataJSON()); return j(x.o, x.st); }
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
  const anh = async (t, ten) => { if (process.env.LUU_ANH) await t.screenshot({ path: path.join(process.env.LUU_ANH, ten + '.png') }); };
  const nut = async (t, s, c) => { if (s.startsWith('#dang-hoi')) await t.waitForTimeout(650); return t.locator(s).filter({ hasText: c }).first().click({ timeout: 2500 }).catch(() => {}); };
  const cho = (t) => chu(t, '#qt-cho'), tb = async (t) => ((await t.locator('.toast').count()) ? chu(t, '.toast') : '');
  const hen = async (t, luc, goc = '#qt-cho') => { await t.locator(`${goc} .cs-tick input`).check().catch(() => {}); await t.locator(`${goc} input[type="datetime-local"]`).fill(luc).catch(() => {}); await t.locator(`${goc} .cs-pub`).click().catch(() => {}); };
  try {
    const K = khoMoi(), { t, ctx, loi } = await mo(K);
    k('C1 chưa có gì chờ đăng, chưa có lịch: không ô hẹn giờ, không khối "Đang hẹn giờ"', (await t.locator('.cs-tick').count()) === 0 && (await t.locator('#qt-hen').count()) === 0);
    await bam(t, 'hien.home.gv', 1); await doi(t, async () => (await t.locator('#qt-cho .cs-tick').count()) === 1);
    k('C2 có việc chờ: nút "Đăng cho khách (1)" + ô "Hẹn giờ đăng" chưa tích', /Đăng cho khách \(1\)/.test(await cho(t)) && !(await t.locator('.cs-tick input').isChecked()));
    await t.locator('.cs-tick input').check();
    k('C3 tích hẹn giờ → hiện ô giờ + lời dặn (Giờ Việt Nam thấy được); chưa chọn giờ thì nút mờ', (await t.locator('#qt-cho .cs-pub').isDisabled()) && /Giờ Việt Nam\. Tới giờ App tự đăng, có thể trễ khoảng một phút/.test(await cho(t)) && /Hẹn đăng 1 thay đổi/.test(await cho(t)));
    await t.locator('#qt-cho input[type="datetime-local"]').fill('2026-12-20T08:00'); await t.locator('#qt-cho .cs-pub').click();
    k('C4 giờ đã qua → hiện nguyên lời máy chủ, giữ ô giờ để sửa, chưa đăng gì', await doi(t, async () => /Giờ hẹn phải sau bây giờ/.test(await tb(t))) && (await t.locator('#qt-cho input[type="datetime-local"]').inputValue()) === '2026-12-20T08:00' && K.ban.length === 1 && !K.hen.length);
    await doi(t, async () => t.locator('#qt-cho .cs-pub').isEnabled()); await t.locator('#qt-cho input[type="datetime-local"]').fill('2026-12-30T08:00'); await anh(t, 'hen_gio_390'); await t.locator('#qt-cho .cs-pub').click();
    k('C5 hẹn được → lịch 08:00 30/12, khách CHƯA đổi, thay đổi vẫn ở phần chờ và ghi "đã hẹn"', await doi(t, async () => K.hen.length === 1 && /Khoảng 08:00 30\/12\/2026/.test(await chu(t, '#qt-hen')) && /đã hẹn khoảng 08:00 30\/12\/2026/.test(await cho(t))) && K.hen[0].luc === '2026-12-30T08:00:00' && K.ban.length === 1 && /Đã hẹn: khoảng 08:00/.test(await tb(t)), await chu(t, '#qt-hen'));

    await bam(t, 'hien.dq', 1); await doi(t, async () => /2 thay đổi chưa đăng/.test(await cho(t))); await doi(t, async () => t.locator('#qt-cho .cs-pub').isEnabled()); await t.locator('#qt-cho .cs-pub').click();
    k('C6 đăng việc khác khi có lịch chờ → HỎI, chưa đăng; nói rõ mục nào, lịch nào', await doi(t, async () => (await t.locator('#dang-hoi').count()) === 1) && /1 thay đổi đang chờ lịch khoảng 08:00 30\/12\/2026/.test(await chu(t, '#dang-hoi')) && /Ô Giờ vàng ở Trang chủ/.test(await chu(t, '#dang-hoi')) && K.ban.length === 1, await chu(t, '#dang-hoi'));
    await anh(t, 'hoi_lai_390');
    await nut(t, '#dang-hoi button', 'Để sau');
    k('C7 "Để sau" → không gửi gì', (await t.locator('#dang-hoi').count()) === 0 && K.ban.length === 1);
    await t.locator('#qt-cho .cs-pub').click(); await t.locator('#dang-hoi').waitFor(); await nut(t, '#dang-hoi button', 'Chỉ đăng 1 thay đổi chưa hẹn');
    k('C8 "Chỉ đăng … chưa hẹn" → khách thấy đúng phần kia; thay đổi đã hẹn còn nguyên ở phần chờ, lịch còn', await doi(t, async () => K.ban.length === 2 && !!K.nhap['hien.home.gv'] && /1 thay đổi chưa đăng/.test(await cho(t))) && J(K.ban[1].gia_tri) === '{"hien.dq":false}' && K.hen.length === 1, J(K.ban[1]));
    await t.locator('#qt-cho .cs-pub').click(); await t.locator('#dang-hoi').waitFor();
    k('C9 mọi thay đổi đều đã hẹn → không có nút "Chỉ đăng", vẫn hỏi trước khi đăng tất cả', !/Chỉ đăng/.test(await chu(t, '#dang-hoi')) && /Đăng tất cả \(1\)/.test(await chu(t, '#dang-hoi')));
    await nut(t, '#dang-hoi button', 'Để sau');

    const huy = () => t.locator('#qt-hen button.dg').first().click({ timeout: 2500 }).catch(() => {});
    await huy(); k('C10 Huỷ lịch hỏi lại; thay đổi còn ở phần chờ thì nói rõ là không mất', /Phần chưa đăng vẫn còn các chỗ này/.test(await chu(t, '#qt-hen')) && K.hen.length === 1);
    await nut(t, '#qt-hen button', 'Giữ lịch'); k('C11 Giữ lịch → thôi', !/Huỷ lịch này/.test(await chu(t, '#qt-hen')) && K.hen.length === 1);
    await nut(t, '#qt-cho .cs-ch button', 'Bỏ'); await doi(t, async () => /Không có gì chờ đăng/.test(await cho(t)));
    await huy(); k('C12 thay đổi đã bỏ khỏi phần chờ → huỷ lịch cảnh báo MẤT nội dung', /nếu khách cũng chưa thấy thì huỷ là mất nội dung đó/.test(await chu(t, '#qt-hen')));
    await nut(t, '#qt-hen button', 'Huỷ thật'); k('C13 bấm lần nữa → huỷ thật, hết khối lịch', await doi(t, async () => K.hen.length === 0 && (await t.locator('#qt-hen').count()) === 0) && K.ban.length === 2);

    await bam(t, 'hien.vt.nap', 1); await doi(t, async () => t.locator('#qt-cho .cs-pub').isEnabled()); const truoc = K.ban.length; K.hong = (pt, d) => d === '/hen'; await t.locator('#qt-cho .cs-pub').click();
    k('C14 không đọc được lịch lúc bấm Đăng → KHÔNG đăng, báo thử lại', await doi(t, async () => /Chưa kiểm được lịch hẹn giờ/.test(await tb(t))) && K.ban.length === truoc); K.hong = () => false;
    await t.locator('#qt-cho .cs-pub').click(); k('C15 đọc lại được, không có lịch → đăng thẳng như trước, không hỏi', await doi(t, async () => K.ban.length === truoc + 1) && !K.goi[K.goi.length - 1].includes('luc'), K.goi.join(' | '));
    k('C16 không lỗi trang', loi.length === 0, loi.join(' | ')); await ctx.close();

    // ----- hai máy cùng sửa: ngay trước khi gửi phải đọc lại nháp + lịch, ở CẢ HAI chỗ -----
    for (const cho2 of ['/admin', 'Xem lại']) {
      const nhapQ = (x, v = false, phut = '00') => ({ khoa: x, gia_tri: v, nguoi: 'nhanvien', luc: `${NAY}T19:${phut}:00`, ban_goc: 4 });
      const lichQ = (x, gt = false) => ({ id: 7, luc: '2026-12-29T07:00:00', nguoi: 'nhanvien', so_muc: 1, khoa: [x], ghi_chu: '', trang_thai: 'cho', ly_do: null, gt: { [x]: gt } });
      const moQ = async (Q, quyen) => { const y = await mo(Q, quyen ? { quyen } : {}); if (cho2 === '/admin') return { y, c: y.t, goc: '#qt-cho' }; await y.t.evaluate(() => sessionStorage.setItem('nd_sua', '1')); await y.t.goto('http://kh.test/trangchu'); await nut(y.t, '.cms-bar button', 'Xem lại'); await y.t.locator('#sheetCms .cs-pub').waitFor(); return { y, c: y.t, goc: '#sheetCms' }; };
      const san = async (c, goc) => doi(c, async () => c.locator(`${goc} .cs-pub`).first().isEnabled());
      { const Q = khoMoi(); Q.nhap['hien.dq'] = nhapQ('hien.dq'); const { y, c, goc } = await moQ(Q);
        Q.nhap['hien.vt.nap'] = nhapQ('hien.vt.nap'); Q.hen = [lichQ('hien.vt.nap')]; // máy B vừa lưu + hẹn
        await c.locator(`${goc} .cs-pub`).click(); k(`E1 [${cho2}] máy khác vừa lưu và hẹn chỗ mới → không đăng, hiện chỗ mới ra`, await doi(c, async () => /Vừa có thay đổi khác được lưu/.test(await tb(c)) && (await c.locator(`${goc} .cs-ch`).count()) === 2) && Q.ban.length === 1, await tb(c));
        await san(c, goc); await c.locator(`${goc} .cs-pub`).click(); await c.locator('#dang-hoi').waitFor().catch(() => {});
        Q.nhap['hien.vt.nap'] = nhapQ('hien.vt.nap', true, '30'); await nut(c, '#dang-hoi button', 'Chỉ đăng 1'); // B sửa tiếp trong lúc câu hỏi đang mở
        k(`E2 [${cho2}] máy khác sửa tiếp trong lúc đang hỏi → không đăng, không đè bản sửa đó`, await doi(c, async () => (await c.locator('#dang-hoi').count()) === 0) && Q.ban.length === 1 && Q.nhap['hien.vt.nap'].gia_tri === true);
        await san(c, goc); await c.locator(`${goc} .cs-pub`).click(); await c.locator('#dang-hoi').waitFor().catch(() => {}); Q.hen.push({ ...lichQ('hien.dq'), id: 8, luc: '2026-12-28T07:00:00' }); await nut(c, '#dang-hoi button', 'Chỉ đăng 1');
        k(`E3 [${cho2}] máy khác hẹn nốt phần còn lại trong lúc đang hỏi → hỏi lại, nêu giờ SỚM nhất, chưa đăng`, await doi(c, async () => /2 thay đổi đang chờ lịch khoảng 07:00 28\/12\/2026/.test(await chu(c, '#dang-hoi'))) && Q.ban.length === 1 && /Lịch hẹn giờ vừa thay đổi/.test(await tb(c)), await chu(c, '#dang-hoi'));
        Q.hen = []; await nut(c, '#dang-hoi button', 'Đăng tất cả'); k(`E4 [${cho2}] máy khác huỷ hết lịch trong lúc đang hỏi → chưa đăng, về nút Đăng`, await doi(c, async () => (await c.locator('#dang-hoi').count()) === 0) && Q.ban.length === 1);
        k(`E5 [${cho2}] không lỗi trang`, y.loi.length === 0, y.loi.join(' | ')); await y.ctx.close(); }
      { const Q = khoMoi(); for (const x of ['hien.dq', 'hien.vt.nap']) Q.nhap[x] = nhapQ(x); Q.hen = [{ ...lichQ('hien.vt.nap'), id: 3, trang_thai: 'loi', ly_do: 'x' }, lichQ('hien.dq')]; const { y, c, goc } = await moQ(Q);
        await c.locator(`${goc} .cs-pub`).click(); await c.locator('#dang-hoi').waitFor().catch(() => {}); await c.locator('#dang-hoi .cs-pub').click().catch(() => {}); await c.waitForTimeout(300);
        k(`E6 [${cho2}] lịch đã hỏng không tính là đang chờ; bấm đúp (câu hỏi vừa hiện) không gửi gì`, /1 thay đổi đang chờ lịch/.test(await chu(c, '#dang-hoi')) && Q.ban.length === 1);
        Q.hong = (pt) => pt === 'POST' || pt === 'PUT'; await nut(c, '#dang-hoi button', 'Chỉ đăng 1');
        k(`E7 [${cho2}] máy chủ hỏng giữa chừng → báo lỗi KÈM số thay đổi chưa trả được, nói máy đang cất giữ`, await doi(c, async () => /Máy chủ bận\. 1 thay đổi của lần đăng bị dở chưa trả lại được.*Máy này đang cất giữ/.test(await tb(c))) && !Q.nhap['hien.dq'], await tb(c));
        await san(c, goc); Q.hong = () => false; await c.goto('http://kh.test/admin'); k(`E8 [${cho2}] mở lại /admin → tự lấy lại, đúng giá trị`, await doi(c, async () => /Đã lấy lại 1 thay đổi/.test(await tb(c)) && (await c.locator('#qt-cho .cs-ch').count()) === 2) && Q.nhap['hien.dq'].gia_tri === false, await tb(c)); await y.ctx.close(); }
      { const Q = khoMoi(); for (const x of ['hien.dq', 'hien.vt.nap']) Q.nhap[x] = nhapQ(x); Q.hen = [lichQ('hien.dq')]; const { y, c, goc } = await moQ(Q); await c.locator(`${goc} .cs-pub`).click(); await c.locator('#dang-hoi').waitFor().catch(() => {});
        let put = 0; Q.ban409 = (pt) => pt === 'PUT' && ++put <= 2; await nut(c, '#dang-hoi button', 'Chỉ đăng 1');
        k(`E12 [${cho2}] máy chủ bận hai lần rồi hết → đăng được, đọc lại là trả đủ; câu báo có CẢ kết quả đăng lẫn "đã lấy lại", không nói "chưa trả"`, await doi(c, async () => /bản 5.*Đã lấy lại 1 thay đổi/.test(await tb(c)) && !/chưa trả/.test(await tb(c))) && !!Q.nhap['hien.dq'] && Q.ban.length === 2, await tb(c)); await y.ctx.close(); }
      { const Q = khoMoi(); for (const x of ['hien.dq', 'hien.vt.nap']) Q.nhap[x] = nhapQ(x); Q.hen = [lichQ('hien.dq')]; Q.quyen = ['nd_xem', 'nd_cap_nhat']; const { y, c, goc } = await moQ(Q, Q.quyen); await c.locator(`${goc} .cs-pub`).click(); await c.locator('#dang-hoi').waitFor().catch(() => {});
        k(`E9 [${cho2}] có quyền Cập nhật, không có quyền Sửa → không đưa nút "Chỉ đăng" chắc chắn hỏng, nói rõ lý do`, !(await c.locator('#dang-hoi button').allTextContents()).some((x) => /Chỉ đăng/.test(x)) && /không có quyền Sửa nội dung/.test(await chu(c, '#dang-hoi')), await chu(c, '#dang-hoi')); await y.ctx.close(); }
    }
    { const Q = khoMoi(); Q.hen = [{ id: 7, luc: '2026-12-29T07:00:00', nguoi: 'chuquan', so_muc: 1, khoa: ['hien.dq'], ghi_chu: '', trang_thai: 'cho', ly_do: null, gt: { 'hien.dq': false } }]; const { t: c, ctx: x } = await mo(Q); await c.locator('#qt-hen button').first().dblclick(); await c.waitForTimeout(200);
      k('E10 bấm đúp "Huỷ lịch" → lịch còn nguyên', Q.hen.length === 1); await c.locator('#qt-hen button.dg').first().click(); const h = Q.hen; Q.hen = []; await nut(c, '#qt-hen button', 'Huỷ thật');
      k('E11 huỷ lịch vừa chạy xong → nói rõ, danh sách tự cập nhật', h.length === 1 && await doi(c, async () => /Lịch này không còn/.test(await tb(c)) && (await c.locator('#qt-hen').count()) === 0), await tb(c)); await x.close(); }

    { const Q = khoMoi(); Q.nhap['hien.dq'] = { khoa: 'hien.dq', gia_tri: false, nguoi: 'chuquan', luc: `${NAY}T19:00:00`, ban_goc: 4 };
      Q.hen = [{ id: 7, luc: '2026-12-29T07:00:00', nguoi: 'chuquan', so_muc: 5, khoa: ['hien.dq', 'hien.home.gv', 'hien.home.quiz', 'hien.home.cal', 'hien.home.ref'], ghi_chu: 'Đổi cuối năm', trang_thai: 'cho', ly_do: null, gt: {} }, { id: 3, luc: '2026-12-26T07:00:00', nguoi: 'nhanvien', so_muc: 1, khoa: ['hien.dq'], ghi_chu: '', trang_thai: 'loi', ly_do: 'Người hẹn không còn quyền cập nhật', gt: {} }];
      for (const rong of [320, 390, 768]) { const y = await mo(Q, { rong }); await y.t.locator('#qt-hen').waitFor(); const c = await chu(y.t, '#qt-hen');
        k(`C17 [${rong}] lịch nhiều mục rút gọn; lịch hỏng hiện lý do của máy chủ, không nút Huỷ; không tràn`, /…và 2 chỗ khác/.test(c) && /Đổi cuối năm/.test(c) && /Không đăng được: Người hẹn không còn quyền cập nhật/.test(c) && (await y.t.locator('[data-hen="3"] button').count()) === 0 && !(await y.t.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('#qt-hen, #qt-cho')].some((e) => e.scrollWidth > e.clientWidth + 1))), c);
        await y.t.locator('#qt-hen').scrollIntoViewIfNeeded(); await anh(y.t, `danh_sach_hen_${rong}`); await y.ctx.close(); }
      const x = await mo(Q, { quyen: ['nd_xem', 'nd_sua'] }); await x.t.locator('#qt-hen').waitFor();
      k('C18 không có quyền Cập nhật → thấy lịch, không huỷ được, không đăng / hẹn được', (await x.t.locator('#qt-hen button').count()) === 0 && (await x.t.locator('#qt-cho .cs-pub').isDisabled()) && (await x.t.locator('.cs-tick input').isDisabled())); await x.ctx.close(); }

    { const Q = khoMoi(); for (const x of ['hien.dq', 'hien.vt.nap']) Q.nhap[x] = { khoa: x, gia_tri: false, nguoi: 'chuquan', luc: `${NAY}T19:00:00`, ban_goc: 4 };
      Q.hen = [{ id: 7, luc: '2026-12-29T07:00:00', nguoi: 'chuquan', so_muc: 1, khoa: ['hien.dq'], ghi_chu: '', trang_thai: 'cho', ly_do: null, gt: { 'hien.dq': false } }];
      const y = await mo(Q), c = y.t; await c.evaluate(() => sessionStorage.setItem('nd_sua', '1')); await c.goto('http://kh.test/trangchu'); await nut(c, '.cms-bar button', 'Xem lại'); await c.locator('#sheetCms .cs-pub').waitFor().catch(() => {});
      await c.locator('#sheetCms .cs-ta').fill('Đăng riêng').catch(() => {}); await c.locator('#sheetCms .cs-pub').click().catch(() => {});
      k('D1 bảng Xem lại trong Chế độ sửa cũng hỏi như trang /admin', await doi(c, async () => /1 thay đổi đang chờ lịch khoảng 07:00 29\/12\/2026/.test(await chu(c, '#dang-hoi'))) && Q.ban.length === 1); await anh(c, 'xem_lai_hoi_390');
      await nut(c, '#dang-hoi button', 'Chỉ đăng 1'); k('D2 chỉ đăng phần chưa hẹn; phần đã hẹn còn ở nháp', await doi(c, async () => Q.ban.length === 2 && !!Q.nhap['hien.dq']) && J(Q.ban[1].gia_tri) === '{"hien.vt.nap":false}' && Q.ghiChu === 'Đăng riêng');
      await nut(c, '.cms-bar button', 'Xem lại'); await c.locator('#sheetCms .cs-pub').waitFor().catch(() => {}); await hen(c, '2026-12-31T09:30', '#sheetCms'); await c.locator('#dang-hoi').waitFor().catch(() => {});
      k('D3 hẹn thêm lịch khác trùng mục → cũng hỏi, lời cho việc hẹn', /cả hai lịch/.test(await chu(c, '#dang-hoi')) && /Hẹn tất cả \(1\)/.test(await chu(c, '#dang-hoi')));
      await nut(c, '#dang-hoi button', 'Hẹn tất cả'); k('D4 hẹn từ bảng Xem lại → có lịch thứ hai, khách chưa đổi', await doi(c, async () => Q.hen.length === 2) && Q.hen[1].luc === '2026-12-31T09:30:00' && Q.ban.length === 2);
      k('D5 không lỗi trang', y.loi.length === 0, y.loi.join(' | ')); await y.ctx.close(); }
  } finally { await b.close(); }
}
