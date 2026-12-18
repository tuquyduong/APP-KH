#!/usr/bin/env node
// KH-NHAP-MA — màn "Nhập mã hoá đơn" (/nhapma) + lối vào ở Ví và Trang chủ (khung chuẩn chủ quán 16.12 17:41).
// Phần 1 tĩnh + hàm thuần. Phần 2 Chromium + POS giả (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA, không tính hỏng).
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const J = (x) => JSON.stringify(x);

async function tinh() {
  console.log('Phần 1 — tĩnh + hàm thuần');
  let mb = {};
  try { mb = await import(pathToFileURL(path.join(GOC, 'src/maBill.js')).href); } catch { /* thiếu */ }
  k('A1 maTho: bỏ khoảng trắng / gạch / ký tự lạ, chữ hoa, tối đa 32', typeof mb.maTho === 'function' && mb.maTho(' 48-21 77.30 ') === '48217730' && mb.maTho('ab c1') === 'ABC1' && mb.maTho('9'.repeat(40)).length === 32);
  k('A1 nhomMa: chia nhóm 4 như in trên hoá đơn', typeof mb.nhomMa === 'function' && mb.nhomMa('48217730') === '4821 7730' && mb.nhomMa('4821 7') === '4821 7' && mb.nhomMa('') === '');
  const dd = docTho('src/duongDan.js');
  k('A2 tuyến /nhapma cần đăng nhập, có tên tab', /\{ trang: 'nhapma', mau: '\/nhapma', tab: null, canDN: true, tieuDe: 'tieuDe\.nhapma' \}/.test(dd));
  const trang = docTho('src/pages/NhapMaBill.jsx');
  k('A3 (luật KH-NHAP-MA-2) màn gửi qua nhapMaBill (cửa POST /nhap-ma-bill, hợp đồng v61), mã qua chuanHoaMa(maTho(...)) — một hàm với link QR', /import \{ nhapMaBill \} from '\.\.\/api\.js';/.test(trang) && /const maGui = chuanHoaMa\(maTho\(ma\)\);/.test(trang) && /await nhapMaBill\(maGui\)/.test(trang) && !/nhanDiem/.test(trang));
  k('A3 (luật KH-NHAP-MA-2) lỗi: GIỮ mã (chỉ xoá khi thành công); MANG_LOI → câu nmb.loiMang + nút Thử lại; 429 → nmb.loiNhieuLan (thu_lai_sau_giay); lời POS → nm.loi', /datKq\([^\n]*\);\n\s*datMa\(''\);/.test(trang) && /e\.code === 'MANG_LOI'\) datLoi\(\{ chu: nd\('nmb\.loiMang'\)/.test(trang) && /e\.status === 429 && soNguyen\(e\.duLieu && e\.duLieu\.thu_lai_sau_giay, 1\)\) datChoDen\(/.test(trang) && /nd\('nmb\.loiNhieuLan', \{ giay: conGiay \}\)/.test(trang) && /'nmb\.thuLai'/.test(trang) && /khoa: 'nm\.loi'/.test(trang));
  k('A3 (luật KH-NHAP-MA-2) nút khoá khi mã sai dạng / đang gửi; số điểm / tiền thừa lấy NGUYÊN số POS qua docKetQua (không tự tính)', /disabled=\{!maGui \|\| dang \|\| conGiay > 0\}/.test(trang) && /datKq\(docKetQua\(await nhapMaBill\(maGui\)\)\)/.test(trang) && /diem: soNguyen\(d\.diem, 1\)/.test(docTho('src/maBill.js')) && /tienThua: soNguyen\(d\.tien_thua, 1\) \|\| 0/.test(docTho('src/maBill.js')));
  k('A3 (luật KH-NHAP-MA-2) có tiền thừa / số dư ví / hệ số / đã nhận trước từ cửa /nhap-ma-bill (hợp đồng v61)', /'nmb\.ok\.tienThua'/.test(trang) && /'nmb\.ok\.soDu'/.test(trang) && /'nmb\.ok\.heSo'/.test(trang) && /'nmb\.ok\.daNhan'/.test(trang));
  const nd = docTho('src/noiDung/nd/nhapMa.js'), idx = docTho('src/noiDung/nd/index.js'), mn = docTho('src/noiDung/manNhom.js');
  k('A4 danh mục nhóm "Nhập mã hoá đơn" vào DANH_MUC; tới được ở /admin (manNhom: nhapma + vi + trangchu)', /const M = 'Nhập mã hoá đơn';/.test(nd) && /\.\.\.NHAP_MA,/.test(idx)
    && /nhapma: \['Nhập mã hoá đơn', 'Ưu đãi'\]/.test(mn) && /vi: \['Ví của tôi', 'Nhập mã hoá đơn',/.test(mn) && /trangchu: \['Trang chủ', 'Nhập mã hoá đơn',/.test(mn));
  k('A4 công tắc lối vào hien.home.nhapMa + hien.vt.nhapMa; Ví + Trang chủ dùng chung HangNhapMa', /hien\('hien\.home\.nhapMa'/.test(nd) && /hien\('hien\.vt\.nhapMa'/.test(nd)
    && /moNhapMa && ndHien\('hien\.vt\.nhapMa'\) && <HangNhapMa mo=\{moNhapMa\} \/>/.test(docTho('src/pages/ViTien.jsx'))
    && /moNhapMa && ndHien\('hien\.home\.nhapMa'\) && <div className="nmb-home"><HangNhapMa mo=\{moNhapMa\} \/><\/div>/.test(docTho('src/pages/TrangChu.jsx')));
  const app = docTho('src/App.jsx');
  k('A5 (luật KH-NHAP-MA-2) App.jsx: dangNhap && trang nhapma → NhapMaBill (nhận maSan = mã link QR cũ); Ví + Trang chủ + Ưu đãi + Tài khoản (KH-UD-CHUA-HV) mở /nhapma', /\{dangNhap && trang === 'nhapma' && <NhapMaBill maSan=\{maCho\} /.test(app) && (app.match(/moNhapMa=\{\(\) => di\(taoDuongDan\('nhapma'\)\)\}/g) || []).length === 4);
}

async function trinhDuyet(pw) {
  console.log('Phần 2 — Chromium');
  const PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js'));
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luuAnh = process.env.LUU_ANH_DIR;
  async function may(ten, { rong = 390, dn = true, mang = false } = {}, chay) {
    const pos = taoPos();
    const tok = pos.capToken('0909123456');
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN', deviceScaleFactor: luuAnh ? 2 : 1 });
    await ctx.addInitScript(({ tok, dn }) => {
      if (sessionStorage.getItem('g')) return; sessionStorage.setItem('g', '1');
      localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
      if (dn) localStorage.setItem('kh_token', tok);
    }, { tok, dn });
    await ganVao(ctx, pos);
    if (mang) await ctx.route(`${URL0}/api/kh/nhap-ma-bill`, (r) => r.abort('internetdisconnected')); // KH-NHAP-MA-2: cửa v61
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message.split('\n')[0]));
    try { await chay(t, pos); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] không lỗi JS`, loi.length === 0, J(loi));
    await ctx.close();
  }
  const vao = async (t, duong) => { await t.goto(URL0 + duong); await t.getByText('Để sau', { exact: true }).click({ timeout: 1500 }).catch(() => {}); await t.waitForTimeout(700); };
  const o = (t) => t.locator('#nmb-o'), nut = (t) => t.locator('#nhapma .nmb-nut');

  for (const rong of [390, 360, 430]) {
    await may(`B1 ${rong}`, { rong }, async (t) => {
      await vao(t, '/nhapma');
      k(`B1 [${rong}] màn mở, nút Nhận điểm khoá khi ô trống`, await o(t).isVisible() && await nut(t).isDisabled());
      if (luuAnh && rong === 390) await t.screenshot({ path: path.join(luuAnh, 'app_390_nhap_ma.png') });
      await o(t).fill('bill-12 3');
      k(`B1 [${rong}] dán "bill-12 3" → hiện "BILL 123" (bỏ ký tự lạ, chia nhóm 4), nút sáng`, await o(t).inputValue() === 'BILL 123' && await nut(t).isEnabled(), await o(t).inputValue());
      await nut(t).click();
      await t.locator('#nhapma .nmb-ok').waitFor();
      const kq = await t.evaluate(() => ({ so: (document.querySelector('.nmb-ok-so') || {}).innerText, tong: [...document.querySelectorAll('.nmb-ok-p')].map((e) => e.innerText).join('|') }));
      k(`B1 [${rong}] thành công → thẻ ✓ "+25 điểm" (diem_cong POS) + "Điểm hiện có"`, kq.so === '+25 điểm' && /Điểm hiện có: \d/.test(kq.tong), J(kq));
      if (luuAnh && rong === 390) await t.screenshot({ path: path.join(luuAnh, 'app_390_nhap_ma_xong.png') });
      await t.getByText('Nhập mã khác', { exact: true }).click(); await t.waitForTimeout(200);
      k(`B1 [${rong}] "Nhập mã khác" → ô trống lại`, await o(t).inputValue() === '');
      await o(t).fill('SAI999'); await nut(t).click(); await t.locator('#nmb-loi').waitFor();
      k(`B1 [${rong}] mã sai → lời POS dưới ô, mã GIỮ nguyên, ô viền lỗi`, await o(t).inputValue() === 'SAI9 99' && await t.evaluate(() => document.querySelector('#nmb-o').classList.contains('loi')));
      if (luuAnh && rong === 390) await t.screenshot({ path: path.join(luuAnh, 'app_390_nhap_ma_loi.png') });
      await o(t).fill('SAI9990'); await t.waitForTimeout(100);
      k(`B1 [${rong}] gõ lại → lỗi tự tắt`, !(await t.locator('#nmb-loi').count()));
    });
  }
  await may('B2 mất mạng', { mang: true }, async (t) => {
    await vao(t, '/nhapma');
    await o(t).fill('BILL123'); await nut(t).click(); await t.locator('#nmb-loi').waitFor();
    const s = await t.evaluate(() => ({ loi: document.querySelector('#nmb-loi').innerText, nut: document.querySelector('#nhapma .nmb-nut').innerText }));
    k('B2 mất mạng → "Chưa gửi được…" + nút "Thử lại", mã giữ', /Chưa gửi được/.test(s.loi) && s.nut === 'Thử lại' && await o(t).inputValue() === 'BILL 123', J(s));
  });
  await may('B3 lối vào', {}, async (t) => {
    await vao(t, '/uudai/vi');
    const vi = t.locator('.nmb-vao');
    if (luuAnh) await t.screenshot({ path: path.join(luuAnh, 'app_390_vi.png') });
    k('B3 Ví có hàng "Nhập mã hoá đơn"', await vi.count() === 1);
    await vi.click(); await t.waitForTimeout(400);
    k('B3 bấm → /nhapma', /\/nhapma$/.test(t.url()), t.url());
    await vao(t, '/trangchu');
    if (luuAnh) { await t.locator('#home .nmb-vao').scrollIntoViewIfNeeded(); await t.screenshot({ path: path.join(luuAnh, 'app_390_trang_chu_loi_vao.png') }); }
    k('B3 Trang chủ có hàng "Nhập mã hoá đơn"', await t.locator('#home .nmb-vao').count() === 1);
  });
  await may('B4 vãng lai', { dn: false }, async (t) => {
    await vao(t, '/trangchu');
    k('B4 vãng lai: Trang chủ vẫn có hàng lối vào', await t.locator('#home .nmb-vao').count() === 1);
    await t.locator('#home .nmb-vao').click(); await t.waitForTimeout(500);
    k('B4 vãng lai bấm → màn đăng nhập (quay lại /nhapma sau khi đăng nhập)', /\/dangnhap/.test(t.url()) && /nhapma/.test(decodeURIComponent(t.url())), t.url());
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
