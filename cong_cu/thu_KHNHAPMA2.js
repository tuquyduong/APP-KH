#!/usr/bin/env node
// THỬ KH-NHAP-MA-2 — hợp đồng v61 (LAM-TRON-1b; kèm v60 HOAN-TIEN-2): màn Nhập mã hoá đơn nối POST /nhap-ma-bill (điểm × hệ số + tiền thừa vào ví),
// bỏ nút "Nhận ưu đãi khách mới", ô mã ở Ưu đãi → hàng mở /nhapma, link QR bill cũ (?ma=) → /nhapma điền sẵn. Phần 1 tĩnh + hàm thuần; Phần 2 Chromium + POS giả.
// Chạy: node cong_cu/thu_KHNHAPMA2.js → "n đạt · m hỏng".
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
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch { return null; } };
const J = (x) => JSON.stringify(x);

async function tinh() {
  console.log('Phần 1 — tĩnh + hàm thuần');
  const hd = docTho('thiet_ke/HOP_DONG_API_KH.md');
  // KH-HD64: hợp đồng đã lên v64 → bản chép v61 còn nguyên; hợp đồng PHIEN_BAN ≥ 64, còn Ghi chú v60 + v61 (không so từng byte bản cũ nữa).
  k('A1 bản chép v61 (viec/KH-NHAP-MA-2/hop_dong_v61.md) còn nguyên PHIEN_BAN 61; thiet_ke/HOP_DONG_API_KH.md PHIEN_BAN ≥ 64, còn Ghi chú v60 + v61', !!hd && /^PHIEN_BAN: 61$/m.test(docTho('viec/KH-NHAP-MA-2/hop_dong_v61.md'))
    && +((/^PHIEN_BAN: (\d+)$/m.exec(hd) || [])[1]) >= 64 && /### Ghi chú v61/.test(hd) && /### Ghi chú v60/.test(hd));
  let may = null; try { may = JSON.parse(/<!-- HOP_DONG_MAY_DOC -->\s*```json\n([\s\S]*?)\n```/.exec(hd)[1]); } catch { /* thiếu */ }
  const cua = may ? (may.cua || []).find((c) => c.pt === 'POST' && c.duong === '/nhap-ma-bill') : null;
  k('A1 khối máy đọc: phien_ban ≥ 64 (KH-HD64); POST /nhap-ma-bill (token) trả đủ trường App đọc; MA_SAI_DANG + DON_DA_TICH_DIEM trong danh sách mã lỗi', !!may && may.phien_ban >= 64 && !!cua && cua.token === true
    && ['diem', 'he_so', 'ly_do_diem', 'tien_thua', 'so_du_vi', 'tong_diem', 'da_nhan_truoc'].every((x) => cua.tra.includes(x)) && /"MA_SAI_DANG"/.test(hd) && /"DON_DA_TICH_DIEM"/.test(hd));

  const MB0 = await nap('src/maBill.js');
  const MB = MB0 && typeof MB0.docKetQua === 'function' ? MB0 : null;
  k('A2 src/maBill.js có docKetQua (hàm thuần)', !!MB);
  const d = (r) => (MB ? MB.docKetQua(r) : {});
  const a = d({ success: true, diem: 50, he_so: 2, ly_do_diem: null, tien_thua: 700, so_du_vi: 15700, tong_diem: 1250, het_han_luc: '2026-12-19T10:00:00', da_nhan_truoc: false, ma_don: 'B1' });
  k('A2 đủ phần: điểm 50, hệ số 2, tiền thừa 700, số dư 15.700, tổng điểm 1.250, chưa nhận trước', a.diem === 50 && a.heSo === 2 && a.tienThua === 700 && a.soDu === 15700 && a.tong === 1250 && a.daNhan === false && a.lyDo === null, J(a));
  const b = d({ diem: 0, he_so: 1, ly_do_diem: { code: 'MA_DA_NHAN_DIEM', error: 'Mã này đã được dùng để nhận điểm rồi.' }, tien_thua: 300, so_du_vi: 300, tong_diem: 10, da_nhan_truoc: true });
  k('A2 điểm 0 + ly_do_diem → diem null, lyDo = câu POS; hệ số 1 → null (không hiện "×1"); tiền thừa vẫn có; da_nhan_truoc → daNhan', b.diem === null && b.lyDo === 'Mã này đã được dùng để nhận điểm rồi.' && b.heSo === null && b.tienThua === 300 && b.daNhan === true, J(b));
  const c = d({ diem: '5', he_so: '2', tien_thua: null, so_du_vi: -1, tong_diem: '9', ly_do_diem: { code: 'X' } });
  k('A2 sai kiểu → null / 0 (không hiện số bịa): diem chuỗi, hệ số chuỗi, tiền thừa null, số dư âm, ly_do_diem thiếu error', c.diem === null && c.heSo === null && c.tienThua === 0 && c.soDu === null && c.tong === null && c.lyDo === null, J(c));
  k('A2 tiền thừa chuỗi "700" / âm / lẻ / 0 → 0 (không hiện "tiền thừa vào ví")', ['700', -700, 700.5, 0, true].every((x) => d({ tien_thua: x }).tienThua === 0));
  k('A2 hệ số lẻ POS cho phép (1,5) vẫn hiện; ≤ 1 / NaN → null', d({ he_so: 1.5 }).heSo === 1.5 && [1, 0.5, NaN, Infinity, null].every((x) => d({ he_so: x }).heSo === null));
  k('A2 thân rỗng / null không vỡ', MB && J(d(null)) === J(d({})) && d(undefined).daNhan === false);

  const nm = docTho('src/pages/NhapMaBill.jsx');
  k('A3 màn: ô mã bàn phím số (inputMode numeric); nhận maSan (link QR cũ) điền sẵn, KHÔNG tự gửi; khiThu khi gửi', /inputMode="numeric"/.test(nm) && /useState\(maTho\(maSan\)\)/.test(nm) && /if \(khiThu\) khiThu\(\);/.test(nm) && !/useEffect\([^\n]*gui\(/.test(nm));
  k('A3 thẻ kết quả: "Mã này bạn đã nhận rồi" khi daNhan; "+x tiền thừa vào ví" + "Số dư ví" chỉ khi có tiền thừa; câu ly_do_diem POS gắn nm.loi', /k=\{kq\.daNhan \? 'nmb\.ok\.daNhan' : 'nmb\.ok\.tieuDe'\}/.test(nm)
    && /\{kq\.tienThua > 0 && <div className="nmb-ok-so" \{\.\.\.ndDau\('nmb\.ok\.tienThua'\)\}/.test(nm) && /\{kq\.tienThua > 0 && kq\.soDu !== null && /.test(nm) && /kq\.lyDo \? <div className="nmb-ok-p" \{\.\.\.ndDau\('nm\.loi'\)\}>\{kq\.lyDo\}/.test(nm));

  k('A3 ly_do_diem POS hiện dưới số điểm CẢ khi điểm > 0 (×1 thay ×k — hợp đồng v61); hệ số hiện "×1,5"', /\{kq\.diem && kq\.lyDo && <div className="nmb-ok-p" \{\.\.\.ndDau\('nm\.loi'\)\}>\{kq\.lyDo\}/.test(nm) && /String\(kq\.heSo\)\.replace\('\.', ','\)/.test(nm));
  k('A3 429: đếm ngược thu_lai_sau_giay (đồng hồ máy chỉ đếm giây) + KHOÁ nút tới hết; thiếu trường → lời POS (không "60" bịa)', /datChoDen\(Date\.now\(\) \+ e\.duLieu\.thu_lai_sau_giay \* 1000\)/.test(nm)
    && /disabled=\{!maGui \|\| dang \|\| conGiay > 0\}/.test(nm) && /if \(!maGui \|\| dang \|\| conGiay > 0\) return;/.test(nm) && !/\|\| 60/.test(nm));
  const uu = docTho('src/pages/UuDai.jsx'), app = docTho('src/App.jsx'), lg = await nap('src/luongDangNhap.js');
  k('A4 bỏ nút "Nhận ưu đãi khách mới" (POS v61 tắt): NhanMa.jsx gỡ, Ưu đãi không còn ô mã cũ — hàng HangNhapMa mở /nhapma', !fs.existsSync(path.join(GOC, 'src/components/NhanMa.jsx')) && !/NhanMa\b(?!Bill)/.test(uu.replace(/HangNhapMa|UuDaiNhapMa/g, '')) && /<HangNhapMa mo=\{moNhapMa\} \/>/.test(uu));
  k('A4 link QR bill cũ ?ma= → /nhapma (không còn /uudai); đăng nhập xong còn mã → /nhapma; /tai trong App → /nhapma', /: '\/nhapma' \+ boMaKhoiDiaChi/.test(app) && !/'\/uudai' \+ boMaKhoiDiaChi/.test(app)
    && !!lg && lg.dichSauDangNhap('/trangchu', 'AB12') === '/nhapma' && /thay\(taoDuongDan\(ma \? 'nhapma' : 'trangchu'\)\)/.test(docTho('src/pages/TaiApp.jsx')));
  const api = docTho('src/api.js');
  k('A5 api.js: nhapMaBill = POST /nhap-ma-bill, trong CUA_CAN_DONG_Y (403 CHUA_DONG_Y như các cửa nhận mã)', /export const nhapMaBill = \(ma\) => goi\('POST', '\/nhap-ma-bill', \{ ma \}\);/.test(api) && /CUA_CAN_DONG_Y = [^\n]*\|nhap-ma-bill\|/.test(api));

  const ND = await nap('src/noiDung/nd.js'), DM = await nap('src/noiDung/nd/index.js'), VT = await nap('src/viTien.js'), LQ = await nap('src/noiDung/nd/loiQuay.js');
  const ds = DM ? (DM.DANH_MUC || []) : [];
  const can = ['nmb.ok.heSo', 'nmb.ok.tienThua', 'nmb.ok.soDu', 'nmb.ok.daNhan', 'nmb.loiNhieuLan', 'vt.loai.tien_thua', 'hien.ud.nhapMa'];
  k('A6 Ưu đãi: khối nhập mã ẩn / hiện được ở /admin (hien.ud.nhapMa); manNhom uudai gắn nhóm "Nhập mã hoá đơn" (Chữ của màn này)', /function UuDaiNhapMa\(\{ moNhapMa \}\) \{\n  if \(!ndHien\('hien\.ud\.nhapMa'\)\) return null;/.test(docTho('src/pages/UuDai.jsx')) && /uudai: \[[^\n]*'Nhập mã hoá đơn'\]/.test(docTho('src/noiDung/manNhom.js')));
  const thieu = can.filter((x) => !ds.some((m) => m.khoa === x));
  k('A6 khoá mới có trong danh mục (sửa được ở /admin), danh mục hợp lệ (kiemDanhMuc)', thieu.length === 0 && !!ND && ND.kiemDanhMuc(ds).length === 0, thieu.join(','));
  k('A6 lịch sử ví: loai tien_thua → vt.loai.tien_thua', !!VT && VT.nhanLoaiVi('tien_thua') === 'vt.loai.tien_thua');
  const lq = LQ ? Object.values(LQ).find((x) => x && typeof x === 'object' && x.MA_SAI_DANG) : null;
  k('A6 câu lỗi mới đúng chữ POS: MA_SAI_DANG "Mã gồm 8 chữ số in trên bill", DON_DA_TICH_DIEM "Đơn này đã tích điểm vào tài khoản lúc mua"', /MA_SAI_DANG: 'Mã gồm 8 chữ số in trên bill'/.test(docTho('src/noiDung/nd/loiQuay.js')) && /DON_DA_TICH_DIEM: 'Đơn này đã tích điểm vào tài khoản lúc mua'/.test(docTho('src/noiDung/nd/loiQuay.js')), J(lq && lq.MA_SAI_DANG));
  const ck = docTho('src/kiemKhop/canTuPos.js');
  k('A7 Kiểm khớp: don_hoan_ngoai_v60 (GET /don), quan_ma_bill_v61 (GET /quan), vi_tien_thua_v61 (GET /vi)', /ma: 'don_hoan_ngoai_v60'[^\n]*cua: 'GET \/don'[^\n]*'data\[\]\.hoan_ngoai'/.test(ck)
    && /ma: 'quan_ma_bill_v61'[^\n]*cua: 'GET \/quan'[^\n]*'ma_bill\.do_dai', 'ma_bill\.nhom'/.test(ck) && /ma: 'vi_tien_thua_v61'[^\n]*cua: 'GET \/vi'/.test(ck));
}

async function trinhDuyet(pw) {
  console.log('Phần 2 — Chromium');
  const PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js'));
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luuAnh = process.env.LUU_ANH_DIR;
  async function may(ten, { rong = 390, dn = true, tra = null } = {}, chay) {
    const pos = taoPos();
    const tok = pos.capToken('0909123456');
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN' });
    await ctx.addInitScript(({ tok, dn }) => {
      if (sessionStorage.getItem('g')) return; sessionStorage.setItem('g', '1');
      localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
      if (dn) localStorage.setItem('kh_token', tok);
    }, { tok, dn });
    await ganVao(ctx, pos);
    const goi = [];
    if (tra) await ctx.route(`${URL0}/api/kh/nhap-ma-bill`, (r) => { goi.push(r.request().postDataJSON()); const [st, than] = tra; return r.fulfill({ status: st, contentType: 'application/json', body: J(than) }); });
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message.split('\n')[0]));
    try { await chay(t, goi); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] không lỗi JS`, loi.length === 0, J(loi));
    await ctx.close();
  }
  const vao = async (t, duong) => { await t.goto(URL0 + duong); await t.getByText('Để sau', { exact: true }).click({ timeout: 1500 }).catch(() => {}); await t.waitForTimeout(700); };
  const o = (t) => t.locator('#nmb-o'), nut = (t) => t.locator('#nhapma .nmb-nut');
  const OK = { success: true, diem: 50, he_so: 2, ly_do_diem: null, tien_thua: 700, so_du_vi: 15700, tong_diem: 1250, het_han_luc: '2026-12-19T10:00:00', da_nhan_truoc: false, ma_don: 'B1' };

  for (const rong of [360, 390, 430]) {
    await may(`B1 ${rong}`, { rong, tra: [200, OK] }, async (t, goi) => {
      await vao(t, '/nhapma');
      k(`B1 [${rong}] ô mã bàn phím số`, (await o(t).getAttribute('inputmode')) === 'numeric');
      await o(t).fill('4821 7730'); await nut(t).click(); await t.locator('#nhapma .nmb-ok').waitFor();
      const x = await t.locator('#nhapma .nmb-ok').innerText();
      k(`B1 [${rong}] gửi "48217730" (bỏ cách) một lần; thẻ: +50 điểm · Điểm ×2 · +700đ tiền thừa vào ví · Số dư ví: 15.700đ · Điểm hiện có: 1.250`, goi.length === 1 && goi[0].ma === '48217730'
        && /\+50 điểm/.test(x) && /Điểm ×2/.test(x) && /\+700\s?đ tiền thừa vào ví/.test(x) && /Số dư ví: 15\.700\s?đ/.test(x) && /Điểm hiện có: 1\.250/.test(x), J({ goi, x }));
      k(`B1 [${rong}] không tràn ngang`, await t.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
      if (luuAnh) await t.screenshot({ path: path.join(luuAnh, `nhapma_ok_${rong}.png`) });
    });
  }
  await may('B2 đã nhận trước + lý do điểm 0', { tra: [200, { ...OK, diem: 0, he_so: 1, ly_do_diem: { code: 'MA_DA_NHAN_DIEM', error: 'Mã này đã được dùng để nhận điểm rồi.' }, tien_thua: 300, so_du_vi: 300, da_nhan_truoc: true }] }, async (t) => {
    await vao(t, '/nhapma'); await o(t).fill('48217730'); await nut(t).click(); await t.locator('#nhapma .nmb-ok').waitFor();
    const x = await t.locator('#nhapma .nmb-ok').innerText();
    k('B2 "Mã này bạn đã nhận rồi" + câu POS "Mã này đã được dùng để nhận điểm rồi." + tiền thừa 300đ; KHÔNG "+0 điểm", KHÔNG "×1"', /Mã này bạn đã nhận rồi/.test(x) && /đã được dùng để nhận điểm rồi/.test(x) && /\+300\s?đ tiền thừa/.test(x) && !/\+0 điểm|×1/.test(x), x);
    if (luuAnh) await t.screenshot({ path: path.join(luuAnh, 'nhapma_da_nhan_390.png') });
  });
  await may('B3 429', { tra: [429, { success: false, error: 'Thử quá nhiều lần', code: 'QUA_NHIEU_LAN', thu_lai_sau_giay: 120 }] }, async (t) => {
    await vao(t, '/nhapma'); await o(t).fill('48217730'); await nut(t).click(); await t.locator('#nmb-loi').waitFor();
    k('B3 429 → "thử lại sau 120 giây" (đếm ngược), mã giữ, nút KHOÁ', /thử lại sau 1[12]\d giây/.test(await t.locator('#nmb-loi').innerText()) && (await o(t).inputValue()) === '4821 7730' && await nut(t).isDisabled());
  });
  await may('B3b 429 thiếu thu_lai_sau_giay', { tra: [429, { success: false, error: 'Bạn thử nhiều lần quá', code: 'QUA_NHIEU_LAN' }] }, async (t) => {
    await vao(t, '/nhapma'); await o(t).fill('48217730'); await nut(t).click(); await t.locator('#nmb-loi').waitFor();
    k('B3b 429 không kèm số giây → KHÔNG hiện "60 giây" bịa; nút không khoá', !/giây/.test(await t.locator('#nmb-loi').innerText()) && await nut(t).isEnabled());
  });
  await may('B2b điểm ×1 kèm lý do', { tra: [200, { ...OK, diem: 25, he_so: 1, ly_do_diem: { code: 'SDT_DA_NHAN', error: 'Bạn đã nhận điểm nhân từ một mã bill trước — đơn này cộng điểm thường (×1).' }, tien_thua: 0 }] }, async (t) => {
    await vao(t, '/nhapma'); await o(t).fill('48217730'); await nut(t).click(); await t.locator('#nhapma .nmb-ok').waitFor();
    const x = await t.locator('#nhapma .nmb-ok').innerText();
    k('B2b +25 điểm + câu POS "…cộng điểm thường (×1)." dưới số điểm; tiền thừa 0 → KHÔNG dòng tiền thừa / số dư', /\+25 điểm/.test(x) && /cộng điểm thường \(×1\)/.test(x) && !/tiền thừa|Số dư ví/.test(x), x);
  });
  await may('B4 MA_SAI_DANG', { tra: [400, { success: false, error: 'Mã gồm 8 chữ số in trên bill', code: 'MA_SAI_DANG' }] }, async (t) => {
    await vao(t, '/nhapma'); await o(t).fill('1234'); await nut(t).click(); await t.locator('#nmb-loi').waitFor();
    k('B4 400 MA_SAI_DANG → "Mã gồm 8 chữ số in trên bill"', /Mã gồm 8 chữ số in trên bill/.test(await t.locator('#nmb-loi').innerText()));
  });
  await may('B5 link QR cũ', { tra: [200, OK] }, async (t, goi) => {
    await t.goto(URL0 + '/?ma=AB12CD'); await t.waitForTimeout(1200);
    k('B5 /?ma=AB12CD → /nhapma, mã xoá khỏi thanh địa chỉ, ô điền sẵn "AB12 CD", CHƯA gửi', new URL(t.url()).pathname === '/nhapma' && !/ma=/.test(t.url()) && (await o(t).inputValue()) === 'AB12 CD' && goi.length === 0, t.url());
  });
  await may('B6 Ưu đãi', {}, async (t) => {
    await vao(t, '/uudai');
    // KH-UD-CHUA-HV (chủ quán 18.12 19:25): hàng "Nhập mã hoá đơn" chuyển từ Ưu đãi sang ĐẦU mục Của tôi ở Tài khoản (Ưu đãi: hien.ud.nhapMa mặc định tắt)
    k('B6 Ưu đãi: không còn ô mã cũ / nút "Nhận ưu đãi khách mới"; không còn hàng nhập mã (đã chuyển sang Tài khoản)', (await t.locator('#ma-bill').count()) === 0 && !/Nhận ưu đãi khách mới/.test(await t.locator('#rewards').innerText()) && (await t.locator('#rewards .nmb-vao').count()) === 0);
    await vao(t, '/taikhoan');
    k('B6 Tài khoản: hàng "Nhập mã hoá đơn" là hàng ĐẦU mục Của tôi', await t.evaluate(() => { const g = [...document.querySelectorAll('#account .acc-g')][0]; const s = g && g.nextElementSibling; return !!s && s.classList.contains('nmb-vao'); }));
    await t.locator('#account .nmb-vao').click(); await t.waitForTimeout(400);
    k('B6 bấm → /nhapma', /\/nhapma$/.test(t.url()), t.url());
    if (luuAnh) { await vao(t, '/taikhoan'); await t.screenshot({ path: path.join(luuAnh, 'taikhoan_hang_nhap_ma_390.png') }); }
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
