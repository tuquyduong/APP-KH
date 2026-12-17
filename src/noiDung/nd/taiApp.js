// Danh mục nội dung — TRANG /tai (KH-TAI-1): đích của MỘT mã QR trên hoá đơn (tải App + nhận điểm của đơn vừa mua).
// Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11). Link App Store là khoá `cai.appStore` của nhóm "Cài App" (cùng chỗ sửa ở /admin).
// Tới được ở /admin: Đi tới màn → "Trang /tai"; ô "Tìm chữ" (gắn ở src/noiDung/manNhom.js, tuyến `tai`).

const M = 'Trang /tai (mã QR hoá đơn)';
const chu = (khoa, ten, macDinh, them = {}) => ({ khoa, man: M, ten, loai: 'chu', macDinh, ...them });
const hien = (khoa, ten) => ({ khoa, man: M, ten, loai: 'battat', macDinh: true });

export const TAI_APP = [
  hien('hien.tai.ma', 'Hiện khối: mã điểm to + nút Sao chép mã (iPhone đã có link App Store; điện thoại đang mở trong Zalo / Facebook… — KH-CAI-2)'),
  hien('hien.tai.moi', 'Hiện khối: nút mời tải App (Cài App / Tải trên App Store)'),
  chu('tieuDe.tai', 'Tên màn trên tab trình duyệt: Tải App (trang quét mã QR hoá đơn)', 'Tải App'),
  { khoa: 'tai.anh', man: M, ten: 'Trang Tải App: biểu tượng App', loai: 'anh', macDinh: '/anh/bieu-tuong-192.png', tiLe: '1:1' },
  chu('tai.ten', 'Trang Tải App: tên quán', 'Tứ Quý Đường'),
  chu('tai.nut.cai', 'Trang Tải App (Android): nút cài App', 'Cài App Tứ Quý Đường', { toiDa: 30 }),
  chu('tai.nut.appStore', 'Trang Tải App (iPhone có link App Store): nút mở App Store', 'Tải trên App Store', { toiDa: 30 }),
  chu('tai.nut.diem', 'Trang Tải App (khi có mã hoá đơn): nút nhận điểm ngay trên web', 'Nhận điểm ngay trên web', { toiDa: 30 }),
  chu('tai.nut.web', 'Trang Tải App (không có mã / iPhone chưa có link): nút vào App bản web', 'Mở App bản web', { toiDa: 30 }),
  chu('tai.ma.nhan', 'Trang Tải App: nhãn trên mã điểm to', 'Mã điểm của hoá đơn này'),
  chu('tai.ma.sao', 'Trang Tải App: nút sao chép mã', 'Sao chép mã', { toiDa: 20 }),
  chu('tai.ma.daSao', 'Trang Tải App: nút sau khi sao chép mã', 'Đã sao chép ✓', { toiDa: 20 }),
  chu('tai.ma.huong', 'Trang Tải App: câu hướng dẫn dưới mã', 'Mở App → Nhận điểm → dán mã'),
  chu('tai.ma.chuaSao', 'Trang Tải App: lời khi máy không cho sao chép', 'Chưa sao chép được — hãy chọn và chép mã này:'),
];
