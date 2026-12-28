// Đặt đơn (KH-MUA-1b, hợp đồng v5; KH-MUA-1c theo v9): dựng thân yêu cầu, đọc trả lời, luật lỗi, vòng gửi lại, ghi nhớ lần gửi chưa rõ — MỌI tên trường đặt đơn ở MỘT chỗ này.
// Gọi mạng qua api.js. App KHÔNG tính tiền: tạm tính / giảm / tổng / ví giữ / QR còn lại lấy NGUYÊN từ POS.
// Cờ DAT_ONLINE (noiDung/caiDat.js) là công tắc tắt khẩn: tắt → không gọi cửa ghi nào, nút đặt hiện câu `loi.CHUA_MO` (danh mục nội dung).
import { DAT_ONLINE } from './noiDung/caiDat.js';
import { baoGiaGio, datDonApp, huyDonApp, layChiTietDon } from './api.js';
import { mocTuChuoi } from './bayGio.js';
import { cauTienVe, soHoan, lyDoHuy } from './hoaDon.js';
import { nd } from './noiDung/nd.js';
import { laThe, laNap, laQua, laCombo, coDoUong } from './gio.js';
import { docThanhPhan, timLuaChon } from './combo.js';
import { toppingCua } from './menuLoc.js';
import { buocGiao, docGiao } from './giaoHang.js';

const canMo = (f) => (...a) => (DAT_ONLINE ? f(...a) : Promise.reject(Object.assign(new Error(nd('loi.CHUA_MO')), { code: 'CHUA_MO' })));

const so = (n) => typeof n === 'number' && Number.isFinite(n);
const chu = (s) => String(s || '').trim();
/** Số quà chào mừng POS trả (`qua_chao_mung_dung_duoc` / `tra_qua_chao_mung`, bản hẹn VI-QUA-2): số nguyên đồng ≥ 0; thiếu / kiểu lạ / âm / lẻ → 0 (không vẽ, không số bịa). MỘT quy tắc cho cả ba cửa. */
export const docSoQua = (n) => (Number.isInteger(n) && n > 0 ? n : 0);

/**
 * Một dòng giỏ → dòng thân: nạp ĐÚNG { loai, ma_goi } (v17); thẻ ĐÚNG { loai, hang_id, so_thang } (v13 — không ma / ghi chú / giá / số lượng);
 * món { ma, so_luong, ghi_chu?, topping? [{ ma, so_phan }], co? } KHÔNG có `loai` — topping CHỈ khi có (v20; không gửi `topping: []`, không gửi giá);
 * combo { ma, so_luong, ghi_chu?, chon[] { o, ma, co?, topping? } } (v74);
 * `co` (v55) CHỈ khi dòng giỏ có cỡ khác Thường — cỡ Thường bỏ trống: thân + băm `khoa_gui` của giỏ không cỡ y như trước (hợp đồng "Ghi chú v55").
 */
function dongGui(d) {
  if (laNap(d)) return { loai: 'nap', ma_goi: d.ma_goi };
  if (laQua(d)) return { loai: 'gift', ma_menh_gia: d.ma_menh_gia }; // thẻ quà (QUA-TANG-1): một thẻ / đơn, không so_luong
  if (laThe(d)) return { loai: 'the', hang_id: d.hang_id, so_thang: d.so_thang };
  if (laCombo(d)) { // v74: gửi ĐỦ mọi ô, `co` / `topping` ở từng ô; không giá, không chênh
    return { ma: d.ma, so_luong: d.so_luong, ...(chu(d.ghi_chu) ? { ghi_chu: d.ghi_chu } : {}),
      chon: d.chon.map((x, o) => ({ o, ma: x.ma, ...(chu(x.co) ? { co: x.co } : {}), ...(x.topping && x.topping.length ? { topping: x.topping.map((t) => ({ ma: t.ma, so_phan: t.so_phan })) } : {}) })) };
  }
  const tp = Array.isArray(d.topping) ? d.topping.map((t) => ({ ma: t.ma, so_phan: t.so_phan })) : [];
  return { ma: d.ma, so_luong: d.so_luong, ...(chu(d.ghi_chu) ? { ghi_chu: d.ghi_chu } : {}), ...(tp.length ? { topping: tp } : {}), ...(chu(d.co) ? { co: d.co } : {}) };
}

/** Topping của một dòng báo giá / đơn (v20) → [{ ma, ten, so_phan, thanh_tien }] (mã + so_phan nguyên > 0; thanh_tien không phải số → null). Thiếu / sai dạng → []. */
export const toppingDong = (x) => (x && Array.isArray(x.topping) ? x.topping : [])
  .filter((t) => t && chu(t.ma) && Number.isInteger(t.so_phan) && t.so_phan > 0)
  .map((t) => ({ ma: chu(t.ma), ten: chu(t.ten), so_phan: t.so_phan, thanh_tien: so(t.thanh_tien) ? t.thanh_tien : null }));

/** Các món trong một dòng combo của đơn (v74) → [{ ma, co, ten, chenh, topping[] sạch }]; dòng thường → null. */
export const thanhPhanDong = (m) => { const ds = docThanhPhan(m); return ds && ds.map((x) => ({ ...x, topping: toppingDong(x) })); };

/**
 * Thân `POST /gio/bao-gia`: mon[] (dongGui, giữ thứ tự giỏ), ma_giam (khi có), vouchers (v15 — CHỈ khi mảng không rỗng: thiếu thì thân + khoá gửi y như cũ),
 * cach_nhan "tai_quan"; giao tận nơi (KH-MUA-2, v23): `giao` = { ma_bao_phi, ten, sdt, ghi_chu? } → cach_nhan "giao" + khối giao. Không gửi giá, không gửi phí.
 */
export function thanBaoGia(gio, { maGiam, vouchers, giao } = {}) {
  const t = { mon: gio.map(dongGui) };
  if (chu(maGiam)) t.ma_giam = chu(maGiam);
  // mã ở ô mã đã đi bằng `ma_giam` → không gửi lần nữa trong `vouchers` (so không phân hoa / thường): POS không cộng giảm hai lần
  const trungMa = (v) => !!t.ma_giam && String(v).toUpperCase() === t.ma_giam.toUpperCase();
  const dsVoucher = Array.isArray(vouchers) ? vouchers.filter((v) => !trungMa(v)) : [];
  if (dsVoucher.length) t.vouchers = dsVoucher;
  t.cach_nhan = giao ? 'giao' : 'tai_quan';
  if (giao) t.giao = { ma_bao_phi: giao.ma_bao_phi, ten: giao.ten, sdt: giao.sdt, ...(chu(giao.ghi_chu) ? { ghi_chu: giao.ghi_chu } : {}) };
  return t;
}

/** Mã POS báo combo đổi / tắt giữa chừng (v74) → lấy lại /menu, giỏ đánh dấu dòng cần sửa. */
export const laLoiCombo = (ma) => ['COMBO_KHONG_HOP_LE', 'COMBO_THIEU_O', 'COMBO_MON_KHONG_DOI', 'COMBO_MON_NGUNG'].includes(ma);

const CACH_TRA = ['qr', 'vi', 'vi_qr'];
/** Thân `POST /don`: thân báo giá + cach_tra + khoa_gui + tong_da_xem (= `tong` của báo giá đang hiện); `pin` CHỈ khi vi / vi_qr (không lưu ở đâu). */
export function thanDatDon(gio, tuy, { cachTra, pin, khoaGui, tongDaXem } = {}) {
  const t = { ...thanBaoGia(gio, tuy), cach_tra: CACH_TRA.includes(cachTra) ? cachTra : 'qr', khoa_gui: khoaGui, tong_da_xem: tongDaXem };
  if (t.cach_tra !== 'qr') t.pin = pin;
  return t;
}


/** Khoá gửi mới (16–64 ký tự A-Z a-z 0-9 -): randomUUID, máy cũ thì 32 số hex từ getRandomValues. Mỗi lần khách BẤM đặt một khoá. */
export function taoKhoaGui(cr = globalThis.crypto) {
  if (cr && typeof cr.randomUUID === 'function') return cr.randomUUID();
  return Array.from(cr.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * giam[] của báo giá (đơn đã đặt KHÔNG có giam[] — bản 2) →[{ loai, soTien, ma?, ten? }] giữ thứ tự mảng POS; chỉ dòng có số tiền; "Mã Ahamove" 0 đồng không vẽ (bản hẹn GIAO-MA-1: phần tử KHÔNG có `ma`).
 * v54: dòng đợt giảm `{ loai: "dot", so_tien, ten }` (POS đặt ĐẦU; App vẫn xếp mọi dòng "dot" lên đầu, giữ thứ tự POS trong từng nhóm).
 */
const docGiam = (a) => {
  const ds = (Array.isArray(a) ? a : []).filter((g) => g && so(g.so_tien) && !(g.loai === 'ma_ahamove' && g.so_tien <= 0))
    .map((g) => ({ loai: chu(g.loai), soTien: g.so_tien, ...(chu(g.ma) ? { ma: chu(g.ma) } : {}), ...(chu(g.ten) ? { ten: chu(g.ten) } : {}) }));
  return [...ds.filter((g) => g.loai === 'dot'), ...ds.filter((g) => g.loai !== 'dot')];
};

/** Dòng trừ PHÍ GIAO (mã Ahamove của quán, voucher ship) của BÁO GIÁ: màn vẽ SAU dòng "Phí giao" (phí gốc), đúng thứ tự mảng POS; mọi dòng giảm khác vẽ trước. (Đơn đã đặt: dòng này nằm trong tờ hoá đơn POS `hoa_don[]`.) */
export const laGiamPhiGiao = (g) => !!g && (g.loai === 'ma_ahamove' || g.loai === 'voucher_ship');

/**
 * v51 (VOUCHER-3): `vouchers_xet[] { ma, dung_duoc, ly_do }` — POS xét MỌI voucher của khách theo đúng giỏ → [{ ma, dungDuoc, lyDo }] (`lyDo` = câu POS, '' khi không có).
 * POS cũ không trả trường (không phải mảng) → null: App giữ cách cũ. Phần tử thiếu mã / `dung_duoc` không phải true/false → bỏ (không đoán).
 */
export const docVouchersXet = (a) => (Array.isArray(a)
  ? a.filter((x) => x && chu(x.ma) && typeof x.dung_duoc === 'boolean').map((x) => ({ ma: chu(x.ma), dungDuoc: x.dung_duoc, lyDo: chu(x.ly_do) }))
  : null);

/** Trả lời báo giá → { diemDuKien (v64, 0 = ẩn), dong[] { ma, co, soLuong, thanhTien, topping[] } (`co` v55: mã cỡ POS đã nhận, null = món một cỡ / POS cũ), tamTinh, giam[] { loai, soTien, ma? }, phiGiao, tong, quaDung, maGiamLoi { code, error } | null, voucherLoi[] { ma, code, error }, vouchersXet[] | null }. Không có `tong` là số → null. */
export function docBaoGia(r) {
  if (!r || !so(r.tong)) return null;
  const ml = r.ma_giam_loi;
  return {
    dong: (Array.isArray(r.dong) ? r.dong : []).filter(Boolean).map((d) => ({ ma: chu(d.ma), co: chu(d.co) || null, soLuong: d.so_luong, thanhTien: so(d.thanh_tien) ? d.thanh_tien : null, topping: toppingDong(d), ...(docThanhPhan(d) ? { ten: chu(d.ten), thanhPhan: thanhPhanDong(d) } : {}) })), // dòng combo (v74): tên + từng món của quầy
    tamTinh: so(r.tam_tinh) ? r.tam_tinh : null,
    giam: docGiam(r.giam),
    phiGiao: so(r.phi_giao) ? r.phi_giao : null,
    tong: r.tong,
    quaDung: docSoQua(r.qua_chao_mung_dung_duoc),
    maGiamLoi: ml && chu(ml.error) ? { code: chu(ml.code), error: chu(ml.error) } : null,
    voucherLoi: (Array.isArray(r.voucher_loi) ? r.voucher_loi : []).filter((x) => x && chu(x.ma) && chu(x.error)).map((x) => ({ ma: chu(x.ma), code: chu(x.code), error: chu(x.error) })),
    vouchersXet: docVouchersXet(r.vouchers_xet),
    diemDuKien: Number.isInteger(r.diem_du_kien) && r.diem_du_kien > 0 ? r.diem_du_kien : 0, // v64: điểm DỰ KIẾN (POS tính) — thiếu / sai dạng / ≤ 0 → 0 (ẩn dòng); App không tự cộng / nhân
  };
}

/** Tên dòng giảm `g` ({ loai, ma, ten }): đợt (v54) "Ưu đãi <tên đợt>", voucher "Voucher <MÃ>" (như hoá đơn POS), voucher_ship "Giảm phí giao", mã chung "Mã khuyến mãi", hạng, Giờ vàng; loại lạ "Giảm giá". */
export function tenGiam(g, tenHang) {
  const loai = g && g.loai;
  if (loai === 'dot') return chu(g.ten) ? nd('giam.dot', { ten: chu(g.ten) }) : nd('giam.dotTron');
  if (loai === 'voucher' && chu(g.ma)) return nd('giam.voucherMa', { ma: chu(g.ma) }); // POS thiếu mã → "Giảm giá" (không hiện "Voucher " trống)
  if (loai === 'voucher_ship') return nd('giam.ship');
  if (loai === 'ma_ahamove') return nd('giam.maAhamove'); // mã của quán giảm phí giao — KHÔNG hiện mã
  if (loai === 'ma_giam') return nd('giam.voucher');
  if (loai === 'hang') return chu(tenHang) ? nd('giam.hang', { hang: chu(tenHang) }) : nd('giam.hangTron');
  if (loai === 'gio_vang') return nd('giam.gioVang');
  return nd('giam.chung');
}

const docQR = (q) => (q && chu(q.chuoi) ? { chuoi: String(q.chuoi), hetHan: chu(q.het_han) } : null);

/** Trả lời `POST /don` → { ma, tong, giuVi, conLai, tienTrinh, qr, trung, traQua }; thiếu ma_don → null (= "chưa rõ"). */
export function docDatDon(r) {
  if (!r || !chu(r.ma_don)) return null;
  return {
    ma: String(r.ma_don), tong: so(r.tong) ? r.tong : null, giuVi: so(r.giu_vi) ? r.giu_vi : null, conLai: so(r.con_lai) ? r.con_lai : null,
    tienTrinh: chu(r.tien_trinh), qr: docQR(r.qr), trung: r.trung === true, traQua: docSoQua(r.tra_qua_chao_mung),
  };
}

/**
 * Trả lời `GET /don/:ma` → { ma, soHd, ngay, tong, tienTrinh, qr, thanhToan, tienVeChoDoiSoat, cauTienVe, mon[], cachTra, giuVi, conLai, traQua, giam, kenh }. Bước đơn chỉ đọc `tien_trinh`.
 * v12: `giam` = tổng đã giảm POS tính (không phải số → null, không hiện); `kenh` app / quay / giá trị lạ nguyên văn (vắng → null).
 * v7: `cach_tra` / `giu_vi` / `con_lai` — POS cũ chưa trả → cachTra undefined (màn dùng bản ghi trên máy); đơn quầy / giá trị lạ → null.
 */
export function docDon(r) {
  const d = r && r.don;
  if (!d || !chu(d.ma)) return null;
  const huy = d.tien_trinh === 'da_huy';
  const mon = (Array.isArray(d.mon) ? d.mon : []).map((m) => ({ ma: chu(m.ma), ten: chu(m.ten), so_luong: m.so_luong, thanh_tien: m.thanh_tien, ghi_chu: chu(m.ghi_chu), loai: chu(m.loai), topping: toppingDong(m), ...(thanhPhanDong(m) ? { thanhPhan: thanhPhanDong(m) } : {}) }));
  return {
    ma: String(d.ma), soHd: chu(d.so_hd) || null, cauTienVe: cauTienVe(d), ngay: chu(d.ngay), tong: so(d.tong) ? d.tong : null, tienTrinh: chu(d.tien_trinh), qr: docQR(d.qr),
    thanhToan: d.thanh_toan == null ? null : d.thanh_toan, tienVeChoDoiSoat: d.tien_ve_cho_doi_soat === true, mon,
    cachTra: d.cach_tra === undefined ? undefined : CACH_TRA.includes(d.cach_tra) ? d.cach_tra : null,
    giuVi: so(d.giu_vi) ? d.giu_vi : null, conLai: so(d.con_lai) ? d.con_lai : null,
    // v14: chỉ đọc khi quán huỷ (da_huy); đơn khác mang trường lạ → null
    hoanVaoTaiKhoan: huy ? soHoan(d) : null, lyDoHuy: huy ? lyDoHuy(d) : null,
    giao: docGiao(d.giao), // v23: null = nhận tại quán
    traQua: docSoQua(d.tra_qua_chao_mung), // VI-QUA-2: phần đã trả bằng Quà chào mừng (0 = không dùng; đơn huỷ / hoàn vẫn mang số đã trừ)
    giam: so(d.giam) ? d.giam : null, kenh: chu(d.kenh) || null,
  };
}

export const baoGia = canMo((than) => baoGiaGio(than).then(docBaoGia));
export const xemDon = (ma) => layChiTietDon(ma).then(docDon);
export const huyDon = canMo((ma) => huyDonApp(ma));

// Luật lỗi `POST /don` — MỘT chỗ (hợp đồng v9 dòng 99–116 + code POS datDon; chủ quán duyệt 05.11):
//  'chua_tao'   4xx CÓ code mà POS trả TRƯỚC khi tạo phiên (PIN, giá đổi, hết hàng, ngoài giờ, 429…) → khách sửa rồi bấm lại (khoá mới).
//  'khong_biet' đơn CÓ THỂ đã tạo, tự gửi lại CÙNG khoá + thân: mất mạng / hết giờ chờ (status 0), 5xx, 4xx không code, 200 thiếu mã đơn,
//               và mã trong LUOT_GUI_LAI (KHO_BAN: POS có thể đã trừ ví rồi mới báo kho bận).
//  'dung'       đơn CÓ THỂ đã tạo, KHÔNG tự gửi lại: 401 (lớp xác thực trả TRƯỚC khi tra khoá — đăng nhập lại rồi "Gửi lại đúng đơn này"),
//               KHOA_GUI_DA_DUNG (khoá đã dùng / quá 24 giờ — mời xem Lịch sử đơn).
const MS_GUI_LAI = 2000;  // chờ giữa hai lần tự gửi lại
const LAN_GUI_LAI = 3;    // "chưa rõ" thường: tự gửi lại tối đa ngần này lần
// Mã POS hẹn "gửi lại cùng khoá" → tự gửi lại tối đa ngần này lần: DANG_XU_LY ≈ 1 phút (không tính lượt); KHO_BAN 8 lần ≈ 16 giây (CÓ tính lượt,
// 1 + 8 = 9 lần dưới trần 10 lần / 10 phút của POS).
const LUOT_GUI_LAI = { DANG_XU_LY: 30, KHO_BAN: 8 };
const MA_DUNG = ['KHOA_GUI_DA_DUNG'];
// Mã chặn mua thẻ (v13, 400 — trả TRƯỚC khi tạo đơn → loaiLoi 'chua_tao'): Thanh toán thẻ hiện nguyên lời POS, khoá nút, mời về Hạng thành viên.
export const MA_THE = ['NHIEU_THE', 'HANG_CHI_CAP', 'GOI_HANG_KHONG_BAN', 'DA_CO_HANG_CAO_HON'];
export const laLoiThe = (e) => !!e && MA_THE.includes(e.code);
// Mã chặn nạp ví (v17, 400 — chưa tạo đơn): Thanh toán nạp hiện nguyên lời POS, khoá nút, mời về Ví.
export const MA_NAP = ['GOI_NAP_KHONG_CO', 'NAP_KHONG_GOP', 'NAP_CHI_TIEN_MAT_QR'];
export const laLoiNap = (e) => !!e && MA_NAP.includes(e.code);

export function loaiLoi(e) {
  if (e && e.code === 'CHUA_MO') return 'chua_tao';
  if (e && (e.status === 401 || MA_DUNG.includes(e.code))) return 'dung';
  return e && e.status >= 400 && e.status < 500 && e.code && !LUOT_GUI_LAI[e.code] ? 'chua_tao' : 'khong_biet';
}
const choThat = (ms) => new Promise((x) => setTimeout(x, ms));

/**
 * Gửi `POST /don` an toàn (đổi quà KH-DOI-2 dùng chung: `gui` = POST /qua/:id/doi, `doc` = docKetQuaDoi — trả null = "chưa rõ"): MỌI lần gửi dùng ĐÚNG đối tượng `than` (đơn: cùng khoa_gui, cùng thân; đổi quà: cùng ma_bam).
 * Nhận đơn (kể cả trung) → trả đơn; 'chua_tao' ở lần gửi ĐẦU → ném lỗi POS; 'khong_biet' → chờ ~2 giây gửi lại (đếm lượt theo mã);
 * còn lại → ném { code: 'KHONG_BIET', goc: mã POS } (người gọi GIỮ bản ghi): 'dung', hết lượt, và 4xx đến SAU một lần chưa rõ — chuỗi đã có lần
 * POS có thể chạy dở nên 4xx sau đó không chứng minh chưa tạo (chủ quán 05.11).
 */
export async function guiDonAnToan(than, { gui = canMo(datDonApp), cho = choThat, khiGuiLai = () => {}, doc = docDatDon, dongY } = {}) {
  const dem = {};
  for (let lan = 0; ; lan++) {
    let loi;
    try {
      const don = doc(await gui(than, lan === 0 ? dongY : undefined)); // KH-DONG-Y-2: `dongY` chỉ ở lần đầu — 403 sau một lần chưa rõ không chứng minh chưa tạo
      if (don) return don;
      loi = { status: 200 };
    } catch (e) { loi = e; }
    const loai = loaiLoi(loi);
    if (loai === 'chua_tao' && lan === 0) throw loi;
    const nhom = LUOT_GUI_LAI[loi.code] ? loi.code : '';
    dem[nhom] = (dem[nhom] || 0) + 1;
    if (loai !== 'khong_biet' || dem[nhom] > (LUOT_GUI_LAI[nhom] || LAN_GUI_LAI)) throw Object.assign(new Error(nd('loi.CHUA_RO')), { code: 'KHONG_BIET', goc: loi.code });
    khiGuiLai();
    await cho(MS_GUI_LAI);
  }
}

/**
 * Đơn sắp gửi có được dùng ví không — MỘT luật (chủ quán 14.11: thẻ hạng không trả bằng số dư — tiền nạp có thưởng): đơn có dòng thẻ hoặc dòng nạp (v17
 * `NAP_CHI_TIEN_MAT_QR`) → KHÔNG BAO GIỜ (kể cả công tắc nhớ `kh_dung_vi` đang bật) → cách trả 'qr'; đơn đồ uống → theo công tắc (`congTac`) như cũ.
 */
export const dungViCho = (gio, congTac) => !!congTac && !gio.some((d) => laThe(d) || laNap(d) || laQua(d)); // thẻ quà: chỉ QR (QĐ "Nạp tiền và thẻ quà chỉ trả bằng tiền thật")

/** Cách trả được chọn theo số dư /toi mới và tổng báo giá: ví đủ → vi; 0 < dư < tổng → vi_qr. Số thật (giu_vi, con_lai) do POS trả. */
export function cachTraDuoc(tong, soDu) {
  const co = so(tong) && so(soDu);
  return { vi: co && soDu >= tong, viQr: co && soDu > 0 && soDu < tong };
}

/**
 * Khách đang TRẢ BẰNG TÀI KHOẢN (công tắc ví bật + số dư > 0) → Thanh toán được vẽ dòng "Trong đó trả bằng Quà chào mừng" (KH-VI-2b). Cùng nghĩa `cachTra !== 'qr'` khi có báo giá,
 * nhưng KHÔNG đọc báo giá: lúc tính lại (bg = null, bảng mờ báo giá cũ) dòng quà không biến rồi hiện lại.
 */
export const traBangTaiKhoan = (dungVi, soDu) => !!dungVi && Number.isFinite(soDu) && soDu > 0;

/** Ví còn thiếu bao nhiêu so với tổng POS báo (0 = đủ). Thiếu số → null. */
export const viThieu = (tong, soDu) => (so(tong) && so(soDu) ? Math.max(0, tong - soDu) : null);

// Ghi nhớ lần gửi (D3): `kh_don_gui` = { khoa_gui, than KHÔNG pin, cach_tra, luc } ghi TRƯỚC lần gửi đầu; nhận đơn → thêm ma_don, giu_vi, con_lai
// (đúng số POS trả — Theo dõi đơn dùng khi POS chưa trả các trường v7); chắc chưa tạo → xoá; KHOA_GUI_DA_DUNG → giữ, thêm da_dung.
// Còn bản ghi mà chưa có ma_don = "chưa rõ" → chặn đặt mới.
export const KHOA_DON_GUI = 'kh_don_gui';
const NGAY_MS = 24 * 3600 * 1000; // POS nhớ khoá gửi 24 giờ
const khoMay = () => localStorage;
const layKho = (k) => (typeof k === 'function' ? k() : k);

/** Bản ghi từ thân vừa dựng — bỏ `pin`. */
export function banGhiGui(than, luc = Date.now()) {
  const { pin, ...con } = than;
  return { khoa_gui: than.khoa_gui, than: con, cach_tra: than.cach_tra, luc };
}
// Đơn giao (KH-MUA-2, Cấm của phiếu): khối `than.giao` (ma_bao_phi, SĐT người nhận) CHỈ ở bộ nhớ trang — kho chỉ giữ bản bỏ khối đó + cờ `giao_an`.
// Tải lại trang → không còn thân đủ để gửi lại đúng đơn: màn chỉ mời xem Lịch sử đơn / bỏ qua (canGuiLai).
const boGiao = (g) => (g.than && g.than.giao ? { ...(({ chi_tiet, ...x }) => x)(g), than: (({ giao, ...t }) => t)(g.than), giao_an: true } : g); // chi_tiet (số nhà…) cũng chỉ ở bộ nhớ trang
/** Bản ghi còn đủ thân để "Gửi lại đúng đơn này" (đơn giao sau khi tải lại trang thì không). */
export const canGuiLai = (g) => !!g && !(g.giao_an && !(g.than && g.than.giao));
// Kho bị chặn (cửa sổ riêng tư…): bản ghi vẫn giữ trong BỘ NHỚ TRANG để "chưa rõ" còn chặn đặt mới — ghi vẫn trả false (không báo đã lưu).
let banGhiBoNho = null;
let ghiHong = false; // lần ghi cuối bị kho từ chối (chặn / đầy) → kho không có bản ghi (đã thử xoá bản cũ) thì đọc bản trong bộ nhớ trang
const quaHanLuc = (g, bay) => ({ ...g, quaHan: !(bay - g.luc < NGAY_MS) });

/** Đọc bản ghi (+ quaHan: quá 24 giờ). LUÔN đọc kho trước (tab khác có thể vừa ghi); kho không có → bản trong bộ nhớ trang nếu lần ghi cuối hỏng. */
export function docGuiDo(k = khoMay, bay = Date.now()) {
  const boNho = () => banGhiBoNho && quaHanLuc(banGhiBoNho, bay);
  let tho;
  try { tho = layKho(k).getItem(KHOA_DON_GUI); } catch { return boNho(); }
  try {
    const g = JSON.parse(tho);
    const nho = g && g.giao_an && banGhiBoNho && banGhiBoNho.khoa_gui === g.khoa_gui ? { ...g, than: banGhiBoNho.than, chi_tiet: banGhiBoNho.chi_tiet } : g; // thân đủ (có giao) của chính trang này
    if (g && chu(g.khoa_gui) && g.than) return quaHanLuc(nho, bay);
  } catch { /* hỏng → như không có */ }
  return ghiHong ? boNho() : null;
}
/** Ghi bản ghi; null = xoá. Kho chặn → false (không báo đã lưu), bản ghi giữ trong bộ nhớ trang. */
export function ghiGuiDo(g, k = khoMay) {
  const con = g ? (({ quaHan, ...x }) => x)(g) : null;
  banGhiBoNho = con;
  try {
    if (con) layKho(k).setItem(KHOA_DON_GUI, JSON.stringify(boGiao(con))); else layKho(k).removeItem(KHOA_DON_GUI);
    ghiHong = false;
    return true;
  } catch {
    ghiHong = true;
    try { layKho(k).removeItem(KHOA_DON_GUI); } catch { /* chặn hẳn */ } // kho đầy vẫn xoá được: không để bản CŨ hơn bộ nhớ trang
    return false;
  }
}

/** Bộ nhớ trang quên bản ghi (đăng nhập mà không biết chủ cũ — luuMay.doiKhach). */
export const quenBoNho = () => { banGhiBoNho = null; ghiHong = false; };

/**
 * MỘT luật chặn đặt mới theo bản ghi (gọi ở ĐIỂM GỬI và khi vẽ): còn lần gửi chưa rõ, hoặc có đơn vừa đặt mà màn này chưa thấy
 * (`daThay` = khoá của bản ghi ĐÃ CÓ ĐƠN lúc mở màn / khách đã bấm "Đặt thêm đơn mới") → chặn.
 */
export const chanBoiBanGhi = (g, daThay) => !!g && (!g.ma_don || g.khoa_gui !== daThay);
/** "Gửi lại đúng đơn này" chỉ khi bản ghi HIỆN TẠI vẫn đúng khoá đó và vẫn chưa rõ (tab khác có thể đã giải / thay bằng đơn mới). */
export const conChuaRo = (g, khoa) => !!g && g.khoa_gui === khoa && !g.ma_don;
/** Bản ghi lần gửi của đúng đơn `ma` (đặt từ máy này), không có → null. */
export const banGhiCuaDon = (ma) => { const g = docGuiDo(); return g && g.ma_don === ma ? g : null; };

/** Đơn đã trả (tiền đã thu): có tiến trình, không còn chờ trả, không huỷ. MỘT điều kiện cho Theo dõi đơn và kho /don (C7). */
export const daThanhToan = (tt) => !!tt && tt !== 'cho_tra' && tt !== 'da_huy';
/** Bản ghi lần gửi (`kh_don_gui`) có đơn CHƯA dọn giỏ mà danh sách đơn (GET /don) thấy đơn đó đã trả → mã đơn; còn lại ''. */
export function maDonDaTra(g, ds) {
  if (!g || !g.ma_don || g.xong || !Array.isArray(ds)) return '';
  const d = ds.find((x) => x && String(x.ma) === String(g.ma_don));
  return d && daThanhToan(d.tien_trinh) ? String(g.ma_don) : '';
}
export const theCuaBanGhi = (g) => (g && g.than && Array.isArray(g.than.mon) ? g.than.mon.find(laThe) : null) || null;
/** Hạng (bản ghi /hang) của dòng thẻ trong bản ghi lần gửi (`than.mon`); không có → null. ("Chào mừng hội viên …" không chờ /toi.) */
export function hangCuaDon(g, dsHang) {
  const the = theCuaBanGhi(g);
  return (the && Array.isArray(dsHang) ? dsHang.find((x) => x && x.id === the.hang_id) : null) || null;
}
/** "Tạo mã mới": đơn CHỈ nạp → Thanh toán nạp đúng gói; đơn CHỈ thẻ → Thanh toán thẻ đúng hạng + gói của đơn đó; đơn khác / không bản ghi → Thanh toán giỏ. */
export function thamTaoMaMoi(g) {
  const nap = g && g.than && laDonChiNap(g.than) ? g.than.mon[0] : null;
  if (nap) return { trang: 'napvi', tham: { goi: nap.ma_goi } };
  const qua = g && g.than && laDonChiQua(g.than) ? g.than.mon[0] : null;
  if (qua) return { trang: 'thanhtoanqua', tham: { menh: qua.ma_menh_gia } };
  const the = g && g.than && laDonChiThe(g.than) ? theCuaBanGhi(g) : null;
  return the ? { trang: 'thanhtoanthe', tham: { h: the.hang_id, thang: the.so_thang } } : { trang: 'thanhtoan', tham: {} };
}
/** Đơn CHỈ có thẻ hạng (mọi dòng `mon[]` loai "the"). */
export const laDonChiThe = (don) => !!don && Array.isArray(don.mon) && don.mon.length > 0 && don.mon.every((m) => m && m.loai === 'the');
/** Đơn CHỈ có dòng nạp (v17: đơn nạp có đúng một dòng). */
export const laDonChiNap = (don) => !!don && Array.isArray(don.mon) && don.mon.length > 0 && don.mon.every(laNap);
/** Đơn CHỈ có dòng thẻ quà (`mon[]` loai "gift" — P1: tên POS hẹn theo khuôn dòng nạp). */
export const laDonChiQua = (don) => !!don && Array.isArray(don.mon) && don.mon.length > 0 && don.mon.every(laQua);
/** Chữ hạn mới của thẻ — NGUYÊN `ghi_chu` POS ở dòng `hoa_don[]` loai "the"; không có → ''. */
export const hanMoiThe = (don) => chu(((don && Array.isArray(don.hoa_don) ? don.hoa_don : []).find((d) => d && d.loai === 'the') || {}).ghi_chu);

/** Chữ hạn mới của POS → hạn cho thẻ: có ngày dd/mm/yyyy → 'yyyy-mm-dd'; "không thời hạn" → null; không đọc được → undefined (thẻ bỏ dòng hạn, App không đoán). */
export function hetHanTuChu(chuHan) {
  const m = /(\d{2})\/(\d{2})\/(\d{4})/.exec(chu(chuHan));
  return m ? `${m[3]}-${m[2]}-${m[1]}` : /không\s+thời\s+hạn/i.test(chu(chuHan)) ? null : undefined;
}

/** Thẻ đơn ở Lịch sử mở Theo dõi đơn khi đơn App còn đang chạy; xong / huỷ / bill quầy → Chi tiết đơn. */
export const moTheoDoi = (tt) => ['cho_tra', 'da_tra', 'dang_lam'].includes(tt);

/** Chặn theo giờ cho ĐÚNG giỏ sắp gửi: giỏ không có đồ uống (chỉ thẻ) đặt mọi giờ (v13); có đồ uống → như chanDat. */
export const chanDatGio = (gh, gio) => (coDoUong(gio) ? chanDat(gh) : '');

/** Chặn đặt biết trước theo /gio-hoat-dong: ngừng nhận đơn / quán đóng → câu hiện cho khách; được đặt / chưa biết → ''. POS vẫn là bên chặn. */
export function chanDat(gh) {
  if (!gh || (gh.nhan_don !== false && gh.dang_mo !== false)) return '';
  return chu(gh.thong_bao) || nd('loi.NGOAI_GIO');
}

/** Giây còn lại của mã QR: het_han và "bây giờ" đều là giờ VN của POS. Không đọc được → null. */
export function conLaiQR(hetHan, bayGioChuoi) {
  const a = mocTuChuoi(hetHan), b = mocTuChuoi(bayGioChuoi);
  return Number.isFinite(a) && Number.isFinite(b) ? Math.max(0, Math.round((a - b) / 1000)) : null;
}

// Các bước theo dõi đơn (`tien_trinh` của GET /don/:ma). Giao tận nơi (KH-MUA-2) có bước giao.
// t / s = KHOÁ trong danh mục nội dung (td.buoc.<mã>), chữ đọc qua nd() lúc dựng bước.
const BUOC = {
  cho_tra: { t: 'td.buoc.cho_tra', ic: 'qr' },
  da_tra: { t: 'td.buoc.da_tra', ic: 'check' },
  dang_lam: { t: 'td.buoc.dang_lam', ic: 'cat-coffee' },
  xong: { t: 'td.buoc.xong', s: 'td.buoc.xong.s', ic: 'bell' },
  dang_giao: { t: 'td.buoc.dang_giao', ic: 'package' },
  da_giao: { t: 'td.buoc.da_giao', ic: 'flag' },
  da_huy: { t: 'td.buoc.da_huy', ic: 'close' },
  the_kich_hoat: { t: 'the.td.kichHoat', ic: 'bolt' }, // đơn CHỈ thẻ: bước 2 (KH-THE-3); dòng phụ theo có biết mức giảm hay không
  nap_vao_vi: { t: 'nap.td.vaoVi', s: 'nap.td.vaoVi.s', ic: 'wallet' }, // đơn CHỈ nạp: bước 2 (KH-NAP-1)
  qua_san_sang: { t: 'gc.td.sanSang', s: 'gc.td.sanSang.s', ic: 'check' }, // đơn CHỈ thẻ quà: bước 2 (KH-QUA-1)
};
const THE_CHI = ['cho_tra', 'the_kich_hoat'];
const NAP_CHI = ['cho_tra', 'nap_vao_vi'];
const QUA_CHI = ['cho_tra', 'qua_san_sang'];
const TAI_QUAN = ['cho_tra', 'da_tra', 'dang_lam', 'xong'];
const GIAO = ['cho_tra', 'da_tra', 'dang_lam', 'dang_giao', 'da_giao'];
const KET_THUC = ['xong', 'da_giao', 'da_huy'];
const DA_XONG = ['da_tra', 'xong', 'da_giao']; // trạng thái là "đã làm xong bước đó" (khác "đang làm": cho_tra, dang_lam, dang_giao)

/**
 * { ds[] { ma, t, s, ic, kt, ks }, hien, xongBuocHien } — t / s = chữ hiện, kt / ks = khoá nội dung của chúng; `hien` = chỉ số bước đang ở; `xongBuocHien` = bước đó đã xong.
 * Đơn CHỈ thẻ (`chiThe`, KH-THE-3): hai bước "Chờ thanh toán" → "Thẻ kích hoạt" (POS đi thẳng chờ trả → xong, không pha chế / ra quầy); `phanTram` (mức giảm của hạng) có thì
 * dòng phụ nói thêm "đơn đồ uống tiếp theo được giảm …%". Đơn CHỈ nạp (`chiNap`, KH-NAP-1): "Chờ thanh toán" → "Đã vào ví". Đơn đồ uống không đổi.
 */
export function buocTienTrinh(tt, { chiThe = false, chiNap = false, chiQua = false, phanTram = null, giao = '' } = {}) {
  const dung = (ma) => ma.map((m) => ({ ma: m, t: nd(BUOC[m].t), ic: BUOC[m].ic, kt: BUOC[m].t, ...(BUOC[m].s ? { s: nd(BUOC[m].s), ks: BUOC[m].s } : {}) }));
  // Đơn giao (v23): 5 bước vẽ theo `giao.trang_thai` (tien_trinh có thể đã "xong" khi tài xế còn trên đường); mã giao lạ → theo tien_trinh như cũ.
  const bg = giao && tt !== 'da_huy' && giao !== 'da_huy' ? buocGiao(giao) : null;
  if (bg && bg.hien >= 0) return { ds: dung(GIAO), hien: bg.hien, xongBuocHien: bg.xong };
  if (giao === 'da_huy') return { ds: dung(['da_huy']), hien: 0, xongBuocHien: false };
  if ((chiNap || chiQua) && tt !== 'da_huy') { // thẻ quà (KH-QUA-1): cùng khuôn hai bước của nạp
    return { ds: dung(chiQua ? QUA_CHI : NAP_CHI), hien: tt === 'cho_tra' || !tt ? 0 : 1, xongBuocHien: tt === 'xong' }; // chỉ tích "Đã vào ví" khi POS báo xong
  }
  if (chiThe && tt !== 'da_huy') {
    const ks = so(phanTram) ? 'the.td.kichHoat.sPhanTram' : 'the.td.kichHoat.s';
    const ds = THE_CHI.map((m) => ({ ma: m, t: nd(BUOC[m].t), ic: BUOC[m].ic, kt: BUOC[m].t, ...(m === 'the_kich_hoat' ? { s: nd(ks, { phanTram }), ks } : {}) }));
    return { ds, hien: tt === 'cho_tra' || !tt ? 0 : 1, xongBuocHien: tt === 'xong' }; // chỉ tích "Thẻ kích hoạt" khi POS báo xong
  }
  const ma = tt === 'da_huy' ? ['da_huy'] : GIAO.slice(3).includes(tt) ? GIAO : TAI_QUAN;
  return { ds: dung(ma), hien: Math.max(0, ma.indexOf(tt)), xongBuocHien: DA_XONG.includes(tt) };
}
export const xongChua = (tt) => KET_THUC.includes(tt);

/**
 * "Đặt lại" một đơn cũ: món có `ma` còn trong menu → dòng giỏ (kèm topping của dòng còn trong toppingCua của món hôm nay — topping không còn bỏ, ly vẫn thêm);
 * món còn lại đếm `boQua`. Dòng thẻ hạng (v13) / dòng nạp (v17) không đặt lại, không đếm là "không còn bán".
 * Cỡ (v56 "Ghi chú v56"): dòng mang `co` = `mon[].co` của GET /don/:ma khi là chuỗi (null / thiếu — món một cỡ, đơn cũ, POS cũ → cỡ Thường); giỏ tự bỏ "thuong" / mã sai
 * dạng (gio.sachCo); cỡ quán đã ẩn → dòng giỏ có cảnh báo "Chọn lại cỡ" sẵn có (không tự đổi cỡ). App không suy cỡ từ tên "Trà (L)".
 */
export function monDatLai(don, ds, dsCombo) {
  const them = [];
  let boQua = 0;
  const conTop = (x) => toppingDong(x).filter((t) => toppingCua((ds || []).find((y) => y.ma === x.ma)).some((y) => y.ma === t.ma)).map((t) => ({ ma: t.ma, so_phan: t.so_phan }));
  ((don && don.mon) || []).forEach((m) => {
    const tp = docThanhPhan(m);
    if (tp) { // combo (v74): còn bán và đủ mọi món đã chọn → thêm lại đúng lựa chọn; không thì tính là không còn bán (App không tự đổi món)
      const c = (dsCombo || []).find((x) => x.ma === m.ma), du = !!c && !c.het && tp.length === c.o.length && tp.every((x, i) => { const l = timLuaChon(c, i, x); return !!l && l.conHang; });
      if (du && Number.isInteger(m.so_luong) && m.so_luong > 0) them.push({ ma: c.ma, so_luong: m.so_luong, ghi_chu: chu(m.ghi_chu), chon: tp.map((x) => ({ ma: x.ma, ...(x.co ? { co: x.co } : {}), topping: conTop(x) })) });
      else boQua++;
      return;
    }
    const mon = m.ma ? (ds || []).find((x) => x.ma === m.ma) : null;
    const topping = toppingDong(m).filter((t) => toppingCua(mon).some((x) => x.ma === t.ma)).map((t) => ({ ma: t.ma, so_phan: t.so_phan }));
    if (mon && Number.isInteger(m.so_luong) && m.so_luong > 0) them.push({ ma: m.ma, so_luong: m.so_luong, ghi_chu: chu(m.ghi_chu), ...(topping.length ? { topping } : {}), ...(typeof m.co === 'string' && m.co ? { co: m.co } : {}) });
    else if (!['the', 'nap', 'gift'].includes(m.loai)) boQua++;
  });
  return { them, boQua };
}

/** Gộp đầu + đuôi (KH-NHANH-2 C2): lần gọi sau ≥ `ms` yên → chạy ngay; gọi liền tay → thêm đúng MỘT lần chạy (lần cuối) sau khi yên `ms`. */
export function taoGop(ms) {
  let h = null, cuoi = -Infinity; // cuoi = lúc đổi gần nhất
  const gop = (f) => {
    const bay = Date.now(), yen = !h && bay - cuoi >= ms;
    cuoi = bay;
    clearTimeout(h); h = null;
    if (yen) f(); // gom ĐẦU: đang yên → gửi ngay
    else h = setTimeout(() => { h = null; f(); }, ms); // gom ĐUÔI: đổi liền tay → chỉ lần cuối, sau khi yên ms
  };
  gop.huy = () => { clearTimeout(h); h = null; };
  return gop;
}

/** Một lần bấm = một lần gửi: đang gửi (kể cả đang tự gửi lại) thì lần bấm sau trả null, không gọi thêm. */
export function khoaGui(f) {
  let dang = false;
  return (...a) => {
    if (dang) return null;
    dang = true;
    return Promise.resolve().then(() => f(...a)).finally(() => { dang = false; });
  };
}
