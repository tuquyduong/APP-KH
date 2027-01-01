// Danh mục nội dung — APP ANDROID (KH-AND-2): chữ chỉ hiện trong App Android bản tự báo nhắc việc (nối được với phần riêng trong máy). Web thường, App iPhone, App Android bản cũ không thấy.
// Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11). Đường vào Cài đặt ghi kèm vì có máy không cho App mở thẳng.
const M = 'App Android';
const c = (khoa, ten, macDinh, loai = 'chu') => ({ khoa, man: M, ten, loai, macDinh });
const bat = (khoa, ten) => ({ khoa, man: M, ten, loai: 'battat', macDinh: true });

export const ANDROID = [
  bat('hien.ad.dai', 'Hiện khối: dải nhắc việc trên điện thoại ở Kế hoạch (chỉ trong App Android; dải "Xoá nốt" luôn hiện khi cần)'),
  c('ad.moCaiDat', 'Kế hoạch · nút mở Cài đặt của máy', 'Mở Cài đặt'),
  c('ad.matNoi.chu', 'Kế hoạch, hộp xin quyền · khi App mất nối với phần nhắc việc trong máy', 'Điện thoại đã tạm dừng phần nhắc việc. Chạm để bật lại, việc đã đặt vẫn còn.', 'doan'),
  c('ad.matNoi.nut', 'Kế hoạch, hộp xin quyền · nút bật lại phần nhắc việc', 'Bật lại'),
  c('ad.xoaNot.chu', 'Tài khoản, Kế hoạch · dải khi máy chưa xoá xong lời nhắc cũ (đăng xuất, đổi khách, xoá Kế hoạch lúc mất nối)', 'Điện thoại chưa xoá xong lời nhắc cũ. Chạm để xoá nốt.', 'doan'),
  c('ad.xoaNot.nut', 'Tài khoản, Kế hoạch · nút xoá nốt lời nhắc cũ', 'Xoá nốt'),
  c('ad.chiDuong', 'Kế hoạch, hộp xin quyền · khi bấm mà Cài đặt của máy không mở ra', 'Chưa mở được Cài đặt. Bạn vào Cài đặt › Ứng dụng › Tứ Quý Đường để bật.', 'doan'),
  c('ad.quyen.chu', 'Kế hoạch · dải mời cho phép thông báo', 'Cho phép thông báo để điện thoại nhắc cả khi App đã đóng.', 'doan'),
  c('ad.quyen.nut', 'Kế hoạch · nút cho phép thông báo', 'Bật'),
  c('ad.tuChoi', 'Kế hoạch, hộp xin quyền · khi khách đã từ chối thông báo', 'Bạn chưa cho phép thông báo. Mở Cài đặt › Ứng dụng › Tứ Quý Đường › Thông báo để bật nhắc việc.', 'doan'),
  c('ad.hanChe', 'Kế hoạch · dải khi máy chặn App chạy nền', 'Điện thoại đang chặn App chạy nền nên lời nhắc có thể không kêu. Mở Cài đặt › Ứng dụng › Tứ Quý Đường › Pin, chọn Không hạn chế.', 'doan'),
  c('ad.chuongTat', 'Kế hoạch · dải khi khách đã tắt một chuông trong Cài đặt của máy', 'Một chuông của bạn đang tắt trong Cài đặt nên việc dùng chuông đó không hiện lời nhắc.', 'doan'),
  c('ad.dungGio.chu', 'Kế hoạch · dải mời cho phép giờ chính xác (khách đóng được)', 'Cho phép nhận báo thức để App nhắc đúng giờ bạn hẹn.', 'doan'),
  c('ad.dungGio.nut', 'Kế hoạch · nút cho phép giờ chính xác', 'Cho phép'),
  c('ad.dungGio.dong', 'Kế hoạch · nút đóng dải giờ chính xác (máy đọc màn hình)', 'Đóng'),
  bat('hien.ad.hop', 'Hiện khối: hộp xin bật thông báo khi khách vừa đặt một nhắc (chỉ trong App Android)'),
  c('ad.hop.chu', 'Hộp xin quyền · lời giải thích', 'Cho phép thông báo để điện thoại nhắc việc bạn đã đặt, kể cả khi App đang đóng. Việc nhắc chỉ lưu trên máy của bạn.', 'doan'),
  c('ad.chuong.gioiHan', 'Chuông của bạn · chuông tự ghi kêu khi nào', 'Chuông tự ghi kêu cả khi App đã đóng. Máy đang để im lặng thì không có tiếng.', 'doan'),
  c('ad.chuong.mayLanPhu', 'Chuông của bạn · số lần kêu: giải thích', 'Cách nhau 30 giây. Chạm hoặc gạt bỏ lời nhắc là thôi kêu. Khi máy tiết kiệm pin, có thể chỉ kêu một lần. Chuông của App luôn kêu một lần.', 'doan'),
];
