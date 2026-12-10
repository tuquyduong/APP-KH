# KH-TB-IOS — App iPhone bản 2: phần App web cho khung v2 (TestFlight bản 9)

<!-- Chat App KH tự làm (chủ quán 10.12 16:50 "bắt đầu"). Nhánh viec/KH-TB-IOS — GỘP khi TestFlight bản 9 có — đã gộp 10.12 19:20 (bản dựng 21).
     Nguồn: claude/phieu_IOS-5.md (bảng hàm v2), claude/phieu_IOS-6.md + TRA_LOI_IOS_GUI_APPKH_08122026 (hàm 12 TQDKhung.luuTep, hàm 15),
     YEU_CAU_IOS_GUI_APPKH_08122026b (xin quyền đúng lúc), sổ quyết định 08.12 (mời đánh giá App Store, công tắc /admin mặc định tắt). -->

## Nghiệm thu
- A1 Hợp đồng cầu nối v2 (`thiet_ke/HOP_DONG_CAU_NOI_IOS.md` mục 2b + khối máy đọc), `CAU_NOI_PHIEN_BAN = 2`, `public/cau_noi.json` 2; K12 / K12b xanh.
- A2 `src/iphone.js`: hàm 9a, 9, 10, 11, 12, 14, 15 + `khungV2()` (hỏi khung MỘT lần; khung cũ → App ẩn mọi nút v2). Ngoài khung `{ bo_qua: true }`.
- B1 Thông báo đơn sẵn sàng trong App iPhone qua APNs (`thongBaoDay.js`): cùng công tắc ở Tài khoản + thẻ mời ở Theo dõi đơn; POST /thiet-bi `{ loai: "apns", token }`;
  tắt / mở lại / Đăng xuất như web; máy chưa từng bật thì không gửi mã. iPhone đã chặn → câu riêng + nút "Mở Cài đặt".
- B2 Chạm tin → mở đúng màn (`mo` hoặc `/don/<ma_don>`), gắn nghe lúc khởi động.
- C1 Mã thành viên: nút "Thêm vào Ví Apple" khi khung v2 + `/toi` `the_vi === true` + công tắc `hien.ip.vi`.
- C2 Dữ liệu trên máy: "Lưu dữ liệu ra tệp" trong App iPhone qua `TQDKhung.luuTep` (khung v2).
- C3 Xin quyền đúng lúc: lưu một nhắc mà iPhone chưa cho phép → hộp "Bật thông báo để nhận nhắc việc" (Bật / Để sau; đã từ chối → Mở Cài đặt).
  Ô "khuyến mãi và quà tặng" chờ POS THONG-BAO-KM-1.
- C4 Mời đánh giá App: công tắc `hien.ip.danhGia` (mặc định TẮT); bật → dòng ở Tài khoản (mở App Store) + nhờ iPhone hỏi khi đơn CHUYỂN sang xong, từ đơn THỨ 2 (sổ quyết định 08.12), ≤ 1 lần / 120 ngày.
- D Mọi chữ mới có khoá + `data-nd`, sửa được ở /admin; mục mới tới được ở /admin: Đi tới màn → Chữ của màn này (Mã thành viên / Tài khoản / Kế hoạch) / Tìm chữ.
- E Bài `thu_KHTBIOS.js` đỏ trên main, xanh sau; bộ kiểm + các bài cũ chạm tới xanh; soát độc lập.

## Phạm vi
src/iphone.js · src/thongBaoDay.js · src/danhGiaApp.js · src/dungKhung.js · src/components/{ThongBaoDon,DuLieuMay,HopQuyenNhac,dungKeHoach}.* · src/pages/{ManQR,TaiKhoan,TheoDoiDon}.jsx ·
src/App.jsx · src/luuMay.js · src/noiDung/** · src/giaoDien/giaoDien.css · public/cau_noi.json · thiet_ke/HOP_DONG_CAU_NOI_IOS.md · cong_cu/thu_{KHTBIOS,KHIOSWEB1,KHIOSWEB3,KHTBWEB}.js · viec/KH-TB-IOS/**
