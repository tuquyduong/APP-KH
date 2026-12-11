// Danh mục nội dung — THÔNG TIN BẮT BUỘC THEO LUẬT TMĐT 2025 + NĐ 248/2026 (KH-PHAP-LY-1, thư POS 10.12): chân trang web 3 tầng (CHỈ Trang chủ — chủ quán 11.12, KH-CHAN-TRANG-2; mọi cỡ màn — trừ trong App iPhone),
// trang "Về Tứ Quý Đường & chính sách" (Tài khoản). Không có dòng đồng ý ở Thanh toán (chủ quán 10.12 14:44 — đồng ý một lần lúc đăng ký / màn hỏi khách cũ). Thông tin hộ kinh doanh / liên hệ / giờ lấy từ POS (khoá 🔒); ở đây chỉ CHỮ quanh chúng.
// Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11).
const CT = 'Chân trang', VE = 'Về Tứ Quý Đường & chính sách';
const chu = (man) => (khoa, ten, macDinh, them = {}) => ({ khoa, man, ten, loai: 'chu', macDinh, ...them });
const khoa = (man) => (k, ten, chiDuong) => ({ khoa: k, man, ten, khoaBoi: 'pos', chiDuong });
const c = chu(CT), v = chu(VE), kc = khoa(CT);

export const PHAP_LY = [
  // ── Chân trang (chỉ Trang chủ web — KH-CHAN-TRANG-2) ──
  { khoa: 'hien.ct', man: CT, ten: 'Hiện khối: chân trang web (luật TMĐT bắt buộc có thông tin người bán — chỉ tắt khi thật cần)', loai: 'battat', macDinh: true },
  c('ct.moTa', 'Tầng trên: câu dưới tên quán (chủ quán 10.12: chỉ khẩu hiệu)', '{khauHieu}', { bien: ['khauHieu'] }),
  c('ct.appStore', 'Tầng trên: nút tải App (hiện khi có link App Store ở mục Cài App)', 'Tải App trên App Store'),
  c('ct.zalo', 'Tầng trên: nút Zalo (hiện khi POS có Zalo)', 'Zalo'),
  c('ct.banQuyen', 'Dòng cuối: bản quyền (tên hộ kinh doanh lấy từ POS)', '© 2026 {ten}', { bien: ['ten'] }),
  c('ct.dk', 'Dòng cuối: số đăng ký hộ kinh doanh (số lấy từ POS)', 'ĐKHKD số {so}', { bien: ['so'] }),
  c('ct.mst', 'Dòng cuối: mã số thuế (số lấy từ POS)', 'MST {mst}', { bien: ['mst'] }),
  c('ct.bct.link', 'Biểu tượng "Đã thông báo Bộ Công Thương": dán ĐƯỜNG LINK trong đoạn mã online.gov.vn cấp (dạng https://online.gov.vn/Home/WebDetails/…). Trống = ẩn biểu tượng', '',
    { goiY: 'Chỉ dán sau khi online.gov.vn đã DUYỆT và cấp mã. Trong đoạn mã có hai địa chỉ: chỗ href=\'…WebDetails/…\' dán vào đây; chỗ src=\'…\' (ảnh) dán vào mục bên dưới nếu khác mặc định.' }),
  c('ct.bct.anh', 'Biểu tượng Bộ Công Thương: địa chỉ ẢNH trong đoạn mã online.gov.vn (chỉ nhận ảnh của online.gov.vn)', 'https://online.gov.vn/Content/EndUser/LogoCCDVSaleNoti/logoSaleNoti.png'),
  c('ct.bct.chu', 'Biểu tượng Bộ Công Thương: chữ đọc cho người khiếm thị', 'Đã thông báo Bộ Công Thương'),
  kc('ct.pos', 'Thông tin hộ kinh doanh, liên hệ, giờ mở cửa', 'POS › Cài đặt › Thông tin quán / Giờ hoạt động'),

  // ── Bốn nhóm dùng chung (chân trang + trang Về Tứ Quý Đường) ──
  c('pl.hkd.t', 'Nhóm 1: tiêu đề', 'Hộ kinh doanh'),
  c('pl.hkd.diaChi', 'Nhóm 1: dòng địa chỉ', 'Địa chỉ: {x}', { bien: ['x'] }),
  c('pl.hkd.dk', 'Nhóm 1: dòng giấy chứng nhận (số lấy từ POS)', 'Giấy chứng nhận đăng ký hộ kinh doanh số {so}', { bien: ['so'] }),
  c('pl.hkd.cap', 'Nhóm 1: nơi cấp, ngày cấp (nối sau số giấy chứng nhận)', ' do {noi} cấp ngày {ngay}', { bien: ['noi', 'ngay'] }),
  c('pl.hkd.mst', 'Nhóm 1: dòng mã số thuế', 'Mã số thuế: {x}', { bien: ['x'] }),
  c('pl.hkd.daiDien', 'Nhóm 1: dòng người đại diện', 'Người đại diện: {x}', { bien: ['x'] }),
  c('pl.lh.t', 'Nhóm 2: tiêu đề', 'Liên hệ'),
  c('pl.lh.dienThoai', 'Nhóm 2: dòng điện thoại', 'Điện thoại: {x}', { bien: ['x'] }),
  c('pl.lh.email', 'Nhóm 2: dòng email', 'Email: {x}', { bien: ['x'] }),
  c('pl.lh.zalo', 'Nhóm 2: dòng Zalo', 'Zalo: {x}', { bien: ['x'] }),
  c('pl.lh.gio', 'Nhóm 2: giờ mở cửa hôm nay (giờ lấy từ POS)', 'Hôm nay mở cửa {mo} – {dong}', { bien: ['mo', 'dong'] }),
  c('pl.lh.chiDuong', 'Nhóm 2: nút Chỉ đường (hiện khi POS có link bản đồ)', 'Chỉ đường ›'),
  c('pl.cs.t', 'Nhóm 3: tiêu đề', 'Chính sách'),
  c('pl.cs.dkgd', 'Nhóm 3: Điều kiện giao dịch chung (hiện khi tài liệu đã đăng)', 'Điều kiện giao dịch chung'),
  c('pl.cs.giao', 'Nhóm 3: Chính sách giao hàng (hiện khi tài liệu đã đăng)', 'Chính sách giao hàng'),
  c('pl.cs.doiTra', 'Nhóm 3: Đổi trả, huỷ đơn & hoàn tiền (hiện khi tài liệu đã đăng)', 'Đổi trả, huỷ đơn & hoàn tiền'),
  c('pl.cs.thanhToan', 'Nhóm 3: Thanh toán (hiện khi tài liệu đã đăng)', 'Thanh toán'),
  c('pl.cs.riengTu', 'Nhóm 3: Chính sách riêng tư (luôn hiện — luật bắt buộc)', 'Chính sách riêng tư (bảo vệ dữ liệu cá nhân)'),
  c('pl.cs.khieuNai', 'Nhóm 3: Giải quyết khiếu nại (hiện khi tài liệu đã đăng)', 'Giải quyết khiếu nại'),
  c('pl.ht.t', 'Nhóm 4: tiêu đề', 'Hỗ trợ khách hàng'),
  c('pl.ht.don', 'Nhóm 4: Tra cứu đơn (mở Lịch sử đơn)', 'Tra cứu đơn'),
  c('pl.ht.gopY', 'Nhóm 4: Góp ý & khiếu nại (mở Hỗ trợ — hiện khi có cách liên hệ)', 'Góp ý & khiếu nại'),

  // ── Trang "Về Tứ Quý Đường & chính sách" (Tài khoản) ──
  v('ve.tieuDe', 'Tên màn (và dòng ở Tài khoản)', 'Về Tứ Quý Đường & chính sách'),
  v('ve.trangChu', 'Trang chủ (chỉ trong App iPhone): dòng mở trang này', 'Về Tứ Quý Đường & chính sách ›'),
  v('ve.phu', 'Tài khoản: dòng phụ dưới "Về Tứ Quý Đường & chính sách"', 'Thông tin quán và các chính sách'),
  v('ve.goi', 'Dòng Gọi điện (dưới là số của POS)', 'Gọi điện'),
  v('ve.zalo', 'Dòng Nhắn Zalo', 'Nhắn Zalo'),
  v('ve.email', 'Dòng Email', 'Email'),
  v('ve.chiDuong', 'Dòng Chỉ đường (dưới là địa chỉ, mở Google Maps)', 'Chỉ đường'),
  v('ve.gio', 'Dòng Giờ mở cửa', 'Giờ mở cửa'),
  v('ve.gio.phu', 'Dòng Giờ mở cửa: giờ hôm nay (giờ lấy từ POS)', 'Hôm nay {mo} – {dong}', { bien: ['mo', 'dong'] }),
  v('ve.hkd.ten', 'Hộ kinh doanh: nhãn tên', 'Tên hộ kinh doanh'),
  v('ve.hkd.diaChi', 'Hộ kinh doanh: nhãn địa chỉ', 'Địa chỉ'),
  v('ve.hkd.dk', 'Hộ kinh doanh: nhãn giấy chứng nhận', 'Giấy chứng nhận đăng ký hộ kinh doanh'),
  v('ve.hkd.cap', 'Hộ kinh doanh: nơi cấp, ngày cấp (nối sau số)', ' · {noi} cấp ngày {ngay}', { bien: ['noi', 'ngay'] }),
  v('ve.hkd.mst', 'Hộ kinh doanh: nhãn mã số thuế', 'Mã số thuế'),
  v('ve.hkd.daiDien', 'Hộ kinh doanh: nhãn người đại diện', 'Người đại diện'),
];
