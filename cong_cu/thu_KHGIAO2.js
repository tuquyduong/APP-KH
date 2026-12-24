#!/usr/bin/env node
// THỬ KH-GIAO-2 — dòng "Mã Ahamove −X" (giam[] loai "ma_ahamove", bản hẹn POS GIAO-MA-1 thư 04.12 mục 1.2) ở Thanh toán, báo giá, chi tiết / theo dõi đơn.
// App KHÔNG tự trừ, KHÔNG tính lại `tong`, KHÔNG hiện mã; thứ tự: Phí giao (gốc) → Mã Ahamove → voucher ship (mảng POS, không tự sắp).
// Phần 1: hàm thuần + đọc nguồn + danh mục + canTuPos · Phần 2: App thật trong Chromium 360 · 390 · 430 (máy giả của thu_KHMUA1b.js; bài này đè /giao/*, /gio/bao-gia, /toi, /don/:ma).
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng). Chạy: node cong_cu/thu_KHGIAO2.js → dòng cuối "n đạt · m hỏng".
// Bản 3 (phiếu thêm giaoHang.js, KhoiGiao.jsx): AHAMOVE_KHOA_SAI (502 ở báo phí) → câu của App (sửa được ở /admin) + nút "Nhận tại quầy" có sẵn (A3);
// báo phí có `giam_ma_ahamove` > 0 → dòng nhỏ "Mã Ahamove của quán giảm X" (mục 4) — App chỉ HIỆN, không trừ vào `phi`.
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
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const thu = async (ten, f) => { try { const [dung, them] = [].concat(await f()); k(ten, dung, them); } catch (e) { k(ten, false, String(e && e.message).split('\n')[0]); } };
const J = (x) => JSON.stringify(x);
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
const CHU_KHONG_HOAN = 'Giao không thành công do người nhận thì quán không hoàn tiền đơn và phí giao.';
const CAI_DAT = { success: true, mo: true, dang_nhan: true, gio_nhan: '', km_toi_da: 10, goi_y: false, chu_khong_hoan: CHU_KHONG_HOAN };
const AHA = '12 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh';
const BP = (ma) => ({ success: true, ma_bao_phi: ma, phi: 18000, km: 3.2, het_han: '2026-10-30T21:00:00', dia_chi: '12 nguyen hue q1', dia_chi_ahamove: AHA, can_xac_nhan: true });
const MA_A = { loai: 'ma_ahamove', so_tien: 5000 };                 // KHÔNG có `ma` (bản hẹn)
const SHIP = { loai: 'voucher_ship', so_tien: 10000, ma: 'SHIP10' };
const HANG = { loai: 'hang', so_tien: 4000 };
// Tờ hoá đơn POS của một đơn giao có mã Ahamove (bản 2): dòng `ma_ahamove` có tên + số âm như các dòng giảm khác; thứ tự do POS xếp.
const HoaDon = () => [{ loai: 'mon', trai: 'Trà Lục Bảo x2', phai: '60.000đ' }, { loai: 'phi_giao', trai: 'Phí giao', phai: '18.000đ' }, { loai: 'ma_ahamove', trai: 'Mã Ahamove', phai: '-5.000đ' },
  { loai: 'giam_ship', trai: 'Giảm phí giao', phai: '-10.000đ' }, { loai: 'tong', trai: 'TỔNG CỘNG', phai: '63.000đ', dam: true }];

(async () => {
  console.log('Phần 1 — hàm thuần, danh mục, canTuPos, đọc nguồn');
  const D = await nap('src/datDon.js');
  const IDX = await nap('src/noiDung/nd/index.js');
  const ND = await nap('src/noiDung/nd.js');
  const C = await nap('src/kiemKhop/canTuPos.js');
  const DM = Object.fromEntries(IDX.DANH_MUC.map((m) => [m.khoa, m]));

  // ── A1: tên dòng + thứ tự ──
  await thu('A1 tenGiam({ loai: "ma_ahamove" }) = "Mã Ahamove"; mã (nếu POS lỡ gửi) KHÔNG hiện; các loại cũ giữ nguyên', () => {
    const t = D.tenGiam({ ...MA_A, ma: 'ZZ99' });
    return [t === 'Mã Ahamove' && !/ZZ99/.test(t) && D.tenGiam(SHIP) === 'Giảm phí giao' && D.tenGiam({ loai: 'ma_giam' }) === 'Mã khuyến mãi' && D.tenGiam({ loai: 'la' }) === 'Giảm giá', t];
  });
  const R = { dong: [], tam_tinh: 99000, giam: [HANG, MA_A, SHIP], phi_giao: 18000, tong: 103000, ma_giam_loi: null, voucher_loi: [] }; // 99.000 − 4.000 + 18.000 − 5.000 − 10.000 = 98.000 nhưng POS nói 103.000: App phải giữ số POS
  await thu('A1 docBaoGia giữ nguyên thứ tự mảng giam[], phí giao GỐC và `tong` của POS (không tự trừ lại); phần tử ma_ahamove không có `ma`', () => {
    const b = D.docBaoGia(R);
    return [!!b && J(b.giam.map((g) => g.loai)) === '["hang","ma_ahamove","voucher_ship"]' && b.phiGiao === 18000 && b.tong === 103000 && !('ma' in b.giam[1]), J(b && b.giam)];
  });
  await thu('A1 laGiamPhiGiao: ma_ahamove, voucher_ship = dòng trừ phí giao (đứng SAU dòng Phí giao); hạng / Giờ vàng / mã / voucher món = trước; không tự sắp mảng', () => {
    if (typeof D.laGiamPhiGiao !== 'function') return [false, 'chưa có laGiamPhiGiao'];
    const g = D.docBaoGia(R).giam;
    return [J(g.filter((x) => !D.laGiamPhiGiao(x)).map((x) => x.loai)) === '["hang"]' && J(g.filter(D.laGiamPhiGiao).map((x) => x.loai)) === '["ma_ahamove","voucher_ship"]'
      && J([g[2], g[1]].filter(D.laGiamPhiGiao).map((x) => x.loai)) === '["voucher_ship","ma_ahamove"]' && !D.laGiamPhiGiao({ loai: 'voucher' }) && !D.laGiamPhiGiao({ loai: 'ma_giam' }), J(g)];
  });
  await thu('A1 K5 không chặn oan: voucher_ship đứng một mình vẫn là dòng sau phí; giam rỗng / thiếu → không dòng; ma_ahamove số tiền 0 → không vẽ', () => {
    if (typeof D.laGiamPhiGiao !== 'function') return [false, 'chưa có laGiamPhiGiao'];
    const b = D.docBaoGia({ ...R, giam: [SHIP] }), z = D.docBaoGia({ ...R, giam: [{ loai: 'ma_ahamove', so_tien: 0 }, HANG] }), r = D.docBaoGia({ ...R, giam: undefined });
    return [b.giam.filter(D.laGiamPhiGiao).length === 1 && !z.giam.some((x) => x.loai === 'ma_ahamove') && r.giam.length === 0, J(z.giam)];
  });

  // ── A2: chi tiết / theo dõi đơn (không có tờ hoá đơn POS) ──
  const H = await nap('src/hoaDon.js');
  // Bản 2 (POS đính chính 05.12): GET /don/:ma KHÔNG có giam[] (giam là MỘT số); mã Ahamove là dòng của tờ hoá đơn hoa_don[] loai "ma_ahamove". App không đọc giam[] của đơn.
  const HD = HoaDon();
  await thu('A2 hoaDon: nhomHoaDon("ma_ahamove") = "tien"; laDongGiam: giam_* và ma_ahamove là dòng GIẢM, phi_giao / tong / mon thì không', () => [
    typeof H.laDongGiam === 'function' && H.nhomHoaDon('ma_ahamove') === 'tien' && ['giam_hang', 'giam_ship', 'giam_ma', 'ma_ahamove'].every(H.laDongGiam) && !['phi_giao', 'tong', 'mon', 'la', undefined].some(H.laDongGiam), String(typeof H.laDongGiam)]);
  await thu('A2 docHoaDon giữ dòng ma_ahamove NGUYÊN chữ / số POS và đúng thứ tự (Phí giao → Mã Ahamove → Giảm phí giao); App không dựng / sắp', () => {
    const ds = H.docHoaDon({ hoa_don: HD });
    return [J(ds.map((x) => x.loai)) === '["mon","phi_giao","ma_ahamove","giam_ship","tong"]' && ds[2].trai === 'Mã Ahamove' && ds[2].phai === '-5.000đ', J(ds.map((x) => [x.loai, x.trai, x.phai]))];
  });
  // KH-SUA-TONG-1 T-01: đơn có `giam` = TỔNG số đã giảm (hợp đồng v12) và Theo dõi đơn hiện nó — App vẫn KHÔNG đọc mảng giam[] (mảng → null).
  await thu('A2 App KHÔNG đọc giam[] (mảng) của GET /don/:ma (code chết): không còn tienGiaoDon; docDon không mang tienGiao; `giam` mảng → null (chỉ nhận tổng số v12)', () => {
    const d = D.docDon({ don: { ma: 'TQD77', tien_trinh: 'dang_lam', tong: 103000, mon: [], giam: [{ loai: 'ma_ahamove', so_tien: 5000 }], phi_giao: 18000, giao: { trang_thai: 'dang_pha', dia_chi: AHA, phi: 3000, tai_xe: null, cap_nhat_luc: '2026-10-30T20:40:00' } } });
    const docDonNguon = (/export function docDon\(r\)[\s\S]*?\n}\n/.exec(boChuThich(docTho('src/datDon.js'))) || [''])[0];
    const nguon = boChuThich(docTho('src/pages/Don.jsx') + docTho('src/pages/TheoDoiDon.jsx')) + docDonNguon;
    return [D.tienGiaoDon === undefined && !!d && !('tienGiao' in d) && docDonNguon.length > 200 && !/tienGiao/.test(nguon) && d.giam === null, J(d && Object.keys(d))];
  });

  // ── A4 / A5: canTuPos + danh mục ──
  // KH-HD-35: GIAO-MA-1 đã vào hợp đồng v33 → ba mục co:true; mục POST không còn khai trường (luật thu_KHKHOP1 A2), tìm theo `ma`.
  const mMa = (ma) => C.CAN_TU_POS.find((m) => m.ma === ma);
  const dungMuc = (ma, cua) => { const m = mMa(ma); return !!m && m.cua === cua && m.co === true && m.moi === true && m.viec_pos === 'GIAO-MA-1'; };
  k('A4 canTuPos: giao_ma_ahamove trên POST /giao/bao-phi — co:true (hợp đồng v33), moi:true, viec_pos GIAO-MA-1', dungMuc('giao_ma_ahamove', 'POST /giao/bao-phi'), J(mMa('giao_ma_ahamove')));
  k('A4 (bản 2) canTuPos: dòng giảm "ma_ahamove" ở POST /gio/bao-gia và dòng hoá đơn ở GET /don/:ma (co:true); KHÔNG mục nào ghi giam[] cho POST /don hay GET /don/:ma',
    dungMuc('giao_ma_ahamove_bg', 'POST /gio/bao-gia') && dungMuc('giao_ma_ahamove_hd', 'GET /don/:ma') && !C.CAN_TU_POS.some((m) => /^(POST \/don|GET \/don\/:ma)$/.test(m.cua) && (m.truong || []).some((t) => /^(don\.)?giam\[\]/.test(t))));
  k('A5 danh mục: giam.maAhamove là mục chữ SỬA ĐƯỢC (không khoá), mặc định "Mã Ahamove"', !!DM['giam.maAhamove'] && DM['giam.maAhamove'].loai === 'chu' && !DM['giam.maAhamove'].khoaBoi && DM['giam.maAhamove'].macDinh === 'Mã Ahamove');
  k('A5 kiemDanhMuc sạch (khoá mới đủ khuôn, không trùng)', ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' | '));
  k('Cấm: không chữ "nợ" ở mục mới', !/\bnợ\b/i.test(String((DM['giam.maAhamove'] || {}).macDinh)));

  // ── Bản 3: mục 1 + A3 (AHAMOVE_KHOA_SAI), mục 4 (giam_ma_ahamove ở báo phí) ──
  const GH = await nap('src/giaoHang.js');
  const BAO_PHI = (them = {}) => ({ success: true, ma_bao_phi: 'BP1', phi: 18000, km: 3.2, het_han: '2026-10-30T21:00:00', dia_chi: '12 nguyen hue q1', dia_chi_ahamove: AHA, can_xac_nhan: true, ...them });
  await thu('A3 viecLoiGiao: AHAMOVE_KHOA_SAI → "quay" (mời Nhận tại quầy); lỗi cũ giữ nguyên (AHAMOVE_LOI / AHAMOVE_PHI_0 "tinhLai", QUA_KHOANG_CACH "quay"), mã lạ ""', () => [
    GH.viecLoiGiao('AHAMOVE_KHOA_SAI') === 'quay' && GH.viecLoiGiao('AHAMOVE_LOI') === 'tinhLai' && GH.viecLoiGiao('AHAMOVE_PHI_0') === 'tinhLai' && GH.viecLoiGiao('QUA_KHOANG_CACH') === 'quay' && GH.viecLoiGiao('MA_LA') === '',
    J(['AHAMOVE_KHOA_SAI', 'AHAMOVE_LOI'].map(GH.viecLoiGiao))]);
  await thu('mục 4 docBaoPhi.giamMaAhamove: số > 0 → giữ nguyên; null / 0 / âm / chuỗi / thiếu → KHÔNG có khoá (hình dạng cũ của báo phí không đổi — bài cũ KHMUA2 / KHMUA3 so khớp từng khoá)', () => {
    const g = (v) => GH.docBaoPhi(BAO_PHI(v === undefined ? {} : { giam_ma_ahamove: v }));
    const a = g(5000), cu = GH.docBaoPhi(BAO_PHI());
    return [!!a && a.giamMaAhamove === 5000 && a.phi === 18000 && a.ma === 'BP1' && a.km === 3.2 && [null, 0, -5, '5000', undefined].every((v) => !('giamMaAhamove' in g(v))) && !!cu && !('giamMaAhamove' in cu) && cu.phi === 18000, J([a, cu])];
  });
  const MUC_CHU = (kh, mac) => !!DM[kh] && DM[kh].loai === 'chu' && !DM[kh].khoaBoi && DM[kh].macDinh === mac;
  k('A5 danh mục: loi.AHAMOVE_KHOA_SAI là mục chữ SỬA ĐƯỢC, mặc định = câu của phiếu (khớp tên tuỳ chọn "Lấy tại quầy" ở Thanh toán)', MUC_CHU('loi.AHAMOVE_KHOA_SAI', 'Giao hàng đang tạm ngưng, quán đang xử lý — bạn có thể chọn Lấy tại quầy'), J(DM['loi.AHAMOVE_KHOA_SAI']));
  k('A5 danh mục: gh.phi.giamMa là mục chữ SỬA ĐƯỢC có chỗ điền {so}; nd() điền đúng số', MUC_CHU('gh.phi.giamMa', 'Mã Ahamove của quán giảm {so}') && ND.nd('gh.phi.giamMa', { so: '5.000đ' }) === 'Mã Ahamove của quán giảm 5.000đ', String(DM['gh.phi.giamMa'] && DM['gh.phi.giamMa'].macDinh));
  k('Cấm: không chữ "nợ" ở mục mới (bản 3)', !/\bnợ\b/i.test(String((DM['loi.AHAMOVE_KHOA_SAI'] || {}).macDinh) + String((DM['gh.phi.giamMa'] || {}).macDinh)));

  // ── đọc nguồn ──
  const kg = boChuThich(docTho('src/components/KhoiGiao.jsx'));
  k("A3 KhoiGiao.nhanLoi: AHAMOVE_KHOA_SAI hiện câu CỦA APP (nd('loi.AHAMOVE_KHOA_SAI')), không phải e.message của POS; nút Nhận tại quầy dùng gh.veQuay có sẵn (không khoá chữ mới)", /e\.code === 'AHAMOVE_KHOA_SAI'[^;]*nd\('loi\.AHAMOVE_KHOA_SAI'\)/.test(kg) && /viec === 'quay' && <Chu k="gh\.veQuay"/.test(kg), '');
  k('mục 4 KhoiGiao: dòng nhỏ giamMaAhamove đứng trong hộp .gh-phi, có data-nd gh.phi.giamMa, chỉ khi số > 0; App không trừ (không "bp.phi - …")',
    /bp\.giamMaAhamove\s*&&[^]*?ndDau\('gh\.phi\.giamMa'\)/.test(kg) && !/bp\.phi\s*-\s*bp\.giamMaAhamove|giamMaAhamove\s*-/.test(kg + boChuThich(docTho('src/giaoHang.js'))), '');
  const gh = boChuThich(docTho('src/pages/GioHang.jsx')), dd = boChuThich(docTho('src/datDon.js'));
  const iTruoc = gh.indexOf('!laGiamPhiGiao'), iPhi = gh.indexOf('bg.phiGiao > 0'), iSau = gh.indexOf('.filter(laGiamPhiGiao)');
  k('A1 BangTien: dòng giảm trước phí → dòng Phí giao → dòng giảm phí giao (đúng thứ tự trong mã nguồn)', iTruoc > 0 && iPhi > iTruoc && iSau > iPhi, `${iTruoc} ${iPhi} ${iSau}`);
  k('K3 App KHÔNG trừ: datDon.js / GioHang.jsx không có phép trừ soTien khỏi tổng / phí', !/(tong|phiGiao|phi)\s*-\s*[\w.]*soTien/.test(dd + gh) && !/soTien\s*\+\s*[\w.]*soTien/.test(dd + gh));
  k('A2 HoaDonKhach.jsx tô dòng giảm bằng laDongGiam(d.loai) (neo vào biểu thức thật, không chỉ chữ import)', /const giam = laDongGiam\(d\.loai\);/.test(boChuThich(docTho('src/components/HoaDonKhach.jsx'))));

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw);
  }
  console.log(`  (chạy hết ${Math.round(process.uptime())} giây)`);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const { dungMay } = require('./thu_KHMUA1b.js');
  const { may, mo, chu, doi, nut, sanSang, tranNgang, chup } = await dungMay(pw, k);
  const json = (r, st, o) => r.fulfill({ status: st, contentType: 'application/json', body: J(o) }).catch(() => {});
  // Đè POS giả: giao có giam[] theo S.giam; tổng POS = S.tong (App phải hiện đúng số này).
  const datDe = async ({ ctx, S }) => {
    await ctx.route(/\/api\/kh\/giao\/cai-dat$/, (r) => json(r, 200, CAI_DAT));
    await ctx.route(/\/api\/kh\/giao\/dia-chi/, (r) => json(r, 200, { success: true, goi_y: true, data: [] }));
    // S.loiPhi = { st, o }: báo phí trả lỗi (bản 3); S.bpThem = trường thêm của báo phí (vd giam_ma_ahamove).
    await ctx.route(/\/api\/kh\/giao\/bao-phi$/, (r) => (S.loiPhi ? json(r, S.loiPhi.st, S.loiPhi.o) : json(r, 200, { ...BP('BP1'), ...(S.bpThem || {}) })));
    await ctx.route(/\/api\/kh\/gio\/bao-gia$/, (r) => {
      let than = null; try { than = JSON.parse(r.request().postData()); } catch { /* */ }
      (S.ghiBg = S.ghiBg || []).push(than);
      const giao = than && than.cach_nhan === 'giao';
      return json(r, 200, { success: true, dong: [{ ma: 'TLB', so_luong: 2, don_gia: 30000, thanh_tien: 60000 }, { ma: 'CFM', so_luong: 1, don_gia: 39000, thanh_tien: 39000 }], tam_tinh: 99000,
        giam: giao ? S.giam : [], phi_giao: giao ? 18000 : 0, tong: giao ? S.tong : 99000, ma_giam_loi: null, voucher_loi: [] });
    });
    await ctx.route(/\/api\/kh\/toi$/, (r) => json(r, 200, { success: true, khach: { sdt: '0909123456', ten: 'Linh', ngay_tao: '2026-10-30T08:00:00', xung_ho: 'chi', dia_chi: '12 nguyen hue q1', qr: 'QR', hang: null, so_du_vi: 0 } }));
    await ctx.route(/\/api\/kh\/voucher/, (r) => json(r, 200, { success: true, data: [], ma_khach_moi: [] }));
    if (S.donGiao) await ctx.route(/\/api\/kh\/don\/TQD77$/, (r) => json(r, 200, { success: true, don: S.donGiao }));
  };
  const CA = [];
  const them = (ten, opt, f) => CA.push(() => may(ten, opt, async (a) => { await datDe(a); return f(a); }));
  const moTT = async (t) => { await mo(t, '/thanhtoan'); await doi(t, async () => (await t.locator('#checkout .mode-opt').count()) >= 1 && ((await t.locator('#checkout .the-vi').count()) === 0 || !/Đang/.test(await chu(t, '#checkout .the-vi .s')))); await t.waitForTimeout(150); };
  const giaoXong = async (t) => { // chọn Giao tận nơi → Tính phí → "Đúng địa chỉ này"
    await doi(t, async () => (await t.locator('#checkout .mode-opt', { hasText: 'Giao tận nơi' }).count()) === 1);
    await t.locator('#checkout .mode-opt', { hasText: 'Giao tận nơi' }).click();
    await doi(t, async () => (await t.locator('.gh-khoi').count()) === 1);
    await t.locator('.gh-tinh').click();
    await doi(t, async () => (await t.locator('.gh-dung').count()) === 1);
    await t.locator('.gh-dung').click();
    await doi(t, async () => (await t.locator('#checkout .bang-tien .total').count()) === 1 && /Phí giao Ahamove/.test(await chu(t, '#checkout .card.bang-tien')));
    await t.waitForTimeout(200);
  };
  const dong = async (t, sel) => (await t.locator(`${sel} .summary-row`).allInnerTexts()).map((s) => s.replace(/\s+/g, ' ').trim());
  const viTri = (ds, re) => ds.findIndex((s) => re.test(s));
  const van = async (t, sel) => (await chu(t, sel)).replace(/\s+/g, ' '); // innerText một dòng (bỏ xuống dòng giữa nhãn và số)

  for (const rong of [360, 390, 430]) {
    them(`thanh-toan-co-ma-${rong}`, { rong, gio: undefined, S0: { vi: [], giam: [HANG, MA_A, SHIP], tong: 98000 } }, async ({ t }) => {
      await moTT(t); await giaoXong(t);
      const ds = await dong(t, '#checkout .card.bang-tien'), a = viTri(ds, /Phí giao Ahamove \(3,2 km\).*18\.000đ/), b = viTri(ds, /^Mã Ahamove.*−5\.000đ/), c = viTri(ds, /^Giảm phí giao.*−10\.000đ/), h = viTri(ds, /^Ưu đãi hạng|Giảm giá.*−4\.000đ/);
      k(`A1/A2 [${rong}] Thanh toán giao: Phí giao Ahamove (gốc 18.000đ) → Mã Ahamove −5.000đ → Giảm phí giao −10.000đ`, a >= 0 && b === a + 1 && c === b + 1, J(ds));
      k(`A1 [${rong}] dòng giảm tiền món (−4.000đ) đứng TRƯỚC Phí giao`, h >= 0 && h < a, J(ds));
      k(`K3 [${rong}] Tổng hiện đúng số POS (98.000đ) — App không tự trừ / cộng`, /Tổng.*98\.000đ/.test(ds[ds.length - 1] || ''), ds[ds.length - 1]);
      k(`A5 [${rong}] dòng Mã Ahamove có data-nd (sửa được ở /admin); không lộ mã`, (await t.locator('#checkout .bang-tien [data-nd="giam.maAhamove"]').count()) === 1 && !/SHIP10|ma_ahamove/.test(await chu(t, '#checkout .card.bang-tien')));
      k(`F1 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `thanh-toan-co-ma_${rong}`);
    });
  }
  them('thanh-toan-khong-ma-390', { rong: 390, S0: { vi: [], giam: [SHIP], tong: 107000 } }, async ({ t }) => {
    await moTT(t); await giaoXong(t);
    const ds = await dong(t, '#checkout .card.bang-tien');
    k('K5 không có phần tử ma_ahamove → KHÔNG dòng "Mã Ahamove"; voucher ship vẫn hiện (sau Phí giao)', !ds.some((s) => /^Mã Ahamove/.test(s)) && viTri(ds, /^Giảm phí giao/) === viTri(ds, /Phí giao Ahamove/) + 1, J(ds));
    await chup(t, 'thanh-toan-khong-ma_390');
  });
  // ── Bản 3: A3 (AHAMOVE_KHOA_SAI) + mục 4 (dòng nhỏ giam_ma_ahamove ở báo phí) ──
  const CAU_KHOA_SAI = 'Giao hàng đang tạm ngưng, quán đang xử lý — bạn có thể chọn Lấy tại quầy';
  const chonGiaoTay = async (t) => { // chọn Giao tận nơi → Tính phí (không bấm "Đúng địa chỉ này")
    await doi(t, async () => (await t.locator('#checkout .mode-opt', { hasText: 'Giao tận nơi' }).count()) === 1);
    await t.locator('#checkout .mode-opt', { hasText: 'Giao tận nơi' }).click();
    await doi(t, async () => (await t.locator('.gh-khoi').count()) === 1);
    await t.locator('.gh-tinh').click();
  };
  for (const rong of [360, 390, 430]) {
    them(`khoa-sai-${rong}`, { rong, S0: { vi: [], loiPhi: { st: 502, o: { error: 'Khoá Ahamove của quán không hợp lệ (lời POS)', code: 'AHAMOVE_KHOA_SAI' } } } }, async ({ t, S }) => {
      await moTT(t); await chonGiaoTay(t);
      await doi(t, async () => (await t.locator('.gh-loi').count()) === 1);
      const tx = await van(t, '.gh-loi');
      k(`A3 [${rong}] AHAMOVE_KHOA_SAI → câu CỦA APP (không chữ của POS), có data-nd loi.AHAMOVE_KHOA_SAI (sửa được ở /admin)`, tx.includes(CAU_KHOA_SAI) && !/lời POS|Khoá Ahamove/.test(tx) && (await t.locator('.gh-loi [data-nd="loi.AHAMOVE_KHOA_SAI"]').count()) === 1, tx);
      k(`A3 [${rong}] có nút "Nhận tại quầy" (nút sẵn gh.veQuay); không có nút "Tính phí lại" trong lỗi`, (await t.locator('.gh-loi .gh-ve-quay').count()) === 1 && /Nhận tại quầy/.test(await chu(t, '.gh-ve-quay')) && !/Tính phí lại/.test(tx), tx);
      k(`F1 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `khoa-sai_${rong}`);
      if (rong !== 390) return;
      S.ghiBg = []; // chỉ đếm báo giá SAU khi bấm nút (soát vòng 3: nhật ký cũ làm ca xanh giả)
      await t.locator('.gh-ve-quay').click();
      await sanSang(t);
      k('A3 bấm "Nhận tại quầy" → chọn Lấy tại quầy, khối giao đóng, báo giá lại theo tại quầy và trả được; không báo giá giao nào được gửi', /Lấy tại quầy/.test(await chu(t, '#checkout .mode-opt.active')) && (await t.locator('.gh-khoi').count()) === 0 && S.ghiBg.length > 0 && S.ghiBg.every((x) => x && x.cach_nhan === 'tai_quan'), J(S.ghiBg.map((x) => x && x.cach_nhan)));
      await t.locator('#checkout .mode-opt', { hasText: 'Giao tận nơi' }).click(); // chọn lại Giao: câu "tạm ngưng" của lần trước KHÔNG được treo lại
      await doi(t, async () => (await t.locator('.gh-khoi').count()) === 1);
      k('A3 (soát vòng 3) chuyển sang quầy rồi chọn lại Giao → khối giao sạch: không còn câu "tạm ngưng", không nút Nhận tại quầy', (await t.locator('.gh-loi').count()) === 0 && (await t.locator('.gh-ve-quay').count()) === 0, await van(t, '.gh-khoi'));
    });
  }
  them('loi-ahamove-loi-390', { rong: 390, S0: { vi: [], loiPhi: { st: 502, o: { error: 'Lời POS AHAMOVE_LOI', code: 'AHAMOVE_LOI' } } } }, async ({ t }) => {
    await moTT(t); await chonGiaoTay(t);
    await doi(t, async () => (await t.locator('.gh-loi').count()) === 1);
    const tx = await van(t, '.gh-khoi');
    k('K5 AHAMOVE_LOI giữ như hôm nay: lời POS nguyên văn + "Tính phí lại", KHÔNG nút Nhận tại quầy, KHÔNG câu khoá sai', tx.includes('Lời POS AHAMOVE_LOI') && !tx.includes(CAU_KHOA_SAI) && /Tính phí lại/.test(await chu(t, '.gh-tinh')) && (await t.locator('.gh-ve-quay').count()) === 0, tx);
  });
  for (const [ten, them_, cau] of [['co-giam', { giam_ma_ahamove: 5000 }, true], ['null', { giam_ma_ahamove: null }, false], ['0', { giam_ma_ahamove: 0 }, false], ['thieu', {}, false]]) {
    them(`bao-phi-${ten}-390`, { rong: 390, S0: { vi: [], bpThem: them_ } }, async ({ t }) => {
      await moTT(t); await chonGiaoTay(t);
      await doi(t, async () => (await t.locator('.gh-phi').count()) === 1);
      const tx = await van(t, '.gh-phi');
      k(`mục 4 báo phí giam_ma_ahamove ${J(them_.giam_ma_ahamove)}: ${cau ? 'dòng nhỏ "Mã Ahamove của quán giảm 5.000đ" (có data-nd), phí giao POS giữ nguyên 18.000đ' : 'KHÔNG dòng Mã Ahamove'}`,
        cau ? /Phí giao 18\.000đ/.test(tx) && /Mã Ahamove của quán giảm 5\.000đ/.test(tx) && (await t.locator('.gh-phi [data-nd="gh.phi.giamMa"]').count()) === 1 && !/13\.000đ/.test(tx) : /Phí giao 18\.000đ/.test(tx) && !/Mã Ahamove/.test(tx), tx);
      if (cau) await chup(t, 'bao-phi-co-giam_390');
    });
  }
  const DON = (them = {}) => ({ ma: 'TQD77', so_hd: 'TQD77', ngay: '2026-10-30T20:31:00', tong: 98000, da_tra: 98000, trang_thai: null, thanh_toan: null, tien_trinh: 'dang_lam', qr: null, tien_ve_cho_doi_soat: false,
    mon: [{ ma: 'TLB', ten: 'Trà Lục Bảo', so_luong: 2, don_gia: 30000, thanh_tien: 60000, ghi_chu: '' }], cach_tra: 'qr', giu_vi: 0, con_lai: 98000, cach_nhan: 'giao',
    giao: { trang_thai: 'dang_pha', dia_chi: AHA, phi: 3000, tai_xe: null, cap_nhat_luc: '2026-10-30T20:40:00' }, ...them });
  const CO_HD = { hoa_don: HoaDon(), tong: 63000 };                     // bản 2: mã Ahamove nằm trong tờ hoá đơn POS
  const GIAM_MANG = { giam: [{ loai: 'ma_ahamove', so_tien: 5000 }], phi_giao: 18000 }; // POS KHÔNG gửi thế này ở GET /don/:ma — App không được đọc
  const dongHd = async (t, sel) => (await t.locator(`${sel} .hd-dong`).allInnerTexts()).map((s) => s.replace(/\s+/g, ' ').trim());
  them('theo-doi-co-ma', { gio: [], S0: { vi: [], donGiao: DON(CO_HD) } }, async ({ t }) => {
    await mo(t, '/don/TQD77'); await doi(t, async () => (await t.locator('.gh-td').count()) === 1);
    const ds = await dongHd(t, '#tracking'), a = ds.findIndex((s) => /^Phí giao.*18\.000đ/.test(s)), b = ds.findIndex((s) => /^Mã Ahamove.*-5\.000đ/.test(s)), c = ds.findIndex((s) => /^Giảm phí giao/.test(s));
    k('A2 Theo dõi đơn giao có tờ hoá đơn POS: Phí giao → Mã Ahamove (NGUYÊN chữ / số POS "-5.000đ") → Giảm phí giao; dòng Mã Ahamove tô kiểu GIẢM (.discount)', a >= 0 && b === a + 1 && c === b + 1
      && (await t.locator('#tracking .hd-dong.discount', { hasText: 'Mã Ahamove' }).count()) === 1 && (await t.locator('#tracking .hd-dong.discount', { hasText: 'Phí giao 18' }).count()) === 0, J(ds));
    await chup(t, 'theo-doi-co-ma_390');
  });
  them('theo-doi-giam-mang', { gio: [], S0: { vi: [], donGiao: DON(GIAM_MANG) } }, async ({ t }) => {
    await mo(t, '/don/TQD77'); await doi(t, async () => (await t.locator('.gh-td').count()) === 1);
    const tx = await van(t, '#tracking');
    k('A2 bản 2: đơn mang giam[] + phi_giao (POS KHÔNG gửi) → App KHÔNG vẽ dòng Mã Ahamove, vẫn "Phí giao 3.000đ" như cũ (không đọc giam[] của đơn)', !/Mã Ahamove/.test(tx) && /Phí giao.*3\.000đ/.test(tx), tx.slice(-250));
  });
  them('theo-doi-don-cu', { gio: [], S0: { vi: [], donGiao: DON() } }, async ({ t }) => {
    await mo(t, '/don/TQD77'); await doi(t, async () => (await t.locator('.gh-td').count()) === 1);
    const tx = await van(t, '#tracking');
    k('A2 K5 đơn cũ (không giam / phi_giao): như hôm nay — "Phí giao 3.000đ", KHÔNG dòng Mã Ahamove', /Phí giao.*3\.000đ/.test(tx) && !/Mã Ahamove/.test(tx), tx.slice(-200));
  });
  them('chi-tiet-co-ma', { gio: [], S0: { vi: [], donGiao: DON(CO_HD) } }, async ({ t }) => {
    await mo(t, '/taikhoan/donhang/TQD77'); await doi(t, async () => /Phí giao/.test(await chu(t, '#orderdetail')));
    const ds = (await t.locator('#orderdetail .ct-dong').allInnerTexts()).map((s) => s.replace(/\s+/g, ' ').trim()), a = ds.findIndex((s) => /^Phí giao.*18\.000đ/.test(s)), b = ds.findIndex((s) => /^Mã Ahamove.*-5\.000đ/.test(s)), c = ds.findIndex((s) => /^Giảm phí giao/.test(s));
    k('A2 Chi tiết đơn giao có tờ hoá đơn POS: Phí giao → Mã Ahamove (NGUYÊN chữ / số POS) → Giảm phí giao; Mã Ahamove tô kiểu GIẢM', a >= 0 && b === a + 1 && c === b + 1 && (await t.locator('#orderdetail .ct-giam', { hasText: 'Mã Ahamove' }).count()) === 1, J(ds));
    await chup(t, 'chi-tiet-co-ma_390');
  });
  them('chi-tiet-giam-mang', { gio: [], S0: { vi: [], donGiao: DON(GIAM_MANG) } }, async ({ t }) => {
    await mo(t, '/taikhoan/donhang/TQD77'); await doi(t, async () => /Giao tận nơi/.test(await chu(t, '#orderdetail')));
    const tx = await van(t, '#orderdetail');
    k('A2 bản 2: Chi tiết đơn mang giam[] + phi_giao (POS KHÔNG gửi) → KHÔNG dòng Mã Ahamove, "Phí giao 3.000đ" như cũ', !/Mã Ahamove/.test(tx) && /Phí giao.*3\.000đ/.test(tx), tx.slice(0, 300));
  });
  them('chi-tiet-don-cu', { gio: [], S0: { vi: [], donGiao: DON() } }, async ({ t }) => {
    await mo(t, '/taikhoan/donhang/TQD77'); await doi(t, async () => /Giao tận nơi/.test(await chu(t, '#orderdetail')));
    const tx = await van(t, '#orderdetail');
    k('A2 K5 Chi tiết đơn cũ: "Phí giao 3.000đ" như hôm nay, KHÔNG dòng Mã Ahamove', /Phí giao.*3\.000đ/.test(tx) && !/Mã Ahamove/.test(tx), tx.slice(0, 300));
  });
  for (const ca of CA) await ca();
}
