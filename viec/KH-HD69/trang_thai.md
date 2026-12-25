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

## Soát độc lập lượt 1 — KHÔNG ĐẠT → đã sửa
- Câu khoá chỉ là thông báo nổi 4,2 s, màn mở (5,9 s) che → khách không thấy: nay App giữ câu (loiKhoa) và màn Đăng nhập đặt sẵn vào ô lỗi tới khi khách thao tác (D8, D9; ảnh tk_bi_khoa_sau_man_mo_390.png chụp KHÔNG bỏ qua màn mở).
- Thiếu doi_chieu_demo.md + ảnh 360 / 430: đã thêm.
- Ảnh chương trình lỗi → ô trống: nay onError → biểu tượng theo loại (C4).
- Phiếu ghi "Chromium" nhưng bài chỉ tĩnh: sửa lời nghiệm thu. Thêm D5b (xac-minh bị khoá).
- Để lại có chủ ý: tab KHÁC cùng trình duyệt thấy token bị xoá → đi đường hết phiên chung (câu "phiên đã hết") — tab đang dùng vẫn đúng câu khoá; ô loiQuay.VOUCHER_TK_KHOA giữ cho đủ mã như tiền lệ VOUCHER_KHONG_GIAM.
- thu_KHHD69 23/0 (gốc main: 5/18).

## Soát độc lập lượt 2 — ĐẠT (Chromium: câu khoá thấy lúc 1,5 s và 7,5 s dưới màn mở; không hiện lại sai lúc)
- Sửa thêm theo lỗi hiếm lượt 2: bị khoá lúc màn Đăng nhập đang mở sẵn (bước Tạo mật khẩu) → màn nhận câu ngay và App xoá bản giữ (useEffect theo loiDau) — không còn câu cũ hiện lại lần sau.
- Ảnh chương trình: nhớ ĐƯỜNG ảnh đã lỗi (quầy đổi ảnh mới thì thử lại), như HinhGv.
