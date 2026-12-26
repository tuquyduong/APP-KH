// Danh mục nội dung — THÔNG BÁO (KH-TB-WEB → KH-THONG-BAO): hai dòng công tắc ở Tài khoản ("Đơn hàng" · "Ưu đãi & tin mới"), thẻ mời ở Theo dõi đơn, chữ tin mặc định của sw.js;
// HỘP TIN 🔔 (chuông Trang chủ + màn /thongbao) ở nhóm 'Hộp tin'.
// Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11). Câu mời KHÔNG hứa nhắc lịch / Kế hoạch (App web chưa gửi được khi App đóng — chủ quán 06.12):
// POS hiện chỉ gửi tin "đơn sẵn sàng"; sau này thêm loại tin thì chủ quán sửa câu ở /admin.
const M = 'Thông báo đơn hàng'; // tên nhóm ở /admin — theo tên công tắc (chủ quán 11.12 15:53; trước là "Thông báo đơn sẵn sàng")
const chu = (khoa, ten, macDinh, them = {}) => ({ khoa, man: M, ten, loai: 'chu', macDinh, ...them });
const hien = (khoa, ten) => ({ khoa, man: M, ten, loai: 'battat', macDinh: true });
const H = 'Hộp tin';
const chuH = (khoa, ten, macDinh, them = {}) => ({ khoa, man: H, ten, loai: 'chu', macDinh, ...them });

export const THONG_BAO = [
  // ── Tài khoản (chỉ hiện khi quán bật "Gửi thông báo cho khách" ở POS; App iPhone: từ khung bản 9, qua APNs) ──
  hien('hien.tb.tk', 'Hiện khối: dòng công tắc "Thông báo đơn hàng" ở Tài khoản (chỉ khi quán bật gửi thông báo ở POS)'),
  chu('tb.tk.ten', 'Tài khoản: tên công tắc tin đơn hàng', 'Thông báo đơn hàng'), // chủ quán chốt 11.12 15:53 (khác dòng "Đơn hàng" = lịch sử đơn)
  chu('tb.tk.loiIch', 'Tài khoản: câu dưới công tắc "Thông báo đơn hàng"', 'Đồ uống làm xong, App báo ngay — không phải chờ ở quầy'),
  // Công tắc thứ hai (KH-THONG-BAO, QĐ 08.12 "như Shopee"): câu dưới tên LÀ câu xin phép — phải nói rõ là tin khuyến mãi (Apple 4.5.4); câu chủ quán chốt 11.12 (không nêu số tin / ngày — POS cho chỉnh 1–5) (hợp đồng v49)
  hien('hien.tb.uu', 'Hiện khối: dòng công tắc "Ưu đãi & tin mới" ở Tài khoản (chỉ khi quán bật gửi thông báo ở POS)'),
  chu('tb.tk.uu.ten', 'Tài khoản: tên công tắc tin ưu đãi', 'Ưu đãi & tin mới'),
  chu('tb.tk.uu.loiIch', 'Tài khoản: câu xin phép dưới công tắc "Ưu đãi & tin mới" (phải nói rõ là tin khuyến mãi — Apple 4.5.4)', 'Bật để không bỏ lỡ khuyến mãi và quà tặng bất ngờ từ quán'), // chủ quán chốt 11.12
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
  // ── HỘP TIN 🔔 (KH-THONG-BAO): chuông ở Trang chủ + màn /thongbao. Chữ từng tin (tiêu đề, nội dung, giờ) do POS soạn → khoá 🔒 ──
  hien('hien.tin.chuong', 'Hiện khối: chuông hộp tin ở đầu Trang chủ (chỉ khi quán bật gửi thông báo ở POS)'),
  chuH('tin.chuong', 'Chuông Trang chủ: tên cho máy đọc màn hình', 'Hộp tin'),
  chuH('tieuDe.thongbao', 'Tên tab trình duyệt: màn Hộp tin', 'Hộp tin'),
  chuH('tin.tieuDe', 'Hộp tin: tiêu đề màn', 'Hộp tin'),
  chuH('tin.phu', 'Hộp tin: dòng phụ dưới tiêu đề', 'Tin của Tứ Quý Đường trong 30 ngày'),
  chuH('tin.tatCa', 'Hộp tin: nút lọc tất cả', 'Tất cả'),
  chuH('tin.nhom.uu_dai', 'Hộp tin: nút lọc / nhãn nhóm Ưu đãi', 'Ưu đãi'),
  chuH('tin.nhom.don_hang', 'Hộp tin: nút lọc / nhãn nhóm Đơn hàng', 'Đơn hàng'),
  chuH('tin.nhom.tai_khoan', 'Hộp tin: nút lọc / nhãn nhóm Tài khoản (tin báo đăng nhập bằng mã tại quầy)', 'Tài khoản'),
  chuH('tin.khongPhai', 'Hộp tin: nút dưới tin báo đăng nhập — mở màn đổi mật khẩu', 'Không phải bạn? Đổi mật khẩu'),
  chuH('tin.nhom.tin_quan', 'Hộp tin: nút lọc / nhãn nhóm Tin quán', 'Tin quán'),
  chuH('tin.rong', 'Hộp tin: khi chưa có tin', 'Chưa có tin nào trong 30 ngày qua'),
  chuH('tin.hetHan', 'Hộp tin: nhãn tin đã hết hạn (tin làm mờ)', 'Đã hết hạn'),
  chuH('tin.chuaDoc', 'Hộp tin: chấm "chưa đọc" (máy đọc màn hình)', 'Chưa đọc'),
  chuH('tin.khach', 'Hộp tin: dòng mời khách chưa đăng nhập', 'Đăng nhập để xem cả tin đơn hàng và ưu đãi dành riêng cho bạn'),
  chuH('tin.khach.nut', 'Hộp tin: nút đăng nhập', 'Đăng nhập'),
  chuH('tin.loi', 'Hộp tin: khi chưa tải được', 'Chưa tải được hộp tin, mời bạn thử lại'),
  chuH('tin.thuLai', 'Hộp tin: nút thử lại', 'Thử lại'),
  chuH('tin.monHet', 'Chạm tin món: món đã ẩn / hết (mở Menu)', 'Món này tạm hết — mời bạn xem món khác'),
  chuH('tin.gvHet', 'Chạm tin Giờ vàng: Giờ vàng đã kết thúc (mở Menu)', 'Giờ vàng hôm nay đã kết thúc'),
  chuH('tin.maHet', 'Chạm tin mã săn sale: mã không còn dùng được (mở Trang chủ)', 'Mã đã hết'),
  { khoa: 'tin.pos', man: H, ten: 'Tiêu đề, nội dung, giờ gửi, hạn và chỗ mở của từng tin', khoaBoi: 'pos', chiDuong: 'POS › Thông báo cho khách' },
];
