// Danh mục nội dung — BÁO LỖI TỪ QUẦY (KH-CHU-MA-1): chữ khách thấy khi quầy (POS) từ chối một việc, theo từng MÃ lỗi `{ error, code }` của /api/kh.
// Mỗi mã một ô: TRỐNG = App hiện lời của quầy như cũ; có chữ = App hiện chữ đó (dinhDang.loiTheoCode). Ô không có chỗ điền {…} — lời quầy có thể kèm số, chủ quán tự chọn bỏ số khi gõ đè.
// Mã khách KHÔNG thấy lời quầy (báo giá ma_giam_loi / voucher_loi, App tự xử lý) không có ô — bảng ở viec/KH-CHU-MA-1/trang_thai.md. Chữ POS gửi trong dữ liệu: Cài đặt POS (CHU-KHACH-1).
// Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11).
const M = 'Báo lỗi từ quầy';

/** Mã lỗi → nghĩa lời thường (tên mục bắt đầu bằng nghĩa để chủ quán tìm "ví", "mã giảm"… ở ô Tìm chữ). */
const NGHIA = {
  // Chung · đăng nhập · hồ sơ
  KH_CHUA_CAU_HINH: 'Quầy chưa bật App khách',
  LOI_MAY_CHU: 'Quầy gặp lỗi bất ngờ',
  QUA_NHIEU_LAN: 'Thử quá nhiều lần, phải đợi',
  SDT_KHONG_HOP_LE: 'Số điện thoại chưa đúng dạng',
  MA_SAI: 'Mã xác nhận sai',
  MA_HET_HAN: 'Mã xác nhận hết hạn',
  TEN_KHONG_HOP_LE: 'Tên chưa hợp lệ',
  XUNG_HO_SAI: 'Cách xưng hô chưa hợp lệ',
  DIA_CHI_QUA_DAI: 'Địa chỉ quá dài',
  // Sổ địa chỉ (v48 — KH-SO-DIA-CHI)
  QUA_SO_DIA_CHI: 'Sổ địa chỉ đã đủ 5 địa chỉ',
  DIA_CHI_KHONG_CO: 'Địa chỉ trong sổ không còn',
  DIA_CHI_CAN_CHU: 'Địa chỉ thiếu số nhà, đường (khi chưa có vị trí)',
  TEN_DIA_CHI_SAI: 'Tên địa chỉ chưa hợp lệ',
  MA_VI_TRI_SAI: 'Mã vị trí chưa đúng',
  GHI_CHU_QUA_DAI: 'Ghi chú cho shipper quá dài',
  // v50 · v51
  CHUA_DONG_Y: 'Chưa đồng ý Chính sách / Điều kiện (khi đặt đơn, nhận điểm, đổi quà…)',
  VOUCHER_KHONG_GIAM: 'Voucher không giảm được cho đơn này',
  // v68 KHOA-KH-1
  TK_BI_KHOA: 'Tài khoản đang bị quán khoá (App đưa về màn Đăng nhập; khoá có hạn thì thêm "tới …")',
  VOUCHER_TK_KHOA: 'Voucher được chia sẻ từ tài khoản đang bị quán khoá',
  // v71 KH-FACEID-1
  PASSKEY_HET_HAN: 'Face ID / vân tay: lượt xác nhận hết hạn, phải thử lại',
  PASSKEY_SAI: 'Face ID / vân tay: chưa xác nhận được',
  PASSKEY_KHONG_CON: 'Face ID / vân tay của máy này đã tắt hoặc quán đã gỡ (App ẩn nút, mời dùng mật khẩu)',
  PASSKEY_KHONG_CO: 'Face ID / vân tay: máy này đã tắt từ trước',
  PASSKEY_QUA_SO: 'Face ID / vân tay: đã bật trên quá nhiều máy',
  // v74 (COMBO-1c)
  COMBO_KHONG_HOP_LE: 'Combo: không còn bán trên App (tắt, hết hạn)',
  COMBO_THIEU_O: 'Combo: chưa chọn đủ món',
  COMBO_MON_KHONG_DOI: 'Combo: món vừa chọn không đổi được trong combo',
  COMBO_MON_NGUNG: 'Combo: có món đã ngừng bán',
  COMBO_KHONG_GOP: 'Combo: không gộp được với món khác trong giỏ',
  COMBO_CHI_VOUCHER_TIEN: 'Combo: chỉ nhận voucher giảm tiền',
  // v55
  CO_KHONG_BAN: 'Món không còn bán cỡ ly đã chọn',
  NGAY_SINH_SAI: 'Ngày sinh chưa hợp lệ',
  NGAY_SINH_DA_CO: 'Ngày sinh đã có, không sửa được',
  EMAIL_SAI: 'Email chưa đúng dạng',
  GIOI_TINH_SAI: 'Giới tính chưa hợp lệ',
  HOA_DON_SAI: 'Thông tin xuất hoá đơn chưa hợp lệ',
  HOA_DON_DANG_TAT: 'Quầy đang tắt thông tin xuất hoá đơn',
  KHONG_THAY_DON: 'Không thấy đơn',
  KHONG_TIM_THAY: 'Không tìm thấy',
  YEU_CAU_KHONG_HOP_LE: 'Thông tin gửi đi chưa hợp lệ',
  KHACH_KHONG_TON_TAI: 'Không tìm thấy tài khoản khách',
  // Mật khẩu · mã PIN
  MAT_KHAU_SAI: 'Sai mật khẩu hiện tại khi đổi mật khẩu',
  MAT_KHAU_YEU: 'Mật khẩu quá ngắn hoặc quá dễ',
  MAT_KHAU_TRUNG_SDT: 'Mật khẩu trùng số điện thoại',
  CAN_MAT_KHAU_CU: 'Cần nhập mật khẩu hiện tại',
  PIN_KHONG_HOP_LE: 'Mã PIN chưa hợp lệ',
  PIN_KHONG_KHOP: 'Hai lần nhập mã PIN không khớp',
  CAN_PIN_CU: 'Cần nhập mã PIN hiện tại',
  PIN_SAI: 'Sai mã PIN',
  PIN_DANG_KHOA: 'Mã PIN đang bị khoá vì nhập sai nhiều lần',
  CHUA_CO_PIN: 'Chưa tạo mã PIN',
  // Nhận điểm · mã trên hoá đơn
  THIEU_MA: 'Chưa nhập mã trên hoá đơn',
  MA_KHONG_TON_TAI: 'Mã trên hoá đơn không tồn tại',
  MA_DA_DUNG: 'Mã trên hoá đơn đã được dùng',
  UU_DAI_DANG_TAT: 'Ưu đãi đang tắt',
  MA_SAI_DANG: 'Mã gồm 8 chữ số in trên bill', // v61 LAM-TRON-1b (đúng câu POS)
  DON_DA_TICH_DIEM: 'Đơn này đã tích điểm vào tài khoản lúc mua', // v61 LAM-TRON-1b (đúng câu POS)
  SDT_DA_NHAN: 'Số điện thoại này đã nhận rồi',
  DON_FLASH_KHONG_DIEM: 'Đơn Giờ vàng không tích điểm',
  CAU_HINH_DIEM_SAI: 'Quầy chưa cài điểm xong',
  CHUA_CAU_HINH_NHOM: 'Quầy chưa cài nhóm món xong',
  MA_KHONG_GAN_DON: 'Mã chưa gắn với đơn nào',
  DON_DA_HUY: 'Đơn đã huỷ',
  DON_DA_HOAN: 'Đơn đã hoàn tiền',
  DON_KHONG_HOP_LE: 'Đơn không hợp lệ',
  BILL_CHUA_THANH_TOAN: 'Hoá đơn chưa thanh toán',
  BILL_SDT_KHAC: 'Hoá đơn của số điện thoại khác',
  NHANDIEM_DANG_TAT: 'Tính năng nhận điểm đang tắt',
  MA_DA_NHAN_DIEM: 'Mã này đã nhận điểm rồi',
  TICH_DIEM_DANG_TAT: 'Tích điểm đang tắt',
  DON_KHONG_DU_DIEM: 'Đơn chưa đủ để nhận điểm',
  KHONG_THEM_DIEM: 'Không cộng thêm điểm',
  CAN_TAO_TAI_KHOAN: 'Cần tạo tài khoản trước',
  KHACH_DA_CO_TAI_KHOAN: 'Khách đã có tài khoản',
  UU_DAI_CHUA_CO_MAU: 'Ưu đãi chưa có mẫu',
  // Đặt đơn · thanh toán
  NGOAI_GIO: 'Quán đang nghỉ, chưa nhận đơn',
  QUA_GIO_NHAN_DON: 'Đã quá giờ nhận đơn',
  HET_HANG: 'Món đã hết hàng',
  MON_KHONG_BAN: 'Món không còn bán',
  KHOA_GUI_SAI: 'Đơn gửi chưa hợp lệ (khoá gửi)',
  VI_KHONG_DU: 'Ví không đủ tiền',
  CACH_KHONG_KHOP: 'Cách trả tiền không khớp số dư ví',
  DA_TRA_GOI_QUAN: 'Đơn đã trả tiền, huỷ phải gọi quán',
  PAYOS_CHUA_CAU_HINH: 'Quầy chưa bật thanh toán QR',
  PAYOS_LOI: 'Cổng thanh toán QR gặp lỗi',
  // Mua thẻ · nạp ví
  NHIEU_THE: 'Giỏ có nhiều hơn một thẻ',
  HANG_CHI_CAP: 'Hạng chỉ do quán cấp, không mua được',
  GOI_HANG_KHONG_BAN: 'Gói thẻ hạng không còn bán',
  DA_CO_HANG_CAO_HON: 'Khách đã có hạng cao hơn',
  THE_KHONG_TRA_VI: 'Thẻ không trả bằng ví',
  NAP_KHONG_GOP: 'Nạp ví không gộp với món khác',
  NAP_CHI_TIEN_MAT_QR: 'Nạp ví chỉ trả tiền mặt hoặc QR',
  GOI_NAP_KHONG_CO: 'Gói nạp không còn',
  // Topping
  TOPPING_KHONG_CHO_MON: 'Topping không dùng cho món đã chọn',
  TOPPING_SO_PHAN: 'Số phần topping chưa hợp lệ',
  TOPPING_KHONG_BAN_RIENG: 'Topping không bán riêng',
  // Giao tận nơi
  BAO_PHI_KHONG_HOP_LE: 'Báo phí giao không hợp lệ',
  BAO_PHI_DA_DUNG: 'Báo phí giao đã dùng rồi',
  BAO_PHI_HET_HAN: 'Báo phí giao đã hết hạn',
  GIAO_THIEU_NGUOI_NHAN: 'Thiếu thông tin người nhận',
  AHAMOVE_CHUA_CAI: 'Quầy chưa bật giao hàng',
  NGOAI_GIO_GIAO: 'Ngoài giờ giao hàng',
  CHUA_CAI_DIEM_LAY: 'Quầy chưa cài điểm lấy hàng',
  DIA_CHI_PHAI_CHON_GOI_Y: 'Phải chọn địa chỉ trong danh sách gợi ý',
  GOI_Y_KHONG_CO: 'Không có gợi ý địa chỉ',
  DIA_CHI_TRONG: 'Chưa nhập địa chỉ giao',
  QUA_KHOANG_CACH: 'Địa chỉ quá xa để giao',
  AHAMOVE_PHI_0: 'Chưa tính được phí giao',
  AHAMOVE_LOI: 'Dịch vụ giao hàng gặp lỗi',
  AHAMOVE_KHOA_SAI: 'Giao hàng tạm ngưng, quầy đang xử lý',
  MA_AHA_DA_HET: 'Mã giảm phí giao Ahamove vừa hết', // v33
  // Đổi điểm lấy quà (POS v31)
  QUA_KHONG_CO: 'Quà không còn hoặc đã tắt',
  QUA_DOI_O_QUAY: 'Quà này chỉ đổi tại quầy',
  KHONG_DU_DIEM: 'Chưa đủ điểm để đổi quà',
  DOI_QUA_TAT: 'Quán tạm dừng đổi quà', // v57 (DOI-QUA-TAT-1)
  // Thẻ quà tặng (POS v35) — 7 mã GIFT_* khác App tự viết câu (gc.loi.*, src/viTien.js), không có ô ở đây
  GIFT_KHONG_GOP: 'Thẻ quà phải mua riêng một đơn',
  // Khách tự xoá tài khoản (POS v40, XOA-TK-1 — KH-HD-40)
  XAC_NHAN_SAI: 'Xoá tài khoản: chữ xác nhận chưa đúng',
  CON_DON_DANG_LAM: 'Xoá tài khoản: còn đơn đang làm',
  TK_GIA_DINH: 'Xoá tài khoản: đang dùng ví gia đình',
};

/** Các mã có ô sửa (dinhDang.loiTheoCode chỉ tra `loiQuay.<mã>` cho mã trong tập này — mã khác không có khoá trong danh mục). */
export const MA_LOI_QUAY = new Set(Object.keys(NGHIA));

/** Gợi ý riêng của vài ô (còn lại dùng GOI_Y chung): ô `loi.*` ở Khung chung là câu DỰ PHÒNG khi quầy không gửi lời; ô ở đây GHI ĐÈ lời quầy. */
const GOI_Y = 'Để trống: App hiện lời của quầy. Gõ chữ: App hiện chữ này thay lời quầy. Câu "Báo lỗi: …" ở Khung chung chỉ dùng khi quầy không gửi lời.';
const GOI_Y_RIENG = { MAT_KHAU_SAI: 'Chỉ dùng khi ĐỔI mật khẩu. Màn Đăng nhập luôn dùng câu chung "Báo lỗi: sai số điện thoại hoặc mật khẩu" (không nói số có tồn tại không).' };

export const LOI_QUAY = Object.keys(NGHIA).map((ma) => ({
  khoa: `loiQuay.${ma}`, man: M, ten: `${NGHIA[ma]} (${ma}) — trống = dùng lời của quầy`, loai: 'chu', macDinh: '', toiDa: 200, goiY: GOI_Y_RIENG[ma] || GOI_Y,
}));
