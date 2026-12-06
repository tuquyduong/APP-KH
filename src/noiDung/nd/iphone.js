// Danh mục nội dung — APP IPHONE (KH-IOS-WEB-1): chữ chỉ hiện khi App web chạy trong khung App iPhone (nhắc việc trên điện thoại, dòng phiên bản).
// Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11). Mọi khối mới có công tắc `hien.ip.*` để ẩn / hiện ở /admin.
const M = 'App iPhone';
const c = (khoa, ten, macDinh, bien, loai = 'chu') => ({ khoa, man: M, ten, loai, macDinh, ...(bien ? { bien } : {}) });
const bat = (khoa, ten) => ({ khoa, man: M, ten, loai: 'battat', macDinh: true });

export const IPHONE = [
  // ----- nội dung thông báo nhắc việc (hiện trên màn hình khoá; tiêu đề = tên việc khách tự gõ hoặc chữ trung tính của Kế hoạch — "Đến giờ uống thuốc", "Lời nhắc của bạn" — không tên thuốc, không chữ kinh / chu kỳ) -----
  c('ip.nhac.coGio', 'Nhắc trên điện thoại · nội dung nhắc việc có giờ', 'Lúc {gio} · {ngay}', ['gio', 'ngay']),
  c('ip.nhac.caNgay', 'Nhắc trên điện thoại · nội dung nhắc việc cả ngày', 'Cả ngày · {ngay}', ['ngay']),
  // ----- dải ở màn Kế hoạch -----
  bat('hien.ip.dai', 'Hiện khối: dải "Nhắc trên điện thoại" ở Kế hoạch (chỉ trong App iPhone)'),
  c('ip.dai.chu', 'Kế hoạch · dải xin bật nhắc trên điện thoại', 'Nhắc trên điện thoại'),
  c('ip.dai.nut', 'Kế hoạch · nút bật nhắc trên điện thoại', 'Bật'),
  c('ip.dai.tuChoi', 'Kế hoạch · hướng dẫn khi khách từ chối thông báo', 'Bạn chưa cho phép thông báo. Mở Cài đặt › Tứ Quý Đường › Thông báo để bật nhắc việc.', null, 'doan'),
  // ----- Tài khoản -----
  bat('hien.ip.phienBan', 'Hiện khối: dòng phiên bản App ở cuối Tài khoản (chỉ trong App iPhone)'),
  c('ip.phienBan', 'Tài khoản · dòng phiên bản App iPhone', 'Phiên bản App {phienBan} · {goi}', ['phienBan', 'goi']),
];
