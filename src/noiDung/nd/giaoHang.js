// Danh mục nội dung — GIAO TẬN NƠI (KH-MUA-2, hợp đồng v23): khối "Giao đến" ở Thanh toán, thẻ giao ở Theo dõi đơn, dòng giao ở Chi tiết / Lịch sử đơn, lời lỗi giao.
// Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11). Phí, km, giờ giữ giá, địa chỉ Ahamove, tài xế, câu "không hoàn" là của POS → mục KHOÁ gh.pos.
// Không import tệp kéo theo src/dinhDang.js (vòng nạp).

const TT = 'Thanh toán', TD = 'Theo dõi đơn', DH = 'Đơn hàng';
const mk = (man) => (khoa, ten, macDinh, them = {}) => ({ khoa, man, ten, loai: 'chu', macDinh, ...them });
const bien = (...b) => ({ bien: b });
const tt = mk(TT), td = mk(TD), dh = mk(DH);

export const GIAO_HANG = [
  // ===== Thanh toán: chọn cách nhận =====
  tt('gh.nhan.km', 'Nút Giao tận nơi: dòng nhỏ ({km} = bán kính quán cài ở POS)', 'Ahamove · trong {km} km', bien('km')),
  tt('gh.nhan.phu', 'Nút Giao tận nơi: dòng nhỏ khi POS chưa báo bán kính', 'Giao qua Ahamove'),
  tt('gh.nhan.gio', 'Nút Giao tận nơi (ngoài giờ nhận giao): dòng nhỏ ({gio} = giờ nhận giao của POS)', 'Quán nhận giao {gio}', bien('gio')),
  tt('gh.nhan.ngung', 'Nút Giao tận nơi (quán tạm ngưng giao, POS không báo giờ)', 'Quán đang tạm ngưng giao'),
  // ===== Thanh toán: khối Giao đến =====
  tt('gh.tieuDe', 'Tiêu đề mục Giao đến', 'Giao đến'),
  tt('gh.diaChi', 'Ô địa chỉ: tên ô', 'Địa chỉ (số nhà, đường, phường, quận)'),
  tt('gh.diaChi.goiY', 'Ô địa chỉ: dòng gợi ý dưới ô', 'Ghi rõ số nhà, đường, phường, quận'),
  tt('gh.diaChi.ngan', 'Ô địa chỉ: báo quá ngắn / quá dài', 'Địa chỉ cần từ 5 đến 200 ký tự'),
  tt('gh.chiTiet', 'Ô chi tiết cho tài xế: tên ô', 'Số nhà, hẻm, tòa, tầng (cho tài xế)'),
  tt('gh.nguoi', 'Người nhận: tên ô', 'Người nhận'),
  tt('gh.ten.goiY', 'Người nhận: chữ mờ trong ô tên', 'Tên người nhận'),
  tt('gh.sdt.goiY', 'Người nhận: chữ mờ trong ô số điện thoại', 'Số điện thoại'),
  tt('gh.ten.loi', 'Người nhận: báo tên chưa đúng', 'Tên người nhận cần từ 1 đến 100 ký tự'),
  tt('gh.sdt.loi', 'Người nhận: báo số điện thoại chưa đúng', 'Số điện thoại người nhận chưa đúng'),
  tt('gh.ghiChu', 'Ô ghi chú cho tài xế: tên ô', 'Ghi chú cho tài xế'),
  tt('gh.ghiChu.goiY', 'Ô ghi chú cho tài xế: chữ mờ trong ô', 'VD: gọi cửa, để ở bảo vệ…'),
  tt('gh.gc.chiTiet', 'Ghi chú gửi tài xế: phần chi tiết ({ct} = chữ khách gõ ở ô Số nhà, hẻm…)', 'Chi tiết: {ct}', bien('ct')),
  tt('gh.tinh', 'Nút Tính phí giao', 'Tính phí giao'),
  tt('gh.dangTinh', 'Nút Tính phí giao: đang hỏi', 'Đang tính phí…'),
  tt('gh.tinhLai', 'Nút Tính phí lại (Ahamove lỗi)', 'Tính phí lại'),
  tt('gh.choGiay', 'Nút Tính phí: chờ hết lượt ({giay} = số giây POS báo)', 'Thử lại sau {giay} giây', bien('giay')),
  tt('gh.hieu', 'Hộp xác nhận: dòng "Ahamove hiểu là"', 'Ahamove hiểu là'),
  tt('gh.dung', 'Hộp xác nhận: nút đúng địa chỉ', 'Đúng địa chỉ này'),
  tt('gh.sua', 'Hộp xác nhận: nút sửa lại', 'Sửa lại'),
  tt('gh.chuaNhan', 'Ahamove không nhận ra địa chỉ: câu báo', 'Ahamove chưa nhận ra địa chỉ — ghi rõ số nhà, đường, phường, quận'),
  tt('gh.phi', 'Hộp phí: dòng đậm ({phi} = phí giao của POS)', 'Phí giao {phi}', bien('phi')),
  tt('gh.phi.phu', 'Hộp phí: dòng nhỏ ({km}, {gio} = của POS)', '{km} km · giữ giá tới {gio}', bien('km', 'gio')),
  tt('gh.doi', 'Hộp phí: nút đổi địa chỉ', 'Đổi địa chỉ'),
  tt('gh.hetHan', 'Báo giá giao đã hết hạn', 'Giá giao đã hết hạn, bấm Tính phí lại'),
  tt('gh.veQuay', 'Nút mời chuyển sang nhận tại quầy (lỗi giao)', 'Nhận tại quầy'),
  tt('gh.luuY', 'Hộp lưu ý trên nút trả: tiêu đề (câu bên dưới là của POS)', 'Lưu ý giao hàng'),
  tt('gh.tien.phi', 'Bảng tiền: dòng phí giao ({km} = của POS)', 'Phí giao Ahamove ({km} km)', bien('km')),
  { khoa: 'hien.gh.chip', man: TT, ten: 'Hiện khối: hàng 3 địa chỉ đã giao (Thanh toán)', loai: 'battat', macDinh: true },
  { khoa: 'gh.pos', man: TT, ten: 'Phí giao, km, giờ giữ giá, địa chỉ Ahamove hiểu, tài xế, câu "giao không thành công thì không hoàn"', khoaBoi: 'pos', chiDuong: 'POS › Cài đặt › Giao hàng (Ahamove) · số / chữ POS trả nguyên văn' },

  // ===== Theo dõi đơn: thẻ giao =====
  td('gh.td.capNhat', 'Thẻ giao: dòng nhỏ ({gio} = giờ POS cập nhật)', 'Ahamove · cập nhật {gio}', bien('gio')),
  td('gh.td.capNhatTron', 'Thẻ giao: dòng nhỏ khi chưa có giờ cập nhật', 'Ahamove'),
  td('gh.td.cho_tra', 'Thẻ giao: chờ trả', 'Chờ bạn chuyển khoản'),
  td('gh.td.cho_quan_nhan', 'Thẻ giao: quán chưa nhận', 'Quán đã nhận tiền, đang xác nhận đơn'),
  td('gh.td.dang_pha', 'Thẻ giao: đang pha', 'Quán đang pha đồ uống'),
  td('gh.td.tim_tai_xe', 'Thẻ giao: đang tìm tài xế', 'Đang tìm tài xế'),
  td('gh.td.co_tai_xe', 'Thẻ giao: tài xế đang tới quán', 'Tài xế đang tới quán'),
  td('gh.td.dang_giao', 'Thẻ giao: đang giao', 'Tài xế đang giao tới bạn'),
  td('gh.td.da_giao', 'Thẻ giao: đã giao', 'Đã giao xong'),
  td('gh.td.giao_loi', 'Thẻ giao: giao không thành công', 'Giao không thành công'),
  td('gh.td.da_huy', 'Thẻ giao: đơn đã huỷ', 'Đơn đã huỷ'),
  td('gh.td.xe', 'Thẻ giao: dòng xe ({bien} = biển số POS)', 'Xe máy · {bien}', bien('bien')),
  td('gh.td.goi', 'Thẻ giao: nút gọi tài xế', 'Gọi tài xế'),
  td('gh.td.lienHe', 'Thẻ giao: giao không thành công, quán liên hệ', 'Quán sẽ liên hệ bạn'),
  td('gh.td.phi', 'Đơn giao (khi chưa có tờ hoá đơn POS): dòng phí giao', 'Phí giao'),
  td('gh.td.daTra', 'Đơn giao đã trả: thay nút huỷ', 'Đơn đã trả tiền — muốn huỷ hãy gọi quán'),
  { khoa: 'hien.gh.td', man: TD, ten: 'Hiện khối: thẻ giao (trạng thái Ahamove, tài xế) ở Theo dõi đơn', loai: 'battat', macDinh: true },

  // ===== Chi tiết / Lịch sử đơn =====
  dh('gh.ct.giao', 'Đơn giao: dòng địa chỉ ({diaChi} = của POS)', 'Giao tận nơi · {diaChi}', bien('diaChi')),
  dh('gh.ct.phi', 'Đơn giao: dòng phí giao', 'Phí giao'),

  // ===== Lời lỗi giao (khi POS không kèm câu) =====
  tt('loi.BAO_PHI_KHONG_HOP_LE', 'Báo lỗi: báo phí không hợp lệ', 'Báo phí giao không còn dùng được, mời bạn tính phí lại'),
  tt('loi.BAO_PHI_DA_DUNG', 'Báo lỗi: báo phí đã dùng', 'Báo phí giao đã dùng cho đơn khác, mời bạn tính phí lại'),
  tt('loi.BAO_PHI_HET_HAN', 'Báo lỗi: báo phí hết hạn', 'Giá giao đã hết hạn, bấm Tính phí lại'),
  tt('loi.GIAO_THIEU_NGUOI_NHAN', 'Báo lỗi: thiếu người nhận', 'Tên hoặc số điện thoại người nhận chưa đúng'),
  tt('loi.AHAMOVE_CHUA_CAI', 'Báo lỗi: quán chưa cài Ahamove', 'Quán chưa nhận giao tận nơi — mời bạn nhận tại quầy'),
  tt('loi.NGOAI_GIO_GIAO', 'Báo lỗi: ngoài giờ nhận giao', 'Quán đang ngoài giờ nhận giao'),
  tt('loi.CHUA_CAI_DIEM_LAY', 'Báo lỗi: quán chưa cài điểm lấy hàng', 'Quán chưa nhận giao tận nơi — mời bạn nhận tại quầy'),
  tt('loi.DIA_CHI_PHAI_CHON_GOI_Y', 'Báo lỗi: phải chọn địa chỉ gợi ý', 'Quán vừa đổi cách nhận địa chỉ — mời bạn nhận tại quầy'),
  tt('loi.GOI_Y_KHONG_CO', 'Báo lỗi: địa chỉ gợi ý không còn', 'Quán vừa đổi cách nhận địa chỉ — mời bạn nhận tại quầy'),
  tt('loi.DIA_CHI_TRONG', 'Báo lỗi: địa chỉ quá ngắn / dài', 'Địa chỉ cần từ 5 đến 200 ký tự'),
  tt('loi.QUA_KHOANG_CACH', 'Báo lỗi: quá bán kính giao', 'Địa chỉ ngoài bán kính giao của quán — mời bạn nhận tại quầy'),
  tt('loi.AHAMOVE_PHI_0', 'Báo lỗi: Ahamove chưa báo được phí', 'Ahamove chưa báo được phí, bấm Tính phí lại'),
  tt('loi.AHAMOVE_LOI', 'Báo lỗi: Ahamove lỗi', 'Ahamove đang bận, bấm Tính phí lại'),
  tt('loi.DA_TRA_GOI_QUAN', 'Báo lỗi: huỷ đơn đã trả', 'Đơn đã trả tiền — muốn huỷ hãy gọi quán'),
  tt('loi.CHUA_GIAO', 'Báo lỗi: chưa nhận giao (POS cũ)', 'Quán chưa nhận giao tận nơi — mời bạn nhận tại quầy'),
];
