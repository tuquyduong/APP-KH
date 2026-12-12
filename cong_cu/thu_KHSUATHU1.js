#!/usr/bin/env node
// THỬ KH-SUA-THU-1 — sửa lỗi máy thử KH-THU-TONG-2a tìm ra (viec/KH-THU-TONG-2a/bao_cao_loi.md):
// C1 bảng Quà chào mừng KHÔNG đè màn "Cập nhật điều khoản" — còn phải hỏi đồng ý thì chưa báo quà, đồng ý xong mới báo (không mất lần báo).
// C2 (chủ quán 21:45 11.12) đang chọn địa chỉ sổ mà bấm lấy vị trí → hỏi "Bạn đang ở chỗ khác "<tên>"?" — [Giao tới chỗ tôi đang đứng] xoá chữ / Phường / ghi chú rồi lấy vị trí;
//    [Vẫn giao tới "<tên>"] giữ địa chỉ sổ, không lấy vị trí; chưa chọn sổ → lấy ngay. Sổ địa chỉ (Hồ sơ) khi SỬA cũng hỏi.
// N1 Menu Highlands › Theo nhu cầu chỉ liệt kê nhu cầu có món. N2 Xoá tài khoản: "Số dư ví: … (trong đó Quà chào mừng: …)" một dòng (chủ quán 21:45).
// N4 phường sổ ngoài 126 phường mới giữ khi khách chỉ sửa chữ đường (hiện trong ô). N5 màn đồng ý ở màn rộng: nội dung ≤ 560 px.
// Phần 1 thuần / nguồn / danh mục; phần 2 Chromium + POS giả (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA). Chạy: node cong_cu/thu_KHSUATHU1.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const J = (x) => JSON.stringify(x);
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
/** Nạp một hàm xuất từ tệp .jsx (esbuild gói vào một tệp tạm .mjs — CSS bỏ, mạng không gọi khi chỉ dùng hàm thuần). */
async function napJsx(f, ten) {
  try {
    const out = (await require('esbuild').build({ stdin: { contents: `export { ${ten} } from './${f}';`, resolveDir: GOC, loader: 'jsx' }, bundle: true, write: false, format: 'esm', platform: 'node',
      jsx: 'automatic', logLevel: 'silent', loader: { '.css': 'empty', '.json': 'json' }, define: { 'import.meta.env.VITE_POS_API': '""', 'process.env.NODE_ENV': '"production"' } })).outputFiles[0].text;
    const tam = path.join(require('os').tmpdir(), `thu_KHSUATHU1_${process.pid}_${ten}.mjs`);
    fs.writeFileSync(tam, out);
    try { return await import(pathToFileURL(tam).href); } finally { fs.rmSync(tam, { force: true }); }
  } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; }
}
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }

(async () => {
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  console.log('Phần 1 — nguồn, hàm thuần, danh mục');
  const app = docTho('src/App.jsx');
  k('C1 App.jsx: bảng Quà chào mừng chỉ vẽ khi đã biết khách, KHÔNG còn phải hỏi đồng ý (chuaDongY) và không có màn đồng ý bật giữa chừng (hoiDY — soát 2)', /\{dangNhap && khachToi && !chuaDongY && !hoiDY && <BangQuaChao /.test(app), (app.match(/.*<BangQuaChao .*/) || [''])[0].trim());

  const IDX = await nap('src/noiDung/nd/index.js'), MN = await nap('src/noiDung/manNhom.js'), ND = await nap('src/noiDung/nd.js');
  const DM = Object.fromEntries((IDX.DANH_MUC || []).map((m) => [m.khoa, m]));
  const moi = ['gh.viTri.hoi', 'gh.viTri.dangDung', 'gh.viTri.van', 'hs.so.viTri.khac', 'hs.so.viTri.day'];
  k('C2 danh mục: 5 mục mới (câu hỏi + 2 nút Thanh toán, 2 nút sổ địa chỉ); {ten} khai biến', moi.every((x) => DM[x]) && DM['gh.viTri.hoi'].macDinh === 'Bạn đang ở chỗ khác "{ten}"?'
    && DM['gh.viTri.dangDung'].macDinh === 'Giao tới chỗ tôi đang đứng' && DM['gh.viTri.van'].macDinh === 'Vẫn giao tới "{ten}"' && J(DM['gh.viTri.hoi'].bien) === '["ten"]' && J(DM['gh.viTri.van'].bien) === '["ten"]'
    && J(DM['hs.so.viTri.day'].bien) === '["ten"]', J(moi.map((x) => DM[x] && DM[x].macDinh)));
  k('C2 /admin: mục mới tới được — Thanh toán (thanhtoan, thongtin) · Hồ sơ (thongtin); kiemDanhMuc sạch', MN.nhomCuaTrang && MN.nhomCuaTrang('thanhtoan').includes(DM['gh.viTri.hoi'] && DM['gh.viTri.hoi'].man)
    && ['gh.viTri.hoi', 'hs.so.viTri.khac'].every((x) => MN.nhomCuaTrang('thongtin').includes(DM[x] && DM[x].man)) && ND.kiemDanhMuc && ND.kiemDanhMuc(IDX.DANH_MUC).length === 0,
    ND.kiemDanhMuc ? ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' | ') : '');
  const kg = docTho('src/components/KhoiGiao.jsx'), sd = docTho('src/components/SoDiaChi.jsx');
  k('C2 nguồn: KhoiGiao hỏi khi chữ là của địa chỉ sổ (soChu) rồi mới lấy vị trí; SoDiaChi (sửa) dùng cùng bảng hỏi HoiViTri', /if \(soChu\.current\) \{ datHoiViTri\(soChu\.current\); return; \}/.test(kg)
    && /duong: '', phuong: null, phuongChu: '', ghiChu: ''/.test(kg) && /<HoiViTri d=\{g\.hoiViTri\}/.test(kg) && /<HoiViTri d=/.test(sd) && /const daHoi = useRef\(laMoi\)/.test(sd));

  const DC = await nap('src/diaChiGiao.js');
  const g = DC.ghepDiaChi || (() => 'thiếu');
  k('N4 ghepDiaChi: phường sổ App không nhận ra (phuongChu) vẫn vào chuỗi báo phí khi chưa chọn Phường',
    g({ duong: '45 Trần Duy Hưng, ngõ 2', phuong: null, phuongChu: 'Phường Trung Hoà', ma: '' }) === '45 Trần Duy Hưng, ngõ 2, Phường Trung Hoà, Hà Nội',
    g({ duong: '45 Trần Duy Hưng, ngõ 2', phuong: null, phuongChu: 'Phường Trung Hoà', ma: '' }));
  const lang = DC.timPhuong ? (DC.timPhuong('Láng')[0] || {}).phuong : null;
  k('N4 ghepDiaChi: đã chọn Phường mới → dùng Phường mới (không ghép thêm tên cũ); không phuongChu → như cũ', !!lang && g({ duong: '45 Trần Duy Hưng', phuong: lang, phuongChu: 'Phường Trung Hoà', ma: '' }) === `45 Trần Duy Hưng, ${DC.tenDayDu(lang)}, Hà Nội`
    && g({ duong: '12 Láng Hạ', phuong: null, ma: '' }) === '12 Láng Hạ, Hà Nội');

  const MA = '7PH7VJ5Q+XW';
  k('soát 2 luật báo phí KH-MUA-5 GIỮ NGUYÊN: có vị trí + Phường → "<mã>, <đường>, <Phường>, Hà Nội" (không còn diaChiBaoPhi); KhoiGiao gửi bằng ghepDiaChi',
    !!lang && g({ duong: '7 Hàng Bông', phuong: lang, ma: MA }) === `${MA}, 7 Hàng Bông, ${DC.tenDayDu(lang)}, Hà Nội` && DC.diaChiBaoPhi === undefined
    && /baoPhiGiao\(\{ dia_chi: ghepDiaChi\(\{ duong, phuong: o\.phuong, phuongChu: o\.phuongChu, ma: dv && dv\.ma \}\) \}\)/.test(kg));
  k('soát 2 KhoiGiao: sửa chữ / Phường KHÔNG bỏ soChu (chữ vẫn bắt nguồn từ sổ → bấm lấy vị trí vẫn hỏi); DIA_CHI_KHONG_CO xoá chữ / Phường / ghi chú / vị trí của địa chỉ đã mất',
    !/soChu\.current = null; \/\/ chữ thành của khách/.test(kg) && /DIA_CHI_KHONG_CO' && idSo !== null\) \{[^}]*soChu\.current = null; datO\(\(y\) => \(\{ \.\.\.y, duong: '', phuong: null, phuongChu: '', ghiChu: '' \}\)\); datViTri\(null\);/.test(kg));
  const SD = await nap('src/soDiaChi.js');
  const ts = SD.thanSuaDiaChi || (() => ({ thieu: 'thanSuaDiaChi' }));
  const xep = (o) => J(Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b))));
  const vp = { id: 3, ten: 'Văn phòng', duong: '45 Trần Duy Hưng', phuong: null, phuongChu: 'Phường Trung Hoà', ma: '', ghiChu: '', macDinh: false };
  const nha = { id: 1, ten: 'Nhà', duong: '12 Láng Hạ', phuong: lang, phuongChu: '', ma: MA, ghiChu: 'Gọi trước', macDinh: true };
  const than = (d, o) => SD.thanDiaChi({ ten: d.ten, duong: d.duong, phuong: null, ma: d.ma, ghiChu: d.ghiChu, macDinh: false, ...o });
  k('soát 1 thanSuaDiaChi: [Đúng — chỗ khác] (boPhuong) → PUT gửi phuong: null (phường ngoài 126 phường) + chữ mới + vị trí mới',
    xep(ts(vp, than(vp, { duong: '9 Lý Thái Tổ', ma: MA }), { boPhuong: true })) === xep({ chu: '9 Lý Thái Tổ', ma_vi_tri: MA, phuong: null }), J(ts(vp, than(vp, { duong: '9 Lý Thái Tổ', ma: MA }), { boPhuong: true })));
  k('soát 1 thanSuaDiaChi: địa chỉ đã có vị trí kèm phường → [Đúng] cũng gửi phuong: null; ghi chú xoá → ghi_chu: null; vị trí không đổi thì không gửi',
    xep(ts(nha, than(nha, { duong: '9 Lý Thái Tổ', ghiChu: '' }), { boPhuong: true })) === xep({ chu: '9 Lý Thái Tổ', ghi_chu: null, phuong: null }), J(ts(nha, than(nha, { duong: '9 Lý Thái Tổ', ghiChu: '' }), { boPhuong: true })));
  const kd = DC.timPhuong ? (DC.timPhuong('Khương Đình')[0] || {}).phuong : null;
  k('soát 2 thanSuaDiaChi: [Đúng] rồi khách TỰ chọn Phường mới (ô có Phường) → PUT gửi đúng Phường đó, không ép null', !!kd
    && xep(ts(vp, SD.thanDiaChi({ ten: vp.ten, duong: '8 Đinh Lễ', phuong: kd, ma: '', ghiChu: '', macDinh: false }), { boPhuong: true })) === xep({ chu: '8 Đinh Lễ', phuong: DC.tenDayDu(kd) }),
    kd ? J(ts(vp, SD.thanDiaChi({ ten: vp.ten, duong: '8 Đinh Lễ', phuong: kd, ma: '', ghiChu: '', macDinh: false }), { boPhuong: true })) : 'thiếu Khương Đình');
  k('soát 3 thanSuaDiaChi: địa chỉ có vị trí + phường → [Đúng] mà KHÔNG lấy được vị trí mới (ô trống vị trí, không Phường) → PUT ma_vi_tri: null + phuong: null + chữ mới',
    xep(ts(nha, than(nha, { duong: '5 Tràng Tiền', ma: '', ghiChu: '' }), { boPhuong: true })) === xep({ chu: '5 Tràng Tiền', ma_vi_tri: null, ghi_chu: null, phuong: null }),
    J(ts(nha, than(nha, { duong: '5 Tràng Tiền', ma: '', ghiChu: '' }), { boPhuong: true })));
  k('soát 3 SoDiaChi: [Đúng] xoá cả vị trí cũ (dv: null); "Bỏ vị trí" KHÔNG bỏ cờ boPhuong (chỉ chọn Phường mới mới bỏ)', /if \(khac\) dat\(\{ duong: '', phuong: null, phuongChu: '', ghiChu: '', dv: null, boPhuong: true \}\)/.test(sd)
    && /className="gh-bo-vi-tri" onClick=\{\(\) => dat\(\{ dv: null \}\)\} \/>/.test(sd));
  k('soát 1 thanSuaDiaChi: sửa thường (không boPhuong) chỉ gửi khoá đổi — không xoá phường cũ ngoài danh sách; "Bỏ vị trí" gửi ma_vi_tri: null',
    xep(ts(vp, than(vp, { ghiChu: 'Cổng sau' }))) === xep({ ghi_chu: 'Cổng sau' }) && xep(ts(nha, than(nha, { ma: '' }))) === xep({ ma_vi_tri: null }), J([ts(vp, than(vp, { ghiChu: 'Cổng sau' })), ts(nha, than(nha, { ma: '' }))]));

  k('N1 Menu.jsx: tấm chọn Highlands nhận nhu cầu đã lọc nhuCauCoMon (như Trang chủ)', /dsNhuCau=\{nhuCauCoMon\(dsNhuCau, ds\)/.test(docTho('src/pages/Menu.jsx')));
  const XT = await napJsx('src/pages/XoaTaiKhoan.jsx', 'dongSeMat');
  const sm = XT.dongSeMat || (() => [['thiếu dongSeMat', XT.loiNap]]);
  const QUA = (so_tien) => ({ so_du_vi: 50000, qua_chao_mung: { so_tien, het_han: '2026-12-20T23:59:59' }, diem: 0 });
  k('N2 dongSeMat: quà ghi TIẾP trong dòng số dư ví ["xtk.mat.vi", {so}, ["xtk.mat.quaChao", {so}]] — không dòng quà riêng; chữ /admin "(trong đó Quà chào mừng: {so})"',
    J(sm(QUA(20000))) === J([['xtk.mat.vi', { so: '50.000đ' }, ['xtk.mat.quaChao', { so: '20.000đ' }]]]) && DM['xtk.mat.quaChao'] && DM['xtk.mat.quaChao'].macDinh === '(trong đó Quà chào mừng: {so})'
    && MN.nhomCuaTrang('xoatk').includes(DM['xtk.mat.quaChao'].man), J(sm(QUA(20000))));
  k('N2 dongSeMat: POS gửi quà 0 / thiếu số / null → không phần quà (không "0đ" bịa); ví 0 → không dòng ví', J(sm(QUA(0))) === J([['xtk.mat.vi', { so: '50.000đ' }]]) && J(sm(QUA(undefined))) === J([['xtk.mat.vi', { so: '50.000đ' }]])
    && J(sm({ so_du_vi: 50000, qua_chao_mung: null })) === J([['xtk.mat.vi', { so: '50.000đ' }]]) && J(sm({ so_du_vi: 0, qua_chao_mung: { so_tien: 20000 } })) === '[]', J([sm(QUA(0)), sm({ so_du_vi: 0, qua_chao_mung: { so_tien: 20000 } })]));
  k('N5 man_rong.css: màn đồng ý / đã xoá tài khoản — nội dung một cột ≤ 560 px ở màn rộng', /\.dy-man, \.xtk-xong\{ padding-left:max\(22px, calc\(\(100% - 560px\) \/ 2\)\); padding-right:max\(22px, calc\(\(100% - 560px\) \/ 2\)\); \}/.test(docTho('src/giaoDien/man_rong.css')));
  const qd = docTho('thiet_ke/QUYET_DINH_APPKH.md');
  k('Sổ quyết định: hai dòng 21:45 (C2, N2) đứng đầu mục 11.12.2026; phần Hồ sơ ghi "chat App KH chọn 22:15" (không phải chủ quán chốt)', /## 11\.12\.2026\n- \*\*21:45 — Lấy vị trí khi đã có địa chỉ đã lưu[^\n]*\n(  [^\n]*\n)*?  [^\n]*chat App KH chọn 22:15, chủ quán có thể đổi[\s\S]*?\n- \*\*21:45 — Xoá tài khoản: quà chào mừng ghi TRONG số dư ví/.test(qd));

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

async function trinhDuyet(pw) {
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luu = process.env.LUU_ANH_DIR;
  if (luu) fs.mkdirSync(luu, { recursive: true });
  const chup = async (t, ten) => { if (luu) { await t.waitForTimeout(250); await t.screenshot({ path: path.join(luu, ten) }); } };
  const LM = await nap('src/luuMay.js');
  const LINH = '0909123456', NAM = '0912000111';
  const doi = async (f, ms = 5000) => { const h = Date.now() + ms; while (Date.now() < h) { if (await f().catch(() => false)) return true; await new Promise((r) => setTimeout(r, 60)); } return false; };
  async function may(ten, { rong = 390, sdt = NAM, gio = false, may: kho = {}, truoc = () => {}, hl = false, viTri = true } = {}, chay) {
    const pos = PG.taoPos(); pos.tinh.soDiaChi = true;
    if (hl) { pos.nd.ban.push({ so_ban: 1, gia_tri: { 'menu.kieuHL': true }, ghi_chu: '', nguoi: 'linh', luc: '2026-12-11T09:00:00' }); pos.nd.dangChay = 1; }
    truoc(pos);
    const tok = sdt ? pos.capToken(sdt) : '';
    const ctx = await trinh.newContext({ viewport: { width: rong, height: rong >= 1024 ? 800 : 844 }, timezoneId: 'Asia/Ho_Chi_Minh', ...(viTri ? { permissions: ['geolocation'], geolocation: { latitude: 10.7769, longitude: 106.7009, accuracy: 15 } } : {}) });
    await ctx.addInitScript(({ tok, chu, kho, gio }) => {
      if (sessionStorage.getItem('gieo')) return; sessionStorage.setItem('gieo', '1');
      localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
      if (tok) { localStorage.setItem('kh_token', tok); localStorage.setItem('kh_chu', chu); }
      for (const [x, v] of Object.entries(kho)) localStorage.setItem(x, v);
      if (gio) localStorage.setItem('kh_gio', JSON.stringify([{ ma: 'TLB', so_luong: 1, ghi_chu: '' }]));
    }, { tok, chu: sdt ? LM.dauVet(sdt) : '', kho, gio });
    await PG.ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(6000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try { await chay(t, pos); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  const bp = (pos) => pos.goi.filter((x) => x.duong === '/giao/bao-phi').map((x) => x.than);
  const sheetQua = '.sheet.show [data-nd="vt.qua.bang.t"]';
  const hoi = '.sheet.show [data-nd="gh.viTri.hoi"]';

  // ── C1: khách cũ chưa đồng ý bản hiện tại + còn quà chưa báo ──
  await may('C1 chưa đồng ý', { sdt: LINH, truoc: (pos) => { pos.khach.get(LINH).dong_y = 0; } }, async (t) => {
    await t.goto(PG.URL0 + '/trangchu'); await t.locator('.dy-man').waitFor(); await t.waitForTimeout(1500);
    const nut = t.locator('.dy-man .checkout-btn');
    const tren = await nut.evaluate((b) => { const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && b.contains(e); });
    k('C1 màn "Cập nhật điều khoản" hiện, KHÔNG có bảng Quà chào mừng đè; nút "Đồng ý và tiếp tục" bấm được (không bị phủ)', (await t.locator(sheetQua).count()) === 0 && tren);
    k('C1 chưa báo quà → cờ kh_qua_bao chưa ghi (không mất lần báo)', (await t.evaluate(() => localStorage.getItem('kh_qua_bao'))) === null);
    await chup(t, 'C1_man_dong_y_khong_qua_390.png');
    await nut.click();
    const hien = await doi(async () => (await t.locator(sheetQua).count()) === 1 && (await t.locator('.dy-man').count()) === 0);
    k('C1 đồng ý xong → màn đồng ý đóng, bảng "Bạn được tặng Quà chào mừng" hiện; cờ báo ghi', hien && (await t.evaluate(() => localStorage.getItem('kh_qua_bao'))) === '1', await t.locator('.sheet.show').innerText().catch(() => ''));
    await chup(t, 'C1_qua_sau_dong_y_390.png');
  });
  await may('C1 đã đồng ý', { sdt: LINH }, async (t) => {
    await t.goto(PG.URL0 + '/trangchu');
    k('C1 đối chứng: khách đã đồng ý → bảng Quà chào mừng hiện ngay như cũ', await doi(async () => (await t.locator(sheetQua).count()) === 1) && (await t.locator('.dy-man').count()) === 0);
  });

  // ── C2 + N4: Thanh toán › Giao tận nơi ──
  await may('C2 Thanh toán', { gio: true, truoc: (pos) => {
    pos.idNha = pos.themSo(NAM, { ten: 'Nhà', chu: '12 Láng Hạ, ngõ 3', phuong: 'Phường Láng', ghi_chu: 'Gọi trước khi tới' });
    pos.idCq = pos.themSo(NAM, { ten: 'Cơ quan', chu: '45 Trần Duy Hưng', ma_vi_tri: '7PH7VJ5Q+XW', ghi_chu: 'Để ở bảo vệ' });
    pos.idVp = pos.themSo(NAM, { ten: 'Văn phòng', chu: '45 Trần Duy Hưng', phuong: 'Phường Trung Hoà' });
  } }, async (t, pos) => {
    await t.goto(PG.URL0 + '/thanhtoan'); await t.locator('#checkout .mode-opt', { hasText: 'Giao tận nơi' }).click();
    await t.locator('.gh-so .gh-chip.on', { hasText: 'Nhà' }).waitFor();
    await t.locator('.gh-gps').click();
    const coHoi = await doi(async () => (await t.locator(hoi).count()) === 1, 2500);
    const chuHoi = coHoi ? await t.locator('.sheet.show .panel').innerText() : '';
    k('C2 địa chỉ mặc định "Nhà" đang chọn + bấm lấy vị trí → bảng hỏi "Bạn đang ở chỗ khác "Nhà"?" (kèm chữ địa chỉ), CHƯA lấy vị trí',
      coHoi && chuHoi.includes('Bạn đang ở chỗ khác "Nhà"?') && chuHoi.includes('12 Láng Hạ, ngõ 3') && (await t.locator('.gh-khoi .gh-da').count()) === 0, chuHoi);
    const nutHoi = coHoi ? await t.locator('.sheet.show .gh-hoi-vt button').evaluateAll((b) => b.map((x) => [x.getAttribute('data-nd'), x.textContent.trim()])) : [];
    k('C2 hai nút: [Giao tới chỗ tôi đang đứng] · [Vẫn giao tới "Nhà"] — gắn data-nd (sửa được ở /admin)', J(nutHoi) === J([['gh.viTri.dangDung', 'Giao tới chỗ tôi đang đứng'], ['gh.viTri.van', 'Vẫn giao tới "Nhà"']]), J(nutHoi));
    await chup(t, 'C2_hoi_390.png');
    if (coHoi) await t.locator('.sheet.show [data-nd="gh.viTri.van"]').click();
    await doi(async () => (await t.locator(hoi).count()) === 0, 2000);
    k('C2 [Vẫn giao tới "Nhà"] → đóng hỏi, giữ nguyên địa chỉ sổ (chip Nhà, chữ, ghi chú), không lấy vị trí', (await t.locator(hoi).count()) === 0 && (await t.locator('.gh-so .gh-chip.on', { hasText: 'Nhà' }).count()) === 1
      && (await t.locator('.gh-dia-chi').inputValue()) === '12 Láng Hạ, ngõ 3' && (await t.locator('.gh-ghi-chu').inputValue()) === 'Gọi trước khi tới' && (await t.locator('.gh-khoi .gh-da').count()) === 0);
    await t.locator('.gh-tinh').click(); await doi(async () => bp(pos).length === 1);
    k('C2 sau "Vẫn giao" → Tính phí theo sổ { dia_chi_id: Nhà }', J(bp(pos)[0]) === J({ dia_chi_id: pos.idNha }), J(bp(pos)));
    await t.locator('.gh-gps').click(); await doi(async () => (await t.locator(hoi).count()) === 1, 2500);
    if (await t.locator(hoi).count()) await t.locator('.sheet.show [data-nd="gh.viTri.dangDung"]').click();
    const daViTri = await doi(async () => (await t.locator('.gh-khoi .gh-da').count()) === 1);
    k('C2 [Giao tới chỗ tôi đang đứng] → lấy vị trí ("Đã xác định…"); XOÁ chữ số nhà / đường + ghi chú cho shipper của "Nhà"; bỏ chọn chip; phí cũ bỏ',
      daViTri && (await t.locator('.gh-dia-chi').inputValue()) === '' && (await t.locator('.gh-ghi-chu').inputValue()) === '' && (await t.locator('.gh-so .gh-chip.on').count()) === 0 && (await t.locator('.gh-phi').count()) === 0,
      J([daViTri, await t.locator('.gh-dia-chi').inputValue(), await t.locator('.gh-ghi-chu').inputValue()]));
    await chup(t, 'C2_sau_giao_cho_dang_dung_390.png');
    await t.locator('.gh-dia-chi').fill('5 Tràng Tiền'); await t.locator('.gh-tinh').click(); await doi(async () => bp(pos).length === 2);
    const b2 = bp(pos)[1] || {};
    k('C2 Tính phí sau khi gõ nơi đang đứng → { dia_chi: "<mã vị trí>, 5 Tràng Tiền, Hà Nội" } — không lẫn chữ / Phường / ghi chú của "Nhà"',
      typeof b2.dia_chi === 'string' && /^[23456789CFGHJMPQRVWX]{8}\+[23456789CFGHJMPQRVWX]{2,3}, 5 Tràng Tiền, Hà Nội$/.test(b2.dia_chi) && !('dia_chi_id' in b2), J(b2));
    // "Bỏ vị trí" của địa chỉ sổ có vị trí → chữ vẫn là của sổ → hỏi; "Vẫn giao" → chọn lại đủ địa chỉ sổ
    await t.locator('.gh-so .gh-chip', { hasText: 'Cơ quan' }).click(); await t.locator('.gh-bo-vi-tri').click(); await t.locator('.gh-gps').click();
    const hoiCq = await doi(async () => (await t.locator(hoi).count()) === 1 && (await t.locator(hoi).innerText()).includes('"Cơ quan"'), 2500);
    if (hoiCq) await t.locator('.sheet.show [data-nd="gh.viTri.van"]').click();
    await t.waitForTimeout(200);
    k('C2 "Bỏ vị trí" ở địa chỉ sổ rồi bấm lấy vị trí → vẫn hỏi; [Vẫn giao tới "Cơ quan"] → chọn lại Cơ quan đủ vị trí, ghi chú giữ',
      hoiCq && (await t.locator('.gh-so .gh-chip.on', { hasText: 'Cơ quan' }).count()) === 1 && (await t.locator('.gh-khoi .gh-da').count()) === 1 && (await t.locator('.gh-ghi-chu').inputValue()) === 'Để ở bảo vệ');
    // soát 2: khách SỬA chữ của "Nhà" rồi bấm lấy vị trí → chữ vẫn bắt nguồn từ sổ → VẪN hỏi; [Giao tới chỗ tôi đang đứng] xoá chữ / Phường → báo phí không ghép "Phường Láng"
    await t.locator('.gh-so .gh-chip', { hasText: 'Nhà' }).click(); await t.locator('.gh-dia-chi').fill('7 Hàng Bông'); await t.locator('.gh-gps').click();
    const hoiSua = await doi(async () => (await t.locator(hoi).count()) === 1 && (await t.locator(hoi).innerText()).includes('"Nhà"'), 2500);
    k('soát 2 chọn "Nhà" rồi SỬA chữ → bấm lấy vị trí → VẪN hỏi "Bạn đang ở chỗ khác "Nhà"?", chưa lấy vị trí', hoiSua && (await t.locator('.gh-khoi .gh-da').count()) === 0);
    if (hoiSua) await t.locator('.sheet.show [data-nd="gh.viTri.dangDung"]').click();
    await doi(async () => (await t.locator('.gh-khoi .gh-da').count()) === 1);
    await t.locator('.gh-dia-chi').fill('7 Hàng Bông');
    const m0 = bp(pos).length; await t.locator('.gh-tinh').click(); await doi(async () => bp(pos).length === m0 + 1);
    k('soát 2 → [Giao tới chỗ tôi đang đứng] → gõ lại → báo phí "<mã chỗ đang đứng>, 7 Hàng Bông, Hà Nội" (Phường cũ của "Nhà" đã xoá, không ghép)',
      /^[23456789CFGHJMPQRVWX]{8}\+[23456789CFGHJMPQRVWX]{2,3}, 7 Hàng Bông, Hà Nội$/.test((bp(pos)[m0] || {}).dia_chi || ''), J(bp(pos)[m0]));
    // N4: địa chỉ sổ có phường ngoài 126 phường mới
    await t.locator('.gh-bo-vi-tri').click(); await t.locator('.gh-so .gh-chip', { hasText: 'Văn phòng' }).click(); await t.waitForTimeout(150);
    k('N4 chọn địa chỉ sổ có "Phường Trung Hoà" (ngoài 126 phường mới) → ô Phường hiện tên đó (không trống)', (await t.locator('.gh-phuong').inputValue()) === 'Phường Trung Hoà', await t.locator('.gh-phuong').inputValue());
    await chup(t, 'N4_phuong_cu_trong_o_390.png');
    const n0 = bp(pos).length;
    await t.locator('.gh-dia-chi').fill('45 Trần Duy Hưng, ngõ 2'); await t.locator('.gh-tinh').click(); await doi(async () => bp(pos).length === n0 + 1, 2500);
    if (bp(pos).length === n0) { await t.locator('.gh-tinh').click(); await doi(async () => bp(pos).length === n0 + 1); }
    k('N4 khách chỉ sửa chữ đường → báo phí GIỮ phường của sổ: "45 Trần Duy Hưng, ngõ 2, Phường Trung Hoà, Hà Nội"', J(bp(pos)[n0]) === J({ dia_chi: '45 Trần Duy Hưng, ngõ 2, Phường Trung Hoà, Hà Nội' }), J(bp(pos)[n0]));
    await t.locator('.gh-phuong-xoa').click(); await t.waitForTimeout(100);
    const vang = (await t.locator('.gh-phuong').inputValue()) === '';
    await t.locator('.gh-tinh').click(); await doi(async () => bp(pos).length === n0 + 2);
    k('N4 khách bấm ✕ ở ô Phường → bỏ tên phường cũ, báo phí không còn phường', vang && J(bp(pos)[n0 + 1]) === J({ dia_chi: '45 Trần Duy Hưng, ngõ 2, Hà Nội' }), J(bp(pos)[n0 + 1]));
  });
  await may('C2 địa chỉ đã mất', { gio: true, truoc: (pos) => { pos.idNha = pos.themSo(NAM, { ten: 'Nhà', chu: '12 Láng Hạ, ngõ 3', phuong: 'Phường Láng', ghi_chu: 'Gọi trước khi tới' }); pos.themSo(NAM, { ten: 'Cơ quan', chu: '45 Trần Duy Hưng' }); } }, async (t, pos) => {
    await t.goto(PG.URL0 + '/thanhtoan'); await t.locator('#checkout .mode-opt', { hasText: 'Giao tận nơi' }).click(); await t.locator('.gh-so .gh-chip.on', { hasText: 'Nhà' }).waitFor();
    pos.khach.get(NAM).so = pos.khach.get(NAM).so.filter((x) => x.id !== pos.idNha); // quầy xoá "Nhà" khi khách đang ở Thanh toán
    await t.locator('.gh-tinh').click(); await doi(async () => (await t.locator('.gh-so .gh-chip', { hasText: 'Nhà' }).count()) === 0);
    await t.waitForTimeout(150);
    k('soát 2 POS báo DIA_CHI_KHONG_CO → chip "Nhà" biến mất; ô chữ + ghi chú + Phường của địa chỉ đã mất được xoá', (await t.locator('.gh-dia-chi').inputValue()) === '' && (await t.locator('.gh-ghi-chu').inputValue()) === ''
      && (await t.locator('.gh-phuong').inputValue()) === '', J([await t.locator('.gh-dia-chi').inputValue(), await t.locator('.gh-ghi-chu').inputValue()]));
    await t.locator('.gh-gps').click();
    const ngay = await doi(async () => (await t.locator('.gh-khoi .gh-da').count()) === 1);
    k('soát 1 → bấm lấy vị trí KHÔNG hỏi về địa chỉ đã mất, lấy ngay; không gửi lại id đã xoá', ngay && (await t.locator(hoi).count()) === 0
      && pos.goi.filter((x) => x.duong === '/giao/bao-phi').every((x) => J(x.than) === J({ dia_chi_id: pos.idNha })));
    await t.locator('.gh-dia-chi').fill('5 Tràng Tiền'); const m = bp(pos).length; await t.locator('.gh-tinh').click(); await doi(async () => bp(pos).length === m + 1);
    k('soát 2 → báo phí "<mã chỗ đang đứng>, 5 Tràng Tiền, Hà Nội" — không ghép chữ / Phường của "Nhà" đã mất', /^[23456789CFGHJMPQRVWX]{8}\+[23456789CFGHJMPQRVWX]{2,3}, 5 Tràng Tiền, Hà Nội$/.test((bp(pos)[m] || {}).dia_chi || ''), J(bp(pos)[m]));
  });
  await may('C2 không sổ', { gio: true }, async (t, pos) => {
    await t.goto(PG.URL0 + '/thanhtoan'); await t.locator('#checkout .mode-opt', { hasText: 'Giao tận nơi' }).click(); await t.locator('.gh-dia-chi').waitFor();
    await t.locator('.gh-dia-chi').fill('25 Liễu Giai'); await t.locator('.gh-phuong').fill('Khương Đình'); await t.locator('.gh-phuong').press('Enter');
    const tenP = await t.locator('.gh-phuong').inputValue();
    await t.locator('.gh-gps').click();
    k('C2 khách chưa có địa chỉ sổ (tự gõ + chọn Phường) → lấy vị trí ngay, không hỏi; chữ giữ', await doi(async () => (await t.locator('.gh-khoi .gh-da').count()) === 1) && (await t.locator(hoi).count()) === 0
      && (await t.locator('.gh-dia-chi').inputValue()) === '25 Liễu Giai');
    await t.locator('.gh-tinh').click(); await doi(async () => bp(pos).length === 1);
    k('soát 2 khách tự gõ + chọn Phường rồi lấy vị trí → báo phí GIỮ Phường khách chọn (KH-MUA-5 / KH-GIAO-TK-2): "<mã>, 25 Liễu Giai, Phường Khương Đình, Hà Nội"',
      /Phường Khương Đình/.test(tenP) && /^[23456789CFGHJMPQRVWX]{8}\+[23456789CFGHJMPQRVWX]{2,3}, 25 Liễu Giai, Phường Khương Đình, Hà Nội$/.test((bp(pos)[0] || {}).dia_chi || ''), J([tenP, bp(pos)[0]]));
  });

  // ── C2 ở Sổ địa chỉ (Hồ sơ) khi SỬA ──
  await may('C2 sổ địa chỉ', { truoc: (pos) => { pos.idNha = pos.themSo(NAM, { ten: 'Nhà', chu: '12 Láng Hạ, ngõ 3', phuong: 'Phường Láng', ghi_chu: 'Gọi trước khi tới' }); pos.themSo(NAM, { ten: 'Văn phòng', chu: '45 Trần Duy Hưng', phuong: 'Phường Trung Hoà' });
    pos.themSo(NAM, { ten: 'Cửa hàng', chu: '5 Hàng Bài', phuong: 'Phường Láng', ma_vi_tri: '7PH7VJ5Q+XW' }); pos.themSo(NAM, { ten: 'Kho', chu: '8 Hàng Bè', phuong: 'Phường Láng' }); } }, async (t, pos) => {
    const put = () => pos.goi.filter((x) => x.pt === 'PUT' && /^\/toi\/dia-chi\//.test(x.duong)).map((x) => x.than);
    await t.goto(PG.URL0 + '/taikhoan/thongtin'); await t.locator('.so-dc').waitFor();
    await t.locator('.so-dong', { hasText: 'Nhà' }).locator('[data-nd="hs.so.sua"]').click(); await t.locator('.so-bang').waitFor();
    await t.locator('.so-bang .gh-gps').click();
    const coHoi = await doi(async () => (await t.locator(hoi).count()) === 1, 2500);
    const nut = coHoi ? await t.locator('.sheet.show .gh-hoi-vt button').evaluateAll((b) => b.map((x) => x.getAttribute('data-nd'))) : [];
    k('C2 Sổ địa chỉ: SỬA "Nhà" rồi bấm lấy vị trí → cùng câu hỏi "Bạn đang ở chỗ khác "Nhà"?" + 2 nút hs.so.viTri.khac / hs.so.viTri.day; chưa lấy vị trí',
      coHoi && J(nut) === J(['hs.so.viTri.khac', 'hs.so.viTri.day']) && (await t.locator('.so-bang .gh-da').count()) === 0, J(nut));
    await chup(t, 'C2_so_dia_chi_hoi_390.png');
    if (coHoi) await t.locator('.sheet.show [data-nd="hs.so.viTri.day"]').click();
    const giu = await doi(async () => (await t.locator('.so-bang .gh-da').count()) === 1);
    k('C2 [Không — tôi đang ở "Nhà"] → lấy vị trí, GIỮ chữ địa chỉ', giu && (await t.locator('#so-duong').inputValue()) === '12 Láng Hạ, ngõ 3');
    await t.locator('.so-bang .hq-b').click(); await doi(async () => put().length === 1);
    k('C2 Lưu → PUT gửi vị trí mới (ma_vi_tri), chữ không đổi (phuong: null theo luật cũ "có vị trí thì không Phường")', put()[0] && /^[23456789CFGHJMPQRVWX]{8}\+/.test(put()[0].ma_vi_tri || '') && !('chu' in put()[0]), J(put()));
    await t.locator('.so-dong', { hasText: 'Nhà' }).locator('[data-nd="hs.so.sua"]').click(); await t.locator('.so-bang').waitFor();
    await t.locator('.so-bang .hs-lay-lai').click(); await doi(async () => (await t.locator(hoi).count()) === 1, 2500);
    if (await t.locator(hoi).count()) await t.locator('.sheet.show [data-nd="hs.so.viTri.khac"]').click();
    await t.waitForTimeout(300);
    k('C2 [Đúng — lấy vị trí chỗ tôi đang đứng, nhập lại địa chỉ] → xoá chữ + ghi chú cũ để khách nhập lại', (await t.locator(hoi).count()) === 0 && (await t.locator('#so-duong').inputValue()) === '' && (await t.locator('#so-ghi-chu').inputValue()) === '');
    await t.locator('#so-duong').fill('9 Lý Thái Tổ'); await t.locator('.so-bang .hq-b').click(); await doi(async () => put().length === 2);
    k('soát 1 [Đúng …] → Lưu: PUT gửi chu mới + ghi_chu: null (phường "Nhà" đã bỏ ở lần Lưu trước — có vị trí thì không Phường); sổ POS không còn phường cũ',
      J(put()[1]) === J({ chu: '9 Lý Thái Tổ', ghi_chu: null }) && pos.khach.get(NAM).so.find((x) => x.id === pos.idNha).phuong === null, J(put()[1]));
    await t.locator('.so-dong', { hasText: 'Cửa hàng' }).locator('[data-nd="hs.so.sua"]').click(); await t.locator('.so-bang').waitFor();
    await t.locator('.so-bang .hs-lay-lai').click(); await doi(async () => (await t.locator(hoi).count()) === 1, 2500);
    if (await t.locator(hoi).count()) await t.locator('.sheet.show [data-nd="hs.so.viTri.khac"]').click();
    await doi(async () => (await t.locator('#so-duong').inputValue()) === '');
    await t.locator('#so-duong').fill('2 Tràng Thi'); await t.locator('.so-bang .hq-b').click(); await doi(async () => put().length === 3);
    const p2 = put()[2] || {};
    k('soát 1 địa chỉ ĐÃ có vị trí kèm phường ở POS ("Cửa hàng", quầy gõ) → [Đúng …] → Lưu: PUT gửi phuong: null + vị trí chỗ đang đứng + chữ mới; POS bỏ phường',
      'phuong' in p2 && p2.phuong === null && p2.chu === '2 Tràng Thi' && /^[23456789CFGHJMPQRVWX]{8}\+/.test(p2.ma_vi_tri || '') && pos.khach.get(NAM).so.find((x) => x.ten === 'Cửa hàng').phuong === null, J(p2));
    await t.locator('.so-dong', { hasText: 'Văn phòng' }).locator('[data-nd="hs.so.sua"]').click(); await t.locator('.so-bang').waitFor();
    await t.locator('.so-bang .gh-gps').click(); await doi(async () => (await t.locator(hoi).count()) === 1, 2500);
    if (await t.locator(hoi).count()) await t.locator('.sheet.show [data-nd="hs.so.viTri.khac"]').click();
    await doi(async () => (await t.locator('.so-bang .gh-da').count()) === 1);
    await t.locator('#so-duong').fill('3 Phan Chu Trinh'); await t.locator('.so-bang .hq-b').click(); await doi(async () => put().length === 4);
    const p3 = put()[3] || {};
    k('soát 1 sổ có phường ngoài 126 phường ("Phường Trung Hoà") → [Đúng …] → Lưu: PUT gửi phuong: null + vị trí mới + chữ mới', p3.phuong === null && 'phuong' in p3 && p3.chu === '3 Phan Chu Trinh' && /^[23456789CFGHJMPQRVWX]{8}\+/.test(p3.ma_vi_tri || '')
      && pos.khach.get(NAM).so.find((x) => x.ten === 'Văn phòng').phuong === null, J(p3));
    await t.locator('.so-dong', { hasText: 'Kho' }).locator('[data-nd="hs.so.sua"]').click(); await t.locator('.so-bang').waitFor();
    await t.locator('.so-bang .gh-gps').click(); await doi(async () => (await t.locator(hoi).count()) === 1, 2500);
    if (await t.locator(hoi).count()) await t.locator('.sheet.show [data-nd="hs.so.viTri.khac"]').click();
    await doi(async () => (await t.locator('.so-bang .gh-da').count()) === 1);
    await t.locator('.so-bang .gh-bo-vi-tri').first().click(); await t.locator('#so-duong').fill('8 Đinh Lễ');
    await t.locator('.so-bang .gh-phuong').fill('Khương Đình'); await t.locator('.so-bang .gh-phuong').press('Enter');
    await t.locator('.so-bang .hq-b').click(); await doi(async () => put().length === 5);
    const p4 = put()[4] || {};
    k('soát 2 [Đúng] → Bỏ vị trí → gõ chữ + TỰ chọn Phường → Lưu: PUT gửi đúng Phường khách chọn (không ép null)', p4.phuong === 'Phường Khương Đình' && p4.chu === '8 Đinh Lễ'
      && pos.khach.get(NAM).so.find((x) => x.ten === 'Kho').phuong === 'Phường Khương Đình', J(p4));
    await t.locator('.so-them').click(); await t.locator('.so-bang .gh-gps').click();
    k('C2 Thêm địa chỉ mới → lấy vị trí ngay, không hỏi', await doi(async () => (await t.locator('.so-bang .gh-da').count()) === 1) && (await t.locator(hoi).count()) === 0);
  });

  // ── soát vòng 3: Sổ địa chỉ › Sửa › [Đúng] — vị trí bị từ chối / "Bỏ vị trí" → thân PUT ──
  const soSoat3 = (pos) => { pos.themSo(NAM, { ten: 'Văn phòng', chu: '45 Trần Duy Hưng', phuong: 'Phường Trung Hoà' }); pos.themSo(NAM, { ten: 'Cửa hàng', chu: '5 Hàng Bài', phuong: 'Phường Láng', ma_vi_tri: '7PH7VJ5Q+XW' }); };
  const putSo = (pos) => pos.goi.filter((x) => x.pt === 'PUT' && /^\/toi\/dia-chi\//.test(x.duong)).map((x) => x.than);
  const dungO = async (t, ten, nut) => { // Sửa <ten> → bấm lấy vị trí → [Đúng …]
    await t.locator('.so-dong', { hasText: ten }).locator('[data-nd="hs.so.sua"]').click(); await t.locator('.so-bang').waitFor();
    await t.locator(`.so-bang ${nut}`).click(); await doi(async () => (await t.locator(hoi).count()) === 1, 2500);
    if (await t.locator(hoi).count()) await t.locator('.sheet.show [data-nd="hs.so.viTri.khac"]').click();
  };
  await may('soát 3 vị trí bị từ chối', { viTri: false, truoc: soSoat3 }, async (t, pos) => {
    await t.goto(PG.URL0 + '/taikhoan/thongtin'); await t.locator('.so-dc').waitFor();
    await dungO(t, 'Cửa hàng', '.hs-lay-lai');
    const tuChoi = await doi(async () => (await t.locator('.so-bang .gh-bao-vi-tri').count()) === 1);
    k('soát 3 "Cửa hàng" (có vị trí) → [Đúng] → vị trí bị từ chối → ô xanh "Đã xác định…" của mã cũ KHÔNG còn', tuChoi && (await t.locator('.so-bang .gh-da').count()) === 0);
    await t.locator('#so-duong').fill('5 Tràng Tiền'); await t.locator('.so-bang .hq-b').click(); await doi(async () => putSo(pos).length === 1);
    const p = putSo(pos)[0] || {};
    k('soát 3 → gõ "5 Tràng Tiền" → Lưu: PUT có ma_vi_tri: null + chu mới + phuong: null (POS không ghép mã / Phường cũ)', 'ma_vi_tri' in p && p.ma_vi_tri === null && p.chu === '5 Tràng Tiền' && 'phuong' in p && p.phuong === null
      && J((({ ma_vi_tri, phuong, chu }) => ({ ma_vi_tri, phuong, chu }))(pos.khach.get(NAM).so.find((x) => x.ten === 'Cửa hàng'))) === J({ ma_vi_tri: null, phuong: null, chu: '5 Tràng Tiền' }), J(p));
  });
  await may('soát 3 bỏ vị trí', { truoc: soSoat3 }, async (t, pos) => {
    await t.goto(PG.URL0 + '/taikhoan/thongtin'); await t.locator('.so-dc').waitFor();
    await dungO(t, 'Văn phòng', '.gh-gps'); await doi(async () => (await t.locator('.so-bang .gh-da').count()) === 1);
    await t.locator('.so-bang .gh-bo-vi-tri').first().click(); await t.locator('#so-duong').fill('3 Phan Chu Trinh');
    await t.locator('.so-bang .hq-b').click(); await doi(async () => putSo(pos).length === 1);
    const p1 = putSo(pos)[0] || {};
    k('soát 3 "Văn phòng" (Phường Trung Hoà ngoài 126) → [Đúng] → lấy vị trí → Bỏ vị trí → gõ chữ, KHÔNG chọn Phường → Lưu: PUT phuong: null', 'phuong' in p1 && p1.phuong === null && p1.chu === '3 Phan Chu Trinh'
      && pos.khach.get(NAM).so.find((x) => x.ten === 'Văn phòng').phuong === null, J(p1));
    await dungO(t, 'Cửa hàng', '.hs-lay-lai'); await doi(async () => (await t.locator('.so-bang .gh-da').count()) === 1);
    await t.locator('.so-bang .gh-bo-vi-tri').first().click(); await t.locator('#so-duong').fill('2 Tràng Thi');
    await t.locator('.so-bang .gh-phuong').fill('Khương Đình'); await t.locator('.so-bang .gh-phuong').press('Enter');
    await t.locator('.so-bang .hq-b').click(); await doi(async () => putSo(pos).length === 2);
    const p2 = putSo(pos)[1] || {};
    k('soát 3 "Cửa hàng" (vị trí + Phường Láng) → [Đúng] → lấy vị trí → Bỏ vị trí → gõ chữ + CHỌN Phường → Lưu: PUT có Phường đã chọn, ma_vi_tri: null', p2.phuong === 'Phường Khương Đình' && p2.chu === '2 Tràng Thi'
      && 'ma_vi_tri' in p2 && p2.ma_vi_tri === null && pos.khach.get(NAM).so.find((x) => x.ten === 'Cửa hàng').phuong === 'Phường Khương Đình', J(p2));
  });

  // ── N1: Menu Highlands › Theo nhu cầu ──
  await may('N1 Highlands', { sdt: '', hl: true }, async (t) => {
    await t.goto(PG.URL0 + '/menu'); await t.locator('#catalog .hl-chon').click(); await t.locator('.hl-tam').waitFor();
    const nc = (await t.locator('.hl-tam .hl-nhu button').allInnerTexts()).map((x) => x.trim());
    k('N1 tấm chọn "Theo nhu cầu" chỉ có nhu cầu có món (bỏ "Bổ khí"), đúng thứ tự POS', J(nc) === J(['Ngủ ngon', 'Đẹp da', 'Ấm bụng', 'Tỉnh táo', 'Giải nhiệt']), J(nc));
  });

  // ── N2: Xoá tài khoản ──
  await may('N2 xoá TK', { sdt: LINH, may: { kh_qua_bao: '1' } }, async (t) => {
    await t.goto(PG.URL0 + '/taikhoan/xoa'); await t.locator('#xoatk .xtk-mat li').first().waitFor();
    const li = await t.locator('#xoatk .xtk-mat li').allInnerTexts();
    const nd = await t.locator('#xoatk .xtk-mat li').first().evaluate((x) => [...x.querySelectorAll('[data-nd]')].map((e) => e.getAttribute('data-nd')));
    k('N2 MỘT dòng "Số dư ví: 50.000đ (trong đó Quà chào mừng: 20.000đ)" — không dòng quà ngang hàng; hai phần gắn data-nd', li[0] === 'Số dư ví: 50.000đ (trong đó Quà chào mừng: 20.000đ)'
      && !li.some((x) => x.startsWith('Quà chào mừng')) && J(nd) === J(['xtk.mat.vi', 'xtk.mat.quaChao']), J(li));
    await chup(t, 'N2_xoa_tk_vi_trong_do_qua_390.png');
  });
  await may('N2 quà 0', { sdt: LINH, may: { kh_qua_bao: '1' }, truoc: (pos) => { pos.khach.get(LINH).qua_chao_mung = { so_tien: 0, het_han: '2026-12-20T23:59:59' }; } }, async (t) => {
    await t.goto(PG.URL0 + '/taikhoan/xoa'); await t.locator('#xoatk .xtk-mat li').first().waitFor();
    const li = await t.locator('#xoatk .xtk-mat li').allInnerTexts();
    k('N2 POS gửi quà 0đ → chỉ "Số dư ví: 50.000đ", không phần quà (không số bịa)', li[0] === 'Số dư ví: 50.000đ' && !li.join(' ').includes('Quà chào mừng'), J(li));
  });

  // ── N5: màn đồng ý ở máy tính 1280 ──
  await may('N5 1280', { rong: 1280, sdt: LINH, may: { kh_qua_bao: '1' }, truoc: (pos) => { pos.khach.get(LINH).dong_y = 0; } }, async (t) => {
    await t.goto(PG.URL0 + '/trangchu'); await t.locator('.dy-man').waitFor(); await t.waitForTimeout(400);
    const r = await t.locator('.dy-man .checkout-btn').evaluate((b) => { const x = b.getBoundingClientRect(); return { w: Math.round(x.width), giua: Math.round(x.left + x.width / 2), man: innerWidth }; });
    k('N5 [1280] nút "Đồng ý và tiếp tục" ≤ 560 px, nằm giữa màn (không kéo hết bề ngang)', r.w <= 560 && r.w >= 300 && Math.abs(r.giua - r.man / 2) <= 2, J(r));
    await chup(t, 'N5_man_dong_y_1280.png');
  });
  await may('N5 390', { sdt: LINH, may: { kh_qua_bao: '1' }, truoc: (pos) => { pos.khach.get(LINH).dong_y = 0; } }, async (t) => {
    await t.goto(PG.URL0 + '/trangchu'); await t.locator('.dy-man').waitFor();
    const w = await t.locator('.dy-man .checkout-btn').evaluate((b) => Math.round(b.getBoundingClientRect().width));
    k('N5 [390] điện thoại không đổi: nút rộng 390 − 2×22 px', w === 346, String(w));
  });
  await trinh.close();
}
