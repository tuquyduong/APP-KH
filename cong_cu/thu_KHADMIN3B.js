#!/usr/bin/env node
// THỬ KH-ADMIN-3b — /admin làm nhanh: thấy việc chờ đăng, tìm, bật / tắt và đăng NGAY ở trang quản trị (chủ quán 26.12 20:03: "vào thao tác /admin cũ khó quá").
// Phần 1 (luôn chạy): danh mục + nguồn. Phần 2: trang /admin thật trong Chromium với kho nội dung giả CÓ TRẠNG THÁI. Chạy: node cong_cu/thu_KHADMIN3B.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); } };
const doc = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href).catch((e) => ({ loi: String(e && e.message) }));

(async () => {
  const DM = (await nap('src/noiDung/nd/index.js')).DANH_MUC || [], QT = await nap('src/noiDung/quanTri.js');
  const HAY = QT.HAY_BAT_TAT || {};
  k('A1 mọi công tắc "hay dùng" có thật trong danh mục và là công tắc bật / tắt; có Face ID; tên ngắn ≤ 45 chữ', Object.keys(HAY).length >= 8 && 'hien.faceid' in HAY && Object.entries(HAY).every(([x, t]) => t.length <= 45 && (DM.find((m) => m.khoa === x) || {}).loai === 'battat'), Object.keys(HAY).filter((x) => (DM.find((m) => m.khoa === x) || {}).loai !== 'battat').join());
  const nhanh = doc('src/components/QuanTriNhanh.jsx'), sua = doc('src/components/CheDoSua.jsx');
  k('A2 dùng chung bảng sửa, khung bảng, luật khoá với Chế độ sửa (không chép luật riêng)', /import CheDoSuaBang, \{ Tam, mucHien, loiKhoa/.test(nhanh) && /import CheDoSuaBang, \{ Tam, mucHien, loiKhoa/.test(sua) && !/const Tam|const mucHien|const loiKhoa/.test(nhanh + sua));
  k('A3 không chữ tiếng Việt viết thẳng trong màn (chữ ở quanTri.js)', !!nhanh && !/>[^<{]*[à-ỹÀ-Ỹđ][^<{]*</.test(nhanh.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, '')));

  console.log('Phần 2 — Chromium');
  let pw = null; try { pw = process.env.KHONG_TRINH_DUYET === '1' ? null : require('playwright'); } catch { /* không có */ }
  if (!pw) console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 hoặc không có Playwright');
  else await trinhDuyet(pw, DM).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw, DM) {
  const app = (await require('esbuild').build({ stdin: { contents: "import './main.jsx';", resolveDir: path.join(GOC, 'src'), loader: 'jsx' }, bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent', loader: { '.css': 'empty' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '""' } })).outputFiles[0].text;
  const cssTron = (f) => doc(f).replace(/@import\s+'\.\/([^']+)';/g, (_, t) => cssTron(path.posix.join(path.posix.dirname(f), t)));
  const css = [...doc('src/main.jsx').matchAll(/import '\.\/(giaoDien\/[^']+\.css)'/g)].map((x) => cssTron('src/' + x[1])).join('\n');
  const HTML = doc('index.html').replace(/<script type="module"[^>]*><\/script>/, '<script src="/bundle.js"></script>').replace('</head>', `<style>${css}</style></head>`);
  const b = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const khoMoi = () => ({ ban: [{ so_ban: 4, gia_tri: { 'home.feat': 'Chữ đang chạy' } }], nhap: {}, loi: null, goi: [] });
  const mo = async (K, rong = 390, quyen = ['nd_xem', 'nd_sua', 'nd_cap_nhat', 'nd_xuat_nhap']) => {
    const ctx = await b.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript((q) => { if (sessionStorage.getItem('gieo')) return; sessionStorage.setItem('gieo', '1'); sessionStorage.setItem('nd_ve', JSON.stringify({ ve: 'v', het_han: '2026-12-27T08:00:00', quyen: q, nguoi: { ten_dang_nhap: 'chuquan', ten_hien: 'Chủ quán' } })); }, quyen);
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
      if (p.startsWith('/api/kh')) return j({ success: true, data: [] });
      return /\.[a-z0-9]+$/.test(p) ? r.fulfill({ status: 204, body: '' }) : r.fulfill({ contentType: 'text/html', body: HTML });
    });
    const t = await ctx.newPage(), loi = []; t.on('pageerror', (e) => loi.push(e.message)); t.setDefaultTimeout(5000);
    await t.goto('http://kh.test/admin'); await t.locator('#qt-bang').waitFor(); await t.locator('#qt-hay-dung').waitFor().catch(() => {});
    return { t, ctx, loi };
  };
  const doi = async (t, f) => { for (let i = 0; i < 60; i++) { if (await f().catch(() => false)) return true; await t.waitForTimeout(50); } return false; };
  const ct = (t, x) => t.locator(`[data-cong-tac="${x}"]`).first(), chu = (t, s) => t.locator(s).first().textContent().catch(() => '');
  const bam = (t, x, i) => ct(t, x).locator('button').nth(i).click({ timeout: 2000 }).catch(() => {}); // 0 = Bật, 1 = Tắt
  const dang = (t, x) => ct(t, x).locator('button[aria-checked="true"]').textContent().catch(() => '');

  { const K = khoMoi(), { t, ctx, loi } = await mo(K);
    k('B1 vào /admin thấy ngay: không có gì chờ, ô tìm, công tắc Face ID đang Tắt, các nút cũ còn đủ', /Không có gì chờ đăng/.test(await chu(t, '#qt-cho')) && /bản 4/.test(await chu(t, '#qt-cho')) && (await t.locator('#qt-nhanh .cs-tim').count()) === 1 && (await dang(t, 'hien.faceid')) === 'Tắt' && (await t.locator('#qt-bang button').count()) === 5);
    if (process.env.LUU_ANH) await t.screenshot({ path: path.join(process.env.LUU_ANH, 'admin_390.png') });
    await bam(t, 'hien.faceid', 0);
    k('B2 gạt Bật → lưu nháp, hiện "1 thay đổi chưa đăng", khách CHƯA đổi', await doi(t, async () => /1 thay đổi chưa đăng/.test(await chu(t, '#qt-cho')) && (await dang(t, 'hien.faceid')) === 'Bật') && K.nhap['hien.faceid'].gia_tri === true && K.ban.length === 1);
    if (process.env.LUU_ANH) await t.screenshot({ path: path.join(process.env.LUU_ANH, 'admin_cho_dang_390.png') });
    await bam(t, 'hien.faceid', 1);
    k('B3 gạt lại như bản đang chạy → bỏ nháp, không còn gì chờ', await doi(t, async () => /Không có gì chờ đăng/.test(await chu(t, '#qt-cho'))) && !K.nhap['hien.faceid']);
    await bam(t, 'hien.faceid', 0); await doi(t, async () => (await t.locator('#qt-cho .cs-pub').count()) === 1);
    await t.click('#qt-cho .cs-pub').catch(() => {});
    k('B4 "Đăng cho khách" → thành bản 5, công tắc vẫn Bật, hết việc chờ', await doi(t, async () => /bản 5/.test(await chu(t, '#qt-cho')) && (await dang(t, 'hien.faceid')) === 'Bật') && K.ban[1].gia_tri['hien.faceid'] === true && K.ban[1].gia_tri['home.feat'] === 'Chữ đang chạy' && await doi(t, async () => /Bản 5 đang chạy/.test(await chu(t, '#qt-bang')))); // khối dưới cũng đọc lại số bản
    k('B5 máy đang sửa có ngay bản mới', JSON.parse(await t.evaluate(() => localStorage.getItem('kh_nd_ban')) || '{}').so_ban === 5);
    await t.fill('#qt-nhanh .cs-tim', 'face id').catch(() => {});
    k('B6 tìm "face id": gạt được ngay trong kết quả', await doi(t, async () => (await t.locator('#qt-tim-kq [data-cong-tac="hien.faceid"]').count()) === 1 && (await t.locator('#qt-tim-kq [data-tim="fd.ten"]').count()) === 1));
    await t.fill('#qt-nhanh .cs-tim', 'home.feat').catch(() => {}); await t.click('[data-tim="home.feat"]').catch(() => {});
    await t.fill('#qt-nhanh .cs-tim', 'menu').catch(() => {}); await t.locator('[data-tim="home.feat"], [data-tim]').first().waitFor().catch(() => {});
    await t.click('[data-bang-sua] .cs-h button').catch(() => {}); await t.locator('#qt-tim-kq [data-tim]:not(:has-text("🔒"))').first().click().catch(() => {}); await t.waitForTimeout(400);
    const hop = await t.locator('#sheetCms .panel').boundingBox().catch(() => null);
    k('B7a danh sách kết quả dài: bảng sửa hiện NGAY trong màn (không nằm tít dưới trang)', !!hop && hop.y >= 0 && hop.y + hop.height <= 845, JSON.stringify(hop));
    if (process.env.LUU_ANH) await t.screenshot({ path: path.join(process.env.LUU_ANH, 'admin_bang_sua_390.png') });
    await t.click('[data-bang-sua] .cs-h button').catch(() => {}); await t.fill('#qt-nhanh .cs-tim', 'home.feat').catch(() => {}); await t.click('[data-tim="home.feat"]').catch(() => {});
    await t.locator('[data-bang-sua="home.feat"] input.cs-in').fill('Món nên thử').catch(() => {});
    await t.click('[data-bang-sua="home.feat"] .cs-next').catch(() => {});
    k('B7 tìm chữ → sửa ngay tại chỗ, Lưu thành nháp', await doi(t, async () => /1 thay đổi chưa đăng/.test(await chu(t, '#qt-cho'))) && (K.nhap['home.feat'] || {}).gia_tri === 'Món nên thử');
    await t.click('[data-bang-sua="home.feat"] .cs-h button').catch(() => {});
    const cu = await chu(t, '[data-cho="home.feat"] del'), moi = await chu(t, '[data-cho="home.feat"] ins'); await t.click('[data-cho="home.feat"] .dg').catch(() => {});
    k('B8 việc chờ hiện chữ cũ và mới; "Bỏ" → hết', /Chữ đang chạy/.test(cu) && /Món nên thử/.test(moi) && await doi(t, async () => /Không có gì/.test(await chu(t, '#qt-cho'))) && !K.nhap['home.feat']);
    await t.fill('#qt-nhanh .cs-tim', 'menu.mon').catch(() => {}); await t.click('[data-tim="menu.mon"]').catch(() => {});
    k('B9 chỗ lấy từ POS: báo sửa ở đâu, không mở bảng', await doi(t, async () => /Lấy từ POS/.test(await chu(t, '.toast.show'))) && (await t.locator('#sheetCms').count()) === 0);
    await t.fill('#qt-nhanh .cs-tim', '').catch(() => {}); await t.click('.qn-het summary').catch(() => {});
    k('B10 "Mọi công tắc" có đủ mọi công tắc của danh mục', (await t.locator('.qn-het [data-cong-tac]').count()) === DM.filter((m) => m.loai === 'battat').length);
    k('B10a mục hai kiểu (Kiểu Menu) giữ thứ tự như bảng sửa', (await t.locator('.qn-het [data-cong-tac="menu.kieuHL"] button').allTextContents()).join('|') === DM.find((m) => m.khoa === 'menu.kieuHL').chon.join('|'));
    k('B11 không lỗi trang', !loi.length, loi[0]); await ctx.close(); }
  { const K = khoMoi(), { t, ctx } = await mo(K);
    await bam(t, 'hien.home.gv', 1); await doi(t, async () => (await t.locator('#qt-cho .cs-pub').count()) === 1); K.loi = { status: 409, code: 'CO_BAN_MOI_HON', error: 'cũ' };
    await t.click('#qt-cho .cs-pub').catch(() => {});
    k('C1 người khác vừa đăng bản mới → báo, KHÔNG tự đăng đè; nháp còn; màn theo bản mới', await doi(t, async () => /Có bản mới hơn/.test(await chu(t, '.toast.show')) && (await dang(t, 'hien.dq')) === 'Tắt') && K.goi.filter((x) => x === 'POST /cap-nhat').length === 1 && !!K.nhap['hien.home.gv']);
    K.nhap['home.feat'] = { khoa: 'home.feat', gia_tri: 'Người khác sửa', nguoi: 'lan', luc: '2026-12-26T21:00:00', ban_goc: 5 };
    await t.click('#qt-cho .cs-pub').catch(() => {});
    k('C4 máy khác vừa lưu thêm nháp mà màn chưa hiện → KHÔNG đăng, hiện ra để xem trước', await doi(t, async () => (await t.locator('[data-cho="home.feat"]').count()) === 1 && /Vừa có thay đổi khác/.test(await chu(t, '.toast.show'))) && K.goi.filter((x) => x === 'POST /cap-nhat').length === 1 && !!K.nhap['home.feat']);
    K.loi = { status: 500, code: 'LOI_MAY_CHU', error: 'Máy chủ bận' }; await bam(t, 'hien.vt.nap', 1);
    k('C2 lưu lỗi → hiện lời máy chủ, công tắc về đúng trạng thái thật', await doi(t, async () => /Máy chủ bận/.test(await chu(t, '.toast.show')) && (await dang(t, 'hien.vt.nap')) === 'Bật') && !K.nhap['hien.vt.nap']); await ctx.close(); }
  { const K = khoMoi(); K.nhap['hien.faceid'] = { khoa: 'hien.faceid', gia_tri: 'sai kiểu', nguoi: 'lan', luc: '2026-12-26T20:00:00', ban_goc: 4 }; const { t, ctx, loi } = await mo(K);
    const hien = await dang(t, 'hien.faceid'); await bam(t, 'hien.faceid', 0);
    k('C6 nháp sai luật: công tắc hiện giá trị khách đang thấy, bấm Bật vẫn lưu được', hien === 'Tắt' && await doi(t, async () => K.nhap['hien.faceid'].gia_tri === true));
    K.loi = { status: 401, code: 'CHUA_DANG_NHAP', error: 'Phiên quản trị đã hết hạn' }; await bam(t, 'hien.dq', 1);
    k('C7 vé hết hạn lúc gạt → về màn đăng nhập quản trị, không vỡ trang', await doi(t, async () => (await t.locator('#qt-dang-nhap').count()) === 1) && !loi.length, loi[0]); await ctx.close(); }
  { const K = khoMoi(); K.hongDoc = true; const { t, ctx } = await mo(K);
    const co = await t.locator('#qt-nhanh .cs-pub').textContent().catch(() => ''); K.hongDoc = false; await t.click('#qt-nhanh .cs-pub').catch(() => {});
    k('C5 không tải được lúc mở trang → có nút thử lại (không kẹt "Đang tải…"), bấm là chạy; nút cũ vẫn dùng được', /thử lại/.test(co) && await doi(t, async () => (await t.locator('#qt-hay-dung').count()) === 1) && (await t.locator('#qt-bang button').count()) === 5); await ctx.close(); }
  { const K = khoMoi(); K.nhap['hien.dq'] = { khoa: 'hien.dq', gia_tri: false, nguoi: 'chuquan', luc: '2026-12-26T20:00:00', ban_goc: 4 };
    const { t, ctx } = await mo(K, 390, ['nd_xem']);
    k('C3 tài khoản chỉ được xem → không gạt, không bỏ, không đăng được', (await ct(t, 'hien.faceid').locator('button').first().isDisabled().catch(() => false)) && (await t.locator('#qt-cho .cs-pub').isDisabled().catch(() => false)) && (await t.locator('[data-cho="hien.dq"] .dg').isDisabled().catch(() => false))); await ctx.close(); }
  for (const rong of [360, 768, 1280]) { const { t, ctx } = await mo(khoMoi(), rong);
    const o = await ct(t, 'hien.faceid').locator('button').first().boundingBox().catch(() => null), tran = await t.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('#qt-nhanh *')].some((e) => e.getBoundingClientRect().right > innerWidth + 1));
    k(`D màn ${rong}: nút gạt cao ≥ 44, không tràn ngang`, !!o && o.height >= 44 && !tran, JSON.stringify([o, tran]));
    if (process.env.LUU_ANH) await t.screenshot({ path: path.join(process.env.LUU_ANH, `admin_${rong}.png`) }); await ctx.close(); }
  await b.close();
}
