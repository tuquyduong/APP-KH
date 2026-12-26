# KH-DIP-2 — trạng thái
- Tết Dương lịch mặc áo Tết đỏ son 30/12 → 02/01 (chữ riêng, tắt được ở /admin); màn mở phủ kín từ 600 px; nền ngang mới `public/anh/tet/man_mo_b_ngang.webp` (52 KB, ghép từ chính ảnh dọc mẫu B đã duyệt, tỉ lệ 3:2 để màn 4:3 và 16:9 đều còn hoa + đèn lồng).
- Dịp chưa có nền ngang: ảnh dọc ở giữa, hai bên là chính ảnh làm mờ. Ô tải nền ngang cho dịp tự thêm CHƯA có: danh sách `dip.ds` đã lưu mà thiếu trường mới sẽ bị `hopLe` (nd.js, tệp của chat App KH) coi là hỏng — cần chat App KH cho phép trường được thiếu trước.
- Nhánh `viec/KH-THU-TONG-2` (chưa gộp) sửa cùng dòng màn rộng ở dip_tet.css; ghép sau thì giữ bản KH-DIP-2 (phủ kín đã bao gồm ý đó).

## Soát độc lập lượt 1 — KHÔNG ĐẠT → đã sửa
- Ảnh dọc của dịp tự thêm bị lớp lót phủ nhạt trên màn ngang → lớp lót tính theo bề rộng ảnh (vh).
- /admin báo trùng với Tết Dương lịch cả khi đã tắt → theo công tắc. Nền ngang cắt 3:2 như ảnh có sẵn; tên mục nhắc đổi cả hai ảnh.
- Thêm J7, J8, doi_chieu_demo.md, ca tĩnh nền ngang ở thu_KHTET1.
- Để lại, có chủ ý: dịp chủ quán tự thêm DÀI hơn 4 ngày trùm 30/12–02/01 thì Tết Dương lịch hiện trong 4 ngày đó (luật "ngắn ngày hơn hiện").
- Có sẵn từ trước, ngoài phiếu: điện thoại nhỏ xoay ngang dưới 600 px cắt logo; ảnh chủ quán tải lên bị giới hạn 1080 px ngang (`nenAnh`, tệp của chat App KH).
- Chưa kiểm được: Safari / iPhone / Zalo thật.

## Soát độc lập lượt 2 — ĐẠT
- Nhẹ, để lại: điện thoại xoay ngang, dịp chưa có nền ngang: chữ cuối lời chúc chạm hoa, vẫn đọc được (sẽ hết khi dịp có nền ngang).
- `--day-du` 193 đạt · 0 hỏng.


## 26.12 — ghép main 529eb06d
- Vướng dip_tet.css + thu_KHDIPLE (KH-THU-TONG-2: màu hai bên màn mở) → giữ bản phủ kín, bỏ J0; sổ quyết định giữ cả hai đoạn.

## 26.12 19:10 — chat App KH ghép main 0ebdacf7 (KH-HD73)
- Không vướng. `--day-du` 196/0; Chromium KHDIPLE 137/0, KHTET1 42/0. Chủ quán đã duyệt nội dung 13:19.

HEAD ĐÃ KIỂM: 68e84e66179ce0028293b23267dc4b554a907ba5
