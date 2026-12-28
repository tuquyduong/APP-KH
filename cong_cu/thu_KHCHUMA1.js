#!/usr/bin/env node
// THỬ KH-CHU-MA-1 — câu báo lỗi quầy trả về cho khách sửa được ở /admin theo từng mã lỗi (nhóm danh mục "Báo lỗi từ quầy", `loiQuay.<MÃ>`).
// Phần 1: hàm thuần + danh mục (chạy ở mọi nơi) · Phần 2: App thật trong Chromium 390 (POS giả của thu_KHMUA1b.js).
// KHONG_TRINH_DUYET=1 hoặc không có Playwright → phần 2 BỎ QUA (không tính hỏng).
// Chạy: node cong_cu/thu_KHCHUMA1.js → dòng cuối "n đạt · m hỏng".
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

// Bảng A1 (viec/KH-CHU-MA-1/trang_thai.md): mã của hợp đồng KHÔNG làm ô — vì sao khách không thấy lời của quầy cho mã đó.
const BAO_GIA = ['MA_KHONG_AP_DUNG', 'MA_KHONG_CO_MON', 'MA_KHONG_LOI_HON', 'MA_KHONG_AP_MON_THUONG', 'VOUCHER_KHONG_TON_TAI', 'VOUCHER_CHINH_CHU', 'VOUCHER_DA_DUNG', 'VOUCHER_HET_HAN',
  'VUOT_SO_VOUCHER', 'VOUCHER_SHIP_CAN_GIAO', 'VOUCHER_CHUA_DU_DON', 'VOUCHER_PHAN_TRAM_FLASH', 'VOUCHER_PHAN_TRAM_HAI', 'VOUCHER_KHONG_CO_MON', 'VOUCHER_HET_MON', 'VOUCHER_DANG_GIU',
  'MA_DON_GOC_KHONG_HOP_LE', 'COMBO_CHI_VOUCHER_TIEN']; // (v74: lúc đặt đơn quầy tự bỏ mã — donApp.js) nằm trong `ma_giam_loi` / `voucher_loi[]` của báo giá (200, không ném lỗi): App hiện nguyên `error` ở GioHang, không qua loiTheoCode
const APP_TU_XU_LY = ['KH_TOKEN_SAI', // 401 → xoá phiên, về đăng nhập (api.js)
  'GIA_DA_DOI', // ThanhToan viết câu riêng `loi.GIA_DA_DOI` (đã sửa được)
  'KHO_BAN', 'DANG_XU_LY', 'KHOA_GUI_DA_DUNG', // datDon.guiDonAnToan: tự gửi lại / "chưa rõ" → khách thấy `loi.CHUA_RO` (đã sửa được), không thấy lời quầy
  'CAN_TEN', // luongDangNhap: chuyển sang màn "Thông tin của bạn"
  'MA_TRUNG', 'PIN_DA_CO', // hợp đồng ghi "không còn trả"
  'GIFT_KHONG_CO', 'GIFT_DA_NHAP', 'GIFT_DA_HUY', 'GIFT_HET_HAN', 'GIFT_KHONG_BAN', 'GIFT_KM_HET_LUOT', 'GIFT_TRA_TIEN_THAT', // v35: App tự viết câu gc.loi.* (viTien.js MA_LOI_QUA / MA_LOI_DON_QUA — KH-QUA-1)
  'DA_DOI_ROI', // v31: gửi lại cùng ma_bam → App coi như đã đổi, tải lại "Quà đã đổi" (KH-DOI-2) — khách không thấy lời quầy
  'HET_QUA', // v31: chỉ trả ở quầy (quà hiện vật), App không có đường đổi hiện vật
  'THE_VI_CHUA_CAI']; // v41: quán chưa cài chứng chỉ Ví Apple → App ẩn nút, khách không thấy lời quầy
const KHONG_LAM_O = [...BAO_GIA, ...APP_TU_XU_LY];
const MA_APP_TU_SINH = ['MANG_LOI', 'CHUA_MO', 'KHONG_BIET', 'CO_BAN_MOI_HON', 'CHUA_RO']; // không phải mã POS trả cho khách: không ô loiQuay

(async () => {
  console.log('Phần 1 — hàm thuần + danh mục');
  const DD = await nap('src/dinhDang.js');
  const ND = await nap('src/noiDung/nd.js');
  const IDX = await nap('src/noiDung/nd/index.js');
  let LQ = null, loiNap = '';
  try { LQ = await nap('src/noiDung/nd/loiQuay.js'); } catch (e) { loiNap = String(e && e.message).split('\n')[0]; }
  const MUC_LQ = IDX.DANH_MUC.filter((m) => m.khoa.startsWith('loiQuay.'));
  const maMuc = MUC_LQ.map((m) => m.khoa.slice('loiQuay.'.length));

  const hopDong = docTho('thiet_ke/HOP_DONG_API_KH.md');
  const khoiMay = (/<!-- HOP_DONG_MAY_DOC -->\s*```json\s*([\s\S]*?)```/.exec(hopDong) || [])[1] || '{}';
  const MA_LOI = (JSON.parse(khoiMay).ma_loi) || [];
  const HIEN = MA_LOI.filter((c) => !KHONG_LAM_O.includes(c));

  // ── A1 / A2: danh mục ──
  k('A1 hợp đồng đọc được: có danh sách mã lỗi (ma_loi)', MA_LOI.length > 50, String(MA_LOI.length));
  k('A1 mọi mã "không làm ô" đều là mã có thật của hợp đồng (bảng không lạc)', KHONG_LAM_O.every((c) => MA_LOI.includes(c)), KHONG_LAM_O.filter((c) => !MA_LOI.includes(c)).join(','));
  k('A2 có tệp nd/loiQuay.js, nạp được', !!LQ, loiNap);
  const thieu = HIEN.filter((c) => !maMuc.includes(c));
  k('A2 mỗi mã khách thấy chữ có ĐÚNG MỘT mục loiQuay.<MÃ>', HIEN.length > 50 && thieu.length === 0 && new Set(maMuc).size === maMuc.length, thieu.join(',') || `${maMuc.length} mục`);
  const thua = maMuc.filter((c) => !HIEN.includes(c));
  k('A2 không mục thừa: mã "không hiện" / mã App tự sinh / mã ngoài hợp đồng KHÔNG có ô', thua.length === 0 && MA_APP_TU_SINH.every((c) => !maMuc.includes(c)), thua.join(','));
  k('A2 nhóm danh mục = "Báo lỗi từ quầy", loại chu, mặc định rỗng, toiDa 200, không chỗ điền {bien}',
    MUC_LQ.length > 0 && MUC_LQ.every((m) => m.man === 'Báo lỗi từ quầy' && m.loai === 'chu' && m.macDinh === '' && m.toiDa === 200 && !m.bien), MUC_LQ.filter((m) => m.man !== 'Báo lỗi từ quầy' || m.macDinh !== '' || m.toiDa !== 200 || m.bien).map((m) => m.khoa).join(','));
  const saiTen = MUC_LQ.filter((m) => { const c = m.khoa.slice(8); return !m.ten.endsWith(` (${c}) — trống = dùng lời của quầy`) || !/^[A-ZÀ-Ỹ]/.test(m.ten) || m.ten.startsWith(c); });
  k('A2 tên mục: "<nghĩa lời thường> (<MÃ>) — trống = dùng lời của quầy", bắt đầu bằng nghĩa (không bằng mã)', MUC_LQ.length > 0 && saiTen.length === 0, saiTen.map((m) => m.khoa).slice(0, 3).join(','));
  k('A2 kiemDanhMuc(toàn danh mục) → không lỗi', ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 2).join(' | '));

  // ── A3: loiTheoCode, năm nhánh theo thứ tự ──
  const dat0 = (gt) => ND.datBanNoiDung(gt === null ? null : { so_ban: 1, gia_tri: gt });
  const chung = () => ND.nd('loi.chung');
  const mayChu = () => ND.nd('loi.LOI_MAY_CHU');
  const VI = 'loiQuay.VI_KHONG_DU';
  const ldp = (/LOI_DU_PHONG = \[([\s\S]*?)\];/.exec(docTho('src/dinhDang.js')) || [])[1] || '';
  const trongDuPhong = (c) => new RegExp(`'${c}'`).test(ldp);
  dat0(null);
  await thu('A3 (1) không code → lời máy chủ bận (cả khi ô của mã khác đang có chữ)', () => {
    dat0({ [VI]: 'Ví chưa đủ' });
    const r = [DD.loiTheoCode(undefined, 'SQLITE_ERROR'), DD.loiTheoCode('', 'x'), DD.loiTheoCode(null, undefined)];
    dat0(null);
    return [r.every((x) => x === mayChu()) && mayChu().length > 0, r.join('|')];
  });
  await thu('A3 (2) ô có chữ → chữ đó (thắng cả lời của quầy)', () => {
    dat0({ [VI]: 'Ví chưa đủ, mời nạp thêm' });
    const a = DD.loiTheoCode('VI_KHONG_DU', 'Lời POS dài dòng'), b = DD.loiTheoCode('VI_KHONG_DU', undefined), c = DD.loiTheoCode('VI_KHONG_DU', '');
    dat0(null);
    return [a === 'Ví chưa đủ, mời nạp thêm' && b === a && c === a, `${a}|${b}|${c}`];
  });
  await thu('A3 (2) ô chỉ dấu cách → coi như trống (rơi xuống lời quầy)', () => {
    dat0({ [VI]: '   ' });
    const a = DD.loiTheoCode('VI_KHONG_DU', 'Lời POS');
    dat0({ [VI]: ' \t ' });
    const b = DD.loiTheoCode('VI_KHONG_DU', 'Lời POS');
    dat0(null);
    return [a === 'Lời POS' && b === 'Lời POS', `${a}|${b}`];
  });
  await thu('A3 (2) ô có chữ thừa dấu cách hai đầu → hiện chữ đã cắt', () => {
    dat0({ [VI]: '  Ví chưa đủ  ' });
    const a = DD.loiTheoCode('VI_KHONG_DU', 'Lời POS');
    dat0(null);
    return [a === 'Ví chưa đủ', JSON.stringify(a)];
  });
  await thu('A3 ô chỉ ảnh hưởng ĐÚNG mã của nó (mã khác vẫn lời quầy)', () => {
    dat0({ [VI]: 'Ví chưa đủ' });
    const a = DD.loiTheoCode('CACH_KHONG_KHOP', 'Lời POS khác');
    dat0(null);
    return [a === 'Lời POS khác', a];
  });
  await thu('A3 ô có chỗ điền {…} → không hợp lệ, KHÔNG dùng (lời quầy giữ nguyên)', () => {
    dat0({ [VI]: 'Thiếu {so} đồng' });
    const a = DD.loiTheoCode('VI_KHONG_DU', 'Lời POS');
    dat0(null);
    return [a === 'Lời POS', a];
  });
  await thu('A3 (3) ô trống + có error → nguyên error của quầy (như cũ)', () => [DD.loiTheoCode('VI_KHONG_DU', 'Ví của bạn không đủ') === 'Ví của bạn không đủ' && DD.loiTheoCode('MA_LA_KHONG_CO', 'Lời lạ') === 'Lời lạ']);
  await thu('A3 (4) ô trống + không error + mã trong LOI_DU_PHONG → câu loi.<mã>', () => {
    const c = ['XUNG_HO_SAI', 'DIA_CHI_QUA_DAI', 'MAT_KHAU_YEU', 'NGOAI_GIO_GIAO'];
    const sai = c.filter((x) => !trongDuPhong(x) || DD.loiTheoCode(x, '') !== ND.nd(`loi.${x}`) || DD.loiTheoCode(x, '   ') !== ND.nd(`loi.${x}`));
    return [sai.length === 0, sai.join(',')];
  });
  await thu('A3 (5) mã không có ô / mã lạ / mã App tự sinh, không error → lời chung, KHÔNG ném', () => {
    const c = ['MA_LA_KHONG_CO', 'CHUA_MO', 'KHONG_BIET', 'GIA_DA_DOI', 'KH_TOKEN_SAI_X', 'VOUCHER_HET_HAN', '__proto__', 'constructor', 'toString', 123, {}];
    const sai = c.filter((x) => DD.loiTheoCode(x, '') !== chung());
    return [sai.length === 0 && chung().length > 0, sai.join(',')];
  });
  await thu('A3 mã trong hợp đồng mà không có ô (bảng "không làm ô") → loiTheoCode vẫn chạy, không ném', () => {
    const sai = KHONG_LAM_O.filter((x) => { try { return typeof DD.loiTheoCode(x, 'E') !== 'string' || DD.loiTheoCode(x, 'E') !== 'E'; } catch { return true; } });
    return [sai.length === 0, sai.join(',')];
  });
  const BAT_DK = /export const BAT_DIEU_KIEN = true/.test(docTho('src/chinhSach.js'));
  await thu('A5/K5 mọi ô trống: MỌI mã của hợp đồng — có error → nguyên error; không error → như cũ (loi.<mã> nếu có trong LOI_DU_PHONG, không thì loi.chung)', () => {
    dat0(null);
    const sai = MA_LOI.filter((c) => DD.loiTheoCode(c, 'Lời POS ' + c) !== 'Lời POS ' + c
      || DD.loiTheoCode(c, undefined) !== (c === 'CHUA_DONG_Y' && BAT_DK ? ND.nd('loi.CHUA_DONG_Y_DK') : trongDuPhong(c) ? ND.nd(`loi.${c}`) : chung())); // KH-DKGD: bật Điều kiện → câu nói cả hai văn bản
    return [sai.length === 0, sai.slice(0, 4).join(',')];
  });
  await thu('A3 mỗi mục loiQuay.* gõ chữ vào thì loiTheoCode đúng mã đó hiện chữ ấy (không mục nào "chết")', () => {
    const sai = maMuc.filter((c) => { dat0({ [`loiQuay.${c}`]: `Chữ mới ${c}` }); const r = DD.loiTheoCode(c, 'Lời POS'); dat0(null); return r !== `Chữ mới ${c}`; });
    return [maMuc.length > 50 && sai.length === 0, sai.slice(0, 4).join(',')];
  });
  const nguon = ['src/pages', 'src/components'].flatMap((d) => fs.readdirSync(path.join(GOC, d)).map((f) => `${d}/${f}`)).concat(['src/api.js', 'src/datDon.js', 'src/noiDung/khoNoiDung.js']);
  k('A5 chữ POS gửi trong dữ liệu (thong_bao_tien_ve, ly_do_huy, thong_bao…) không đi qua loiQuay: chỉ dinhDang.js nhắc loiQuay', nguon.every((f) => !/loiQuay/.test(docTho(f))), nguon.filter((f) => /loiQuay/.test(docTho(f))).join(','));
  k('A3 api.js không đổi cách gọi: vẫn `new Error(loiTheoCode(code, error))`', /new Error\(loiTheoCode\(code, error\)\)/.test(docTho('src/api.js')));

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
  const { may, mo, chu, doi, sanSang, bam, tranNgang, chup } = await dungMay(pw, k);
  const LOI_POS = 'Lời quầy: ví của bạn không đủ để thanh toán';
  const CHU_MOI = 'Ví chưa đủ, mời nạp thêm';
  const keo = (ma) => ({ st: 400, o: { error: LOI_POS, code: ma } });
  const gieoBan = (t, giaTri) => t.context().addInitScript((gt) => { try { localStorage.setItem('kh_nd_ban', JSON.stringify({ so_ban: 7, gia_tri: gt })); } catch { /* kho chặn */ } }, giaTri);

  // Mặc định (ô trống): khách thấy NGUYÊN lời quầy — K5, giống hệt hôm nay.
  await may('qr-mac-dinh-390', { rong: 390 }, async ({ t, S }) => {
    S.kich = [keo('VI_KHONG_DU')];
    await mo(t, '/thanhtoan');
    k('K1 [390] đơn QR sẵn sàng bấm', await sanSang(t));
    await bam(t);
    k('K1/K5 [390] ô trống → khách thấy nguyên lời quầy "X"', await doi(t, async () => (await chu(t, '.phone')).includes(LOI_POS)), (await chu(t, '.phone')).slice(0, 120));
    await chup(t, 'loi-quay-truoc-390');
    k('K1 [390] không tràn ngang', !(await tranNgang(t)));
  });
  // Chủ quán đã gõ đè (bản nội dung đã cập nhật có loiQuay.VI_KHONG_DU): khách thấy chữ mới, không thấy lời quầy.
  await may('qr-go-de-390', { rong: 390 }, async ({ t, S }) => {
    S.kich = [keo('VI_KHONG_DU')];
    await gieoBan(t, { 'loiQuay.VI_KHONG_DU': CHU_MOI });
    await mo(t, '/thanhtoan');
    await sanSang(t);
    await bam(t);
    const co = await doi(t, async () => (await chu(t, '.phone')).includes(CHU_MOI));
    k('K1 [390] gõ đè loiQuay.VI_KHONG_DU → khách thấy chữ mới', co, (await chu(t, '.phone')).slice(0, 120));
    k('K1 [390] gõ đè → KHÔNG còn lời quầy trên màn', !(await chu(t, '.phone')).includes(LOI_POS));
    await chup(t, 'loi-quay-sau-390');
    k('K1 [390] không tràn ngang sau khi gõ đè', !(await tranNgang(t)));
  });
  // Ô của mã KHÁC không ảnh hưởng mã này.
  await may('qr-o-ma-khac-390', { rong: 390 }, async ({ t, S }) => {
    S.kich = [keo('VI_KHONG_DU')];
    await gieoBan(t, { 'loiQuay.CACH_KHONG_KHOP': 'Chữ của mã khác' });
    await mo(t, '/thanhtoan');
    await sanSang(t);
    await bam(t);
    k('K5 [390] ô của mã khác → mã này vẫn lời quầy', await doi(t, async () => (await chu(t, '.phone')).includes(LOI_POS)) && !(await chu(t, '.phone')).includes('Chữ của mã khác'));
  });
}
