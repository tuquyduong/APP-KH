// Danh mục nội dung — MÀN RỘNG ≥ 1024 px (KH-UI-4): thanh trên cùng + chân trang theo mẫu màn to (thiet_ke/mau_man_to/).
// Thanh trên dùng lại khoá sẵn có (tab.*, home.logo, mqr.tieuDe, brand.ten); ở đây chỉ chữ MỚI của chân trang + công tắc khối.
// Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11).
const M = 'Màn rộng';
const chu = (khoa, ten, macDinh, them = {}) => ({ khoa, man: M, ten, loai: 'chu', macDinh, ...them });

export const MAN_RONG = [
  { khoa: 'hien.mr.tren', man: M, ten: 'Hiện khối: thanh trên cùng ở màn rộng (tắt → thanh tab dưới như điện thoại, chân trang ẩn theo)', loai: 'battat', macDinh: true },
  { khoa: 'hien.mr.chan', man: M, ten: 'Hiện khối: chân trang ở màn rộng (chỉ hiện khi thanh trên cùng đang bật)', loai: 'battat', macDinh: true },
  chu('mr.chan.moTa', 'Chân trang: dòng dưới tên quán', 'Trà thảo mộc · {khauHieu}', { bien: ['khauHieu'] }),
  chu('mr.chan.diaChi', 'Chân trang: địa chỉ quán (trống = ẩn dòng này)', ''),
  chu('mr.chan.gio.t', 'Chân trang: tiêu đề cột giờ', 'Giờ mở cửa'),
  chu('mr.chan.gio', 'Chân trang: giờ hôm nay (giờ lấy từ POS)', 'Hôm nay {mo} – {dong}', { bien: ['mo', 'dong'] }),
  { khoa: 'mr.chan.gioPos', man: M, ten: 'Chân trang: giờ mở / đóng cửa hôm nay', khoaBoi: 'pos', chiDuong: 'POS › Cài đặt › Giờ hoạt động' },
  chu('mr.chan.cai.t', 'Chân trang: tiêu đề cột cài app', 'Cài app'),
  chu('mr.chan.cai', 'Chân trang: hướng dẫn cài app', 'Thêm tuquyduong.com vào màn hình chính'),
];
