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
  c('ip.dai.moCaiDat', 'Kế hoạch · nút mở Cài đặt khi khách đã từ chối thông báo', 'Mở Cài đặt'),
  c('ip.dai.tuChoi', 'Kế hoạch · hướng dẫn khi khách từ chối thông báo', 'Bạn chưa cho phép thông báo. Mở Cài đặt › Tứ Quý Đường › Thông báo để bật nhắc việc.', null, 'doan'),
  // ----- hộp xin quyền đúng lúc (KH-TB-IOS): hiện khi khách vừa lưu một nhắc mà iPhone chưa cho phép thông báo -----
  bat('hien.ip.hop', 'Hiện khối: hộp xin bật thông báo ngay khi khách vừa đặt một nhắc (chỉ trong App iPhone)'),
  c('ip.hop.tieuDe', 'Hộp xin quyền · tiêu đề', 'Bật thông báo để nhận nhắc việc'),
  c('ip.hop.chu', 'Hộp xin quyền · lời giải thích', 'Cho phép thông báo để iPhone báo đúng giờ bạn đã đặt, kể cả khi App đang đóng. Nhắc việc chỉ lưu trên máy của bạn.'),
  c('ip.hop.deSau', 'Hộp xin quyền · nút để sau', 'Để sau'),
  c('ip.hop.uu', 'Hộp xin quyền · ô tích nhận tin ưu đãi (không tích sẵn; nói rõ là tin khuyến mãi — Apple 4.5.4; không nêu số tin / ngày)', 'Nhận cả tin ưu đãi, món mới, khuyến mãi và quà tặng của Tứ Quý Đường (tắt lúc nào cũng được ở Tài khoản)'),
  // ----- Mã thành viên: thẻ hội viên vào Ví Apple (KH-TB-IOS — chỉ App iPhone bản 9 trở đi, khi POS bật thẻ Ví) -----
  bat('hien.ip.vi', 'Hiện khối: nút "Thêm vào Ví Apple" ở Mã thành viên (chỉ trong App iPhone, khi quán đã bật thẻ Ví ở POS)'),
  c('ip.vi.nut', 'Mã thành viên · chữ đọc cho người khiếm thị (huy hiệu Ví Apple)', 'Thêm vào Ví Apple'),
  c('ip.vi.dang', 'Mã thành viên · câu khi đang tải thẻ vào Ví (huy hiệu Apple không được làm mờ — báo bằng dòng này)', 'Đang tải thẻ hội viên…'),
  c('ip.vi.xong', 'Mã thành viên · câu khi đã thêm thẻ vào Ví', 'Đã thêm thẻ hội viên vào Ví của iPhone.'),
  c('ip.vi.khongHoTro', 'Mã thành viên · câu khi iPhone không thêm được thẻ vào Ví', 'iPhone này chưa thêm được thẻ vào Ví.'),
  c('ip.vi.nhieuLan', 'Mã thành viên · câu khi tải thẻ quá nhiều lần (POS: QUA_NHIEU_LAN)', 'Bạn vừa tải thẻ nhiều lần, mời thử lại sau ít phút.'),
  c('ip.vi.loi', 'Mã thành viên · câu khi chưa tải được thẻ Ví', 'Chưa tải được thẻ, mời bạn thử lại sau.'),
  // ----- Tài khoản -----
  ({ khoa: 'hien.ip.danhGia', man: M, ten: 'Mời đánh giá App trên App Store (chỉ App iPhone): dòng ở Tài khoản + nhờ iPhone hỏi khi đơn hoàn thành (≤ 1 lần / 120 ngày). BẬT SAU KHI App đã lên App Store', loai: 'battat', macDinh: false }),
  c('ip.dg.ten', 'Tài khoản · dòng đánh giá App trên App Store', 'Đánh giá App trên App Store'),
  c('ip.dg.phu', 'Tài khoản · dòng nhỏ dưới "Đánh giá App"', 'Góp ý của bạn giúp Tứ Quý Đường làm App tốt hơn'),
  bat('hien.ip.phienBan', 'Hiện khối: dòng phiên bản App ở cuối Tài khoản (chỉ trong App iPhone)'),
  c('ip.phienBan', 'Tài khoản · dòng phiên bản App iPhone', 'Phiên bản App {phienBan} · {goi}', ['phienBan', 'goi']),
];
