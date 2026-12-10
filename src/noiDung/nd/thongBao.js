// Danh mục nội dung — THÔNG BÁO "ĐƠN ĐÃ SẴN SÀNG" (KH-TB-WEB, Web Push): dòng công tắc ở Tài khoản, thẻ mời ở Theo dõi đơn, chữ tin mặc định của sw.js.
// Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11). Câu mời KHÔNG hứa nhắc lịch / Kế hoạch (App web chưa gửi được khi App đóng — chủ quán 06.12):
// POS hiện chỉ gửi tin "đơn sẵn sàng"; sau này thêm loại tin thì chủ quán sửa câu ở /admin.
const M = 'Thông báo đơn sẵn sàng';
const chu = (khoa, ten, macDinh, them = {}) => ({ khoa, man: M, ten, loai: 'chu', macDinh, ...them });
const hien = (khoa, ten) => ({ khoa, man: M, ten, loai: 'battat', macDinh: true });

export const THONG_BAO = [
  // ── Tài khoản (chỉ hiện khi quán bật "Gửi thông báo cho khách" ở POS; App iPhone: từ khung bản 9, qua APNs) ──
  hien('hien.tb.tk', 'Hiện khối: dòng "Thông báo đơn sẵn sàng" ở Tài khoản (chỉ khi quán bật gửi thông báo ở POS)'),
  chu('tb.tk.ten', 'Tài khoản: tên dòng công tắc thông báo', 'Thông báo đơn sẵn sàng'),
  chu('tb.tk.loiIch', 'Tài khoản: dòng lợi ích dưới tên', 'Đồ uống làm xong, App báo ngay — không phải chờ ở quầy'),
  chu('tb.tk.chan', 'Tài khoản: câu khi máy đã chặn thông báo (hướng dẫn mở lại)', 'Máy đang chặn thông báo của App: mở cài đặt trình duyệt › Thông báo, cho phép tuquyduong.com rồi bật lại ở đây'),
  chu('tb.tk.chanIos', 'Tài khoản (App iPhone): câu khi iPhone đã chặn thông báo của App', 'iPhone đang tắt thông báo của App: bấm Mở Cài đặt › Thông báo › bật Cho phép thông báo, rồi bật lại ở đây'),
  chu('tb.moCaiDat', 'Nút mở Cài đặt của App trên iPhone (khi đã từ chối quyền thông báo)', 'Mở Cài đặt'),
  chu('tb.tk.themApp', 'Tài khoản: câu khi trình duyệt chưa nhận được thông báo (iPhone chưa thêm App ra màn hình chính)', 'Thêm App ra màn hình chính để nhận thông báo'),
  chu('tb.loi', 'Báo lỗi khi bật / tắt thông báo không được (Tài khoản, thẻ mời)', 'Chưa đổi được cài đặt thông báo, mời bạn thử lại'),
  // ── Thẻ mời ở Theo dõi đơn (đơn nhận tại quán đã trả; "Để sau" → ẩn 7 ngày, tối đa 3 lần) ──
  hien('hien.tb.moi', 'Hiện khối: thẻ mời bật thông báo ở Theo dõi đơn (đơn nhận tại quán)'),
  chu('tb.moi.tieuDe', 'Thẻ mời: tiêu đề', 'Báo bạn khi đồ uống xong?'),
  chu('tb.moi.datXong', 'Thẻ mời: câu ngay sau khi đặt đơn (đơn đang chờ làm)', 'Đồ uống làm xong, App báo ngay cho bạn — không phải đứng chờ ở quầy.'),
  chu('tb.moi.dangLam', 'Thẻ mời: câu khi mở lại đơn đang làm', 'Bật thông báo để biết ngay khi đồ uống xong.'),
  chu('tb.moi.bat', 'Thẻ mời: nút bật', 'Bật thông báo'),
  chu('tb.moi.deSau', 'Thẻ mời: nút để sau (ẩn 7 ngày)', 'Để sau'),
  chu('tb.moi.daBat', 'Thẻ mời: câu sau khi bật xong', 'Đã bật — App sẽ báo khi đồ uống xong'),
  // ── Tin đẩy mặc định: CHỈ dùng khi tin của quán gửi tới bị hỏng (câu thường ngày do POS soạn — sửa ở POS) ──
  chu('tb.sw.tieuDe', 'Tin đẩy mặc định (khi tin của quán bị hỏng): tiêu đề', 'Tứ Quý Đường', { toiDa: 80 }),
  chu('tb.sw.noiDung', 'Tin đẩy mặc định (khi tin của quán bị hỏng): nội dung', 'Đơn của bạn đã sẵn sàng', { toiDa: 200 }),
];
