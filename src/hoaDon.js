// Đọc tờ hoá đơn giao khách do POS dựng sẵn (`don.hoa_don[]`, hợp đồng v7). Hàm thuần: KHÔNG tính tiền, KHÔNG sắp lại, KHÔNG bỏ dòng (trừ `ghi_no`: App không bao giờ hiện nợ).
const NHOM = {
  dau: ['ten_quan', 'dia_chi', 'so_bill', 'nhan', 'gio', 'khach'],
  canh_bao: ['canh_bao'],
  mon: ['mon', 'the'], // the (v13): dòng thẻ hội viên — cùng trai / phai như dòng món
  tien: ['gia_goc', 'ct_giam', 'uu_dai_dot', 'giam_hang', 'giam_flash', 'giam_ma', 'voucher', 'phi_giao', 'ma_ahamove', 'giam_ship', 'tong', 'lam_tron', 'phai_tra'], // ct_giam (v69 CT-1b): "Chương trình <tên>" −x ngay sau giá gốc; ma_ahamove (GIAO-MA-1): mã của quán giảm phí giao — POS dựng tên + số âm; uu_dai_dot (v54): đợt giảm giá; voucher, giam_ship (v15)
  tieu_de: ['tieu_de'],
  tra: ['tu_tk', 'tu_tk_me', 'ck', 'tm', 'ma_gd', 'ghi_no', 'dua_tra', 'tien_le_vi', 'so_du_vi', 'tien_thua', 'tien_thoi_vi', 'tien_thoi'], // v72 (TIEN-THUA-2): tiền trả lại khách để lại vào ví / chờ nhận qua mã bill; v59 (LAM-TRON-1a): lam_tron / phai_tra ở nhóm tiền; tiền lẻ vào ví / số dư / tiền thừa ở nhóm trả
  diem: ['diem_truoc', 'diem_doi', 'diem_cong', 'diem_thu_hoi', 'diem_co', 'ct_khong_diem'], // ct_khong_diem (v69): đơn chương trình tắt điểm — một dòng chữ đậm, không số, thay các dòng điểm; diem_thu_hoi (POS KH-THEM-TT-1, thư 25.12): "Điểm quán thu lại" — chỉ giải thích, số "Cộng đơn này" đã trừ
  chan: ['chan'],
};

const chu = (v) => (typeof v === 'string' ? v : typeof v === 'number' && Number.isFinite(v) ? String(v) : '');

/** Nhóm hiển thị của một `loai` — chỉ để chọn kiểu vẽ; loại lạ → 'la'. */
export function nhomHoaDon(loai) {
  return Object.keys(NHOM).find((n) => NHOM[n].includes(loai)) || 'la';
}

/** Dòng GIẢM của tờ hoá đơn (vẽ màu giảm): `giam_*` (hạng, Giờ vàng, mã, ship…), `voucher` (v15), `ma_ahamove`, `uu_dai_dot` (v54 — "Ưu đãi <đợt>"), `ct_giam` (v69 — "Chương trình <tên>"). Chữ / số vẫn NGUYÊN POS. */
export const laDongGiam = (loai) => typeof loai === 'string' && (loai.startsWith('giam_') || loai === 'ma_ahamove' || loai === 'uu_dai_dot' || loai === 'voucher' || loai === 'ct_giam');

/** Số đơn HIỆN cho khách (v11): `so_hd` của POS (`APP0016`, `HD0016`, `012`); chưa có → mã App `#<ma>` như trước. `ma` vẫn là mã để gọi API. */
export function soDon(soHd, ma) {
  const so = chu(soHd).trim();
  return so || `#${chu(ma)}`;
}

/** Câu tiền về muộn (v11): POS đã cộng tiền vào ví và gửi câu — App hiện NGUYÊN câu, không tự ghép; thiếu một trong hai → ''. */
export function cauTienVe(don) {
  const tien = don && don.tien_ve_da_cong_vi;
  return typeof tien === 'number' && tien > 0 ? chu(don.thong_bao_tien_ve).trim() : '';
}

/** Số tiền POS đã hoàn vào ví khi QUÁN huỷ đơn (v14, `hoan_vao_tai_khoan`): số nguyên ≥ 0 → giữ; thiếu / null / sai kiểu / âm / lẻ → null. App KHÔNG tự tính số này. */
export const soHoan = (don) => { const v = don && don.hoan_vao_tai_khoan; return Number.isInteger(v) && v >= 0 ? v : null; };

const CACH_HOAN = ['tien_mat', 'chuyen_khoan'];
/**
 * Khoản quán hoàn NGOÀI tài khoản (HOAN-TIEN-2, KH-HOAN-NGOAI — tên trường POS chốt 17.12): `don.hoan_ngoai` = mảng `{ so_tien, cach, luc }` ở cấp đơn (GET /don, GET /don/:ma).
 * Chỉ giữ khoản hợp lệ: `so_tien` số nguyên > 0, `cach` tien_mat | chuyen_khoan; thiếu mảng / sai kiểu → [] (POS chưa có trường → App không hiện gì). Khoản hoàn VÀO tài khoản: dòng ví `hoan_don`, không ở đây.
 */
export function hoanNgoai(don) {
  const ds = don && Array.isArray(don.hoan_ngoai) ? don.hoan_ngoai : [];
  return ds.filter((k) => k && Number.isInteger(k.so_tien) && k.so_tien > 0 && CACH_HOAN.includes(k.cach)).map((k) => ({ soTien: k.so_tien, cach: k.cach, luc: chu(k.luc) }));
}

const soDuong = (v) => (Number.isInteger(v) && v > 0 ? v : 0);
/**
 * Mọi khoản quán trả lại của một đơn, theo thứ tự hiện: tiền mặt / chuyển khoản (`hoan_ngoai[]`) · hoàn VÀO TÀI KHOẢN khi đơn chưa huỷ (v75 `hoan_vao_tai_khoan_mot_phan`) · tiền quán ĐỀN vào
 * tài khoản (v75 `den_bu`, mọi trạng thái đơn). Mỗi khoản giữ nguyên số POS, App không cộng trừ; 0 / thiếu / sai kiểu → không có khoản. Đơn đã huỷ: phần hoàn vào tài khoản ở `soHoan`, POS trả 0 ở đây.
 */
export function khoanQuanTra(don) {
  const ds = hoanNgoai(don), tk = soDuong(don && don.hoan_vao_tai_khoan_mot_phan), den = soDuong(don && don.den_bu);
  if (tk) ds.push({ soTien: tk, cach: 'tai_khoan', luc: '' });
  if (den) ds.push({ soTien: den, cach: 'den', luc: '' });
  return ds;
}

/** Số khách đã trả còn lại sau mọi khoản hoàn và đền (v70, `da_tra_sau_hoan` — POS tính sẵn, từ v75 trừ cả `den_bu`): số nguyên ≥ 0 → giữ; thiếu / sai kiểu → null. Đơn ĐÃ HUỶ → null (POS dặn: số này không trừ tiền hoàn lúc huỷ). App không tự tính. */
export function daTraSauHoan(don) {
  const v = don && don.da_tra_sau_hoan;
  return Number.isInteger(v) && v >= 0 && don.trang_thai !== 'cancelled' && don.tien_trinh !== 'da_huy' ? v : null;
}

/** Nhãn lý do quán huỷ (v14, `ly_do_huy`): chuỗi đã cắt khoảng trắng; rỗng / thiếu / không phải chuỗi → null. Hiện NGUYÊN chữ POS, App không suy ra. */
export const lyDoHuy = (don) => { const v = don && typeof don.ly_do_huy === 'string' ? don.ly_do_huy.trim() : ''; return v || null; };

/** `don` (trả về của GET /don/:ma) → các dòng `{ loai, trai, phai, dam, gach, ghiChu, nhanUuDai }` (nhanUuDai v70: chữ POS "Giờ vàng −50%", '' khi dòng không giảm) theo đúng thứ tự POS; không có tờ → []. App KHÔNG BAO GIỜ hiện `ghi_no` → bỏ ở đây (hết dòng = coi như không có tờ). */
export function docHoaDon(don) {
  const ds = don && Array.isArray(don.hoa_don) ? don.hoa_don : [];
  return ds
    .filter((d) => d && typeof d === 'object' && !Array.isArray(d) && d.loai !== 'ghi_no')
    .map((d) => ({ loai: chu(d.loai), trai: chu(d.trai), phai: chu(d.phai), dam: d.dam === true, gach: chu(d.gach), ghiChu: chu(d.ghi_chu), nhanUuDai: chu(d.nhan_uu_dai) }));
}

// Màn Chi tiết đơn GỌN (KH-CT-DON, chủ quán duyệt 20.12): chia tờ POS thành khối Món · Thanh toán · Điểm. BỎ phần chỉ dành cho tờ giấy — tên / địa chỉ quán,
// số bill, giờ, khách, tiêu đề mục, chân hoá đơn (lời cảm ơn, "Cần in lại hoá đơn?…"), mã GD ngân hàng, tiền khách đưa, số dư sau đơn, điểm trước / còn,
// dòng "THANH TOÁN" (phai_tra — tổng thứ hai sau làm tròn; tiền thật thu đã ở dòng tiền mặt), dòng "Làm tròn" và hộp cảnh báo `canh_bao` (chủ quán 24.12 13:20:
// "giữ như thiết kế đã duyệt" — thiết kế không có hai thứ này).
// Dòng loại lạ vẫn vẽ (hợp đồng v7) — ở khối Thanh toán. Không tính, không sắp lại: thứ tự trong mỗi khối giữ đúng thứ tự POS.
const KHOI_GON = { mon: 'mon', tien: 'tien', tra: 'tien', la: 'tien', diem: 'diem' };
const BO_GON = ['lam_tron', 'phai_tra', 'ma_gd', 'dua_tra', 'so_du_vi', 'diem_truoc', 'diem_co'];
/** `don` → `{ mon, tien, diem }` (mỗi khối là các dòng của docHoaDon); không có tờ → ba mảng rỗng. */
export function chiaDonGon(don) {
  const khoi = { mon: [], tien: [], diem: [] };
  docHoaDon(don).forEach((d) => {
    const n = KHOI_GON[nhomHoaDon(d.loai)];
    if (n && !BO_GON.includes(d.loai)) khoi[n].push(d);
  });
  return khoi;
}

const CACH_TRA = ['tai_khoan', 'tai_khoan_me', 'chuyen_khoan', 'tien_mat'];
/** Các cách khách ĐÃ trả (`tra[]`, v12) — chỉ dùng khi đơn không có tờ POS: `so_tien` số nguyên > 0 + `cach` biết tên; App không cộng. */
export function cachTra(don) {
  const ds = don && Array.isArray(don.tra) ? don.tra : [];
  return ds.filter((t) => t && Number.isInteger(t.so_tien) && t.so_tien > 0 && CACH_TRA.includes(t.cach)).map((t) => ({ cach: t.cach, soTien: t.so_tien }));
}

/** Kênh của đơn (v12): 'app' · 'quay' · chữ lạ (App hiện nguyên) · '' khi thiếu. */
export const kenhDon = (don) => chu(don && don.kenh).trim();

/**
 * Tên món + tên cỡ cho màn Chi tiết đơn theo thiết kế (chủ quán 24.12: "Trà nhuận nhan × 1" + dòng nhỏ "Cỡ Lớn · ít đường"). Lấy TÊN GỐC và TÊN CỠ từ `/menu`
 * (món `ma`, cỡ `co` — v56) — KHÔNG cắt chữ "(L)" khỏi tên POS. Món không còn trong menu / cỡ lạ / tên đã đổi so với lúc bán → tên POS nguyên văn, không dòng cỡ.
 */
export function tenVaCo(m, ds) {
  const tenPos = chu(m && m.ten);
  const coMa = chu(m && m.co);
  const mon = m && m.ma && Array.isArray(ds) ? ds.find((x) => x && x.ma === m.ma) : null;
  const co = coMa && mon && Array.isArray(mon.co) ? mon.co.find((c) => c && c.ma === coMa) : null;
  if (!co || !chu(mon.ten) || !chu(co.ten)) return { ten: tenPos, co: '' };
  // chỉ tách khi tên POS lúc bán ĐÚNG bằng "tên menu (tên ngắn cỡ)" như POS ghép (coLy.tenCo) — quán đã đổi tên món / cỡ → tên POS nguyên văn (khớp bill giấy)
  const ngan = chu(co.ten_ngan);
  return tenPos === (ngan ? `${chu(mon.ten)} (${ngan})` : chu(mon.ten)) ? { ten: chu(mon.ten), co: chu(co.ten) } : { ten: tenPos, co: '' };
}

/** Hệ số điểm của dòng đơn (`mon[].he_so_diem` — trường xin POS 24.12, chưa có thì null): số > 1 → giữ; khác → null. App không tự tính điểm. */
export const heSoDong = (m) => { const v = m && m.he_so_diem; return typeof v === 'number' && Number.isFinite(v) && v > 1 ? v : null; };
