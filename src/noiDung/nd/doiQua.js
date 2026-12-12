// Danh mục nội dung — ĐỔI ĐIỂM LẤY QUÀ (KH-DOI-1 thiết kế chủ quán duyệt 26.11; KH-DOI-2 theo hợp đồng v31: voucher đổi trên App KHÔNG PIN, quà hiện vật đổi ở quầy,
// phiếu "Chờ nhận" hiện mã chữ): chữ "Đổi quà ›" trên thanh Điểm ở Ưu đãi (KH-DQ-LOI), Kho quà (/uudai/doi-qua), hộp xác nhận, "Đã đổi quà!", Quà đã đổi (/uudai/qua), Phiếu quà (/uudai/qua/<mã>).
// Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11). Tên quà, mô tả, số điểm, hạn, mã phiếu / voucher, lời lỗi POS → mục KHOÁ `pos`.
// Không import tệp nào nhập src/dinhDang.js (vòng nạp — bài thử thu_KHND3a canh). Tên nhóm `man` gắn ở src/noiDung/manNhom.js.

const U = 'Ưu đãi', K = 'Kho quà (Đổi quà bằng điểm)', X = 'Đã đổi quà', Q = 'Quà của tôi', P = 'Phiếu quà';
const chu = (khoa, ten, macDinh, them = {}, man = K) => ({ khoa, man, ten, loai: 'chu', macDinh, ...them });
const khoa = (k, ten, chiDuong, man = K) => ({ khoa: k, man, ten, khoaBoi: 'pos', chiDuong });
const POS_QUA = 'POS › Cài đặt › Kho quà';
const POS_DIEM = 'POS › Khách hàng › Điểm';

export const DOI_QUA = [
  { khoa: 'hien.dq', man: U, ten: 'Hiện khối: Đổi điểm lấy quà (chữ "Đổi quà ›" trên thanh Điểm ở Ưu đãi + các màn Kho quà, Quà đã đổi, Phiếu quà) — lối vào tự hiện khi POS có ≥ 1 quà đang bật; tắt ở đây để ẩn khẩn cấp', loai: 'battat', macDinh: true },
  chu('tieuDe.doiqua', 'Tên màn trên tab trình duyệt: Kho quà', 'Đổi quà bằng điểm'),
  chu('tieuDe.quatoi', 'Tên màn trên tab trình duyệt: Quà đã đổi', 'Quà đã đổi', {}, Q),
  chu('tieuDe.phieuqua', 'Tên màn trên tab trình duyệt: Phiếu quà', 'Phiếu quà', {}, P),
  // Lối vào ở Ưu đãi
  chu('dq.ud.nut', 'Thanh Điểm: chữ nhỏ cuối thanh mở Kho quà (hiện khi POS có quà đang bật)', 'Đổi quà ›', {}, U),
  chu('dq.ud.diem', 'Thanh Điểm khi có lối Đổi quà: nhãn ngắn sau số điểm (chỗ còn lại cho chữ "Đổi quà ›")', 'điểm', {}, U),
  // Kho quà
  chu('dq.tieuDe', 'Đầu màn: tiêu đề', 'Đổi quà bằng điểm'),
  chu('dq.hero.so', 'Khối điểm: số điểm', '{so} điểm', { bien: ['so'] }),
  chu('dq.hero.lbl', 'Khối điểm: dòng nhỏ', 'Điểm của bạn · đổi voucher ngay trên App'),
  chu('dq.cua', 'Ô mở Quà đã đổi', 'Quà đã đổi'),
  chu('dq.cua.so', 'Ô Quà đã đổi: số quà chờ nhận ở quầy', '{so} chờ nhận', { bien: ['so'] }),
  chu('dq.kho', 'Tiêu đề danh sách quà', 'Kho quà'),
  chu('dq.kho.rong', 'Kho quà chưa có quà', 'Quán chưa có quà để đổi. Hẹn bạn lần sau nhé.'),
  chu('dq.chip', 'Chip ở quà hiện vật', 'Quà tại quầy'),
  chu('dq.diem', 'Thẻ quà: số điểm cần', '{so} điểm', { bien: ['so'] }),
  chu('dq.nut.doi', 'Thẻ quà: nút đổi (voucher đủ điểm)', 'Đổi ngay'),
  chu('dq.nut.chuaDu', 'Thẻ quà: chưa đủ điểm (POS báo)', 'Chưa đủ điểm'),
  chu('dq.nut.quay', 'Thẻ quà hiện vật: nút mở Mã thành viên để quầy quét thẻ', 'Đổi tại quầy'),
  chu('dq.ghiChu', 'Ghi chú cuối Kho quà', 'Quà tại quầy: đưa Mã thành viên cho nhân viên, nhập PIN ở quầy để đổi. Đổi xong không trả lại điểm.'),
  khoa('dq.pos', 'Tên quà, mô tả, số điểm cần, hạn, mã phiếu và mã voucher', POS_QUA),
  khoa('dq.anh', 'Ảnh quà đổi điểm (không ảnh → huy hiệu vé / hộp quà của App)', 'POS › Quản lý › Khách & thẻ › Điểm & quà › Kho quà (ô ảnh tròn trước tên quà)'), // KH-HD-43 (hẹn v43)
  khoa('dq.diemPos', 'Số điểm của khách, điểm còn lại sau đổi', POS_DIEM),
  // Hộp xác nhận đổi voucher (KHÔNG PIN — chủ quán 03.12) + lỗi
  chu('dq.hop.hoi', 'Hộp xác nhận: câu hỏi', 'Đổi {so} điểm lấy {ten}?', { bien: ['so', 'ten'] }),
  chu('dq.hop.co', 'Hộp xác nhận: điểm đang có', 'Bạn đang có {so} điểm', { bien: ['so'] }),
  chu('dq.hop.doi', 'Hộp xác nhận: nút đổi', 'Đổi'),
  chu('dq.hop.dang', 'Hộp xác nhận: nút khi đang gửi', 'Đang đổi…'),
  chu('dq.hop.huy', 'Hộp xác nhận: nút huỷ', 'Huỷ'),
  chu('dq.chuaRo', 'Báo lỗi: chưa rõ quán đã ghi nhận lần đổi chưa', 'Chưa rõ quán đã ghi nhận lần đổi này chưa. Bấm Đổi lại để gửi lại đúng lần này — quán không trừ điểm hai lần.'),
  chu('dq.dangGui', 'Báo lỗi: lần đổi trước còn đang gửi', 'Lần đổi quà trước còn đang gửi — chờ một chút rồi bấm Đổi lại.'),
  chu('dq.doiKhach', 'Báo lỗi: tài khoản trên máy vừa đổi (đăng nhập ở cửa sổ khác)', 'Tài khoản trên máy vừa đổi — mở lại màn Đổi quà rồi thử lại.'),
  chu('dq.loi.KHONG_DU_DIEM', 'Báo lỗi (POS không gửi lời): chưa đủ điểm', 'Bạn chưa đủ điểm để đổi quà này.'),
  chu('dq.loi.QUA_KHONG_CO', 'Báo lỗi (POS không gửi lời): quà không còn', 'Quà này không còn để đổi.'),
  chu('dq.loi.QUA_DOI_O_QUAY', 'Báo lỗi (POS không gửi lời): quà chỉ đổi ở quầy', 'Quà này đổi tại quầy'),
  chu('dq.loi.HET_QUA', 'Báo lỗi (POS không gửi lời): quà vừa hết', 'Quà này vừa hết.'),
  chu('dq.loi.DOI_QUA_TAT', 'Báo lỗi (POS không gửi lời): quán vừa tắt Đổi quà ở POS (mã hẹn — thư POS 12.12, KH-DQ-LOI)', 'Quán đang tạm dừng đổi quà.'),
  khoa('dq.loiPos', 'Lời POS khi đổi không được (thiếu điểm, quà không còn, đổi tại quầy…)', 'POS · lời POS trả nguyên văn'),
  // Đã đổi quà (voucher)
  chu('dq.xong.lbl', 'Khối điểm: nhãn', 'Điểm còn lại', {}, X),
  chu('dq.xong.t', 'Tiêu đề', 'Đã đổi quà!', {}, X),
  chu('dq.xong.p', 'Câu báo voucher đã vào ví', '{ten} đã vào Ví voucher của bạn — App tự chọn sẵn khi bạn đặt món.', { bien: ['ten'] }, X),
  chu('dq.xong.daRoi', 'Câu báo khi quán báo lần đổi này đã xong từ trước (gửi lại cùng lần đổi)', 'Quà này đã đổi xong — voucher đã nằm trong Ví voucher của bạn.', {}, X),
  chu('dq.xong.nut', 'Nút chính', 'Xem trong Ví voucher', {}, X),
  chu('dq.xong.ve', 'Nút phụ', 'Về kho quà', {}, X),
  // Quà đã đổi
  chu('dq.qt.tieuDe', 'Đầu màn: tiêu đề', 'Quà đã đổi', {}, Q),
  chu('dq.qt.nhac', 'Dải hướng dẫn đầu màn', 'Quà tại quầy: đọc mã phiếu cho nhân viên. Quá hạn chưa nhận / chưa dùng, quán {hoan}.', { bien: ['hoan'] }, Q),
  chu('dq.qt.hoan', 'Dải hướng dẫn: chữ đậm', 'hoàn lại điểm', {}, Q),
  chu('dq.qt.rong', 'Chưa đổi quà nào', 'Bạn chưa đổi quà nào.', {}, Q),
  chu('dq.tt.cho_nhan', 'Nhãn trạng thái: quà hiện vật chưa nhận', 'Chờ nhận', {}, Q),
  chu('dq.tt.da_nhan', 'Nhãn trạng thái: quà hiện vật đã nhận', 'Đã nhận', {}, Q),
  chu('dq.tt.chua_dung', 'Nhãn trạng thái: voucher chưa dùng', 'Chưa dùng', {}, Q),
  chu('dq.tt.da_dung', 'Nhãn trạng thái: voucher đã dùng', 'Đã dùng', {}, Q),
  chu('dq.tt.hoan_diem', 'Nhãn trạng thái: quá hạn, quán đã hoàn điểm', 'Đã hoàn điểm', {}, Q),
  chu('dq.qt.ma', 'Dòng mã phiếu / mã voucher', 'Mã {ma}', { bien: ['ma'] }, Q),
  chu('dq.qt.han', 'Hạn nhận / hạn dùng', 'Hạn {ngay}', { bien: ['ngay'] }, Q),
  chu('dq.qt.huongDan', 'Quà chờ nhận: câu hướng dẫn nhận ở quầy', 'Nhân viên quét thẻ thành viên của bạn rồi giao quà', {}, Q),
  chu('dq.qt.daNhan', 'Quà đã nhận: ngày nhận', 'Đã nhận {ngay}', { bien: ['ngay'] }, Q),
  chu('dq.qt.hoanDiem', 'Quà quá hạn: câu đã hoàn điểm', 'Đã hoàn điểm vì quá hạn', {}, Q),
  // Phiếu quà (quà hiện vật)
  chu('dq.ph.tieuDe', 'Đầu màn: tiêu đề', 'Phiếu quà', {}, P),
  chu('dq.ph.doi', 'Dòng dưới tên quà', 'Đổi {so} điểm · hạn nhận {ngay}', { bien: ['so', 'ngay'] }, P),
  chu('dq.ph.ma', 'Nhãn trên mã phiếu', 'Mã phiếu', {}, P),
  chu('dq.ph.dua', 'Câu hướng dẫn dưới mã', 'Nhân viên quét thẻ thành viên của bạn rồi giao quà. Quá hạn chưa nhận, quán hoàn lại điểm.', {}, P),
  chu('dq.ph.khong', 'Không thấy phiếu', 'Không thấy phiếu quà này.', {}, P),
  chu('dq.ph.daNhan', 'Phiếu đã nhận quà', 'Phiếu này đã nhận quà.', {}, P),
  chu('dq.ph.hoanDiem', 'Phiếu quá hạn, đã hoàn điểm', 'Phiếu này đã quá hạn — quán đã hoàn lại điểm.', {}, P),
];
