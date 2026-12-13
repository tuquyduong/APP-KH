#!/usr/bin/env node
// THỬ KH-CHAN-TRANG-4 (chủ quán 13.12 15:06 — thông báo website với Bộ Công Thương; NĐ 52/2013 Điều 29 sửa bởi NĐ 85/2021): chân trang máy tính (≥ 1024 px) hiện SẴN
// dòng "Điện thoại: <số> · Email: <email>" cuối khối Hộ kinh doanh (sau Chủ hộ), nhãn vàng đậm ct.hkd.dienThoai / ct.hkd.email, giá trị POS 🔒 (ct.pos), tel: / mailto:;
// phần nào POS null thì bỏ phần đó, cả hai null → không dòng. Nút ▾ Liên hệ giữ nguyên. < 1024 px KHÔNG đổi (chỉ dòng gọn "© 2026 … · Thông tin quán ›").
// Phần 1 thuần; phần 2 Chromium + POS giả (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA). Chạy: node cong_cu/thu_KHCHANTRANG4.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 400) : ''}`); }
};
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const J = (x) => JSON.stringify(x);
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }

const MUC_MOI = { 'ct.hkd.dienThoai': 'Điện thoại:', 'ct.hkd.email': 'Email:' };

(async () => {
  console.log('Phần 1 — danh mục + nguồn');
  const IDX = await nap('src/noiDung/nd/index.js');
  const ND = await nap('src/noiDung/nd.js');
  const DM = Object.fromEntries((IDX.DANH_MUC || []).map((m) => [m.khoa, m]));
  const lech = Object.entries(MUC_MOI).filter(([kh, v]) => !DM[kh] || DM[kh].macDinh !== v || DM[kh].man !== 'Chân trang' || DM[kh].loai !== 'chu');
  k('A1 mục mới ct.hkd.dienThoai "Điện thoại:", ct.hkd.email "Email:" — nhóm "Chân trang", loại chữ (sửa được ở /admin)', lech.length === 0, J(lech.map(([kh]) => [kh, DM[kh] && DM[kh].macDinh])));
  k('A1 danh mục sạch (kiemDanhMuc)', typeof ND.kiemDanhMuc === 'function' && ND.kiemDanhMuc(IDX.DANH_MUC || []).length === 0, ND.kiemDanhMuc ? ND.kiemDanhMuc(IDX.DANH_MUC || []).slice(0, 3).join(' | ') : ND.loiNap);
  const MN = await nap('src/noiDung/manNhom.js');
  k('A2 /admin: mục mới tới được — nhóm "Chân trang" thuộc màn Trang chủ (Chữ của màn này)', !!MN.nhomCuaTrang && MN.nhomCuaTrang('trangchu').includes('Chân trang'));
  const jsx = docTho('src/components/PhapLy.jsx');
  const khoi = (/const hkd = \[([\s\S]*?)\n  \];/.exec(jsx) || [])[1] || '';
  const iCh = khoi.indexOf("'ct.hkd.chuHo'"), iDt = khoi.indexOf("nhan('ct.hkd.dienThoai')"), iEm = khoi.indexOf("nhan('ct.hkd.email')");
  k('A3 PhapLy.jsx: dòng Điện thoại · Email nằm TRONG khối hộ kinh doanh, SAU dòng Chủ hộ (nhãn ct.hkd.dienThoai rồi ct.hkd.email)', iCh > 0 && iDt > iCh && iEm > iDt, J({ iCh, iDt, iEm }));
  k('A3 PhapLy.jsx: số là liên kết tel: (chung hàm với nút Liên hệ), email là mailto:, giá trị gắn ct.pos', /href=\{telHref\(dienThoai\)\} \{\.\.\.pos\}/.test(khoi) && /href=\{`mailto:\$\{email\}`\} \{\.\.\.pos\}/.test(khoi)
    && /lhDong\('dt', telHref\(dienThoai\)/.test(jsx));
  const css = docTho('src/giaoDien/phap_ly.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const kd = /@media \(max-width:1023\.98px\)\{([\s\S]*?)\n\}/.exec(css);
  k('A4 CSS < 1024 px vẫn chỉ dòng gọn .ctw-gon (mọi tầng khác, kể cả khối hộ kinh doanh, ẩn)', !!kd && /\.ctw > :not\(\.ctw-gon\)\{ display:none; \}/.test(kd[1]));
  k('A4 trang Về Tứ Quý Đường không dùng nhãn mới (chỉ chân trang máy tính đổi)', !/ct\.hkd\.(dienThoai|email)/.test(docTho('src/pages/VeTuQuyDuong.jsx')));

  console.log('Phần 2 — App thật trong Chromium');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else if (!PG) console.log('  BỎ QUA: không có POS giả');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

// Đủ ô (như ảnh mẫu KH-CHAN-TRANG-3) và đúng như POS thật 13.12 15:20 (6 ô hộ kinh doanh null, zalo / ban_do null).
const DIA_CHI = 'Nhà liền kề 4, ngõ 129D đường Trương Định, phường Tương Mai, Hà Nội';
const DU = { ten: 'TÚ QUÝ ĐƯỜNG', dia_chi: DIA_CHI, dien_thoai: '024 2245 5565', zalo: '0933555595', email: 'lienhe@tuquyduong.com', ban_do: null,
  ten_ho_kd: 'Hộ kinh doanh Tứ Quý Đường', so_dkhkd: '001083004753', noi_cap_dkhkd: 'Phòng Kinh tế, Hạ tầng và Đô thị – UBND phường Tương Mai', ngay_cap_dkhkd: '24/08/2025',
  ma_so_thue: '001083004753', nguoi_dai_dien: 'Phạm Hùng Linh' };
const THAT = { ...DU, zalo: null, ten_ho_kd: null, so_dkhkd: null, noi_cap_dkhkd: null, ngay_cap_dkhkd: null, ma_so_thue: null, nguoi_dai_dien: null };
const DONG_CU = [DU.ten_ho_kd, `Địa chỉ: ${DIA_CHI}`, `Đăng ký kinh doanh số: ${DU.so_dkhkd} · cấp ngày ${DU.ngay_cap_dkhkd} tại ${DU.noi_cap_dkhkd}`, `Chủ hộ: ${DU.nguoi_dai_dien}`];
const DONG_LH = `Điện thoại: ${DU.dien_thoai} · Email: ${DU.email}`;

async function trinhDuyet(pw) {
  const { taoPos, ganVao, URL0, QUAN } = PG;
  await PG.dungApp();
  const QUAN_GOC = { ...QUAN };
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  async function may(ten, { rong = 1280, quan = DU, nd = null } = {}, chay) {
    Object.assign(QUAN, QUAN_GOC, quan);
    const pos = taoPos(); pos.tinh.anhV43 = true;
    if (nd) { pos.nd.ban.push({ so_ban: 1, gia_tri: nd, ghi_chu: '', nguoi: 'linh', luc: '2026-12-13T15:30:00' }); pos.nd.dangChay = 1; }
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript(() => localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)));
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try {
      await t.goto(URL0 + '/trangchu');
      await t.locator('.ctw').waitFor({ state: 'attached' });
      await t.waitForFunction(() => /Địa chỉ|Điện thoại|Thông tin quán/.test((document.querySelector('.ctw') || {}).textContent || '')).catch(() => {});
      await t.waitForTimeout(400);
      await chay(t);
    } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
    Object.assign(QUAN, QUAN_GOC);
  }
  const dongHkd = (t) => t.evaluate(() => { const bd = document.querySelector('.ctw .ctw-hkd .ctw-bd'); return bd ? [...bd.children].map((e) => e.textContent.replace(/\s+/g, ' ').trim()) : null; });
  const tran = (t) => t.evaluate(() => document.documentElement.scrollWidth > innerWidth + 0.5 || [...document.querySelectorAll('.ctw *')].some((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > innerWidth + 0.5; }));

  // ── ≥ 1024 px: dòng Điện thoại · Email hiện sẵn ──
  for (const rong of [1024, 1280, 1440, 2048]) {
    await may(`du ${rong}`, { rong }, async (t) => {
      const ten = `[${rong}]`;
      const hk = await dongHkd(t);
      k(`B1 ${ten} khối hộ kinh doanh đúng thứ tự luật: tên → địa chỉ → ĐKKD số / ngày / nơi → chủ hộ → "Điện thoại: … · Email: …"`, J(hk) === J([...DONG_CU, DONG_LH]), J(hk));
      const d = await t.evaluate(() => {
        const bd = document.querySelector('.ctw .ctw-hkd .ctw-bd'), r = bd.lastElementChild, cs = getComputedStyle(r), cd = getComputedStyle(bd.children[1]);
        const hop = r.getBoundingClientRect(), tr = document.querySelector('.ctw-giua .ctw-tr').getBoundingClientRect();
        return {
          nhan: [...r.querySelectorAll('.ct-nhan')].map((e) => [e.dataset.nd, getComputedStyle(e).color, getComputedStyle(e).fontWeight]),
          a: [...r.querySelectorAll('a')].map((a) => [a.getAttribute('href'), a.dataset.nd, a.textContent]),
          hien: hop.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden', trong: hop.left >= tr.left - 0.5 && hop.right <= tr.right + 0.5,
          co: [cs.fontSize, cd.fontSize, cs.color === cd.color], lhMo: document.querySelector('.ctw-lh h4 button').getAttribute('aria-expanded'),
        };
      });
      k(`B2 ${ten} dòng mới HIỆN SẴN khi nút ▾ Liên hệ đang đóng, nằm trong khung chân trang`, d.hien && d.trong && d.lhMo === 'false', J(d));
      k(`B2 ${ten} nhãn ct.hkd.dienThoai / ct.hkd.email vàng đậm (#F8D789, 700) như các nhãn ct.hkd.*`, J(d.nhan) === J([['ct.hkd.dienThoai', 'rgb(248, 215, 137)', '700'], ['ct.hkd.email', 'rgb(248, 215, 137)', '700']]), J(d.nhan));
      k(`B2 ${ten} số → tel: (chỉ số), email → mailto:, cả hai gắn data-nd-khoa ct.pos 🔒`, J(d.a) === J([['tel:02422455565', 'ct.pos', DU.dien_thoai], [`mailto:${DU.email}`, 'ct.pos', DU.email]]), J(d.a));
      k(`B3 ${ten} cỡ chữ, màu như dòng Địa chỉ (đọc được)`, d.co[0] === d.co[1] && parseFloat(d.co[0]) >= 12 && d.co[2], J(d.co));
      k(`B3 ${ten} không tràn ngang`, !(await tran(t)));
      await t.locator('.ctw-lh h4 button').click(); await t.waitForTimeout(150);
      const lh = await t.evaluate(() => [...document.querySelectorAll('#ctw-bd-lh > *')].map((e) => e.dataset.nd));
      k(`B4 ${ten} nút ▾ Liên hệ giữ nguyên: điện thoại, email, Zalo, giờ mở cửa, Chỉ đường`, J(lh) === J(['pl.lh.dienThoai', 'pl.lh.email', 'pl.lh.zalo', 'pl.lh.gio', 'pl.lh.chiDuong']), J(lh));
      k(`B4 ${ten} mở Liên hệ: vẫn không tràn ngang`, !(await tran(t)));
    });
  }
  for (const rong of [1280, 2048]) {
    await may(`pos that ${rong}`, { rong, quan: THAT }, async (t) => {
      const hk = await dongHkd(t);
      const chu = await t.locator('.ctw').innerText();
      k(`C1 [${rong}] như POS thật 13.12 15:20 (6 ô hộ kinh doanh null) → khối chỉ "Địa chỉ: …" + "Điện thoại: 024 2245 5565 · Email: lienhe@tuquyduong.com"; không chữ mẫu, không null`,
        J(hk) === J([`Địa chỉ: ${DIA_CHI}`, DONG_LH]) && !/null|undefined|Chủ hộ|Đăng ký kinh doanh/.test(chu), J(hk));
    });
  }
  await may('khong email', { quan: { ...DU, email: null } }, async (t) => {
    const hk = await dongHkd(t);
    k('C2 POS null email → dòng chỉ "Điện thoại: <số>" (không " · " mồ côi)', J(hk) === J([...DONG_CU, `Điện thoại: ${DU.dien_thoai}`]), J(hk));
  });
  await may('khong so', { quan: { ...DU, dien_thoai: null } }, async (t) => {
    const hk = await dongHkd(t);
    k('C2 POS null điện thoại → dòng chỉ "Email: <email>"', J(hk) === J([...DONG_CU, `Email: ${DU.email}`]), J(hk));
  });
  await may('khong ca hai', { quan: { ...DU, dien_thoai: null, email: null } }, async (t) => {
    const hk = await dongHkd(t);
    k('C2 POS null cả hai → không có dòng (khối như KH-CHAN-TRANG-3)', J(hk) === J(DONG_CU) && (await t.locator('.ctw [data-nd="ct.hkd.dienThoai"], .ctw [data-nd="ct.hkd.email"]').count()) === 0, J(hk));
  });
  await may('sua nhan', { nd: { 'ct.hkd.dienThoai': 'Hotline:', 'ct.hkd.email': 'Thư điện tử:' } }, async (t) => {
    const hk = await dongHkd(t);
    k('D1 nhãn sửa được ở /admin (bản nội dung đổi ct.hkd.dienThoai, ct.hkd.email) → chân trang theo', hk && hk[4] === `Hotline: ${DU.dien_thoai} · Thư điện tử: ${DU.email}`, J(hk));
  });

  // ── < 1024 px: KHÔNG đổi ──
  for (const [rong, q, nhan] of [[360, DU, 'đủ'], [390, DU, 'đủ'], [430, DU, 'đủ'], [820, DU, 'đủ'], [390, THAT, 'POS thật']]) {
    await may(`gon ${rong} ${nhan}`, { rong, quan: q }, async (t) => {
      const g = await t.evaluate(() => {
        const hien = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden'; };
        const c = document.querySelector('.ctw');
        return { chu: c.innerText.replace(/\s+/g, ' ').trim(), ngoaiGon: [...c.querySelectorAll('*')].filter((e) => hien(e) && !e.closest('.ctw-gon')).length,
          moi: [...c.querySelectorAll('[data-nd="ct.hkd.dienThoai"], [data-nd="ct.hkd.email"]')].filter(hien).length };
      });
      const mong = (q.ten_ho_kd ? `© 2026 ${q.ten_ho_kd} · ` : '') + 'Thông tin quán ›';
      k(`G1 [${rong}] ${nhan}: chân trang vẫn CHỈ dòng gọn "${mong}" — dòng Điện thoại · Email không hiện, không phần tử nào ngoài .ctw-gon`, g.chu === mong && g.ngoaiGon === 0 && g.moi === 0, J(g));
    });
  }
  await trinh.close();
}
