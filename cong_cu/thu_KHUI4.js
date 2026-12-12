#!/usr/bin/env node
// THỬ KH-UI-4 — App trên màn rộng ≥ 1024 px theo MẪU MÀN TO (thiet_ke/mau_man_to/): thanh trên cùng, lưới từng màn, chân trang, màn mở, màn ngoài mẫu ≤ 760, bảng nổi ≤ 560.
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): đọc nguồn — mọi luật của man_rong.css trong @media (min-width:1024px), thanh trên / chân trang mang `hidden`,
//   App.jsx / main.jsx chỉ thêm dòng gắn, danh mục nội dung. Phần 2: App thật (esbuild, CSS thật theo thứ tự nhập) trong Chromium ở 1440×900, 1024×768, 1023, 390.
// Không có Playwright / KHONG_TRINH_DUYET=1 → phần 2 BỎ QUA (không tính ca). Chạy: node cong_cu/thu_KHUI4.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const gon = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/ ?([{};:,>]) ?/g, '$1').trim();
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const J = (x) => JSON.stringify(x);
const BAT_DK = /export const BAT_DIEU_KIEN = true;/.test(docTho('src/chinhSach.js')); // bật Điều kiện giao dịch chung: nhóm Chính sách mở đầu bằng dòng Điều kiện (pl.cs.dkgd), Chính sách riêng tư là dòng 5
const MEDIA = '@media (min-width:1024px)';

// Khối cấp ngoài cùng của một tệp CSS: [{ dau, than }] (dau = chữ trước "{").
function khoiNgoai(css) {
  const s = css.replace(/\/\*[\s\S]*?\*\//g, ''), ra = [];
  let sau = 0, i = 0;
  while (i < s.length) {
    const mo = s.indexOf('{', i);
    if (mo < 0) { if (s.slice(i).trim()) ra.push({ dau: s.slice(i).trim(), than: null }); break; }
    let sau1 = 1, j = mo + 1;
    while (j < s.length && sau1) { if (s[j] === '{') sau1++; else if (s[j] === '}') sau1--; j++; }
    ra.push({ dau: s.slice(i, mo).trim().replace(/\s+/g, ' '), than: s.slice(mo + 1, j - 1) });
    i = j; sau++;
  }
  return ra;
}

// chạy bài khi gọi thẳng; `require` tệp này (công cụ so ảnh của việc) chỉ lấy dungMayRong, không chạy bài / không process.exit
if (require.main === module) (async () => {
  console.log('Phần 1 — đọc nguồn, danh mục');
  const css = docTho('src/giaoDien/man_rong.css'), cssG = gon(css);
  const ngoai = khoiNgoai(css);
  k('A1 có src/giaoDien/man_rong.css', css.length > 200);
  k(`A1 MỌI luật của man_rong.css nằm trong ${MEDIA} (không luật / khối nào ở ngoài)`, ngoai.length > 0 && ngoai.every((x) => x.than !== null && x.dau.replace(/: /g, ':') === MEDIA), J(ngoai.map((x) => x.dau)));
  k('A1 khối @media có luật bên trong (≥ 30 luật)', ngoai.reduce((n, x) => n + ((x.than || '').match(/\{/g) || []).length, 0) >= 30);
  const main = boCT(docTho('src/main.jsx'));
  const viTri = [...main.matchAll(/^import[^\n]*$/gm)].map((m) => ({ d: m[0], i: m.index }));
  const iMr = viTri.findIndex((x) => /'\.\/giaoDien\/man_rong\.css'/.test(x.d)), iApp = viTri.findIndex((x) => /from '\.\/App\.jsx'/.test(x.d));
  const iCssCuoi = viTri.map((x, n) => (/\.css'/.test(x.d) ? n : -1)).filter((n) => n >= 0).pop();
  k('A1 main.jsx nhập man_rong.css SAU mọi CSS khác và SAU App.jsx (luật màn rộng đè CSS của các màn)', iMr >= 0 && iMr === iCssCuoi && iMr > iApp, J({ iMr, iApp, iCssCuoi }));
  const ttr = boCT(docTho('src/components/ThanhTrenRong.jsx'));
  k('A1 thanh trên <header className="mr-tren" hidden> — dưới 1024 px trình duyệt tự ẩn; chân trang chuyển sang PhapLy.jsx (KH-PHAP-LY-1, mọi cỡ màn)', /<header className="mr-tren" hidden>/.test(ttr) && !/mr-chan/.test(ttr));
  k('A1 man_rong.css chỉ HIỆN thanh trên (display:block trong @media); không còn luật .mr-chan', /\.mr-tren\{display:block;/.test(cssG) && !/\.mr-chan/.test(cssG));
  const app = boCT(docTho('src/App.jsx'));
  k('A2 App.jsx: thanh trên là con ĐẦU của .phone, cùng tab / chon / số món giỏ với thanh tab dưới, nút Mã thành viên → moQR',
    /<div className="phone">\s*<ThanhTrenRong tab=\{r\.tab \|\| tabCuoi\.current\} chon=\{chonTab\} soMon=\{demMon\(gio\)\} moQR=\{moQR\} \/>\s*<div className="screens" ref=\{khungCuon\}>/.test(app)
    && /<ThanhTab tab=\{r\.tab \|\| tabCuoi\.current\} chon=\{chonTab\} soMon=\{demMon\(gio\)\} \/>/.test(app));
  k('A2 App.jsx: chân trang (KH-PHAP-LY-1) là con CUỐI của .screens (sau màn đang hiện), chỉ Trang chủ (KH-CHAN-TRANG-2), không hiện trong App iPhone', /\{!trongAppIphone\(\) && trang === 'trangchu' && <ChanTrang mo=\{[^}]*\}\s*\/>\}\s*<\/div>\s*<ThanhTab /.test(app));
  k('A2 App.jsx chỉ thêm MỘT dòng nhập cho màn rộng', (app.match(/ThanhTrenRong\.jsx/g) || []).length === 1 && /^import ThanhTrenRong from '\.\/components\/ThanhTrenRong\.jsx';/m.test(app));
  k('A2 ThanhTrenRong dùng CHUNG danh sách mục với thanh tab dưới (CAC_TAB) + chữ tab.* + nút mqr.tieuDe', /import \{ CAC_TAB \} from '\.\/ThanhTab\.jsx'/.test(ttr) && /export const CAC_TAB/.test(docTho('src/components/ThanhTab.jsx')) && /<Chu k=\{`tab\.\$\{ma\}`\} \/>/.test(ttr) && /onClick=\{\(\) => chon\(ma\)\}/.test(ttr) && /ndDau\('mqr\.tieuDe'\)/.test(ttr));
  k('A2 thanh tab dưới ẩn ≥ 1024 khi có thanh trên (bộ chọn anh em ~, không :has — trình duyệt cũ / Zalo)', /\.mr-tren ~ \.tabbar\{display:none;\}/.test(cssG) && !/:has\(/.test(cssG));
  k('A3 Trang chủ: lưới 5fr 7fr, 6 ô nhu cầu, món 4 cột', /#home>\.trong-man\{display:grid;grid-auto-flow:row dense;grid-template-columns:5fr 7fr;/.test(cssG) && /#home \.need-grid\{grid-template-columns:repeat\(6,1fr\);/.test(cssG) && /#home \.grid2\{grid-template-columns:repeat\(4,1fr\);/.test(cssG));
  k('A3 Menu: ô nhóm một hàng, món 4 cột', /#catalog \.cat-tiles\{grid-template-columns:none !important;grid-auto-flow:column;/.test(cssG) && /#catalog \.grid2\{grid-template-columns:repeat\(4,1fr\);/.test(cssG));
  // KH-UUDAI-GON (chủ quán 12.12, góp ý 12:39): Ưu đãi + Tài khoản màn rộng trong MỘT khung 1100 px căn giữa — Ưu đãi: hàng trên [thẻ + 3 thanh ~40% | Giờ vàng ~60%] cùng cao,
  // tab + lưới món 4 cột cùng bề rộng khung, khối dưới 2 cột cân; Tài khoản: cột trái thẻ tên + thẻ hạng (≤ 440 px), cột phải các nhóm dòng.
  k('A3 Trang món 2 cột, ảnh dính; Ưu đãi khung 1100: hàng trên 4fr 6fr, lưới 4 cột, khối dưới 2 cột; Tài khoản khung 1100 hai cột (440 px + phần còn lại)', /#detail>\.trong-man\{display:grid;grid-template-columns:1fr 1fr;/.test(cssG) && /\.detail-hero\{grid-column:1;grid-row:2 \/ span 30;position:sticky;/.test(cssG)
    && /#rewards>\.trong-man,#account>\.trong-man\{max-width:1100px;\}/.test(cssG) && /#rewards \.ud-tren\{display:grid;grid-template-columns:minmax\(0,4fr\) minmax\(0,6fr\);/.test(cssG) && /#rewards \.ud-luoi\{grid-template-columns:repeat\(4,1fr\);/.test(cssG)
    && /#rewards \.ud-hai-cot\{display:flex;/.test(cssG) && /#account \.tk-hai-cot\{display:grid;grid-template-columns:minmax\(0,440px\) minmax\(0,1fr\);/.test(cssG));
  k('A3/A4 nội dung: màn của mẫu ≤ 1200, màn khác ≤ 760', /\.screen>\.trong-man\{max-width:760px;margin:0 auto;\}/.test(cssG) && /:is\(#home,#catalog,#detail,#rewards,#account\)>\.trong-man\{max-width:1200px;/.test(cssG));
  k('A4 bảng nổi ≤ 560 giữa màn', /\.sheet\{align-items:center;justify-content:center;\}/.test(cssG) && /\.sheet \.panel\{max-width:560px;/.test(cssG));
  k('A3 màn mở: cổng = hộp nội dung (đệm --mr-le), nền đỏ của mẫu', /\.splash-screen\.e3s\{--mr-le:calc\(\(100% - min\(100%,56vh\)\) \/ 2\);padding:0 var\(--mr-le\);/.test(cssG));

  const IDX = await nap('src/noiDung/nd/index.js');
  const ND = await nap('src/noiDung/nd.js');
  const DM = Object.fromEntries(IDX.DANH_MUC.map((m) => [m.khoa, m]));
  const mr = IDX.DANH_MUC.filter((m) => m.man === 'Màn rộng');
  k('A6 danh mục có nhóm "Màn rộng" (src/noiDung/nd/manRong.js) gộp vào DANH_MUC', mr.length >= 1 && /MAN_RONG/.test(docTho('src/noiDung/nd/index.js')));
  k('A6 khối có công tắc hien.mr.tren (battat, mặc định bật); chân trang: hien.ct (KH-PHAP-LY-1)', ['hien.mr.tren', 'hien.ct'].every((x) => DM[x] && DM[x].loai === 'battat' && DM[x].macDinh === true));
  k('A6 chân trang cũ (mr.chan.*) đã gỡ, thay bằng chân trang KH-PHAP-LY-1 (ct.*, pl.*; số liệu POS là mục khoá 🔒 ct.pos)', !Object.keys(DM).some((x) => x.startsWith('mr.chan')) && DM['ct.moTa'] && DM['ct.pos'] && DM['ct.pos'].khoaBoi === 'pos');
  k('A6 chân trang màn rộng kiểu B (KH-CHAN-TRANG-3, chủ quán 12.12 08:30): Hộ kinh doanh ghi theo Giấy chứng nhận (nhãn ct.hkd.*), hàng dưới không lặp ĐKHKD / MST (ct.dk, ct.mst gỡ)', ['ct.hkd.diaChi', 'ct.hkd.dk', 'ct.hkd.chuHo'].every((x) => DM[x]) && !DM['ct.dk'] && !DM['ct.mst']);
  k('A6 thanh trên dùng lại khoá sẵn có (tab.*, home.logo, mqr.tieuDe, brand.ten) — không khoá trùng chữ', ['tab.trangchu', 'tab.menu', 'tab.giohang', 'tab.uudai', 'tab.taikhoan', 'home.logo', 'mqr.tieuDe', 'brand.ten'].every((x) => DM[x]) && !mr.some((m) => /^mr\.(tab|logo|maThanhVien)/.test(m.khoa)));
  const lk = ND.kiemDanhMuc(IDX.DANH_MUC);
  k('A6 kiemDanhMuc sạch', lk.length === 0, lk.slice(0, 3).join(' | '));
  k('A6 chân trang không viết chữ thẳng (chỉ nd / Chu)', !/>[^<>{}\n]*[À-ỹ][^<>{}\n]*</.test(ttr));

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw);
  }
  console.log(`  (chạy hết ${Math.round(process.uptime())} giây — bộ kiểm cắt ở 120 giây)`);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

// ───────────────────────── Phần 2 ─────────────────────────
// KH-ND-2 (gộp 06.12): nhu cầu đọc từ `nhu_cau[]` POS (bỏ src/noiDung/mon.js) — chép đúng bảng tạm cũ để 6 nhu cầu đủ món
const NHU = { tea_1: ['dep_da'], tea_2: ['giai_nhiet', 'dep_da'], tea_3: ['ngu_ngon'], juice_1: ['dep_da', 'bo_khi'], juice_5: ['giai_nhiet'], juice_7: ['am_bung'], caphe_1: ['tinh_tao'] };
const M = (ma, ten, nhom, nhom_ten, tt, gia) => ({ ma, ten, nhom, nhom_ten, nhom_thu_tu: tt, gia, con_hang: true, ton_cu: false, ton_luc: null, gia_hang: [{ hang_id: 2, gia: Math.round(gia * 0.9) }], nhu_cau: NHU[ma] || [] });
// Mã món THẬT của src/noiDung/mon.js (6 nhu cầu đủ món) — như dữ liệu mẫu của demo
// v52 (KH-NHAN-MON): 4 món POS gắn nhãn "Bán chạy" (ma ban_chay) — Trang chủ tab Bán chạy đủ 4 thẻ (một hàng ở màn rộng)
const BAN_CHAY_MA = ['tea_1', 'tea_3', 'caphe_3', 'dt_1'];
const MENU = [
  M('tea_1', 'Trà Dưỡng Nhan', 'TRA', 'Trà Đông Y', 1, 39000), M('tea_2', 'Trà Ngọc Thanh Thơm Người', 'TRA', 'Trà Đông Y', 1, 39000),
  M('tea_3', 'Trà An Mi Lộ', 'TRA', 'Trà Đông Y', 1, 45000), M('tea_4', 'Trà Lục Bảo', 'TRA', 'Trà Đông Y', 1, 39000),
  M('juice_1', 'Hồng Tân Sinh', 'EP', 'Nước ép Rau Củ Quả Thực Dưỡng', 2, 45000), M('juice_5', 'Thanh Tân Dưỡng', 'EP', 'Nước ép Rau Củ Quả Thực Dưỡng', 2, 45000),
  M('juice_7', 'Ôn Dương Lộ', 'EP', 'Nước ép Rau Củ Quả Thực Dưỡng', 2, 45000),
  M('caphe_1', 'Cà phê Đen', 'CF', 'Cà phê', 3, 25000), M('caphe_2', 'Cà phê Nâu', 'CF', 'Cà phê', 3, 29000), M('caphe_3', 'Cà phê Muối', 'CF', 'Cà phê', 3, 35000),
  M('dt_1', 'Tàu hũ Mộc Quế Hoa', 'DT', 'Dưỡng Sinh – Dưỡng Thể', 4, 35000), M('dt_2', 'Nếp Cẩm Xoài', 'DT', 'Dưỡng Sinh – Dưỡng Thể', 4, 39000),
];
const HANG = [
  { id: 2, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, chi_cap: false, goi: [{ so_thang: 1, gia: 100000 }], thu_bac: 2, gia_the: 100000, thu_tu: 1, quyen_loi: [] },
  { id: 3, ten: 'Kim Cương', phan_tram: 15, phan_tram_nhom_dac_biet: 8, chi_cap: false, goi: [{ so_thang: 6, gia: 600000 }], thu_bac: 3, gia_the: 600000, thu_tu: 2, quyen_loi: [] },
];
const BAY = (g) => `2026-10-29T${g}`;
const GIO = [{ ma: 'tea_4', so_luong: 2, ghi_chu: '' }];

async function dungGoi(goc) {
  const esbuild = require('esbuild');
  const r = await esbuild.build({ entryPoints: [path.join(goc, 'src/main.jsx')], bundle: true, write: false, outdir: '/x', format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.json': 'json' }, external: ['/fonts/*', '/anh/*', '/am_thanh/*'], define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' } });
  const js = r.outputFiles.find((f) => f.path.endsWith('.js')).text, cssRa = (r.outputFiles.find((f) => f.path.endsWith('.css')) || { text: '' }).text;
  const html = fs.readFileSync(path.join(goc, 'index.html'), 'utf8').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', '<link rel="stylesheet" href="/bundle.css"></head>');
  return { js, css: cssRa, html };
}

/** Máy thử màn rộng: App dựng bằng esbuild (CSS thật, đúng thứ tự nhập), POS giả, ảnh / phông từ public/. Dùng chung cho công cụ so ảnh của việc (viec/KH-UI-4). */
async function dungMayRong(pw, goc = GOC) {
  const goi = await dungGoi(goc);
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const U = 'http://kh.test';
  async function may({ rong = 1440, cao = 900, dn = true, gio = GIO, manDau = false, ve = false, quangCao = false, nd = {} } = {}) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: cao }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.clock.install({ time: new Date('2026-10-29T19:30:00+07:00') }); await ctx.clock.resume();
    await ctx.addInitScript(({ dn, gio, manDau, ve }) => {
      if (sessionStorage.getItem('da_gieo')) return;
      sessionStorage.setItem('da_gieo', '1');
      if (!manDau) localStorage.setItem('kh_ngay_man_dau', '2026-10-29');
      if (dn) localStorage.setItem('kh_token', 'tok-A');
      if (gio.length) localStorage.setItem('kh_gio', JSON.stringify(gio));
      if (ve) { sessionStorage.setItem('nd_ve', JSON.stringify({ ve: 've-1', het_han: '2026-11-15T23:00:00', quyen: ['nd_xem', 'nd_sua'], nguoi: { ten_dang_nhap: 'linh', ten_hien: 'Linh' } })); sessionStorage.setItem('nd_sua', '1'); }
    }, { dn, gio, manDau, ve });
    const loi = [];
    await ctx.route(`${U}/**`, async (r) => {
      const req = r.request(), p = new URL(req.url()).pathname;
      const json = (st, o) => r.fulfill({ status: st, contentType: 'application/json', body: J(o) }).catch(() => {});
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goi.js });
      if (p === '/bundle.css') return r.fulfill({ contentType: 'text/css', body: goi.css });
      if (/^\/(anh|fonts|am_thanh)\//.test(p)) { const f = path.join(goc, 'public', decodeURIComponent(p)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); }
      if (p.startsWith('/api/nd/ban-dang-chay')) return json(200, { success: true, so_ban: 7, gia_tri: { ...nd } }); // v52 (KH-NHAN-MON): Bán chạy = nhãn POS trên MENU, không danh sách /admin
      if (p.startsWith('/api/nd')) return json(200, { success: true, data: [] });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: goi.html });
      const d = p.slice('/api/kh'.length);
      if (d === '/gio-vang') return json(200, { success: true, dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] });
      if (d === '/hang') return json(200, { success: true, data: HANG });
      if (d === '/gio-hoat-dong') return json(200, { success: true, bay_gio: BAY('19:30:00'), dang_mo: true, nhan_don: true, hom_nay: { mo: '08:00', dong: '22:00' }, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] });
      if (d === '/menu') return json(200, { success: true, data: MENU.map((m) => (BAN_CHAY_MA.includes(m.ma) ? { ...m, nhan: [{ ma: 'ban_chay', ten: 'Bán chạy', mau: '#8E1B4C', mau_chu: '#FFFFFF' }] } : m)) });
      if (d === '/chuong-trinh') return json(200, { success: true, data: [] });
      if (d === '/quang-cao') return json(200, { success: true, bay_gio: BAY('19:30:00'), data: quangCao ? [{ id: 1, chu_dai: 'Dải quảng cáo thử', tieu_de: 'Banner thử', phu: '', chu_nut: 'Xem', dich: 'menu', ma_mon: null, tu_gio: null, den_gio: null, uu_tien: 1 }] : [] });
      if (d === '/goi-nap') return json(200, { success: true, data: [{ ma: 1, ten: 'Gói 500k', tra: 500000, vao: 550000 }, { ma: 2, ten: 'Gói 1 triệu', tra: 1000000, vao: 1120000 }] });
      if (!/tok-A/.test(req.headers().authorization || '')) return json(401, { error: 'Phiên đăng nhập đã hết', code: 'KH_TOKEN_SAI' });
      if (d === '/toi') return json(200, { success: true, khach: { sdt: '0909123456', ten: 'Linh', ngay_tao: BAY('08:00:00'), xung_ho: 'chi', dia_chi: null, ngay_sinh: null, qr: 'QR', hang: { id: 2, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, het_han: '2026-11-15T23:59:59' }, so_du_vi: 85000, co_pin: true, co_mat_khau: true } });
      if (d === '/diem') return json(200, { success: true, points: 1250, history: [] });
      if (d.startsWith('/voucher')) return json(200, { success: true, data: [], ma_khach_moi: [] });
      if (d === '/gia-han') return json(200, { success: true, token: 'tok-A', het_han: '2026-11-29T08:00:00' });
      if (d.startsWith('/don')) return json(200, { success: true, trang: 1, con_nua: false, data: [] });
      if (d.startsWith('/vi')) return json(200, { success: true, trang: 1, con_nua: false, data: [] });
      if (d === '/gio/bao-gia') return json(200, { success: true, dong: [{ ma: 'tea_4', so_luong: 2, don_gia: 35100, thanh_tien: 70200 }], tam_tinh: 70200, giam: [], phi_giao: 0, tong: 70200, ma_giam_loi: null });
      return json(500, { error: 'chưa giả', code: 'LOI_MAY_CHU' });
    });
    const t = await ctx.newPage(); t.on('pageerror', (e) => loi.push(e.message)); t.setDefaultTimeout(8000);
    return { ctx, t, loi };
  }
  return { trinh, may, U };
}

async function trinhDuyet(pw) {
  const { trinh, may, U } = await dungMayRong(pw);
  const doi = async (t, fn, ms = 6000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn().catch(() => false)) return true; await t.waitForTimeout(40); } return false; };
  const mo = async (t, d) => { await t.goto(U + d); await t.waitForSelector('.phone'); };
  const url = (t) => { const u = new URL(t.url()); return u.pathname + u.search; };
  const hien = (t, sel) => t.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.display !== 'none' && c.visibility !== 'hidden' && r.width > 0 && r.height > 0; }, sel);
  const hop = (t, sel) => t.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; }, sel);
  const soCot = (t, sel) => t.evaluate((s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).gridTemplateColumns.split(' ').length : 0; }, sel);
  const trong = '.screen.active > .trong-man';
  // nội dung giữa: hai lề bằng nhau (± 1), rộng ≤ toiDa
  const giua = async (t, toiDa) => {
    const r = await t.evaluate((s) => { const e = document.querySelector(s), r = e.getBoundingClientRect(), cs = getComputedStyle(e), W = document.querySelector('.screens').clientWidth;
      return { trong: r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), trai: r.left, phai: W - r.right }; }, trong);
    return [r.trong <= toiDa + 0.5 && r.trong >= Math.min(toiDa, 600) - 0.5 && Math.abs(r.trai - r.phai) <= 1, J(r)];
  };
  const viec = [];
  const ca = (ten, opt, f) => viec.push(async () => {
    const { ctx, t, loi } = await may(opt);
    try { await f(t, ctx); } catch (e) { k(`${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  });

  // ── A2 + A3: mỗi màn của mẫu, 1440 và 1024 ──
  for (const [rong, cao] of [[1440, 900], [1024, 768]]) {
    ca(`a3-${rong}`, { rong, cao }, async (t) => {
      const TAB = { '/trangchu': 'trangchu', '/menu': 'menu', '/mon/tra-an-mi-lo': 'menu', '/uudai': 'uudai', '/taikhoan': 'taikhoan' };
      for (const [d, tab] of Object.entries(TAB)) {
        await mo(t, d);
        await doi(t, async () => (await t.locator(`${trong} > *`).count()) > 3);
        const tr = await t.evaluate(() => { const e = document.querySelector('.mr-tren'); if (!e) return null; const r = e.getBoundingClientRect(); return { h: Math.round(r.height), y: Math.round(r.top), muc: [...e.querySelectorAll('nav button')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()), on: [...e.querySelectorAll('nav button.on')].map((b) => b.getAttribute('aria-current')), qr: (e.querySelector('.mr-qr') || {}).innerText, dsNd: [...e.querySelectorAll('nav button')].every((b) => b.querySelector('[data-nd^="tab."]')) }; });
        const ten = `[${rong} ${d}]`;
        k(`A2 ${ten} thanh trên hiện ở đầu màn (cao 72), 5 mục Trang chủ · Menu · Giỏ hàng (2) · Ưu đãi · Tài khoản + "Mã thành viên"`, !!tr && tr.y === 0 && tr.h === 73 && J(tr.muc) === J(['Trang chủ', 'Menu', 'Giỏ hàng 2', 'Ưu đãi', 'Tài khoản']) && tr.qr === 'Mã thành viên' && tr.dsNd, J(tr));
        const onTen = await t.evaluate(() => [...document.querySelectorAll('.mr-tren nav button.on [data-nd]')].map((e) => e.dataset.nd));
        k(`A2 ${ten} mục đang chọn = tab của trang (${tab}), aria-current="page"`, J(onTen) === J([`tab.${tab}`]) && J(tr && tr.on) === J(['page']), J(onTen));
        k(`A2 ${ten} thanh tab dưới ẩn`, !(await hien(t, '.tabbar')));
        const [okG, rG] = await giua(t, rong >= 1264 ? 1136 : rong - 64);
        k(`A3 ${ten} nội dung ≤ 1200 px, giữa màn`, okG, rG);
        const chan = await t.evaluate(() => { const c = document.querySelector('.ctw'), s = document.querySelector('.screens'); return !!c && c.parentElement === s && s.lastElementChild === c && getComputedStyle(c).display === 'block' && /08:00 – 22:00/.test(c.textContent); }); // kiểu B (KH-CHAN-TRANG-3): giờ nằm trong nhóm Liên hệ gập — có trong trang, chạm nút mới thấy
        const coChan = await t.locator('.ctw').count();
        if (d === '/trangchu') k(`A3 ${ten} chân trang (KH-PHAP-LY-1) màu mận ở cuối khung cuộn (giờ mở cửa lấy từ POS)`, chan);
        else k(`A3 ${ten} KHÔNG có chân trang — chỉ Trang chủ (KH-CHAN-TRANG-2, chủ quán 11.12)`, coChan === 0, String(coChan));
        if (d === '/trangchu') {
          const a = await hop(t, `${trong} > .top-row`), b = await hop(t, `${trong} > .hb-one`);
          k(`A3 ${ten} Trang chủ 2 cột: [thẻ hội viên + Kế hoạch] trái | khối Hôm nay phải, cùng hàng`, !!a && !!b && a.y === b.y && a.r < b.x && b.r - a.x >= Math.min(1136, rong - 64) - 1, J({ a, b }));
          await doi(t, async () => (await t.locator('#home .need').count()) === 6);
          const need = await t.evaluate(() => [...document.querySelectorAll('#home .need')].map((e) => Math.round(e.getBoundingClientRect().top)));
          k(`A3 ${ten} 6 ô nhu cầu MỘT hàng`, need.length === 6 && new Set(need).size === 1 && (await soCot(t, '#home .need-grid')) === 6, J(need));
          await doi(t, async () => (await t.locator('#home .grid2 > *').count()) === 4);
          const mon = await t.evaluate(() => [...document.querySelectorAll('#home .grid2 > *')].map((e) => Math.round(e.getBoundingClientRect().top)));
          k(`A3 ${ten} món nổi bật 4 cột (một hàng)`, (await soCot(t, '#home .grid2')) === 4 && mon.length === 4 && new Set(mon).size === 1, J(mon));
        }
        if (d === '/menu') {
          await doi(t, async () => (await t.locator('#catalog .cat-tiles > *').count()) >= 5);
          const o = await t.evaluate(() => [...document.querySelectorAll('#catalog .cat-tiles > *')].map((e) => Math.round(e.getBoundingClientRect().top)));
          k(`A3 ${ten} Menu: mọi ô nhóm MỘT hàng`, o.length >= 5 && new Set(o).size === 1, J(o));
          const cot = await t.evaluate(() => [...document.querySelectorAll('#catGrid .grid2')].map((g) => getComputedStyle(g).gridTemplateColumns.split(' ').length));
          const hang1 = await t.evaluate(() => [...document.querySelectorAll('#catGrid .grid2')[0].children].map((e) => Math.round(e.getBoundingClientRect().top)));
          k(`A3 ${ten} Menu: món 4 cột (nhóm 4 món nằm một hàng)`, cot.length >= 3 && cot.every((n) => n === 4) && hang1.length === 4 && new Set(hang1).size === 1, J({ cot, hang1 }));
        }
        if (d === '/mon/tra-an-mi-lo') {
          const a = await hop(t, `${trong} > .detail-hero`), b = await hop(t, `${trong} > .detail-name`), pos = await t.evaluate((s) => getComputedStyle(document.querySelector(s)).position, `${trong} > .detail-hero`);
          k(`A3 ${ten} Trang món 2 cột: ảnh trái (dính), chi tiết phải`, !!a && !!b && a.r < b.x && pos === 'sticky' && a.h === 460 && Math.abs(a.w - b.w) <= 2, J({ a, b, pos }));
        }
        if (d === '/uudai') {
          // KH-UUDAI-GON (góp ý 12:39): khung 1100 — hàng trên (thẻ + 3 thanh | Giờ vàng nếu có), dưới là tab + lưới cùng bề rộng hàng trên, rồi hai cột cân; không thẻ hạng lớn
          await doi(t, async () => (await t.locator(`${trong} > .ud-tren > .ud-dai .ud-thanh`).count()) >= 1);
          const a = await hop(t, `${trong} > .ud-tren`), d = await hop(t, `${trong} > .ud-tren > .ud-dai`), g = await hop(t, `${trong} > .ud-tren > .rw-ban`), b = await hop(t, `${trong} > .ud-moi`);
          const c1 = await hop(t, `${trong} > .ud-hai-cot > .ud-cot:nth-child(1)`), c2 = await hop(t, `${trong} > .ud-hai-cot > .ud-cot:nth-child(2)`);
          k(`A3 ${ten} Ưu đãi khung ≤ 1100: hàng trên trên cùng (Giờ vàng nếu có thì cùng hàng, bên phải), lưới món cùng bề rộng ở dưới, khối dưới hai cột cạnh nhau; không thẻ hạng lớn`,
            !!a && !!d && !!b && !!c1 && !!c2 && a.w <= 1100 && (!g || (d.r < g.x && Math.abs(d.y - g.y) <= 2)) && Math.abs(a.x - b.x) <= 2 && Math.abs(a.w - b.w) <= 2 && b.y > a.y && c1.r < c2.x && Math.abs(c1.y - c2.y) <= 2 && (await t.locator(`${trong} .ud-the`).count()) === 0, J({ a, d, g, b, c1, c2 }));
        }
        if (d === '/taikhoan') {
          // KH-UUDAI-GON (góp ý 12:39): Tài khoản khung 1100 — cột trái thẻ tên rồi thẻ hạng lớn (thứ tự điện thoại), cột phải các nhóm dòng
          await doi(t, async () => (await t.locator(`${trong} .tk-cot-trai > .acc-card`).count()) === 1);
          const a = await hop(t, `${trong} .tk-cot-trai > .acc-card`), c = await hop(t, `${trong} .tk-cot-trai :is(.ud-the, .tier-card)`), b = await hop(t, `${trong} .tk-cot-phai .menu-item`);
          k(`A3 ${ten} Tài khoản hai cột: trái thẻ tên → thẻ hạng (≤ 440 px), phải các dòng`, !!a && !!b && !!c && a.y < c.y && a.r < b.x && c.r < b.x && a.w <= 440, J({ a, b, c }));
        }
      }
    });
  }

  // ── A3: màn mở — nền phủ kín, cổng tỉ lệ điện thoại ở giữa, che thanh trên ──
  ca('man-mo-1440', { rong: 1440, cao: 900, manDau: true }, async (t) => {
    await mo(t, '/trangchu');
    await t.waitForSelector('.splash-screen.e3s');
    const r = await t.evaluate(() => {
      const s = document.querySelector('.splash-screen.e3s'), r = s.getBoundingClientRect(), cs = getComputedStyle(s);
      const cotL = document.querySelector('.e3-col.l').getBoundingClientRect(), cotR = document.querySelector('.e3-col.r').getBoundingClientRect(), mai = document.querySelector('.e3-roof').getBoundingClientRect();
      const diem = document.elementFromPoint(720, 36);
      return { w: r.width, h: r.height, x: r.left, y: r.top, cong: r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), le: parseFloat(cs.paddingLeft), cotL: cotL.left, cotR: cotR.right, maiL: mai.left, maiW: mai.width, che: !!diem && !!diem.closest('.splash-screen') };
    });
    const G = Math.min(1440, 0.56 * 900), le = (1440 - G) / 2;
    k('A3 [1440] màn mở phủ kín màn (1440×900)', r.w === 1440 && r.h === 900 && r.x === 0 && r.y === 0, J(r));
    k('A3 [1440] "cổng" Mái đình rộng min(W, 56vh) = 504 ở giữa; mái 88% cổng, hai cột cách mép cổng 14%', Math.abs(r.cong - G) < 1 && Math.abs(r.le - le) < 1 && Math.abs(r.maiL - (le + 0.06 * G)) < 1.5 && Math.abs(r.maiW - 0.88 * G) < 1.5 && Math.abs(r.cotL - (le + 0.14 * G)) < 1.5 && Math.abs(1440 - r.cotR - (le + 0.14 * G)) < 1.5, J(r));
    k('A2 [1440] màn mở chưa xong → thanh trên bị che (điểm giữa thanh trên thuộc màn mở)', r.che, J(r));
    await t.locator('#skipBtn').click();
    k('A2 [1440] bấm Bỏ qua → thanh trên dùng được', await doi(t, async () => { const e = await t.evaluate(() => { const d = document.elementFromPoint(720, 36); return !!d && !!d.closest('.mr-tren'); }); return e; }, 3000));
  });

  // ── A1: 1023 px — bố cục điện thoại ──
  ca('1023', { rong: 1023, cao: 800 }, async (t) => {
    for (const d of ['/trangchu', '/menu', '/giohang']) {
      await mo(t, d);
      await doi(t, async () => (await t.locator(`${trong} > *`).count()) > 2);
      const r = await t.evaluate(() => { const c = document.querySelector('.ctw'); return { tren: getComputedStyle(document.querySelector('.mr-tren')).display, chan: c ? getComputedStyle(c).display : 'khong', tab: getComputedStyle(document.querySelector('.tabbar')).display, phone: document.querySelector('.phone').getBoundingClientRect().width }; });
      k(`A1 [1023 ${d}] thanh trên ẩn, thanh tab dưới hiện, khung điện thoại ≤ 720; chân trang web chỉ ở Trang chủ (KH-CHAN-TRANG-2), mọi cỡ`, r.tren === 'none' && r.chan === (d === '/trangchu' ? 'block' : 'khong') && r.tab === 'flex' && r.phone === 720, J(r));
    }
    await mo(t, '/menu');
    k('A1 [1023] Menu vẫn lưới 3 ô nhóm / 2 cột món của điện thoại', (await soCot(t, '#catalog .cat-tiles')) === 3 && (await soCot(t, '#catGrid .grid2')) === 2);
  });

  // ── A4: màn ngoài mẫu — cột ≤ 760 giữa; bảng nổi ≤ 560 ──
  ca('a4-1440', { rong: 1440, cao: 900 }, async (t) => {
    for (const d of ['/giohang', '/thanhtoan', '/kehoach', '/kehoach/vankhan', '/taikhoan/thongtin', '/taikhoan/matkhau', '/mathanhvien', '/tracnghiem', '/taikhoan/donhang', '/uudai/vi', '/uudai/hang', '/taikhoan/hotro']) {
      await mo(t, d);
      await doi(t, async () => (await t.locator(`${trong} > *`).count()) >= 2);
      const [ok, r] = await giua(t, 760);
      k(`A4 [1440 ${d}] cột nội dung 760 px giữa màn`, ok, r);
    }
    await mo(t, '/uudai/vi?nap=1');
    await doi(t, async () => hien(t, '.sheet.show .panel'));
    await t.waitForTimeout(300);
    const s = await hop(t, '.sheet.show'), p = await hop(t, '.sheet.show .panel');
    k('A4 [1440] bảng nổi (chọn gói nạp): rộng ≤ 560, giữa màn, không dính hai mép; nền mờ phủ kín', !!s && !!p && s.x === 0 && s.y === 0 && s.w === 1440 && s.h === 900 && p.w <= 560 && p.w >= 500 && Math.abs(p.x - (1440 - p.r)) <= 1 && p.y > 0 && p.b < 900, J({ s, p }));
  });
  ca('a4-dangnhap-1440', { rong: 1440, cao: 900, dn: false }, async (t) => {
    await mo(t, '/dangnhap');
    await t.waitForSelector('#login');
    const [ok, r] = await giua(t, 760);
    k('A4 [1440 /dangnhap] cột nội dung 760 px giữa màn', ok, r);
    await mo(t, '/trangchu');
    const tr = await hien(t, '.mr-tren');
    k('A2 [1440] khách chưa đăng nhập: thanh trên vẫn hiện; Trang chủ 2 cột', tr && (await t.evaluate((s) => { const a = document.querySelector(`${s} > .top-row`).getBoundingClientRect(), b = document.querySelector(`${s} > .hb-one`).getBoundingClientRect(); return a.right < b.left && Math.round(a.top) === Math.round(b.top); }, trong)));
  });

  // ── A7 (K5): điều hướng, giữ trạng thái, đổi cỡ 1440 ↔ 390 ↔ 1023/1024 ──
  ca('k5-1440', { rong: 1440, cao: 900, quangCao: true }, async (t) => {
    await mo(t, '/trangchu');
    await t.locator('.mr-tren nav button', { hasText: 'Menu' }).click();
    k('A7 [1440] bấm "Menu" trên thanh trên → /menu, mục Menu sáng', await doi(t, async () => url(t) === '/menu' && (await t.locator('.mr-tren nav button.on', { hasText: 'Menu' }).count()) === 1), url(t));
    await doi(t, async () => (await t.locator('#catGrid .grid2 > *').count()) >= 12);
    const dai = await hop(t, '.screens > .dai-qc');
    k('A7 [1440] dải quảng cáo hiện trong khung (giữa, ≤ 1136)', !!dai && dai.w <= 1136 && Math.abs(dai.x - (1440 - dai.r)) <= 1, J(dai));
    await t.fill('#catalog .search-box input', 'Trà');
    // chân trang chỉ ở Trang chủ (KH-CHAN-TRANG-2) → Menu lọc "Trà" có thể ngắn hơn 120 px cuộn: ghi vị trí thật đã cuộn tới (> 0) rồi so
    const cuon0 = await t.evaluate(() => { const s = document.querySelector('.screens'); s.scrollTop = 120; return s.scrollTop; });
    await t.locator('#catGrid .grid2 > *').first().click();
    k('A7 [1440] chạm món → Trang món', await doi(t, async () => /^\/mon\//.test(url(t))), url(t));
    await t.locator('#detail .back-btn').click();
    k('A7 [1440] nút ← về Menu, ô tìm còn "Trà", vị trí cuộn giữ (Menu giữ trong cây)', await doi(t, async () => url(t) === '/menu' && (await t.inputValue('#catalog .search-box input')) === 'Trà' && cuon0 > 0 && (await t.evaluate(() => document.querySelector('.screens').scrollTop)) === cuon0), J({ u: url(t), cuon0, cuon: await t.evaluate(() => document.querySelector('.screens').scrollTop) }));
    for (const [rong, cao] of [[390, 844], [1023, 800], [1024, 768], [1440, 900]]) {
      await t.setViewportSize({ width: rong, height: cao }); await t.waitForTimeout(150);
      const r = await t.evaluate(() => ({ tim: document.querySelector('#catalog .search-box input').value, cuon: document.querySelector('.screens').scrollTop, gio: (document.querySelector(innerWidth >= 1024 ? '.mr-tren .tab-so' : '.tabbar .tab-so') || {}).textContent, tren: getComputedStyle(document.querySelector('.mr-tren')).display, tab: getComputedStyle(document.querySelector('.tabbar')).display }));
      const rong2 = rong >= 1024;
      k(`A7 đổi cỡ → ${rong}: ô tìm, giỏ (2), cuộn giữ; ${rong2 ? 'thanh trên hiện, tab dưới ẩn' : 'tab dưới hiện, thanh trên ẩn'}`, r.tim === 'Trà' && r.gio === '2' && r.cuon > 0 && (rong2 ? r.tren === 'block' && r.tab === 'none' : r.tren === 'none' && r.tab === 'flex'), J(r));
    }
    // dải báo đơn / nhắc việc (.bao-don của BaoDonXong / DaiNhacViec, order:-1 trong .phone) phải nằm DƯỚI thanh trên, giữa màn
    const bd = await t.evaluate(() => { const d = document.createElement('div'); d.className = 'nt-state on bao-don'; d.textContent = 'x'; document.querySelector('.phone').appendChild(d);
      const a = document.querySelector('.mr-tren').getBoundingClientRect(), b = d.getBoundingClientRect(); d.remove(); return { trenDay: Math.round(a.bottom), y: Math.round(b.top), x: Math.round(b.left), r: Math.round(innerWidth - b.right) }; });
    k('A7 [1440] dải báo đơn / nhắc việc nằm dưới thanh trên, giữa màn', bd.y >= bd.trenDay && Math.abs(bd.x - bd.r) <= 1, J(bd));
    await t.locator('.mr-tren nav button', { hasText: 'Giỏ hàng' }).click();
    k('A7 [1440] bấm "Giỏ hàng" → /giohang', await doi(t, async () => url(t) === '/giohang'), url(t));
    await t.locator('.mr-tren .mr-qr').click();
    k('A7 [1440] bấm "Mã thành viên" → /mathanhvien', await doi(t, async () => url(t) === '/mathanhvien'), url(t));
    await t.locator('.mr-tren .mr-logo').click();
    k('A7 [1440] bấm logo → /trangchu', await doi(t, async () => url(t) === '/trangchu'), url(t));
    await mo(t, '/mon/tra-an-mi-lo');
    await t.locator('#detail .detail-addcart').click();
    const tb = await doi(t, async () => { const r = await hop(t, '.toast.show'); return !!r && r.x > 0 && r.r < 1440 && r.b < 900; });
    k('A7 [1440] thêm vào giỏ: thông báo hiện trong màn, giỏ thành 3, quay lại trang trước', tb && (await doi(t, async () => (await t.locator('.mr-tren .tab-so').innerText()) === '3')));
  });
  ca('k5-che-do-sua-1440', { rong: 1440, cao: 900, ve: true }, async (t) => {
    await mo(t, '/trangchu');
    k('A7 [1440] Chế độ sửa: thanh sửa hiện, giữa màn, rộng ≤ 760, sát đáy (thanh tab dưới đã ẩn)', await doi(t, async () => { const b = await hop(t, '.cms-bar'); return (await hien(t, '.cms-bar')) && b.w <= 760 && Math.abs(b.x - (1440 - b.r)) <= 1 && b.b <= 900 && b.b >= 860; }), J(await hop(t, '.cms-bar')));
    await t.locator('.mr-tren nav button', { hasText: 'Menu' }).click();
    k('A7 [1440] Chế độ sửa: thanh trên vẫn chuyển màn', await doi(t, async () => url(t) === '/menu'), url(t));
    // cuộn tới cuối Trang chủ (chân trang chỉ ở Trang chủ — KH-CHAN-TRANG-2): chân trang (sau .screen) không bị thanh sửa che; mục giờ POS có nút 🔒 / ✎
    await t.locator('.mr-tren nav button', { hasText: 'Trang chủ' }).click();
    await doi(t, async () => url(t) === '/trangchu' && (await t.locator('.ctw').count()) === 1);
    const doCuoi = () => t.evaluate(() => { const s = document.querySelector('.screens'); s.scrollTop = s.scrollHeight;
      const c = document.querySelector('.ctw .ctw-giua').getBoundingClientRect(), b = document.querySelector('.cms-bar').getBoundingClientRect();
      return c.bottom <= b.top && document.querySelectorAll('.cms-pen[data-but="ct.pos"]').length > 0; });
    await doi(t, doCuoi, 6000);
    const r = await t.evaluate(() => { const c = document.querySelector('.ctw .ctw-giua').getBoundingClientRect(), b = document.querySelector('.cms-bar').getBoundingClientRect(); return { chanDay: Math.round(c.bottom), suaDinh: Math.round(b.top) }; });
    k('A7 [1440] Chế độ sửa, cuộn tới cuối: chân trang nằm TRÊN thanh sửa', r.chanDay <= r.suaDinh, J(r));
    // §11: MỌI mục đang hiện ở chân trang có nút ✎ / 🔒 RIÊNG và BẤM ĐƯỢC (tâm nút trúng chính nút — không bị nút khác / thanh sửa che)
    // Kiểu B (KH-CHAN-TRANG-3): Hộ kinh doanh không tiêu đề (nhãn ct.hkd.*); dòng của Liên hệ / Chính sách / Hỗ trợ nằm trong nhóm gập — mở từng nhóm (mỗi lúc một nhóm) rồi kiểm
    const docBut = (ds) => t.evaluate((ds) => Object.fromEntries(ds.map((x) => { const ps = [...document.querySelectorAll(`.cms-pen[data-but="${x}"]`)].filter((p) => p.closest('.cms-lop'));
      const ok = ps.filter((p) => { const q = p.getBoundingClientRect(), e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return e === p || p.contains(e); });
      const chan = [...document.querySelectorAll('.ctw [data-nd]')].some((e) => e.dataset.nd === x);
      return [x, { chan, but: ps.length, bamDuoc: ok.length, khoa: ps.some((p) => p.textContent === '🔒') }]; })), ds);
    const bam = await docBut(['brand.ten', 'ct.moTa', 'ct.hkd.diaChi', 'pl.lh.t', 'ct.pos', 'pl.cs.t', 'pl.ht.t']);
    for (const [nhom, khoa] of [['lh', 'pl.lh.gio'], ['cs', BAT_DK ? 'pl.cs.dkgd' : 'pl.cs.riengTu' /* dòng ĐẦU của nhóm (nằm trong màn) */], ['ht', 'pl.ht.don']]) {
      await t.locator(`.ctw [aria-controls="ctw-bd-${nhom}"]`).evaluate((b) => b.click()); // bấm thẳng nút nhóm (không qua toạ độ — bút ✎ của tiêu đề nằm sát)
      await doi(t, async () => { const r = await docBut([khoa]); return r[khoa].bamDuoc > 0; }, 4000);
      Object.assign(bam, await docBut([khoa]));
      if (nhom === 'cs' && BAT_DK) { // bản bật: Chính sách riêng tư thành dòng 5 (ngoài màn) — cuộn tới rồi kiểm bút riêng của nó (soát 2b N1)
        await t.locator('.ctw [data-nd="pl.cs.riengTu"]').evaluate((e) => e.scrollIntoView({ block: 'center' }));
        await doi(t, async () => (await docBut(['pl.cs.riengTu']))['pl.cs.riengTu'].bamDuoc > 0, 4000);
        Object.assign(bam, await docBut(['pl.cs.riengTu']));
      }
    }
    const KHOA_CHAN = Object.keys(bam);
    const thieu = KHOA_CHAN.filter((x) => !bam[x].chan || !bam[x].bamDuoc);
    k('A6 [1440] Chế độ sửa: mọi mục chân trang (chữ + giờ 🔒 POS) có nút riêng, bấm được; giờ POS hiện 🔒', thieu.length === 0 && bam['ct.pos'].khoa, J(thieu.length ? Object.fromEntries(thieu.map((x) => [x, bam[x]])) : bam['ct.pos']));
  });
  ca('tat-thanh-tren-1440', { rong: 1440, cao: 900, ve: true, nd: { 'hien.mr.tren': false } }, async (t) => {
    await mo(t, '/trangchu');
    const r = await doi(t, async () => { const x = await t.evaluate(() => { const tb = document.querySelector('.tabbar'), b = document.querySelector('.cms-bar'); return { tren: !!document.querySelector('.mr-tren'), tab: tb && getComputedStyle(tb).display, tabDinh: tb && tb.getBoundingClientRect().top, suaDay: b && b.getBoundingClientRect().bottom }; }); return !x.tren && x.tab === 'flex' && x.suaDay && x.suaDay <= x.tabDinh; });
    k('A6/A7 [1440] tắt hien.mr.tren: không thanh trên, thanh tab dưới hiện lại, thanh sửa nằm TRÊN thanh tab (không chồng)', r, J(await t.evaluate(() => ({ tren: !!document.querySelector('.mr-tren'), tab: getComputedStyle(document.querySelector('.tabbar')).display, tabDinh: document.querySelector('.tabbar').getBoundingClientRect().top, sua: document.querySelector('.cms-bar') && document.querySelector('.cms-bar').getBoundingClientRect().bottom }))));
    // cuộn tới cuối: chân trang web (KH-PHAP-LY-1, mọi cỡ màn) vẫn hiện, phần chữ cuối nằm TRÊN thanh sửa (đệm theo thanh tab + thanh sửa)
    await t.evaluate(() => { const s = document.querySelector('.screens'); s.scrollTop = s.scrollHeight; });
    const c = await t.evaluate(() => { const e = document.querySelector('.ctw .ctw-giua'), b = document.querySelector('.cms-bar'); return e ? { day: Math.round(e.getBoundingClientRect().bottom), sua: Math.round(b.getBoundingClientRect().top) } : 'khong-co'; });
    k('A6/A7 [1440] tắt hien.mr.tren: chân trang vẫn hiện, cuộn tới cuối không bị thanh sửa / thanh tab che', c !== 'khong-co' && c.day <= c.sua, J(c));
  });

  ca('admin-1440', { rong: 1440, cao: 900, dn: false }, async (t) => {
    await mo(t, '/admin');
    await t.waitForSelector('#qt-dang-nhap');
    const r = await t.evaluate(() => { const f = document.querySelector('#qt-dang-nhap').getBoundingClientRect(); return { x: Math.round(f.left), r: Math.round(innerWidth - f.right), w: Math.round(f.width), tren: !!document.querySelector('.mr-tren') }; });
    k('A7 [1440 /admin] khu quản trị: form đăng nhập giữa màn, rộng ≤ 760, không thanh trên của App khách', r.w <= 760 && r.w > 200 && Math.abs(r.x - r.r) <= 1 && !r.tren, J(r));
  });

  const DONG = Number(process.env.SONG_SONG || 4);
  for (let i = 0; i < viec.length; i += DONG) await Promise.all(viec.slice(i, i + DONG).map((f) => f()));
  await trinh.close();
}

module.exports = { dungMayRong };
