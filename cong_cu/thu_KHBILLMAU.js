#!/usr/bin/env node
// THỬ KH-BILL-MAU — khối "Mã nằm ở đâu?" + ảnh bill mẫu ở màn Nhập mã hoá đơn (/nhapma). Ảnh POS in 18.12, mã thật thay bằng mã mẫu.
// Phần 1 (luôn chạy): nguồn + danh mục + tệp ảnh. Phần 2: App thật trong Chromium (không có / KHONG_TRINH_DUYET=1 → "BỎ QUA").
// Chạy: node cong_cu/thu_KHBILLMAU.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const J = JSON.stringify;
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch { return null; } };
const KHOA = ['nmb.anhBill', 'nmb.anhBill.t', 'nmb.anhBill.p', 'hien.nmb.anhBill'];

async function tinh() {
  console.log('A — nguồn màn /nhapma');
  const src = docTho('src/pages/NhapMaBill.jsx');
  const nhap = src.split('if (kq) {')[1] || '';
  const ketQua = (nhap.split('\n  }\n')[0]) || '';
  const manNhap = nhap.slice(ketQua.length);
  const khoi = (/\{ndHien\('hien\.nmb\.anhBill'\) && \([\s\S]*?\)\}\s*<\/Man>/.exec(manNhap) || [''])[0];
  k('A1 màn nhập có khối ảnh bill bọc công tắc hien.nmb.anhBill (tắt ở /admin → ẩn)', khoi.length > 0, manNhap.slice(-600));
  k('A1 ảnh lấy từ danh mục (src={ndAnh(\'nmb.anhBill\')}) + data-nd đúng khoá; không ghi cứng đường ảnh', /src=\{ndAnh\('nmb\.anhBill'\)\}/.test(khoi) && /ndDau\('nmb\.anhBill'\)/.test(khoi) && !/bill-mau/.test(src));
  k('A1 hai dòng chữ qua <Chu k="nmb.anhBill.t"> / <Chu k="nmb.anhBill.p"> (có data-nd)', /<Chu k="nmb\.anhBill\.t"/.test(khoi) && /<Chu k="nmb\.anhBill\.p"/.test(khoi));
  k('A1 ảnh có width / height thật (660×960) để giữ chỗ đúng tỉ lệ khi chưa tải', /width="660" height="960"/.test(khoi));
  k('A3 khối ảnh nằm SAU nút gửi ở màn nhập; thẻ kết quả (nhánh kq) KHÔNG có ảnh bill', manNhap.indexOf('nmb-nut') > -1 && manNhap.indexOf('nmb-nut') < manNhap.indexOf('nmb-bill') && !/anhBill/.test(ketQua) && ketQua.length > 200);
  const css = docTho('src/giaoDien/nhap_ma.css');
  const luat = (/#nhapma \.nmb-bill-anh\{[^}]*\}/.exec(css) || [''])[0];
  k('A4 CSS ảnh giữ tỉ lệ (height:auto, width:100% có max-width) — không méo, không tràn', /height:auto/.test(luat) && /width:100%/.test(luat) && /max-width:\d+px/.test(luat));
  k('A1 công tắc hien.nmb.anhBill KHÔNG gắn data-nd lên thẻ (bút ✎ chồng bút con) — nằm ở "Chữ của màn này"', !/ndDau\('hien\.nmb\.anhBill'\)/.test(src));

  console.log('B — danh mục + tệp ảnh');
  const ND = await nap('src/noiDung/nd.js'), DM = await nap('src/noiDung/nd/index.js');
  const ds = DM ? (DM.DANH_MUC || []) : [];
  const m = Object.fromEntries(KHOA.map((x) => [x, ds.find((y) => y.khoa === x)]));
  k('B1 4 khoá mới có trong danh mục, nhóm "Nhập mã hoá đơn" (tới được ở /admin › Đi tới màn)', KHOA.every((x) => m[x] && m[x].man === 'Nhập mã hoá đơn'), KHOA.filter((x) => !m[x]).join(','));
  k('B1 nmb.anhBill loại anh, mặc định /anh/bill-mau.webp; công tắc bật sẵn; chữ không rỗng', !!m['nmb.anhBill'] && m['nmb.anhBill'].loai === 'anh' && m['nmb.anhBill'].macDinh === '/anh/bill-mau.webp'
    && !!m['hien.nmb.anhBill'] && m['hien.nmb.anhBill'].loai === 'battat' && m['hien.nmb.anhBill'].macDinh === true && !!m['nmb.anhBill.t'] && !!m['nmb.anhBill.t'].macDinh && !!m['nmb.anhBill.p'] && !!m['nmb.anhBill.p'].macDinh);
  k('B1 kiemDanhMuc sạch', !!ND && ND.kiemDanhMuc(ds).length === 0, ND ? J(ND.kiemDanhMuc(ds)).slice(0, 200) : 'không nạp được nd.js');
  k('B1 manNhom: tuyến nhapma gắn nhóm "Nhập mã hoá đơn" (Chữ của màn này)', /nhapma: \[[^\n]*'Nhập mã hoá đơn'/.test(docTho('src/noiDung/manNhom.js')));
  let anh = null; try { anh = fs.readFileSync(path.join(GOC, 'public/anh/bill-mau.webp')); } catch { /* chưa có */ }
  // Cỡ ảnh đọc từ đầu tệp WebP: khối 'VP8 ' (nén mất mát) → rộng / cao 14 bit ở byte 26 / 28; 'VP8X' → 24 bit ở byte 24 / 27 (cộng 1).
  const loai = anh && anh.length > 30 ? anh.toString('ascii', 12, 16) : '';
  const rong = loai === 'VP8 ' ? anh.readUInt16LE(26) & 0x3fff : loai === 'VP8X' ? anh.readUIntLE(24, 3) + 1 : 0;
  const cao = loai === 'VP8 ' ? anh.readUInt16LE(28) & 0x3fff : loai === 'VP8X' ? anh.readUIntLE(27, 3) + 1 : 0;
  k('B2 public/anh/bill-mau.webp có thật, là WebP 660×960 (đúng width/height trong màn), ≤ 80 KB', !!anh && anh.toString('ascii', 0, 4) === 'RIFF' && anh.toString('ascii', 8, 12) === 'WEBP'
    && rong === 660 && cao === 960 && anh.length <= 80 * 1024, anh ? `${loai} ${rong}×${cao} ${anh.length} B` : 'thiếu tệp');
}

async function trinhDuyet(pw) {
  console.log('Phần 2 — Chromium');
  const PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js'));
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luuAnh = process.env.LUU_ANH_DIR;
  async function may(ten, { rong = 390, tra = null } = {}, chay) {
    const pos = taoPos();
    const tok = pos.capToken('0909123456');
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN' });
    await ctx.addInitScript(({ tok }) => {
      if (sessionStorage.getItem('g')) return; sessionStorage.setItem('g', '1');
      localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
      localStorage.setItem('kh_token', tok);
    }, { tok });
    await ganVao(ctx, pos);
    if (tra) await ctx.route(`${URL0}/api/kh/nhap-ma-bill`, (r) => { const [st, than] = tra; return r.fulfill({ status: st, contentType: 'application/json', body: J(than) }); });
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message.split('\n')[0]));
    try { await chay(t); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] không lỗi JS`, loi.length === 0, J(loi));
    await ctx.close();
  }
  const vao = async (t, duong) => { await t.goto(URL0 + duong); await t.getByText('Để sau', { exact: true }).click({ timeout: 1500 }).catch(() => {}); await t.waitForTimeout(700); };
  const OK = { success: true, diem: 8, he_so: 1, ly_do_diem: null, tien_thua: 400, so_du_vi: 400, tong_diem: 108, het_han_luc: '2026-12-19T14:19:00', da_nhan_truoc: false, ma_don: 'HD0002' };

  for (const rong of [360, 390, 430]) {
    await may(`C1 ${rong}`, { rong }, async (t) => {
      await vao(t, '/nhapma');
      const anh = t.locator('#nhapma .nmb-bill-anh');
      await anh.scrollIntoViewIfNeeded();
      await t.waitForFunction(() => { const i = document.querySelector('#nhapma .nmb-bill-anh'); return i && i.complete && i.naturalWidth > 0; });
      const d = await anh.evaluate((i) => { const r = i.getBoundingClientRect(); return { nw: i.naturalWidth, nh: i.naturalHeight, w: r.width, h: r.height, nd: i.getAttribute('data-nd'), src: i.getAttribute('src') }; });
      const chuKhoi = await t.locator('#nhapma .nmb-bill').innerText();
      k(`C1 [${rong}] ảnh bill tải được (660×960), data-nd="nmb.anhBill"`, d.nw === 660 && d.nh === 960 && d.nd === 'nmb.anhBill' && /\/anh\/bill-mau\.webp$/.test(d.src), J(d));
      k(`C1 [${rong}] ảnh giữ tỉ lệ (cao / rộng = 960 / 660 ± 1%), rộng ≤ 260 px`, d.w > 150 && d.w <= 260.5 && Math.abs(d.h / d.w - 960 / 660) < 0.015, J(d));
      k(`C1 [${rong}] có hai dòng chữ "Mã nằm ở đâu?" + câu chỉ khung đỏ`, /Mã nằm ở đâu\?/.test(chuKhoi) && /khung đỏ/.test(chuKhoi), chuKhoi);
      k(`C1 [${rong}] khối ảnh nằm dưới nút Nhận điểm`, await t.evaluate(() => { const n = document.querySelector('#nhapma .nmb-nut'), b = document.querySelector('#nhapma .nmb-bill'); return !!n && !!b && b.getBoundingClientRect().top >= n.getBoundingClientRect().bottom; }));
      k(`C1 [${rong}] không tràn ngang`, await t.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1));
      if (luuAnh) { await t.evaluate(() => window.scrollTo(0, 0)); await t.screenshot({ path: path.join(luuAnh, `nhapma_bill_${rong}.png`), fullPage: true }); }
    });
  }
  await may('C2 sau khi nhận mã', { tra: [200, OK] }, async (t) => {
    await vao(t, '/nhapma');
    await t.locator('#nmb-o').fill('4821 7730'); await t.locator('#nhapma .nmb-nut').click(); await t.locator('#nhapma .nmb-ok').waitFor();
    k('C2 thẻ kết quả không có ảnh bill', (await t.locator('#nhapma .nmb-bill').count()) === 0);
    await t.getByText('Nhập mã khác', { exact: true }).click(); await t.waitForTimeout(300);
    k('C2 "Nhập mã khác" → màn nhập có lại ảnh bill', (await t.locator('#nhapma .nmb-bill-anh').count()) === 1);
  });
  await trinh.close();
}

(async () => {
  await tinh();
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('Phần 2 — BỎ QUA (KHONG_TRINH_DUYET=1)');
  else { let pw = null; try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('Phần 2 — BỎ QUA (không có Playwright)'); else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack)); }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
