#!/usr/bin/env node
// THỬ KH-CHAN-TRANG-3 (chủ quán 12.12 08:30 chốt qua demo — kiểu "B mới"; 08:41 đổi phạm vi): ≥ 1024 px chân trang Trang chủ kiểu B — hàng trên một dòng (logo 30 px),
// Hộ kinh doanh ghi theo Giấy chứng nhận (không tiêu đề; nhãn vàng đậm ct.hkd.*; MST chỉ khi khác số ĐKKD; trường POS null → bỏ phần đó), Liên hệ · Chính sách · Hỗ trợ =
// 3 nút tròn một hàng, mở xuống NGUYÊN chiều ngang, mỗi lúc một nhóm; Liên hệ = biểu tượng + giá trị; hàng dưới chỉ "© 2026 …". < 1024 px: chỉ một dòng gọn
// "© 2026 … · Thông tin quán ›" (mở trang Về Tứ Quý Đường). Tài khoản: nhóm "Hỗ trợ" · "Chính sách" kiểu Highlands. Trang Về Tứ Quý Đường không đổi.
// 09:20: khách CHƯA đăng nhập bấm tab Tài khoản → màn rút gọn (thẻ mời Đăng nhập / Đăng ký + 2 nhóm), trang con vẫn cần đăng nhập, Đăng xuất ở lại màn rút gọn.
// Phần 1 thuần; phần 2 Chromium + POS giả (KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA). Chạy: node cong_cu/thu_KHCHANTRANG3.js → "n đạt · m hỏng".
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

const MUC_MOI = {
  'ct.hkd.diaChi': 'Địa chỉ:', 'ct.hkd.dk': 'Đăng ký kinh doanh số:', 'ct.hkd.mst': 'MST', 'ct.hkd.cap': ' · cấp ngày {ngay} tại {noi}',
  'ct.hkd.capNgay': ' · cấp ngày {ngay}', 'ct.hkd.capNoi': ' · cấp tại {noi}', 'ct.hkd.chuHo': 'Chủ hộ:', 'ct.gon.mo': 'Thông tin quán ›',
};
const MUC_TK = { 'tk.vl.t': 'Thành viên Tứ Quý Đường', 'tk.vl.p': 'Đăng nhập để tích điểm, xem đơn hàng và ưu đãi của bạn', 'tk.vl.nut': 'Đăng nhập / Đăng ký', 'tk.ho.t': 'Hỗ trợ', 'tk.ho.ve': 'Về Tứ Quý Đường', 'tk.hoTro': 'Hỗ trợ khách hàng', 'tk.ho.lienHe': 'Liên hệ {so}', 'tk.cs.t': 'Chính sách',
  'tk.cs.dkgd': 'Điều kiện giao dịch chung', 'tk.cs.riengTu': 'Chính sách bảo vệ dữ liệu cá nhân' };
// Chữ trang "Về Tứ Quý Đường" (pages/VeTuQuyDuong.jsx) — việc này KHÔNG được đổi.
const MUC_VE = { 'pl.hkd.t': 'Hộ kinh doanh', 've.hkd.ten': 'Tên hộ kinh doanh', 've.hkd.diaChi': 'Địa chỉ', 've.hkd.dk': 'Giấy chứng nhận đăng ký hộ kinh doanh',
  've.hkd.cap': ' · {noi} cấp ngày {ngay}', 've.hkd.mst': 'Mã số thuế', 've.hkd.daiDien': 'Người đại diện', 'pl.lh.t': 'Liên hệ', 'pl.cs.t': 'Chính sách', 'pl.ht.t': 'Hỗ trợ khách hàng' };

(async () => {
  console.log('Phần 1 — danh mục + nguồn');
  const IDX = await nap('src/noiDung/nd/index.js');
  const ND = await nap('src/noiDung/nd.js');
  const DM = Object.fromEntries((IDX.DANH_MUC || []).map((m) => [m.khoa, m]));
  const lech = Object.entries(MUC_MOI).filter(([kh, v]) => !DM[kh] || DM[kh].macDinh !== v || DM[kh].man !== 'Chân trang' || DM[kh].loai !== 'chu');
  k('A1 mục mới ct.hkd.* (nhãn Hộ kinh doanh) đúng chữ chốt, nhóm "Chân trang", loại chữ', lech.length === 0, J(lech.map(([kh]) => [kh, DM[kh] && DM[kh].macDinh])));
  k('A1 hàng dưới bỏ lặp ĐKHKD / MST: mục ct.dk, ct.mst đã gỡ; ct.banQuyen giữ', !DM['ct.dk'] && !DM['ct.mst'] && DM['ct.banQuyen'] && DM['ct.banQuyen'].macDinh === '© 2026 {ten}');
  const lechTk = Object.entries(MUC_TK).filter(([kh, v]) => !DM[kh] || DM[kh].macDinh !== v || DM[kh].man !== 'Tài khoản');
  k('A1 Tài khoản: mục nhóm Hỗ trợ / Chính sách kiểu Highlands (tk.ho.*, tk.hoTro, tk.cs.*) đúng chữ, nhóm "Tài khoản"; dòng phụ cũ tk.hoTro.phu, ve.phu đã gỡ',
    lechTk.length === 0 && !DM['tk.hoTro.phu'] && !DM['ve.phu'], J(lechTk.map(([kh]) => [kh, DM[kh] && DM[kh].macDinh])));
  const lechVe = Object.entries(MUC_VE).filter(([kh, v]) => !DM[kh] || DM[kh].macDinh !== v);
  k('A2 chữ trang Về Tứ Quý Đường (pl.hkd.t, ve.hkd.*, tiêu đề nhóm) KHÔNG đổi', lechVe.length === 0, J(lechVe));
  k('A2 danh mục sạch (kiemDanhMuc)', typeof ND.kiemDanhMuc === 'function' && ND.kiemDanhMuc(IDX.DANH_MUC || []).length === 0, ND.kiemDanhMuc ? ND.kiemDanhMuc(IDX.DANH_MUC || []).slice(0, 3).join(' | ') : ND.loiNap);
  const MN = await nap('src/noiDung/manNhom.js');
  k('A3 /admin: mục mới tới được — nhóm "Chân trang" thuộc Trang chủ, "Tài khoản" thuộc Tài khoản (Chữ của màn này)', !!MN.nhomCuaTrang && MN.nhomCuaTrang('trangchu').includes('Chân trang') && MN.nhomCuaTrang('taikhoan').includes('Tài khoản'));
  const css = docTho('src/giaoDien/phap_ly.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const goc = css.split('@media')[0];
  const kd = /@media \(max-width:1023\.98px\)\{([\s\S]*?)\n\}/.exec(css);
  const b = kd ? kd[1] : '';
  k('A4 CSS kiểu B (màn rộng): nhóm display:contents, nội dung order:9 + 100% (mở NGUYÊN chiều ngang dưới hàng nút), nút tròn, logo 30 px, Hộ kinh doanh không tiêu đề',
    /\.ctw-gap:not\(\.luon\)\{ display:contents; \}/.test(goc) && /\.ctw-gap:not\(\.luon\) \.ctw-bd\{ order:9; flex:1 0 100%;/.test(goc) && /border-radius:999px/.test(goc) && /\.ctw-tm img\{ width:30px; height:30px;/.test(goc) && /\.ctw-gap\.luon h4\{ display:none; \}/.test(goc));
  k('A4 CSS < 1024 px: chỉ dòng gọn .ctw-gon (mọi tầng khác ẩn)', /\.ctw > :not\(\.ctw-gon\)\{ display:none; \}/.test(b) && /\.ctw-gon\{ display:none; \}/.test(goc), kd ? '' : 'thiếu khối @media (max-width:1023.98px)');
  const jsx = docTho('src/components/PhapLy.jsx');
  k('A5 PhapLy.jsx: ChanTrang giữ MỘT nhóm đang mở (moNhom); Liên hệ dùng Ico (i-phone / i-mail / i-chat); không còn ct.dk / ct.mst',
    /const \[moNhom, datMoNhom\] = useState\(null\)/.test(jsx) && /import \{ Ico \} from '\.\/BieuTuong\.jsx'/.test(jsx) && ['phone', 'mail', 'chat'].every((x) => jsx.includes(`'${x}'`)) && !/'ct\.(dk|mst)'/.test(jsx));
  const tkx = docTho('src/pages/TaiKhoan.jsx');
  k('A5 TaiKhoan.jsx: hai nhóm Hỗ trợ · Chính sách thay dòng Hỗ trợ + "Về Tứ Quý Đường & chính sách" cũ (không trùng)', /<NhomHoTroChinhSach /.test(tkx) && !/ten="ve\.tieuDe"/.test(tkx) && !/ten="tk\.hoTro"/.test(tkx));

  const DD = await nap('src/duongDan.js');
  const LG = await nap('src/luongDangNhap.js');
  const rTk = DD.docDuongDan ? DD.docDuongDan('/taikhoan') : {};
  k('A6 (09:20) /taikhoan mở cho vãng lai (không canDN); trang con /taikhoan/thongtin, /donhang, /xoa vẫn cần đăng nhập; /taikhoan/hotro vẫn mở',
    rTk.trang === 'taikhoan' && rTk.canDN === false && ['/taikhoan/thongtin', '/taikhoan/donhang', '/taikhoan/xoa', '/taikhoan/matkhau'].every((d) => DD.docDuongDan(d).canDN === true) && DD.docDuongDan('/taikhoan/hotro').canDN === false
    && (!LG.canDangNhap || (LG.canDangNhap('taikhoan', false, '') === false && LG.canDangNhap('thongtin', false, '') === true)), J(rTk));
  const app = docTho('src/App.jsx'), vl = docTho('src/pages/TaiKhoanVangLai.jsx');
  k('A6 (09:20) App: chưa đăng nhập ở tab Tài khoản → TaiKhoanVangLai (thẻ mời mở /dangnhap?tiep=/taikhoan + NhomHoTroChinhSach); Đăng xuất từ Tài khoản ở lại /taikhoan',
    /\{!dangNhap && taiTab\('taikhoan'\) && <TaiKhoanVangLai moDangNhap=\{\(\) => moDangNhap\('\/taikhoan'\)\}/.test(app) && /<TheMoi /.test(vl) && /<NhomHoTroChinhSach /.test(vl)
    && /if \(trang === 'taikhoan'\) thay\(taoDuongDan\('taikhoan'\)\); else thay\('\/trangchu'\);/.test(app));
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

// Dữ liệu như ảnh mẫu chủ quán chọn (MST = số ĐKKD — hộ kinh doanh cá nhân).
const DU = { dia_chi: 'Nhà liền kề 4, ngõ 129D đường Trương Định, phường Tương Mai, Hà Nội', dien_thoai: '0933 555 595', zalo: '0933555595', email: 'lienhe@tuquyduong.com',
  ten_ho_kd: 'Hộ kinh doanh Tứ Quý Đường', so_dkhkd: '001083004753', noi_cap_dkhkd: 'Phòng Kinh tế, Hạ tầng và Đô thị – UBND phường Tương Mai', ngay_cap_dkhkd: '24/08/2025',
  ma_so_thue: '001083004753', nguoi_dai_dien: 'Phạm Hùng Linh' };
const MOI4 = '[data-nd="ct.hkd.dienThoai"], [data-nd="ct.hkd.email"]'; // nhãn dòng Điện thoại · Email (KH-CHAN-TRANG-4) — bài này bỏ qua dòng đó
const DONG_DU = [DU.ten_ho_kd, `Địa chỉ: ${DU.dia_chi}`, `Đăng ký kinh doanh số: ${DU.so_dkhkd} · cấp ngày ${DU.ngay_cap_dkhkd} tại ${DU.noi_cap_dkhkd}`, `Chủ hộ: ${DU.nguoi_dai_dien}`];

async function trinhDuyet(pw) {
  const { taoPos, ganVao, URL0, QUAN } = PG;
  await PG.dungApp();
  const { BAT_DIEU_KIEN } = await nap('src/chinhSach.js');
  const QUAN_GOC = { ...QUAN };
  const SDT = '0909123456';
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  async function may(ten, { rong = 1280, quan = {}, nd = null, dn = false, duong = '/trangchu' } = {}, chay) {
    Object.assign(QUAN, QUAN_GOC, DU, quan);
    const pos = taoPos(); pos.tinh.anhV43 = true;
    if (nd) { pos.nd.ban.push({ so_ban: 1, gia_tri: nd, ghi_chu: '', nguoi: 'linh', luc: '2026-12-12T08:30:00' }); pos.nd.dangChay = 1; }
    pos.khach.get(SDT).qua_chao_mung = null; // bảng Quà chào mừng không che màn (không thuộc việc này)
    const tk = dn ? pos.capToken(SDT) : '';
    const ctx = await trinh.newContext({ viewport: { width: rong, height: 844 }, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript((tk) => { localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); if (tk) localStorage.setItem('kh_token', tk); }, tk);
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try {
      await t.goto(URL0 + duong);
      if (duong === '/trangchu') { await t.locator('.ctw').waitFor({ state: 'attached' }); await t.waitForFunction(() => /Hộ kinh doanh/.test((document.querySelector('.ctw') || {}).textContent || '')).catch(() => {}); }
      await t.waitForTimeout(400);
      await chay(t);
    } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
    Object.assign(QUAN, QUAN_GOC);
  }
  const dongHkd = (t) => t.evaluate((MOI4) => { const bd = document.querySelector('.ctw .ctw-hkd .ctw-bd') || document.querySelector('.ctw .ctw-gap.luon .ctw-bd'); return bd ? [...bd.children].filter((e) => !e.querySelector(MOI4)).map((e) => e.textContent.replace(/\s+/g, ' ').trim()) : null; }, MOI4); // KH-CHAN-TRANG-4: dòng Điện thoại · Email thử ở thu_KHCHANTRANG4.js
  const tran = (t, chon = '.ctw *') => t.evaluate((chon) => document.documentElement.scrollWidth > innerWidth + 0.5 || [...document.querySelectorAll(chon)].some((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > innerWidth + 0.5; }), chon);
  const nhom = (t) => t.evaluate(() => [...document.querySelectorAll('.ctw .ctw-gap:not(.luon) h4 button')].map((b) => {
    const r = b.getBoundingClientRect(), bd = document.getElementById(b.getAttribute('aria-controls')), rb = bd && bd.getBoundingClientRect();
    return { chu: b.firstChild && b.firstChild.textContent, tt: getComputedStyle(b).textTransform, bo: getComputedStyle(b).borderTopLeftRadius, top: Math.round(r.top), day: Math.round(r.bottom),
      mo: b.getAttribute('aria-expanded'), nen: getComputedStyle(b).backgroundColor, hien: !!bd && getComputedStyle(bd).display !== 'none', bdTop: rb && Math.round(rb.top), bdW: rb && Math.round(rb.width) };
  }));

  // ── < 1024 px: Trang chủ chỉ một dòng gọn (chủ quán 08:41) ──
  for (const rong of [360, 390, 430, 820]) {
    await may(`gon ${rong}`, { rong }, async (t) => {
      const ten = `[${rong}]`;
      const g = await t.evaluate(() => {
        const c = document.querySelector('.ctw'), gon = document.querySelector('.ctw-gon'), hien = (e) => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0;
        return { cao: Math.round(c.getBoundingClientRect().height), chu: c.innerText.replace(/\s+/g, ' ').trim(), gon: hien(gon), khoi: ['.ctw-tren', '.ctw-giua', '.ctw-duoi'].map((x) => hien(document.querySelector(x))), nen: getComputedStyle(c).backgroundImage + getComputedStyle(c).backgroundColor };
      });
      k(`G1 ${ten} Trang chủ KHÔNG còn khối chân trang to: chỉ một dòng "© 2026 <tên hộ> · Thông tin quán ›", không nền mận, không số ĐKKD / chủ hộ`, g.gon && g.khoi.every((x) => !x) && g.chu === `© 2026 ${DU.ten_ho_kd} · Thông tin quán ›` && !/122, 33, 71|142, 27, 76/.test(g.nen) && !g.chu.includes(DU.so_dkhkd), J(g));
      k(`G1 ${ten} không tràn ngang`, !(await tran(t)));
      const nut = await t.locator('.ctw-gon [data-nd="ct.gon.mo"]').evaluate((e) => ({ tag: e.tagName, chu: e.textContent }));
      k(`G2 ${ten} "Thông tin quán ›" là nút (bàn phím được), khoá ct.gon.mo; © gắn ct.banQuyen + tên POS 🔒`, nut.tag === 'BUTTON' && (await t.locator('.ctw-gon [data-nd="ct.banQuyen"] [data-nd-khoa="pos"]').count()) === 1, J(nut));
      await t.locator('.ctw-gon [data-nd="ct.gon.mo"]').click();
      await t.waitForFunction(() => location.pathname === '/ve-tu-quy-duong').catch(() => {});
      await t.locator('#vetqd.active .ve-tt').first().waitFor();
      const ve = await t.locator('#vetqd .ve-the').first().innerText();
      k(`G3 ${ten} chạm "Thông tin quán ›" → /ve-tu-quy-duong có đủ tên, địa chỉ, số ĐKKD, người đại diện (Luật TMĐT)`, new URL(t.url()).pathname === '/ve-tu-quy-duong' && [DU.ten_ho_kd, DU.dia_chi, DU.so_dkhkd, DU.nguoi_dai_dien].every((x) => ve.includes(x)), t.url());
    });
  }
  await may('gon khong ten', { rong: 390, quan: { ten_ho_kd: null } }, async (t) => {
    const chu = (await t.locator('.ctw-gon').innerText()).trim();
    k('G4 [390] POS chưa có tên hộ → dòng gọn chỉ "Thông tin quán ›" (không "© 2026 ·" trống)', chu === 'Thông tin quán ›', chu);
  });

  // ── ≥ 1024 px: kiểu B đầy đủ ──
  for (const rong of [1024, 1280]) {
    await may(`du ${rong}`, { rong }, async (t) => {
      const ten = `[${rong}]`;
      k(`B1 ${ten} không tràn ngang`, !(await tran(t)));
      k(`B1 ${ten} không có dòng gọn`, !(await t.locator('.ctw-gon').isVisible()));
      const hk = await dongHkd(t);
      k(`B2 ${ten} Hộ kinh doanh đủ 4 dòng theo Giấy chứng nhận (MST = số ĐKKD → không lặp MST)`, J(hk) === J(DONG_DU), J(hk));
      const nh = await t.evaluate((MOI4) => {
        const h4 = document.querySelector('.ctw .ctw-gap.luon h4');
        const b = [...document.querySelectorAll('.ctw .ct-nhan')].filter((e) => !e.matches(MOI4)).map((e) => [e.dataset.nd, getComputedStyle(e).color, getComputedStyle(e).fontWeight]);
        const gt = [...document.querySelectorAll('.ctw .ctw-gap.luon .ctw-bd [data-nd-khoa]')].filter((e) => !e.closest('.pl-d').querySelector(MOI4)).map((e) => e.dataset.nd);
        return { h4: h4 ? getComputedStyle(h4).display : 'khong', b, gt };
      }, MOI4);
      k(`B2 ${ten} không tiêu đề "Hộ kinh doanh"; nhãn ct.hkd.* vàng đậm (#F8D789, 700)`, nh.h4 === 'none' && J(nh.b) === J(['ct.hkd.diaChi', 'ct.hkd.dk', 'ct.hkd.chuHo'].map((x) => [x, 'rgb(248, 215, 137)', '700'])), J(nh));
      k(`B2 ${ten} giá trị POS gắn data-nd-khoa (ct.pos) — tên, địa chỉ, số, ngày, nơi, chủ hộ`, nh.gt.length === 6 && nh.gt.every((x) => x === 'ct.pos'), J(nh.gt));
      const tr = await t.evaluate(() => {
        const img = document.querySelector('.ctw-tm img').getBoundingClientRect(), b = document.querySelector('.ctw-tm b').getBoundingClientRect(), kh = document.querySelector('.ctw-tm [data-nd="ct.moTa"]').getBoundingClientRect();
        const nut = document.querySelector('.ctw-nut a'), rn = nut && nut.getBoundingClientRect();
        return { img: Math.round(img.width), cungDong: Math.abs(b.bottom - kh.bottom) < 4, nutCao: rn && Math.round(rn.height), duoi: document.querySelector('.ctw-duoi .ctw-tr').textContent.trim() };
      });
      k(`B3 ${ten} hàng trên: logo 30 px, TỨ QUÝ ĐƯỜNG + khẩu hiệu cùng một dòng, nút nhỏ (cao 28)`, tr.img === 30 && tr.cungDong && tr.nutCao === 28, J(tr));
      k(`B3 ${ten} hàng dưới CHỈ "© 2026 <tên hộ>" (không lặp ĐKHKD / MST)`, tr.duoi === `© 2026 ${DU.ten_ho_kd}`, tr.duoi);
      let n = await nhom(t);
      const motHang = n.length === 3 && new Set(n.map((x) => x.top)).size === 1;
      k(`B4 ${ten} 3 nút tròn một hàng: Liên hệ · Chính sách · Hỗ trợ khách hàng (chữ thường), đều đóng`, motHang && J(n.map((x) => x.chu)) === J(['Liên hệ', 'Chính sách', 'Hỗ trợ khách hàng'])
        && n.every((x) => x.tt === 'none' && x.bo !== '0px' && x.mo === 'false' && !x.hien), J(n));
      const rongTr = await t.evaluate(() => { const e = document.querySelector('.ctw-giua .ctw-tr'), s = getComputedStyle(e); return Math.round(e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)); });
      await t.locator('.ctw .ctw-gap:not(.luon) h4 button').nth(0).click(); await t.waitForTimeout(150);
      n = await nhom(t);
      k(`B5 ${ten} chạm Liên hệ → mở (aria-expanded), nội dung NGUYÊN chiều ngang (${rongTr}) dưới hàng nút, nút nền sáng hơn; nhóm khác đóng`,
        n[0].mo === 'true' && n[0].hien && Math.abs(n[0].bdW - rongTr) <= 4 && n[0].bdTop >= Math.max(...n.map((x) => x.day)) && n[0].nen !== n[1].nen && !n[1].hien && !n[2].hien && n[1].mo === 'false', J(n));
      const lh = await t.evaluate(() => [...document.querySelectorAll('#ctw-bd-lh a.ct-lh')].map((a) => [a.querySelector('use') ? a.querySelector('use').getAttribute('href') : '', a.textContent.trim(), a.getAttribute('aria-label')]));
      k(`B6 ${ten} Liên hệ: chỉ biểu tượng + giá trị (không chữ "Điện thoại:"), có nhãn đọc cho người khiếm thị`, J(lh) === J([['#i-phone', DU.dien_thoai, `Điện thoại: ${DU.dien_thoai}`], ['#i-mail', DU.email, `Email: ${DU.email}`], ['#i-chat', DU.zalo, `Zalo: ${DU.zalo}`]]), J(lh));
      const lhKhac = await t.evaluate(() => [...document.querySelectorAll('#ctw-bd-lh > :not(.ct-lh)')].map((e) => e.dataset.nd));
      k(`B6 ${ten} Liên hệ giữ giờ mở cửa + "Chỉ đường ›"`, J(lhKhac) === J(['pl.lh.gio', 'pl.lh.chiDuong']), J(lhKhac));
      k(`B1 ${ten} mở Liên hệ: vẫn không tràn ngang`, !(await tran(t)));
      await t.locator('.ctw .ctw-gap:not(.luon) h4 button').nth(1).click(); await t.waitForTimeout(150);
      n = await nhom(t);
      k(`B7 ${ten} chạm Chính sách khi Liên hệ đang mở → Chính sách mở, Liên hệ tự đóng (một nhóm một lúc)`, n[1].mo === 'true' && n[1].hien && n[0].mo === 'false' && !n[0].hien && !n[2].hien && Math.abs(n[1].bdW - rongTr) <= 4, J(n));
      await t.locator('.ctw .ctw-gap:not(.luon) h4 button').nth(2).click(); await t.waitForTimeout(150);
      await t.locator('.ctw .ctw-gap:not(.luon) h4 button').nth(2).click(); await t.waitForTimeout(150);
      n = await nhom(t);
      k(`B7 ${ten} chạm lại nhóm đang mở → đóng hết`, n.every((x) => x.mo === 'false' && !x.hien), J(n));
    });
  }

  await may('mst khac', { quan: { ma_so_thue: '8000999111' } }, async (t) => {
    const hk = await dongHkd(t);
    k('D1 MST KHÁC số ĐKKD → thêm " · MST <mst>" sau số, trước ngày cấp', J(hk) === J([DONG_DU[0], DONG_DU[1], `Đăng ký kinh doanh số: ${DU.so_dkhkd} · MST 8000999111 · cấp ngày ${DU.ngay_cap_dkhkd} tại ${DU.noi_cap_dkhkd}`, DONG_DU[3]]), J(hk));
  });
  await may('mst cach', { quan: { ma_so_thue: '001 083 004 753' } }, async (t) => {
    const hk = await dongHkd(t);
    k('D1 MST cùng số nhưng gõ có dấu cách → coi là trùng, không lặp', J(hk) === J(DONG_DU), J(hk));
  });
  await may('null 1', { quan: { ngay_cap_dkhkd: null, noi_cap_dkhkd: null, nguoi_dai_dien: null } }, async (t) => {
    const hk = await dongHkd(t);
    k('D2 POS null ngày + nơi cấp + chủ hộ → chỉ số ĐKKD, không dòng Chủ hộ, không chữ mẫu', J(hk) === J([DONG_DU[0], DONG_DU[1], `Đăng ký kinh doanh số: ${DU.so_dkhkd}`]), J(hk));
  });
  await may('null 2', { quan: { ngay_cap_dkhkd: null } }, async (t) => {
    const hk = await dongHkd(t);
    k('D2 POS null ngày cấp (có nơi) → " · cấp tại <nơi>"', J(hk) === J([DONG_DU[0], DONG_DU[1], `Đăng ký kinh doanh số: ${DU.so_dkhkd} · cấp tại ${DU.noi_cap_dkhkd}`, DONG_DU[3]]), J(hk));
  });
  await may('null 3', { quan: { noi_cap_dkhkd: null } }, async (t) => {
    const hk = await dongHkd(t);
    k('D2 POS null nơi cấp (có ngày) → " · cấp ngày <ngày>"', J(hk) === J([DONG_DU[0], DONG_DU[1], `Đăng ký kinh doanh số: ${DU.so_dkhkd} · cấp ngày ${DU.ngay_cap_dkhkd}`, DONG_DU[3]]), J(hk));
  });
  await may('null 4', { quan: { so_dkhkd: null, ma_so_thue: '8000999111', dia_chi: null } }, async (t) => {
    const hk = await dongHkd(t);
    const chu = await t.locator('.ctw').innerText();
    // KH-HKD-MST (chủ quán 13.12 17:12): số GCN ẩn → "Mã số thuế: <mst>" + ngày / nơi cấp nối sau (không mất), nhãn ct.hkd.mstDau
    k('D3 POS null số ĐKKD + địa chỉ, có MST → dòng "Mã số thuế: <mst> · cấp ngày … tại …", không "null" / "undefined"', J(hk) === J([DONG_DU[0], `Mã số thuế: 8000999111 · cấp ngày ${DU.ngay_cap_dkhkd} tại ${DU.noi_cap_dkhkd}`, DONG_DU[3]]) && !/null|undefined/.test(chu), J(hk));
  });
  await may('sua nhan', { nd: { 'ct.hkd.chuHo': 'Người đại diện:', 'ct.hkd.cap': ' · do {noi} cấp ngày {ngay}', 'tk.ho.ve': 'Giới thiệu quán' } }, async (t) => {
    const hk = await dongHkd(t);
    k('E1 nhãn sửa được ở /admin (bản nội dung đổi ct.hkd.chuHo, ct.hkd.cap) → chân trang theo', hk && hk[3] === `Người đại diện: ${DU.nguoi_dai_dien}` && hk[2] === `Đăng ký kinh doanh số: ${DU.so_dkhkd} · do ${DU.noi_cap_dkhkd} cấp ngày ${DU.ngay_cap_dkhkd}`, J(hk));
  });

  // ── Tài khoản: nhóm Hỗ trợ · Chính sách kiểu Highlands ──
  const TK_DONG = (coSo) => ({ ho: ['Về Tứ Quý Đường', 'Hỗ trợ khách hàng', ...(coSo ? [`Liên hệ ${DU.dien_thoai}`] : [])].filter((x, i) => coSo || i === 0),
    cs: [...(BAT_DIEU_KIEN ? ['Điều kiện giao dịch chung'] : []), 'Chính sách bảo vệ dữ liệu cá nhân'] });
  const docTk = (t) => t.evaluate(() => {
    const the = [...document.querySelectorAll('#account .tk-gon')].map((e) => [...e.querySelectorAll('.tk-gon-d')].map((d) => d.textContent.replace('›', '').trim()));
    const g = [...document.querySelectorAll('#account .acc-g')].map((e) => e.dataset.nd);
    const cu = document.querySelectorAll('#account [data-nd="ve.tieuDe"], #account [data-nd="tk.hoTro.phu"], #account [data-nd="ve.phu"]').length;
    const tel = (document.querySelector('#account a.tk-gon-d[href^="tel:"]') || {}).getAttribute ? document.querySelector('#account a.tk-gon-d[href^="tel:"]').getAttribute('href') : null;
    const nen = document.querySelector('#account .tk-gon') ? getComputedStyle(document.querySelector('#account .tk-gon')) : null;
    return { the, g, cu, tel, nen: nen && [nen.backgroundColor, nen.borderTopLeftRadius] };
  });
  for (const rong of [390, 1280]) {
    await may(`tk ${rong}`, { rong, dn: true, duong: '/taikhoan' }, async (t) => {
      await t.locator('#account .tk-gon-d').first().waitFor();
      const d = await docTk(t), m = TK_DONG(true);
      k(`H1 [${rong}] Tài khoản: nhóm "Hỗ trợ" (Về Tứ Quý Đường · Hỗ trợ khách hàng · Liên hệ <số>) và "Chính sách" — thẻ trắng bo góc, dòng chữ + ›`, J(d.the) === J([m.ho, m.cs]) && d.g.includes('tk.ho.t') && d.g.indexOf('tk.cs.t') === d.g.indexOf('tk.ho.t') + 1 && J(d.nen) === J(['rgb(255, 255, 255)', '12px']), J(d));
      k(`H1 [${rong}] không còn dòng cũ ("Về Tứ Quý Đường & chính sách", dòng phụ Hỗ trợ) — không trùng lối; "Liên hệ" gọi đúng số`, d.cu === 0 && d.tel === `tel:${DU.dien_thoai.replace(/\D/g, '')}`, J(d));
      k(`H1 [${rong}] không tràn ngang (trang + hai nhóm mới)`, !(await tran(t, '#account .tk-gon, #account .tk-gon *')));
      await t.locator('#account .tk-gon-d', { hasText: 'Về Tứ Quý Đường' }).click();
      k(`H2 [${rong}] chạm "Về Tứ Quý Đường" → /ve-tu-quy-duong`, await t.waitForFunction(() => location.pathname === '/ve-tu-quy-duong').then(() => true, () => false), t.url());
      await t.goBack(); await t.locator('#account .tk-gon-d').first().waitFor();
      await t.locator('#account .tk-gon-d', { hasText: 'Chính sách bảo vệ dữ liệu cá nhân' }).click();
      k(`H2 [${rong}] chạm "Chính sách bảo vệ dữ liệu cá nhân" → /chinh-sach-rieng-tu`, await t.waitForFunction(() => location.pathname === '/chinh-sach-rieng-tu').then(() => true, () => false), t.url());
      await t.goBack(); await t.locator('#account .tk-gon-d').first().waitFor();
      await t.locator('#account .tk-gon-d', { hasText: 'Hỗ trợ khách hàng' }).click();
      k(`H2 [${rong}] chạm "Hỗ trợ khách hàng" → /taikhoan/hotro`, await t.waitForFunction(() => location.pathname === '/taikhoan/hotro').then(() => true, () => false), t.url());
    });
  }
  await may('tk khong lien he', { rong: 390, dn: true, duong: '/taikhoan', quan: { dien_thoai: null, zalo: null, email: null } }, async (t) => {
    await t.locator('#account .tk-gon-d').first().waitFor();
    const d = await docTk(t), m = TK_DONG(false);
    k('H3 [390] quán chưa khai liên hệ → nhóm Hỗ trợ chỉ "Về Tứ Quý Đường" (không dòng trống / số bịa); Chính sách vẫn đủ', J(d.the) === J([m.ho, m.cs]) && d.tel === null, J(d));
  });
  await may('tk sua', { rong: 390, dn: true, duong: '/taikhoan', nd: { 'tk.ho.ve': 'Giới thiệu quán', 'tk.ho.lienHe': 'Gọi quán {so}' } }, async (t) => {
    await t.locator('#account .tk-gon-d').first().waitFor();
    const d = await docTk(t);
    k('E2 chữ nhóm Hỗ trợ sửa được ở /admin (tk.ho.ve, tk.ho.lienHe) → Tài khoản theo', d.the[0][0] === 'Giới thiệu quán' && d.the[0][2] === `Gọi quán ${DU.dien_thoai}`, J(d.the));
  });

  // ── 09:20: Tài khoản rút gọn cho khách vãng lai ──
  const docVl = (t) => t.evaluate(() => ({
    url: location.pathname, moi: document.querySelectorAll('#account .the-moi').length, nut: (document.querySelector('#account .the-moi [data-nd="tk.vl.nut"]') || {}).textContent,
    the: [...document.querySelectorAll('#account .tk-gon')].map((e) => [...e.querySelectorAll('.tk-gon-d')].map((d) => d.textContent.replace('›', '').trim())),
    rieng: document.querySelectorAll('#account .acc-card, #account .acc-q, #account [data-nd="tk.khach"], #account [data-nd="tk.donHang"], #account .acc-out, #account [data-nd="tk.nhomCaiDat"]').length,
  }));
  for (const rong of [390, 820, 1280]) {
    await may(`vl ${rong}`, { rong, duong: '/taikhoan' }, async (t) => {
      await t.locator('#account .tk-gon-d').first().waitFor();
      const v = await docVl(t), m = TK_DONG(true);
      k(`V1 [${rong}] vãng lai mở /taikhoan: KHÔNG bị đưa sang đăng nhập — thẻ mời "Đăng nhập / Đăng ký" + đúng 2 nhóm Hỗ trợ · Chính sách`, v.url === '/taikhoan' && v.moi === 1 && v.nut === 'Đăng nhập / Đăng ký' && J(v.the) === J([m.ho, m.cs]), J(v));
      k(`V1 [${rong}] không có gì của riêng khách (thẻ tên, ví / điểm / voucher, đơn hàng, Cài đặt, Đăng xuất)`, v.rieng === 0, J(v));
      k(`V1 [${rong}] không tràn ngang`, !(await tran(t, '#account .tk-gon, #account .tk-gon *, #account .the-moi, #account .the-moi *')));
    });
  }
  await may('vl dang nhap', { rong: 390 }, async (t) => {
    await t.locator(".tabbar .tab:has-text('Tài khoản')").first().click();
    await t.locator('#account .the-moi').waitFor();
    k('V2 bấm tab Tài khoản khi chưa đăng nhập → /taikhoan rút gọn (không mở Đăng nhập ngay)', new URL(t.url()).pathname === '/taikhoan');
    await t.locator('#account .the-moi [data-nd="tk.vl.nut"]').click();
    await t.waitForFunction(() => location.pathname === '/dangnhap').catch(() => {});
    k('V2 bấm "Đăng nhập / Đăng ký" → /dangnhap?tiep=/taikhoan', new URL(t.url()).pathname + new URL(t.url()).search === '/dangnhap?tiep=%2Ftaikhoan', t.url());
    await t.goBack(); await t.locator('#account .the-moi').waitFor();
    k('V2 Back → về màn Tài khoản rút gọn', new URL(t.url()).pathname === '/taikhoan');
    await t.goForward(); await t.waitForSelector('#login #mat-khau');
    k('V2 Tiến → lại màn Đăng nhập', new URL(t.url()).pathname === '/dangnhap');
    if (await t.locator('#login #sdt').count()) await t.fill('#login #sdt', SDT);
    await t.fill('#login #mat-khau', 'matkhau1');
    await t.locator('#login .checkout-btn', { hasText: 'Đăng nhập' }).click();
    await t.waitForFunction(() => location.pathname === '/taikhoan' && !!document.querySelector('#account .acc-card')).catch(() => {});
    const v = await docVl(t);
    k('V3 đăng nhập xong → về đúng /taikhoan, thấy đủ như cũ (thẻ tên, Đăng xuất) + 2 nhóm, không còn thẻ mời', v.url === '/taikhoan' && v.moi === 0 && v.rieng > 0 && v.the.length === 2, J(v));
    await t.locator('#account .acc-out').click();
    await t.waitForFunction(() => !!document.querySelector('#account .the-moi')).catch(() => {});
    const v2 = await docVl(t);
    k('V4 Đăng xuất → Ở LẠI /taikhoan, màn rút gọn (thẻ mời + 2 nhóm), không còn gì của khách', v2.url === '/taikhoan' && v2.moi === 1 && v2.rieng === 0 && v2.the.length === 2, J(v2));
    await t.goto(URL0 + '/taikhoan/thongtin');
    await t.waitForFunction(() => location.pathname === '/dangnhap').catch(() => {});
    k('V5 trang con /taikhoan/thongtin khi chưa đăng nhập → vẫn qua Đăng nhập (?tiep=/taikhoan/thongtin)', new URL(t.url()).search === '?tiep=%2Ftaikhoan%2Fthongtin', t.url());
    await t.goto(URL0 + '/taikhoan/hotro'); await t.locator('#support.active').waitFor().catch(() => {});
    k('V5 /taikhoan/hotro vẫn mở cho vãng lai', new URL(t.url()).pathname === '/taikhoan/hotro' && (await t.locator('#support.active').count()) === 1, t.url());
  });
  await may('vl sua', { rong: 390, duong: '/taikhoan', nd: { 'tk.vl.nut': 'Vào tài khoản', 'tk.vl.t': 'Hội viên' } }, async (t) => {
    await t.locator('#account .the-moi').waitFor();
    const v = await t.evaluate(() => [document.querySelector('#account .the-moi [data-nd="tk.vl.nut"]').textContent, document.querySelector('#account .the-moi [data-nd="tk.vl.t"]').textContent]);
    k('E3 chữ thẻ mời sửa được ở /admin (tk.vl.t, tk.vl.nut) → màn rút gọn theo', J(v) === J(['Vào tài khoản', 'Hội viên']), J(v));
  });

  for (const rong of [390, 1280]) {
    await may(`ve ${rong}`, { rong, duong: '/ve-tu-quy-duong' }, async (t) => {
      await t.locator('#vetqd.active .ve-tt').first().waitFor();
      const v = await t.evaluate(() => ({ tt: [...document.querySelectorAll('#vetqd .ve-tt')].map((e) => [e.querySelector('small').dataset.nd, e.innerText.replace(/\s+/g, ' ').trim()]),
        g: [...document.querySelectorAll('#vetqd .acc-g')].map((e) => e.dataset.nd), ctw: document.querySelectorAll('.ctw').length, ctHkd: document.querySelectorAll('#vetqd [data-nd^="ct.hkd"]').length }));
      const MONG = [['ve.hkd.ten', `Tên hộ kinh doanh ${DU.ten_ho_kd}`], ['ve.hkd.diaChi', `Địa chỉ ${DU.dia_chi}`],
        ['ve.hkd.dk', `Giấy chứng nhận đăng ký hộ kinh doanh ${DU.so_dkhkd} · ${DU.noi_cap_dkhkd} cấp ngày ${DU.ngay_cap_dkhkd}`], ['ve.hkd.mst', `Mã số thuế ${DU.ma_so_thue}`], ['ve.hkd.daiDien', `Người đại diện ${DU.nguoi_dai_dien}`]];
      k(`F1 [${rong}] trang Về Tứ Quý Đường KHÔNG đổi: thẻ Hộ kinh doanh như cũ (cả MST), 4 tiêu đề nhóm, không chân trang, không nhãn ct.hkd`, J(v.tt) === J(MONG) && J(v.g) === J(['pl.hkd.t', 'pl.lh.t', 'pl.cs.t', 'pl.ht.t']) && v.ctw === 0 && v.ctHkd === 0, J(v));
    });
  }
  await trinh.close();
}
