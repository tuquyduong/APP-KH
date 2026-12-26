# KH-DIP-2 — trạng thái
- Tết Dương lịch mặc áo Tết đỏ son 30/12 → 02/01 (chữ riêng, tắt được ở /admin); màn mở phủ kín từ 600 px; nền ngang mới `public/anh/tet/man_mo_b_ngang.webp` (52 KB, ghép từ chính ảnh dọc mẫu B đã duyệt, tỉ lệ 3:2 để màn 4:3 và 16:9 đều còn hoa + đèn lồng).
- Dịp chưa có nền ngang: ảnh dọc ở giữa, hai bên là chính ảnh làm mờ. Ô tải nền ngang cho dịp tự thêm CHƯA có: danh sách `dip.ds` đã lưu mà thiếu trường mới sẽ bị `hopLe` (nd.js, tệp của chat App KH) coi là hỏng — cần chat App KH cho phép trường được thiếu trước.
- Nhánh `viec/KH-THU-TONG-2` (chưa gộp) sửa cùng dòng màn rộng ở dip_tet.css; ghép sau thì giữ bản KH-DIP-2 (phủ kín đã bao gồm ý đó).
