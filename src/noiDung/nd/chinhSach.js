// Danh mục nội dung — CHÍNH SÁCH RIÊNG TƯ, ĐIỀU KIỆN GIAO DỊCH CHUNG (KH-DKGD), XOÁ TÀI KHOẢN, ĐỒNG Ý CHÍNH SÁCH (KH-IOS-WEB-2). Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11).
// KHÔNG có ở đây: NỘI DUNG chính sách (tệp cố định `noiDung/coDinh/chinh_sach_v<N>.md` — chủ quán 02.12, ngoại lệ §11: mỗi bản một tệp, không sửa đè, không sửa ở /admin).
// Dòng "Chính sách riêng tư" (Hỗ trợ, trang Về Tứ Quý Đường — KH-PHAP-LY-1 thay dòng ở Tài khoản) và màn đồng ý khách cũ KHÔNG có công tắc ẩn: Apple 5.1.1 + Luật BVDLCN 91/2025 bắt buộc có. Chữ của chúng vẫn sửa được.

const chuCua = (man) => (khoa, ten, macDinh, them = {}) => ({ khoa, man, ten, loai: 'chu', macDinh, ...them });
const doanCua = (man) => (khoa, ten, macDinh, them = {}) => ({ khoa, man, ten, loai: 'doan', macDinh, ...them });

const cD = chuCua('Điều kiện giao dịch chung'); // KH-DKGD
const cC = chuCua('Chính sách riêng tư'), cX = chuCua('Xoá tài khoản'), dX = doanCua('Xoá tài khoản'), cY = chuCua('Đồng ý chính sách'), dY = doanCua('Đồng ý chính sách');

const khoaCua = (man) => (khoa, ten, chiDuong) => ({ khoa, man, ten, khoaBoi: 'pos', chiDuong });
const kX = khoaCua('Xoá tài khoản'), kY = khoaCua('Đồng ý chính sách');

export const CHINH_SACH = [
  // ── Chính sách riêng tư (trang + lối vào) ──
  cC('csrt.tieuDe', 'Chính sách riêng tư: tên màn (và tiêu đề bảng nổi ở màn đăng ký, màn đồng ý)', 'Chính sách riêng tư'),
  cC('csrt.dy.chu', 'Chính sách riêng tư: câu ở cuối trang khi khách đã đăng nhập mà chưa đồng ý bản này', 'Bạn chưa đồng ý bản Chính sách này. Đọc xong, bấm Đồng ý để tiếp tục đặt món, dùng ví và tích điểm.'),
  cC('csrt.dy.nut', 'Chính sách riêng tư: nút đồng ý ở cuối trang', 'Tôi đồng ý'),
  // KH-DKGD (cách A): khi BẬT Điều kiện GD chung — đồng ý cuối trang là đồng ý cả hai văn bản (chung số phiên bản)
  cC('csrt.dy2.chu', 'Chính sách riêng tư (khi bật Điều kiện GD chung): câu cuối trang khi khách chưa đồng ý — {dk} là liên kết đọc Điều kiện', 'Bạn chưa đồng ý {dk} và Chính sách riêng tư hiện hành. Đọc xong, bấm Đồng ý để tiếp tục đặt món, dùng ví và tích điểm.', { bien: ['dk'] }),
  cC('csrt.dy2.dk', 'Chính sách riêng tư (khi bật Điều kiện GD chung): liên kết đọc Điều kiện trong câu cuối trang', 'Điều kiện giao dịch chung'),
  cC('csrt.dy2.nut', 'Chính sách riêng tư (khi bật Điều kiện GD chung): nút đồng ý cuối trang', 'Tôi đồng ý Điều kiện và Chính sách'),
  chuCua('Hỗ trợ')('csrt.dongHoTro', 'Hỗ trợ: dòng Chính sách riêng tư (cuối màn)', 'Chính sách riêng tư'), // nhóm 'Hỗ trợ' để /admin › Chữ của màn Hỗ trợ có dòng này (manNhom.js)

  // ── Điều kiện giao dịch chung (KH-DKGD): NỘI DUNG là tệp cố định `noiDung/coDinh/dieu_kien_v<N>.md` (như chính sách); ở đây chỉ chữ ngoài văn bản ──
  cD('dkgd.tieuDe', 'Điều kiện giao dịch chung: tên màn', 'Điều kiện giao dịch chung'),

  // ── Xoá tài khoản ──
  cX('xtk.lien', 'Tài khoản: chữ nhỏ "Xoá tài khoản" dưới Đăng xuất', 'Xoá tài khoản'),
  { khoa: 'hien.xoaTK', man: 'Xoá tài khoản', ten: 'Hiện chữ "Xoá tài khoản" ở Tài khoản (Apple bắt buộc có — chỉ tắt khi quán chưa mở chức năng)', loai: 'battat', macDinh: true },
  cX('xtk.tieuDe', 'Xoá tài khoản: tên màn', 'Xoá tài khoản'),
  dX('xtk.tamDong', 'Xoá tài khoản: câu khi chức năng chưa mở (POS chưa có cửa)', 'Chức năng xoá tài khoản trên App đang tạm đóng. Bạn liên hệ quán qua Hỗ trợ để được xoá.'),
  cX('xtk.hoTro', 'Xoá tài khoản: nút mở Hỗ trợ', 'Mở Hỗ trợ'),
  cX('xtk.mat.tieuDe', 'Xoá tài khoản: đầu khối những thứ sẽ mất', 'Khi xoá, bạn sẽ mất'),
  cX('xtk.mat.vi', 'Xoá tài khoản: dòng số dư ví', 'Số dư ví: {so}', { bien: ['so'] }),
  cX('xtk.mat.quaChao', 'Xoá tài khoản: phần quà chào mừng ghi tiếp sau số dư ví, cùng dòng (quà nằm trong số dư — chủ quán 21:45 11.12)', '(trong đó Quà chào mừng: {so})', { bien: ['so'] }),
  cX('xtk.mat.diem', 'Xoá tài khoản: dòng điểm tích luỹ', 'Điểm tích luỹ: {so}', { bien: ['so'] }),
  cX('xtk.mat.voucher', 'Xoá tài khoản: dòng voucher chưa dùng', 'Voucher chưa dùng: {so}', { bien: ['so'] }),
  cX('xtk.mat.quaDoi', 'Xoá tài khoản: dòng quà đổi điểm chưa nhận (POS XOA-TB-1)', 'Quà đổi điểm chưa nhận: {so}', { bien: ['so'] }),
  cX('xtk.mat.the', 'Xoá tài khoản: dòng thẻ hạng (không có hạn)', 'Thẻ hạng {hang}', { bien: ['hang'] }),
  cX('xtk.mat.theHan', 'Xoá tài khoản: dòng thẻ hạng còn hạn', 'Thẻ hạng {hang} (còn hạn đến {het})', { bien: ['hang', 'het'] }),
  cX('xtk.mat.goi', 'Xoá tài khoản: dòng gói trả trước còn', '{ten} · còn {so} lượt', { bien: ['ten', 'so'] }),
  cX('xtk.mat.khongCo', 'Xoá tài khoản: câu khi không còn gì để mất', 'Tài khoản không còn số dư, điểm, quà hay gói nào.'),
  dX('xtk.mat.cuoiRong', 'Xoá tài khoản: câu cố định dưới khối khi không còn gì để mất', 'Đơn và hoá đơn cũ được giữ ở dạng không còn nhận ra bạn. Thao tác này không hoàn tác được.'),
  dX('xtk.mat.cuoi', 'Xoá tài khoản: câu cố định dưới khối', 'Số dư và quyền lợi trên không được hoàn lại — bạn nên dùng hết trước khi xoá. Đơn và hoá đơn cũ được giữ ở dạng không còn nhận ra bạn. Thao tác này không hoàn tác được.'),
  dX('xtk.chan.CON_DON_DANG_LAM', 'Xoá tài khoản: lý do chưa xoá được — còn đơn đang làm', 'Bạn còn đơn đang làm. Hãy chờ đơn xong rồi quay lại xoá tài khoản.'),
  dX('xtk.chan.TK_GIA_DINH', 'Xoá tài khoản: lý do chưa xoá được — đang dùng ví gia đình', 'Tài khoản đang dùng ví gia đình. Nhờ quầy gỡ ví gia đình trước rồi quay lại xoá tài khoản.'),
  dX('xtk.chan.khac', 'Xoá tài khoản: lý do chưa xoá được — lý do POS báo mà App chưa biết', 'Hiện chưa xoá được tài khoản này. Bạn liên hệ quán qua Hỗ trợ.'),
  cX('xtk.hieu', 'Xoá tài khoản: ô xác nhận (không đánh sẵn)', 'Tôi hiểu những thứ trên sẽ mất và không lấy lại được'),
  cX('xtk.mk', 'Xoá tài khoản: nhãn ô Mật khẩu', 'Mật khẩu'),
  cX('xtk.guiMa', 'Xoá tài khoản: nút gửi mã xác nhận (khách chưa có mật khẩu)', 'Gửi mã xác nhận'),
  cX('xtk.nut', 'Xoá tài khoản: nút đỏ xoá vĩnh viễn', 'Xoá tài khoản vĩnh viễn'),
  kX('xtk.loi', 'Lời POS trả khi xoá tài khoản không được', 'POS › mã lỗi xoá tài khoản; câu App tự viết sửa ở các mục loi.*'),
  cX('xtk.xong.tieuDe', 'Đã xoá tài khoản: tiêu đề', 'Đã xoá tài khoản'),
  dX('xtk.xong.p', 'Đã xoá tài khoản: một câu', 'Tài khoản của bạn đã được xoá. Cảm ơn bạn đã dùng Tứ Quý Đường.'),
  // KH-ANDROID-3 — trang công khai /xoa-tai-khoan (Google Play). Phần dữ liệu xoá / giữ KHÔNG có ở đây: lấy thẳng Điều 7 của Chính sách đang dùng.
  cX('xtc.tieuDe', 'Hướng dẫn xoá tài khoản (trang công khai): tên màn', 'Xoá tài khoản Tứ Quý Đường'),
  dX('xtc.mo', 'Hướng dẫn xoá tài khoản: câu mở đầu', 'Bạn có thể xoá tài khoản và dữ liệu của mình ngay trong ứng dụng Tứ Quý Đường.'),
  cX('xtc.cach.t', 'Hướng dẫn xoá tài khoản: đầu khối tự xoá', 'Tự xoá ngay'),
  dX('xtc.b1', 'Hướng dẫn xoá tài khoản: bước 1', 'Đăng nhập bằng số điện thoại của tài khoản.'),
  dX('xtc.b2', 'Hướng dẫn xoá tài khoản: bước 2', 'Xem những gì sẽ mất và không lấy lại được (số dư ví, điểm, voucher, thẻ hạng…).'),
  dX('xtc.b3', 'Hướng dẫn xoá tài khoản: bước 3', 'Tích ô xác nhận, nhập mật khẩu hoặc mã 6 số, rồi bấm Xoá tài khoản vĩnh viễn.'),
  dX('xtc.b4', 'Hướng dẫn xoá tài khoản: trường hợp chưa xoá được ngay', 'Nếu còn đơn đang làm, chờ thanh toán, đang giao, hoặc đang dùng ví gia đình: hoàn tất đơn hoặc gỡ ví gia đình tại quầy trước.'),
  cX('xtc.nut', 'Hướng dẫn xoá tài khoản: nút khi chưa đăng nhập', 'Đăng nhập để xoá tài khoản'),
  cX('xtc.nutDn', 'Hướng dẫn xoá tài khoản: nút khi đã đăng nhập', 'Tới trang xoá tài khoản'),
  cX('xtc.khac.t', 'Hướng dẫn xoá tài khoản: đầu khối không đăng nhập được', 'Không đăng nhập được?'),
  dX('xtc.khac.p', 'Hướng dẫn xoá tài khoản: cách gửi yêu cầu', 'Gửi yêu cầu xoá kèm số điện thoại của tài khoản. Quán xác minh bạn đúng là chủ tài khoản rồi xoá, chậm nhất 30 ngày.'),
  cX('xtc.email', 'Hướng dẫn xoá tài khoản: tên dòng Email', 'Gửi email'),
  cX('xtc.zalo', 'Hướng dẫn xoá tài khoản: tên dòng Zalo', 'Nhắn Zalo'),
  cX('xtc.duLieu.t', 'Hướng dẫn xoá tài khoản: đầu phần trích Chính sách', 'Dữ liệu nào được xoá, dữ liệu nào giữ lại'),
  cX('xtc.csrt', 'Hướng dẫn xoá tài khoản: liên kết đọc toàn bộ Chính sách', 'Đọc toàn bộ Chính sách riêng tư'),
  cX('xtk.xong.nut', 'Đã xoá tài khoản: nút', 'Về Trang chủ'),

  // ── Đồng ý chính sách: ô lúc đăng ký + màn khách cũ ──
  cY('dy.dk.truoc', 'Đăng ký: chữ trước đường dẫn ở ô đồng ý (ô KHÔNG đánh sẵn)', 'Tôi đã đọc và đồng ý với'),
  cY('dy.dk.lienKet', 'Đăng ký: đường dẫn mở chính sách (chữ đậm)', 'Chính sách riêng tư'),
  cY('dy.dk.can', 'Đăng ký: dòng nhỏ khi chưa đánh ô đồng ý', 'Cần đồng ý Chính sách riêng tư để tạo tài khoản.'),
  cY('dy.tieuDe', 'Màn đồng ý (khách cũ): tiêu đề', 'Chính sách riêng tư'),
  dY('dy.p', 'Màn đồng ý (khách cũ): lời nói rõ', 'Tứ Quý Đường đã cập nhật Chính sách riêng tư theo quy định mới về bảo vệ dữ liệu cá nhân. Để tiếp tục dùng tài khoản, bạn vui lòng đọc và đồng ý.'),
  cY('dy.doc', 'Màn đồng ý (khách cũ): đường dẫn đọc chính sách', 'Đọc Chính sách riêng tư'),
  cY('dy.dongY', 'Màn đồng ý (khách cũ): nút chính', 'Đồng ý và tiếp tục'),
  cY('dy.deSau', 'Màn đồng ý (khách cũ): nút phụ cùng cỡ', 'Để sau'),
  dY('dy.deSau.phu', 'Màn đồng ý (khách cũ): dòng nhỏ dưới nút Để sau', 'Chưa đồng ý thì bạn vẫn xem Menu được, nhưng chưa đặt món, dùng ví và tích điểm bằng tài khoản.'),
  // KH-DKGD (chủ quán 11.12 15:53 chọn A): khi BẬT Điều kiện giao dịch chung (BAT_DIEU_KIEN) — MỘT ô đồng ý cả hai văn bản; màn khách cũ nói cả hai. Tắt → dùng các mục ở trên.
  cY('dy.dk2.cau', 'Đăng ký (khi bật Điều kiện GD chung): câu ở ô đồng ý — {dk} và {cs} là hai liên kết bên dưới', 'Tôi đã đọc và đồng ý với {dk} và {cs} của Tứ Quý Đường.', { bien: ['dk', 'cs'] }),
  cY('dy.dk2.dk', 'Đăng ký (khi bật Điều kiện GD chung): liên kết mở Điều kiện giao dịch chung (chữ đậm)', 'Điều kiện giao dịch chung'),
  cY('dy.dk2.cs', 'Đăng ký (khi bật Điều kiện GD chung): liên kết mở Chính sách riêng tư (chữ đậm)', 'Chính sách riêng tư'),
  cY('dy.dk2.can', 'Đăng ký (khi bật Điều kiện GD chung): dòng nhỏ khi chưa đánh ô đồng ý', 'Cần đồng ý Điều kiện giao dịch chung và Chính sách riêng tư để tạo tài khoản.'),
  cY('dy2.tieuDe', 'Màn đồng ý khách cũ (khi bật Điều kiện GD chung): tiêu đề ngắn', 'Cập nhật điều khoản'),
  dY('dy2.p', 'Màn đồng ý khách cũ (khi bật Điều kiện GD chung): lời nói rõ', 'Tứ Quý Đường đã ban hành Điều kiện giao dịch chung và cập nhật Chính sách riêng tư theo quy định mới. Để tiếp tục dùng tài khoản, bạn vui lòng đọc và đồng ý.'),
  cY('dy2.docDk', 'Màn đồng ý khách cũ (khi bật Điều kiện GD chung): liên kết đọc Điều kiện', 'Đọc Điều kiện giao dịch chung'),
  cY('dy2.docCs', 'Màn đồng ý khách cũ (khi bật Điều kiện GD chung): liên kết đọc Chính sách', 'Đọc Chính sách riêng tư'),
  kY('dy.loi', 'Lời POS trả khi ghi đồng ý chính sách không được', 'POS › mã lỗi đồng ý chính sách; câu App tự viết sửa ở các mục loi.*'),
  kY('dy.pos', 'Màn đồng ý mở khi bấm đặt đơn / nhận điểm / đổi quà / nhận thẻ quà mà POS báo chưa đồng ý: câu POS trả (trên cùng)', 'POS › lời mã CHUA_DONG_Y (hợp đồng v50); muốn đổi chữ: Báo lỗi từ quầy › loiQuay.CHUA_DONG_Y; POS không gửi lời thì App dùng mục loi.CHUA_DONG_Y'), // KH-DONG-Y-2
];
