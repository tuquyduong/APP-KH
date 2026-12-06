#!/usr/bin/env node
// THỬ KH-VI-2b — dòng Quà chào mừng ở Thanh toán (bản 4: dòng THÔNG TIN "Trong đó trả bằng Quà chào mừng X" NGAY DƯỚI Tổng cộng, không dấu −) và ở đơn ("Đã trả bằng Quà chào mừng X").
// Nguồn trường: bản hẹn POS VI-QUA-2 (thiet_ke/trao_doi/TRA_LOI_POS_04122026.md mục 1.1, DINH_CHINH_POS_GUI_APPKH_05122026.md mục 2) — chưa vào hợp đồng.
// App CHỈ HIỆN số POS trả: POST /gio/bao-gia → qua_chao_mung_dung_duoc; POST /don, GET /don/:ma → tra_qua_chao_mung (số nguyên đồng; kiểu lạ → 0 → không vẽ).
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): hàm thuần + đọc nguồn + danh mục · Phần 2: App thật trong Chromium 390×844, POS giả.
// Chạy: node cong_cu/thu_KHVI2b.js → dòng cuối "n đạt · m hỏng".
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
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const doc = (f) => boChuThich(docTho(f));
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } };

const KHOA_MOI = ['tt.qua.tra', 'vt.qua.daTra', 'hien.don.qua'];
// Giá trị POS "kiểu lạ": mọi thứ không phải số nguyên ≥ 0 → App coi là 0 (không vẽ, không số bịa).
const LA = [null, undefined, '20000', -5000, 2000.5, NaN, Infinity, {}, [], true, '', 'abc'];

(async () => {
  console.log('Phần 1 — hàm thuần, đọc nguồn, danh mục');
  let D = {};
  try { D = await nap('src/datDon.js'); } catch (e) { k('nạp src/datDon.js', false, String(e.message).split('\n')[0]); }

  await thu('A1', async () => {
    const bg = (x) => ((D.docBaoGia && D.docBaoGia({ tong: 60000, ...(x === undefined ? {} : { qua_chao_mung_dung_duoc: x }) })) || {}).quaDung;
    const dd = (x) => ((D.docDatDon && D.docDatDon({ ma_don: 'D1', ...(x === undefined ? {} : { tra_qua_chao_mung: x }) })) || {}).traQua;
    const dn = (x) => ((D.docDon && D.docDon({ don: { ma: 'D1', mon: [], ...(x === undefined ? {} : { tra_qua_chao_mung: x }) } })) || {}).traQua;
    for (const [ten, f] of [['docBaoGia.quaDung', bg], ['docDatDon.traQua', dd], ['docDon.traQua', dn]]) {
      k(`A1 ${ten}: 20000 → 20000`, f(20000) === 20000, String(f(20000)));
      k(`A1 ${ten}: 0 → 0 và thiếu trường → 0`, f(0) === 0 && f() === 0, `${f(0)} / ${f()}`);
      const sai = LA.filter((x) => f(x) !== 0);
      k(`A1 ${ten}: null / chuỗi / âm / lẻ / NaN / vô cùng / đối tượng → 0`, sai.length === 0, sai.map(String).join(','));
    }
    k('A1 docSoQua (MỘT quy tắc dùng chung): 5000 → 5000, "5000" → 0, -1 → 0', !!D.docSoQua && D.docSoQua(5000) === 5000 && D.docSoQua('5000') === 0 && D.docSoQua(-1) === 0);
    // Đường tiền: App không tự trừ — `tong` của MỌI hàm đọc giữ nguyên số POS khi có quà (đối chứng thuần, chạy cả ở cổng không trình duyệt)
    const tongBg = D.docBaoGia && D.docBaoGia({ tong: 60000, tam_tinh: 60000, qua_chao_mung_dung_duoc: 20000 });
    const tongDd = D.docDatDon && D.docDatDon({ ma_don: 'D1', tong: 60000, con_lai: 40000, tra_qua_chao_mung: 20000 });
    const tongDn = D.docDon && D.docDon({ don: { ma: 'D1', tong: 60000, mon: [], tra_qua_chao_mung: 20000 } });
    k('A3 `tong` KHÔNG đổi khi có quà ở docBaoGia / docDatDon / docDon (App không tự trừ)', !!tongBg && !!tongDd && !!tongDn && tongBg.tong === 60000 && tongBg.tamTinh === 60000 && tongDd.tong === 60000 && tongDd.conLai === 40000 && tongDn.tong === 60000,
      JSON.stringify([tongBg && tongBg.tong, tongDd && tongDd.tong, tongDn && tongDn.tong]));
    const tb = D.traBangTaiKhoan;
    k('A2 traBangTaiKhoan: ví bật + số dư > 0 → có; ví tắt / số dư 0 / thiếu / chuỗi / NaN → không (không đọc báo giá)', typeof tb === 'function' && tb(true, 20000) === true && tb(true, 1) === true && tb(false, 180600) === false && tb(true, 0) === false && tb(true, null) === false && tb(true, undefined) === false && tb(true, '20000') === false && tb(true, NaN) === false && tb(true, -5) === false,
      typeof tb === 'function' ? JSON.stringify([tb(true, 20000), tb(false, 180600), tb(true, 0), tb(true, null), tb(true, '20000'), tb(true, NaN)]) : 'chưa có hàm');
    const donJsx = doc('src/pages/Don.jsx');
    k('A1 Chi tiết đơn (đọc thô layChiTietDon) dùng docSoQua MỘT lần, không đọc trường thô ở chỗ khác — không chép quy tắc', /so=\{docSoQua\(don\.tra_qua_chao_mung\)\}/.test(donJsx) && (donJsx.match(/tra_qua_chao_mung/g) || []).length === 1);
  });

  // A4 (canTuPos): KHÔNG làm được — thu_KHMUA1b A2 cấm mục `moi` trên GET /don/:ma ngoài 4 việc POS đã liệt kê; gỡ cần `## Bài thử cũ sửa` (xem trang_thai.md › Câu hỏi 2).
  await thu('A5', async () => {
    const { DANH_MUC } = await nap('src/noiDung/nd/index.js');
    const theoKhoa = new Map(DANH_MUC.map((x) => [x.khoa, x]));
    const thieu = KHOA_MOI.filter((x) => !theoKhoa.has(x));
    k('A5 danh mục có đủ 3 khoá mới (tt.qua.tra, vt.qua.daTra, hien.don.qua)', thieu.length === 0, thieu.join(','));
    k('A5 chữ mặc định đúng phiếu bản 4: "Trong đó trả bằng Quà chào mừng" / "Đã trả bằng Quà chào mừng"', (theoKhoa.get('tt.qua.tra') || {}).macDinh === 'Trong đó trả bằng Quà chào mừng' && (theoKhoa.get('vt.qua.daTra') || {}).macDinh === 'Đã trả bằng Quà chào mừng');
    k('A5 hien.don.qua là công tắc bật sẵn', (theoKhoa.get('hien.don.qua') || {}).loai === 'battat' && (theoKhoa.get('hien.don.qua') || {}).macDinh === true);
    const nhom = (await nap('src/noiDung/manNhom.js')).NHOM_THEO_TRANG;
    const manCua = (kh) => (theoKhoa.get(kh) || {}).man;
    const toi = ['giohang', 'thanhtoan', 'theodoi', 'don'].filter((t) => !(nhom[t] || []).includes(manCua('tt.qua.tra')) || !(nhom[t] || []).includes(manCua('vt.qua.daTra')) || !(nhom[t] || []).includes(manCua('hien.don.qua')));
    k('A5 mục mới tới được ở /admin: nhóm của chúng gắn vào Giỏ hàng (BangTien đọc khoá), Thanh toán, Theo dõi đơn, Chi tiết đơn (manNhom.js)', toi.length === 0, toi.join(','));
    const gh = doc('src/pages/GioHang.jsx'), tt = doc('src/pages/ThanhToan.jsx'), td = doc('src/pages/TheoDoiDon.jsx'), dj = doc('src/pages/Don.jsx');
    k('A5 ba màn đọc chữ qua danh mục (tt.qua.tra trong BangTien, vt.qua.daTra) + công tắc hien.don.qua, không viết thẳng', /tt\.qua\.tra/.test(gh) && /vt\.qua\.daTra/.test(td) && /vt\.qua\.daTra/.test(dj) && [gh, td, dj].every((s) => /hien\.don\.qua/.test(s)));
    k('A2 Thanh toán chỉ truyền hienQua khi KHÔNG trả QR (bản 4: dòng quà thông tin nằm TRONG BangTien, dưới Tổng cộng); Giỏ hàng không truyền', /<BangTien[^>]*hienQua=\{traBangTaiKhoan\(dungVi, soDu\)\}/.test(tt) && !/<BangTien[^>]*hienQua/.test(gh) && !/hienQua\s*=\s*(true|\{true\})/.test(gh));
    k('A5 không chữ "nợ" trong chữ mặc định mới', KHOA_MOI.every((x) => !/(^|[^\p{L}])nợ([^\p{L}]|$)/iu.test(String((theoKhoa.get(x) || {}).macDinh || ''))));
  });

  console.log('Phần 2 — App thật trong Chromium');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await thu('Chromium', () => trinhDuyet(pw));
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

// ───────────── Phần 2 ─────────────
const MAY = '2026-12-08T10:00:00+07:00';
const BAY0 = '2026-12-08T10:00:00';
const LY = { ma: 'TLB', so_luong: 2, ghi_chu: '' };
const DON0 = { ma: 'DA1', so_hd: 'HD001', ngay: '2026-12-08T09:30:00', tong: 60000, tien_trinh: 'da_tra', thanh_toan: null, cach_tra: 'vi', giu_vi: 60000, con_lai: 0, qr: null, mon: [{ ma: 'TLB', ten: 'Trà Lục Bảo', so_luong: 2, thanh_tien: 60000, ghi_chu: '', loai: '', topping: [] }] };

async function trinhDuyet(pw) {
  const esbuild = require('esbuild');
  const goiApp = (await esbuild.build({
    stdin: { contents: `import './main.jsx';`, resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
    bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' },
  })).outputFiles[0].text;
  const cssTron = (f) => docTho(f).replace(/@import\s+'\.\/([^']+)';/g, (_, t) => cssTron(path.posix.join(path.posix.dirname(f), t)));
  const dauCss = [...docTho('src/main.jsx').matchAll(/import '\.\/(giaoDien\/[^']+\.css)'/g)].map((m) => 'src/' + m[1]);
  const conCss = fs.readdirSync(path.join(GOC, 'src/giaoDien')).filter((f) => f.endsWith('.css')).map((f) => 'src/giaoDien/' + f).filter((f) => !dauCss.includes(f));
  const css = dauCss.concat(conCss).map(cssTron).join('\n');
  const HTML = docTho('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${css}</style></head>`);
  const { DANH_MUC } = await nap('src/noiDung/nd/index.js');
  const KHOA_ND = new Set(DANH_MUC.map((m) => m.khoa));
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const URL0 = 'http://kh.test';
  const anhDir = process.env.LUU_ANH_DIR || '';
  const rong = Number(process.env.RONG_MAN) || 390;
  const ndThieu = new Set();
  const { dauVet } = await nap('src/luuMay.js');

  // S.qua = giá trị `qua_chao_mung_dung_duoc` của báo giá ('khong' → bỏ trường); S.don = thân `don` của GET /don/:ma (đổi giữa chừng được)
  async function may(ten, S0, chay) {
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    const S = { sdt: '0909123456', vi: 180600, qua: 20000, bay: BAY0, gio: [LY], luu: {}, goi: [], loiTrang: [], don: DON0, ...S0 };
    await ctx.addInitScript(({ gio, luu, chu0 }) => {
      if (location.protocol !== 'http:' || sessionStorage.getItem('da_gieo')) return;
      sessionStorage.setItem('da_gieo', '1');
      localStorage.setItem('kh_ngay_man_dau', '2026-12-08');
      localStorage.setItem('kh_token', 'tok-A'); localStorage.setItem('kh_chu', chu0);
      localStorage.setItem('kh_gio', JSON.stringify(gio));
      localStorage.setItem('kh_qua_bao', '1');
      for (const [kh, v] of Object.entries(luu)) localStorage.setItem(kh, v);
    }, { gio: S.gio, luu: S.luu, chu0: dauVet(S.sdt) });
    await ctx.route(`${URL0}/**`, async (r) => {
      const req = r.request(), u = new URL(req.url()), p = u.pathname, pt = req.method();
      const json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
      if (p === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: goiApp });
      if (!p.startsWith('/api/kh')) return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
      const duong = p.slice('/api/kh'.length), auth = req.headers().authorization || '';
      S.goi.push({ pt, duong });
      if (duong === '/gio-vang') return json(200, { success: true, dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] });
      if (duong === '/hang') return json(200, { success: true, data: [] });
      if (duong === '/gio-hoat-dong') return json(200, { success: true, bay_gio: S.bay, dang_mo: true, nhan_don: true, hom_nay: { mo: '07:00', dong: '22:00' }, mo_lai_luc: null, thong_bao: '', lich_tuan: [], ngay_nghi: [] });
      if (duong === '/menu') return json(200, { success: true, data: [{ ma: 'TLB', ten: 'Trà Lục Bảo', nhom: 'Trà', gia: 30000, con_hang: true, gia_hang: [] }] });
      if (duong === '/chuong-trinh' || duong === '/quang-cao') return json(200, { success: true, bay_gio: S.bay, data: [] });
      if (duong === '/goi-nap') return json(200, { success: true, data: [] });
      if (duong === '/giao/cai-dat') return json(200, { success: true, mo: false });
      if (!/tok-A/.test(auth)) return json(401, { error: 'Phiên đăng nhập đã hết', code: 'KH_TOKEN_SAI' });
      if (duong === '/toi') return json(200, { success: true, khach: { sdt: S.sdt, ten: 'Linh', xung_ho: 'chi', dia_chi: null, qr: 'QR', hang: null, so_du_vi: S.vi, qua_chao_mung: null, co_pin: true } });
      if (duong === '/diem') return json(200, { success: true, points: 0, history: [] });
      if (duong === '/voucher') return json(200, { success: true, data: [], ma_khach_moi: [] });
      if (duong === '/gia-han') return json(200, { success: true, token: 'tok-A', het_han: '2027-01-08T08:00:00' });
      if (duong === '/gio/bao-gia') return json(200, { success: true, dong: [], tam_tinh: 60000, giam: [], phi_giao: 0, tong: 60000, ma_giam_loi: null, voucher_loi: [], ...(S.qua === 'khong' ? {} : { qua_chao_mung_dung_duoc: S.qua }) });
      if (duong.startsWith('/don/') && pt === 'GET') return json(200, { success: true, don: S.don });
      if (duong === '/don' && pt === 'GET') return json(200, { success: true, trang: 1, con_nua: false, data: [] });
      if (duong === '/don' && pt === 'POST') { // đặt đơn: POS trả tra_qua_chao_mung = 0 lúc vừa đặt (vi_qr chưa chốt, bản 2); đơn thành chờ trả để Theo dõi hỏi lại
        S.dat = (S.dat || 0) + 1; S.don = { ...S.don, tien_trinh: 'cho_tra', cach_tra: 'vi_qr', giu_vi: 20000, con_lai: 40000, tra_qua_chao_mung: 0, qr: { chuoi: '00020101021238570010A000000727', het_han: '2026-12-08T10:15:00' } };
        return json(200, { success: true, ma_don: 'DA1', tong: 60000, giu_vi: 20000, con_lai: 40000, tien_trinh: 'cho_tra', tra_qua_chao_mung: 0, qr: S.don.qr });
      }
      return json(500, { error: 'chưa giả', code: 'LOI_MAY_CHU' });
    });
    const t = await ctx.newPage(); t.on('pageerror', (e) => S.loiTrang.push(e.message)); t.setDefaultTimeout(6000);
    await t.clock.install({ time: new Date(MAY) }); await t.clock.resume();
    try { await chay(t, S); } catch (e) { k(`ca ${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, S.loiTrang.length === 0, S.loiTrang[0]);
    await ctx.close();
  }
  const mo = async (t, duong) => { await t.goto(URL0 + duong); await t.waitForSelector('.phone'); };
  const chu = (t, sel) => t.locator(sel).first().innerText().catch(() => '');
  const co = async (t, sel) => (await t.locator(sel).count()) > 0;
  const doi = async (t, fn, ms = 6000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return true; await t.waitForTimeout(40); } return false; };
  const doiChu = (t, sel, mau, ms) => doi(t, async () => mau.test(await chu(t, sel)), ms);
  const chup = async (t, ten) => { if (anhDir) await t.screenshot({ path: path.join(anhDir, `${ten}${rong === 390 ? '' : '_' + rong}.png`) }); };
  const gomNd = async (t) => { for (const kh of await t.evaluate(() => [...document.querySelectorAll('[data-nd]')].map((e) => e.getAttribute('data-nd')))) if (!KHOA_ND.has(kh)) ndThieu.add(kh); };
  const khongNo = async (t) => !/(^|[^\p{L}])nợ([^\p{L}]|$)/iu.test(await t.evaluate(() => document.body.innerText));
  const soBaoGia = (S) => S.goi.filter((g) => g.pt === 'POST' && g.duong === '/gio/bao-gia').length;
  const DONG_TT = '#checkout [data-nd="tt.qua.tra"]', DONG_DON = '[data-nd="vt.qua.daTra"]';
  const sanSang = (t) => doiChu(t, '#checkout .nut-dat', /\d\.000đ/);

  const CA = [];
  const them = (ten, S0, f) => CA.push(() => may(ten, S0, f));

  // ── A2 Thanh toán
  const BAT_VI = { kh_dung_vi: '1' }; // công tắc "Trừ từ số dư ví" nhớ lần trước = bật
  them('A2 trả bằng ví (số dư đủ)', { vi: 180600, luu: BAT_VI }, async (t, S) => {
    await mo(t, '/thanhtoan'); await sanSang(t);
    const ok = await doi(t, () => co(t, DONG_TT));
    k('A2 vi + 20.000đ → dòng "Trong đó trả bằng Quà chào mừng 20.000đ" (KHÔNG dấu −)', ok && /^Trong đó trả bằng Quà chào mừng\s*20\.000đ$/.test((await chu(t, DONG_TT + ' >> xpath=..')).replace(/\s+/g, ' ').trim()), await chu(t, DONG_TT + ' >> xpath=..'));
    k('A2 nút vẫn theo tổng POS ("Trừ ví 60.000đ") — App không tự trừ / tính lại', /Trừ ví 60\.000đ/.test(await chu(t, '#checkout .nut-dat')), await chu(t, '#checkout .nut-dat'));
    k('A2 (bản 4) dòng nằm TRONG bảng tiền, NGAY DƯỚI dòng "Tổng cộng", không có thẻ riêng', await t.locator(`${DONG_TT} >> xpath=../preceding-sibling::*[1][contains(@class,"total")]`).count() === 1 && await t.locator('#checkout .bang-tien:has([data-nd="tt.qua.tra"])').count() === 1 && await t.locator(`${DONG_TT} >> xpath=../following-sibling::*`).count() === 0);
    const banTien = (await chu(t, '#checkout .bang-tien:has([data-nd="tt.qua.tra"])')).replace(/\s+/g, ' ');
    k('A2 dòng quà là dòng THÔNG TIN (không lớp discount, không lớp total = chữ thường cỡ dòng phụ, không dấu −); "Tổng cộng" vẫn 60.000đ (không trừ thêm)', !(await t.locator(`${DONG_TT} >> xpath=..`).evaluate((e) => e.classList.contains('discount') || e.classList.contains('total'))) && !/−/.test(banTien) && /Tổng cộng\s*60\.000đ/.test(banTien), banTien);
    const truoc = soBaoGia(S);
    await t.locator('#checkout .the-vi').click(); // tắt công tắc ví → trả QR
    k('A2 tắt ví (trả QR) → dòng MẤT ngay', await doi(t, async () => !(await co(t, DONG_TT))));
    k('A2 đổi cách trả KHÔNG gọi lại báo giá', soBaoGia(S) === truoc, `${truoc} → ${soBaoGia(S)}`);
    await t.locator('#checkout .the-vi').click();
    k('A2 bật lại ví → dòng hiện lại, vẫn không gọi lại báo giá', (await doi(t, () => co(t, DONG_TT))) && soBaoGia(S) === truoc);
    k('A5 hiện trong ảnh: không chữ "nợ"', await khongNo(t));
    await chup(t, 'tt_qua_vi');
    await gomNd(t);
  });

  them('A2 vi_qr (số dư thiếu)', { vi: 20000, luu: BAT_VI }, async (t) => {
    await mo(t, '/thanhtoan'); await doiChu(t, '#checkout .nut-dat', /Trừ ví 20\.000đ \+ QR 40\.000đ/);
    k('A2 vi_qr + 20.000đ → dòng hiện', await doi(t, () => co(t, DONG_TT)));
    await chup(t, 'tt_qua_vi_qr');
  });

  them('A2 trả QR (số dư 0)', { vi: 0, luu: BAT_VI }, async (t) => {
    await mo(t, '/thanhtoan'); await sanSang(t); await t.waitForTimeout(500);
    k('A2 số dư 0 → trả QR + báo giá có quà → KHÔNG dòng', !(await co(t, DONG_TT)));
  });
  them('A2 trả QR (ví tắt, số dư đủ)', { vi: 180600 }, async (t) => {
    await mo(t, '/thanhtoan'); await sanSang(t); await t.waitForTimeout(500);
    k('A2 ví đang tắt (mặc định) + báo giá có quà → KHÔNG dòng', !(await co(t, DONG_TT)) && /Thanh toán qua QR/.test(await chu(t, '#checkout .nut-dat')));
  });

  for (const [ten, qua] of [['0', 0], ['thiếu trường', 'khong'], ['chuỗi "20000"', '20000'], ['âm', -5000], ['lẻ 2000.5', 2000.5], ['null', null]]) {
    them(`A2 quà ${ten}`, { qua, luu: BAT_VI }, async (t) => {
      await mo(t, '/thanhtoan'); await sanSang(t); await t.waitForTimeout(500);
      k(`A2 qua_chao_mung_dung_duoc ${ten} + trả ví → KHÔNG dòng, không số bịa`, !(await co(t, DONG_TT)) && !/Quà chào mừng/.test(await chu(t, '#checkout')));
    });
  }

  // Giỏ hàng cũng dùng BangTien nhưng KHÔNG truyền hienQua → báo giá có quà vẫn KHÔNG dòng quà (kể cả ví bật, số dư đủ)
  them('A2 Giỏ hàng: không dòng quà', { vi: 180600, luu: BAT_VI }, async (t) => {
    await mo(t, '/giohang'); const vebang = await doiChu(t, '#cart .bang-tien', /Tổng cộng\s*60\.000đ/); await t.waitForTimeout(500);
    k('A2 Giỏ hàng: bảng tiền vẽ (Tổng cộng 60.000đ) VÀ không có dòng "Trong đó trả bằng Quà chào mừng"', vebang && !(await co(t, '[data-nd="tt.qua.tra"]')) && !/Quà chào mừng/.test(await chu(t, '#cart')), await chu(t, '#cart .bang-tien'));
  });

  // ── A3 Xác nhận đơn (Theo dõi đơn) + Chi tiết đơn
  const MAN = [['Theo dõi đơn', (ma) => `/don/${ma}`, '#tracking'], ['Chi tiết đơn', (ma) => `/taikhoan/donhang/${ma}`, '#orderdetail']];
  for (const [man, duong, goc] of MAN) {
    them(`A3 ${man}: có quà`, { don: { ...DON0, tra_qua_chao_mung: 20000 } }, async (t) => {
      await mo(t, duong('DA1'));
      const ok = await doi(t, () => co(t, `${goc} ${DONG_DON}`));
      k(`A3 ${man}: tra_qua_chao_mung 20.000 → "Đã trả bằng Quà chào mừng 20.000đ" (KHÔNG dấu −)`, ok && /^Đã trả bằng Quà chào mừng\s*20\.000đ$/.test((await chu(t, `${goc} ${DONG_DON} >> xpath=..`)).replace(/\s+/g, ' ').trim()), await chu(t, `${goc} ${DONG_DON} >> xpath=..`));
      k(`A3 ${man}: tổng đơn vẫn 60.000đ (không trừ quà)`, /60\.000đ/.test(await chu(t, goc)));
      k(`A3 ${man}: không chữ "nợ"`, await khongNo(t));
      await chup(t, man === 'Theo dõi đơn' ? 'don_qua_theodoi' : 'don_qua_chitiet');
      await gomNd(t);
    });
    for (const [ten, v] of [['0', 0], ['thiếu', undefined], ['chuỗi', '20000'], ['âm', -1], ['lẻ', 2000.5], ['null', null]]) {
      them(`A3 ${man}: quà ${ten}`, { don: { ...DON0, ...(v === undefined ? {} : { tra_qua_chao_mung: v }) } }, async (t) => {
        await mo(t, duong('DA1')); await doi(t, () => co(t, `${goc} .summary-row, ${goc} .cart-item`)); await t.waitForTimeout(500);
        k(`A3 ${man}: tra_qua_chao_mung ${ten} → KHÔNG dòng`, !(await co(t, `${goc} ${DONG_DON}`)) && !/Quà chào mừng/.test(await chu(t, goc)));
      });
    }
    them(`A3 ${man}: đơn huỷ có số`, { don: { ...DON0, tien_trinh: 'da_huy', tra_qua_chao_mung: 20000, hoan_vao_tai_khoan: 40000 } }, async (t) => {
      await mo(t, duong('DA1'));
      k(`A3 ${man}: đơn huỷ còn số quà đã trừ → vẫn hiện như POS trả`, await doi(t, () => co(t, `${goc} ${DONG_DON}`)));
    });
  }

  // vi_qr: lúc vừa đặt POS trả 0 (không vẽ) → tiền QR về, GET /don/:ma có số → hiện ở lần hỏi lại (Theo dõi đơn hỏi mỗi 3 giây khi chờ trả)
  them('A3 vi_qr: 0 lúc đặt → có số sau khi tiền về', { don: { ...DON0, tien_trinh: 'cho_tra', cach_tra: 'vi_qr', giu_vi: 20000, con_lai: 40000, tra_qua_chao_mung: 0, qr: { chuoi: '00020101021238570010A000000727', het_han: '2026-12-08T10:15:00' } } }, async (t, S) => {
    await mo(t, '/don/DA1'); await doiChu(t, '#tracking', /40\.000đ/); await t.waitForTimeout(400);
    k('A3 vi_qr vừa đặt (số 0) → KHÔNG dòng', !(await co(t, `#tracking ${DONG_DON}`)));
    S.don = { ...S.don, tien_trinh: 'da_tra', tra_qua_chao_mung: 20000 };
    await t.clock.fastForward('00:04');
    k('A3 tiền QR về, GET /don/:ma có số 20.000 → dòng hiện (đọc lại từ đơn, không lấy số báo giá)', await doi(t, () => co(t, `#tracking ${DONG_DON}`)));
  });

  // Luồng thật: Thanh toán (vi_qr, thấy dòng "Trong đó trả bằng Quà chào mừng 20.000đ") → nhập PIN → POST /don trả 0 → Theo dõi đơn KHÔNG vẽ (không lấy số báo giá) → POS có số → vẽ ở lần hỏi lại
  them('A3 luồng Thanh toán → đặt đơn vi_qr → Theo dõi đơn', { vi: 20000, luu: BAT_VI }, async (t, S) => {
    await mo(t, '/thanhtoan'); await doiChu(t, '#checkout .nut-dat', /Trừ ví 20\.000đ \+ QR 40\.000đ/);
    k('A2 trước khi đặt: dòng "Trong đó trả bằng Quà chào mừng 20.000đ" có ở Thanh toán', await doi(t, () => co(t, DONG_TT)));
    await t.locator('#checkout .nut-dat').click();
    await t.waitForSelector('.pin-pad');
    for (const c of '1234') await t.locator('.pin-pad button', { hasText: new RegExp(`^${c}$`) }).click();
    await t.locator('.pin-pad button', { hasText: 'Xác nhận' }).click();
    k('A3 đặt đơn thành công → sang Theo dõi đơn (/don/DA1)', await doi(t, async () => new URL(t.url()).pathname === '/don/DA1'), new URL(t.url()).pathname);
    await doiChu(t, '#tracking', /40\.000đ/); await t.waitForTimeout(500);
    k('A3 POST /don trả tra_qua_chao_mung = 0 → màn xác nhận KHÔNG vẽ dòng, và KHÔNG lấy số báo giá (20.000đ) vẽ thay', S.dat === 1 && !(await co(t, `#tracking ${DONG_DON}`)));
    S.don = { ...S.don, tien_trinh: 'da_tra', tra_qua_chao_mung: 20000 };
    await t.clock.fastForward('00:04');
    k('A3 tiền QR về → lần hỏi lại GET /don/:ma có số → dòng "Đã trả bằng Quà chào mừng 20.000đ"', await doi(t, () => co(t, `#tracking ${DONG_DON}`)));
  });

  // Tờ hoá đơn POS (hoa_don[]): dòng quà nằm sau tờ, vẫn hiện; 0 → không
  const DAU_TO = 'Dòng riêng của tờ POS'; // chữ KHÔNG trùng danh sách món dự phòng (don.mon) → thấy chữ này = tờ POS thật được vẽ
  const HOA_DON = [{ loai: 'dong', trai: DAU_TO, phai: '60.000đ' },{ loai: 'tong', trai: 'Tổng cộng', phai: '60.000đ', dam: true }];
  for (const [man, duong, goc] of MAN) {
    them(`A3 ${man}: có tờ hoá đơn POS + quà`, { don: { ...DON0, hoa_don: HOA_DON, tra_qua_chao_mung: 20000 } }, async (t) => {
      await mo(t, duong('DA1'));
      k(`A3 ${man}: tờ hoá đơn POS vẽ (không mất) VÀ dòng quà hiện`, (await doiChu(t, goc, new RegExp(DAU_TO))) && (await doi(t, () => co(t, `${goc} ${DONG_DON}`))));
    });
    them(`A3 ${man}: có tờ hoá đơn POS, quà 0`, { don: { ...DON0, hoa_don: HOA_DON, tra_qua_chao_mung: 0 } }, async (t) => {
      await mo(t, duong('DA1')); const veTo = await doiChu(t, goc, new RegExp(DAU_TO)); await t.waitForTimeout(500);
      k(`A3 ${man}: tờ hoá đơn POS vẽ + quà 0 → KHÔNG dòng quà`, veTo && !(await co(t, `${goc} ${DONG_DON}`)));
    });
    // Công tắc ẩn / hiện khối (CLAUDE.md §11): hien.don.qua = false trong bản nội dung (kh_nd_ban) → dòng ẩn, phần còn lại của màn vẫn vẽ
    them(`A5 ${man}: tắt công tắc hien.don.qua`, { luu: { kh_nd_ban: JSON.stringify({ so_ban: 1, gia_tri: { 'hien.don.qua': false } }) }, don: { ...DON0, tra_qua_chao_mung: 20000 } }, async (t) => {
      await mo(t, duong('DA1')); await doiChu(t, goc, /60\.000đ/); await t.waitForTimeout(500);
      k(`A5 ${man}: hien.don.qua tắt → KHÔNG dòng quà, tổng đơn vẫn có`, !(await co(t, `${goc} ${DONG_DON}`)) && /60\.000đ/.test(await chu(t, goc)));
    });
  }
  them('A5 Thanh toán: tắt công tắc hien.don.qua', { vi: 180600, luu: { ...BAT_VI, kh_nd_ban: JSON.stringify({ so_ban: 1, gia_tri: { 'hien.don.qua': false } }) } }, async (t) => {
    await mo(t, '/thanhtoan'); await sanSang(t); await t.waitForTimeout(500);
    k('A5 Thanh toán: hien.don.qua tắt → KHÔNG dòng quà, nút trả vẫn có', !(await co(t, DONG_TT)) && /Trừ ví 60\.000đ/.test(await chu(t, '#checkout .nut-dat')));
  });

  const chay = async (ds, n) => { for (let i = 0; i < ds.length; i += n) await Promise.all(ds.slice(i, i + n).map((f) => f())); };
  await chay(CA, 4);
  k('A5 mọi data-nd trên các màn có trong danh mục nội dung', ndThieu.size === 0, [...ndThieu].join(', '));
  await trinh.close();
}
