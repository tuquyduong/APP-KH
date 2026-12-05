#!/usr/bin/env node
// THỬ KH-GIAO-2 — dòng "Mã Ahamove −X" (giam[] loai "ma_ahamove", bản hẹn POS GIAO-MA-1 thư 04.12 mục 1.2) ở Thanh toán, báo giá, chi tiết / theo dõi đơn.
// App KHÔNG tự trừ, KHÔNG tính lại `tong`, KHÔNG hiện mã; thứ tự: Phí giao (gốc) → Mã Ahamove → voucher ship (mảng POS, không tự sắp).
// Phần 1: hàm thuần + đọc nguồn + danh mục + canTuPos · Phần 2: App thật trong Chromium 360 · 390 · 430 (máy giả của thu_KHMUA1b.js; bài này đè /giao/*, /gio/bao-gia, /toi, /don/:ma).
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng). Chạy: node cong_cu/thu_KHGIAO2.js → dòng cuối "n đạt · m hỏng".
// Chưa kiểm ở đây (CHỜ file ngoài phạm vi vào phiếu): AHAMOVE_KHOA_SAI + nút Lấy tại quầy (A3), dòng nhỏ "Mã Ahamove của quán giảm X" ở báo phí (mục 4) — xem trang_thai.md › Câu hỏi.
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
  const DON_THO = (them = {}) => ({ ma: 'TQD77', tien_trinh: 'dang_lam', tong: 103000, mon: [], giao: { trang_thai: 'dang_pha', dia_chi: AHA, phi: 3000, tai_xe: null, cap_nhat_luc: '2026-10-30T20:40:00' }, ...them });
  await thu('A2 tienGiaoDon: có ma_ahamove + phi_giao (số) → { phi: phí GỐC, sau: [ma_ahamove, voucher_ship] theo mảng POS }', () => {
    if (typeof D.tienGiaoDon !== 'function') return [false, 'chưa có tienGiaoDon'];
    const t = D.tienGiaoDon(DON_THO({ giam: [{ loai: 'ma_ahamove', so_tien: 5000 }, { loai: 'voucher_ship', so_tien: 10000, ma: 'SHIP10' }], phi_giao: 18000 }));
    return [!!t && t.phi === 18000 && J(t.sau.map((x) => [x.loai, x.soTien])) === '[["ma_ahamove",5000],["voucher_ship",10000]]', J(t)];
  });
  await thu('A2 K5 đơn cũ / thiếu trường → null (màn vẽ như cũ: một dòng "Phí giao" = giao.phi): không giam · không ma_ahamove · ma_ahamove nhưng thiếu phi_giao · phi_giao không phải số', () => {
    if (typeof D.tienGiaoDon !== 'function') return [false, 'chưa có tienGiaoDon'];
    const m = [{ loai: 'ma_ahamove', so_tien: 5000 }];
    const ra = [DON_THO(), DON_THO({ giam: [], phi_giao: 18000 }), DON_THO({ giam: [{ loai: 'voucher_ship', so_tien: 10000, ma: 'S' }], phi_giao: 18000 }), DON_THO({ giam: m }), DON_THO({ giam: m, phi_giao: '18000' }), DON_THO({ giam: m, phi_giao: 0 }), DON_THO({ giam: m, phi_giao: -5 }), DON_THO({ giam: m, phi_giao: 18000, giao: null }),
      DON_THO({ giam: 15000, phi_giao: 18000 }), null, {}].map(D.tienGiaoDon); // giam là SỐ (hợp đồng v12: tổng đã giảm) · phi_giao 0 / âm · đơn nhận tại quán
    return [ra.every((x) => x === null), J(ra)];
  });
  await thu('A2 docDon mang `tienGiao` (TheoDoiDon đọc docDon); đơn không giao / cũ → tienGiao null', () => {
    const co = D.docDon({ don: DON_THO({ giam: [{ loai: 'ma_ahamove', so_tien: 5000 }], phi_giao: 18000 }) }), cu = D.docDon({ don: DON_THO() });
    return [!!co && !!co.tienGiao && co.tienGiao.phi === 18000 && !!cu && cu.tienGiao === null, J(co && co.tienGiao)];
  });

  // ── A4 / A5: canTuPos + danh mục ──
  const mCt = C.CAN_TU_POS.find((m) => (m.truong || []).includes('giam_ma_ahamove'));
  k('A4 canTuPos: có mục trường `giam_ma_ahamove` trên POST /giao/bao-phi — co:false, moi:true, viec_pos GIAO-MA-1', !!mCt && mCt.cua === 'POST /giao/bao-phi' && mCt.co === false && mCt.moi === true && mCt.viec_pos === 'GIAO-MA-1', J(mCt));
  k('A5 danh mục: giam.maAhamove là mục chữ SỬA ĐƯỢC (không khoá), mặc định "Mã Ahamove"', !!DM['giam.maAhamove'] && DM['giam.maAhamove'].loai === 'chu' && !DM['giam.maAhamove'].khoaBoi && DM['giam.maAhamove'].macDinh === 'Mã Ahamove');
  k('A5 kiemDanhMuc sạch (khoá mới đủ khuôn, không trùng)', ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' | '));
  k('Cấm: không chữ "nợ" ở mục mới', !/\bnợ\b/i.test(String((DM['giam.maAhamove'] || {}).macDinh)));

  // ── đọc nguồn ──
  const gh = boChuThich(docTho('src/pages/GioHang.jsx')), dd = boChuThich(docTho('src/datDon.js'));
  const iTruoc = gh.indexOf('!laGiamPhiGiao'), iPhi = gh.indexOf('bg.phiGiao > 0'), iSau = gh.indexOf('.filter(laGiamPhiGiao)');
  k('A1 BangTien: dòng giảm trước phí → dòng Phí giao → dòng giảm phí giao (đúng thứ tự trong mã nguồn)', iTruoc > 0 && iPhi > iTruoc && iSau > iPhi, `${iTruoc} ${iPhi} ${iSau}`);
  k('K3 App KHÔNG trừ: datDon.js / GioHang.jsx không có phép trừ soTien khỏi tổng / phí', !/(tong|phiGiao|phi)\s*-\s*[\w.]*soTien/.test(dd + gh) && !/soTien\s*\+\s*[\w.]*soTien/.test(dd + gh));
  k('A2 Don.jsx truyền tien={tienGiaoDon(don)} vào DongGiao; TheoDoiDon.jsx vẽ don.tienGiao.sau bằng DongGiam (neo vào biểu thức thật, không chỉ chữ import)',
    /<DongGiao [^>]*tien=\{tienGiaoDon\(don\)\}/.test(boChuThich(docTho('src/pages/Don.jsx'))) && /don\.tienGiao\.sau\.map\(\(g, i\) => <DongGiam /.test(boChuThich(docTho('src/pages/TheoDoiDon.jsx'))));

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
    await ctx.route(/\/api\/kh\/giao\/bao-phi$/, (r) => json(r, 200, BP('BP1')));
    await ctx.route(/\/api\/kh\/gio\/bao-gia$/, (r) => {
      let than = null; try { than = JSON.parse(r.request().postData()); } catch { /* */ }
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
  const DON = (them = {}) => ({ ma: 'TQD77', so_hd: 'TQD77', ngay: '2026-10-30T20:31:00', tong: 98000, da_tra: 98000, trang_thai: null, thanh_toan: null, tien_trinh: 'dang_lam', qr: null, tien_ve_cho_doi_soat: false,
    mon: [{ ma: 'TLB', ten: 'Trà Lục Bảo', so_luong: 2, don_gia: 30000, thanh_tien: 60000, ghi_chu: '' }], cach_tra: 'qr', giu_vi: 0, con_lai: 98000, cach_nhan: 'giao',
    giao: { trang_thai: 'dang_pha', dia_chi: AHA, phi: 3000, tai_xe: null, cap_nhat_luc: '2026-10-30T20:40:00' }, ...them });
  const GIAM_DON = { giam: [{ loai: 'ma_ahamove', so_tien: 5000 }, { loai: 'voucher_ship', so_tien: 10000, ma: 'SHIP10' }], phi_giao: 18000 };
  them('theo-doi-co-ma', { gio: [], S0: { vi: [], donGiao: DON(GIAM_DON) } }, async ({ t }) => {
    await mo(t, '/don/TQD77'); await doi(t, async () => (await t.locator('.gh-td').count()) === 1);
    const ds = await dong(t, '#tracking .the-tong'), tx = await van(t, '#tracking');
    k('A2 Theo dõi đơn giao có mã: Phí giao 18.000đ (gốc) → Mã Ahamove −5.000đ → Giảm phí giao −10.000đ; Tổng 98.000đ (số POS)', /Phí giao.*18\.000đ/.test(tx) && /Mã Ahamove.*−5\.000đ/.test(tx) && /Giảm phí giao.*−10\.000đ/.test(tx) && /98\.000đ/.test(tx) && tx.indexOf('Mã Ahamove') > tx.indexOf('18.000đ'), `${J(ds)} ${tx.slice(-300)}`);
    await chup(t, 'theo-doi-co-ma_390');
  });
  them('theo-doi-don-cu', { gio: [], S0: { vi: [], donGiao: DON() } }, async ({ t }) => {
    await mo(t, '/don/TQD77'); await doi(t, async () => (await t.locator('.gh-td').count()) === 1);
    const tx = await van(t, '#tracking');
    k('A2 K5 đơn cũ (không giam / phi_giao): như hôm nay — "Phí giao 3.000đ", KHÔNG dòng Mã Ahamove', /Phí giao.*3\.000đ/.test(tx) && !/Mã Ahamove/.test(tx), tx.slice(-200));
  });
  them('chi-tiet-co-ma', { gio: [], S0: { vi: [], donGiao: DON(GIAM_DON) } }, async ({ t }) => {
    await mo(t, '/taikhoan/donhang/TQD77'); await doi(t, async () => /Giao tận nơi/.test(await chu(t, '#orderdetail')));
    const tx = await van(t, '#orderdetail');
    k('A2 Chi tiết đơn giao có mã (không tờ hoá đơn POS): Phí giao 18.000đ → Mã Ahamove −5.000đ → Giảm phí giao −10.000đ', /Phí giao.*18\.000đ/.test(tx) && tx.indexOf('Mã Ahamove') > tx.indexOf('18.000đ') && tx.indexOf('Giảm phí giao') > tx.indexOf('Mã Ahamove') && /−5\.000đ/.test(tx), tx.slice(0, 400));
  });
  them('chi-tiet-don-cu', { gio: [], S0: { vi: [], donGiao: DON() } }, async ({ t }) => {
    await mo(t, '/taikhoan/donhang/TQD77'); await doi(t, async () => /Giao tận nơi/.test(await chu(t, '#orderdetail')));
    const tx = await van(t, '#orderdetail');
    k('A2 K5 Chi tiết đơn cũ: "Phí giao 3.000đ" như hôm nay, KHÔNG dòng Mã Ahamove', /Phí giao.*3\.000đ/.test(tx) && !/Mã Ahamove/.test(tx), tx.slice(0, 300));
  });
  for (const ca of CA) await ca();
}
