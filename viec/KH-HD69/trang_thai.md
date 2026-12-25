# KH-HD69 — trạng thái
- Hợp đồng v69 chép từng byte (viec/KH-HD69/hop_dong_v69.md, POS main 1389194).
- v68: 403 TK_BI_KHOA → api.js xoá token (chỉ token đang gửi), gọi khiBiKhoa → App.jsx biKhoaTk: báo câu quán (+ "Mở lại lúc …" khi khoa_den), donPhien (không xoá dữ liệu máy §8), về /dangnhap.
  401 giữ đường cũ (hetPhien). Đăng nhập đúng nhưng bị khoá → màn đăng nhập hiện cùng câu. VOUCHER_TK_KHOA không đăng xuất. Mục loiQuay cho 2 mã mới.
- v69: ct_giam (khối Thanh toán, màu giảm), ct_khong_diem (khối Điểm, một dòng đậm). /chuong-trinh: ảnh vuông thay biểu tượng, "Đến dd/mm/yyyy", nhãn tại quán ẩn chỉ khi kenh = app.
- v67: App không đọc don_gia (grep src) → không đổi.
- thu_KHHD69 21/0 (tĩnh). `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js` xanh.
- Ảnh (dữ liệu mẫu, không phải số thật): so_anh/uudai_chuong_trinh_390.png, don_chuong_trinh_390.png, tk_bi_khoa_390.png.
- Mục mới tới được ở /admin: loi.* và loiQuay.* ở "Khung chung" / "Báo lỗi từ quầy" (Tìm chữ); ud.ct.den ở màn Ưu đãi (Chữ của màn này).
- Thử tay: khi quầy khoá thử một tài khoản → mở App đang đăng nhập → về Đăng nhập, thấy câu của quán.
