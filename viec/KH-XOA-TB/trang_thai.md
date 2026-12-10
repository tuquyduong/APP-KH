# KH-XOA-TB — phần App của POS XOA-TB-1 (thư POS gửi iPhone 10.12 mục 3.2; chính sách bản 3 điều 8.3)
- Màn Xoá tài khoản: dòng "Quà đổi điểm chưa nhận: {so}" từ `qua_hien_vat_cho_nhan` của `GET /toi/truoc-khi-xoa` — chỉ khi > 0; POS cũ chưa có trường → bỏ qua (đọc phòng thủ,
  hợp đồng tăng bản khi POS gộp XOA-TB-1 — chép hợp đồng lúc đó). Khoá mới `xtk.mat.quaDoi`.
- Câu cố định `xtk.mat.cuoi` thêm "Số dư và quyền lợi trên không được hoàn lại — bạn nên dùng hết trước khi xoá." (khớp chính sách bản 3, 8.3).
- Kiểm: thu_KHIOSWEB2 318/0 (B2 thêm dòng quà đổi, câu mới) · bộ kiểm 126/0.
SỐ CA cong_cu/thu_KHIOSWEB2.js: 49
- Soát độc lập + sửa: xem viec/KH-MENU-HL/trang_thai.md mục "Soát độc lập".
