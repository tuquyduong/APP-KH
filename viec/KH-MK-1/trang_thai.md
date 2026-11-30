# KH-MK-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/KH-MK-1 · HEAD 6f02822 · FETCH_HEAD 6f02822 (bằng nhau, không kéo)
- git log --oneline -3:
  - 6f02822 PHIEU: KH-MK-1
  - 1d95948 TIEN-DO: KH-TOPPING-1 xong; mo KH-MK-1 + KH-MUA-2 (Opus, song song; giao: chi cach "Ahamove hieu la"); hop dong /api/kh v24; thu POS 30.11 (x2) + thu App 30.11; quyet dinh 30.11
  - da42090 Merge pull request #49 from tuquyduong/viec/KH-TOPPING-1

## Đột biến (việc chỉ đổi src/ — không server/ client/src/ → không dot_bien.py; đột biến tay `viec/KH-MK-1/dot_bien_tay.js`, khuôn KH-TOPPING-1)
| Chỗ vá | Đột biến | Bắt bởi |
|---|---|---|
| Không lưu mật khẩu trên máy (Cấm) | VS-LUU-MAT-KHAU-VAO-MAY | Cấm (đọc nguồn) + kho trình duyệt |
| datPin gửi pin_cu (D1) | BV-DOI-PIN-KHONG-GUI-PIN-CU, BV-DOI-PIN-BO-PIN-CU-O-BANG | D1 (nguồn) · B3 (trình duyệt) |
| Luật trùng SĐT 84/+84 (A5) | VS-LUAT-TRUNG-SDT-BO-84 | A5 thuần |
| Quên PIN + có mật khẩu → bỏ bước (1a) | VS-QUEN-PIN-VAN-BAT-DAT-MK-HAM, VS-QUEN-PIN-VAN-BAT-DAT-MK | A5 thuần · B3 trình duyệt |
| co_pin thiếu = chưa biết (B4) | VS-CO-PIN-THIEU-COI-LA-FALSE | B4 thuần |
| Máy nhớ số chỉ ghi số hợp lệ (A1) | BV-SDT-MAY-GHI-RAC | A1 thuần |
| Đăng xuất giữ số (A1) | BV-DANG-XUAT-XOA-SO | A1 trình duyệt |
| Bước Tạo mật khẩu bắt buộc (A5) | BV-BO-BUOC-TAO-MAT-KHAU | A5 trình duyệt |
| Bảng PIN sau nạp không đóng (C1) | VS-PIN-SAU-NAP-DONG-DUOC, BV-PIN-BAT-BUOC-BACK-DONG | C1 trình duyệt |
| Token mới sau PUT /mat-khau (D1) | BV-KHONG-THAY-TOKEN-SAU-DOI-MK | B2 / D1 trình duyệt |
| Câu chung MAT_KHAU_SAI (A4) | VS-CAU-SAI-MK-LO-LOI-POS | A4 trình duyệt |
| autocomplete đúng loại (A2) | VS-AUTOCOMPLETE-SAI-LOAI | A2 trình duyệt |
| Token sau mã chỉ ở bộ nhớ (A5) | BV-TOKEN-TAM-GHI-VAO-MAY, BV-ROI-MAN-GIU-PHIEN-TAM | A5 trình duyệt |
| CAN_PIN_CU ở bảng sau nạp → đóng êm (C1) | VS-CAN-PIN-CU-SAU-NAP-HOI-PIN-CU | C1 trình duyệt |
Kết quả (máy làm việc, có Chromium): 18/18 BẮT ĐƯỢC — nhóm thuần 6/6 (cả KHONG_TRINH_DUYET=1); nhóm trình duyệt 12/12 (lần đầu sót 2: bài bấm Back
một lần và vào màn Đăng nhập bằng t.goto — đã sửa bài, chạy lại từng cái: bắt).

## Phát hiện (ngoài phạm vi — không sửa)
- `src/pages/HoSo.jsx:143` (Thông tin cá nhân › Bảo mật) vẫn mở PinSheet "đặt / đổi" không có PIN cũ. Nay PinSheet tự chuyển sang hỏi PIN cũ khi POS trả
  `CAN_PIN_CU`, nên dùng được; nhưng có hai lối đổi PIN (Hồ sơ + "Mật khẩu & mã PIN") — chủ quán xem có bỏ khối PIN ở Hồ sơ không (`tk.thongTin.phu` vẫn ghi "mã PIN").
- `kh_sdt_may` KHÔNG thêm vào `src/luuMay.js` (ngoài phạm vi; phiếu A1: Đăng xuất giữ số). Khác khách đăng nhập thì số bị ghi đè; "Không phải bạn?" xoá.
- Chế độ sửa (/admin): đăng nhập khách bằng mã → BỎ bước Tạo mật khẩu, vào thẳng (PUT /mat-khau là lệnh ghi thật, bị chặn khi sửa — CLAUDE.md §11
  "nút làm thật bị khoá — chỉ đi tới màn kế"). `POST /dang-nhap/mat-khau` cho qua như xin-ma / xac-minh.
- `thu_KHND3e.js` đỏ 2 ca ở máy này cả trước việc: đọc lịch sử git KH-ND-3e (`git log --grep`), kho mở nông (`--is-shallow-repository` = true) không có commit đó.
- Bài chung `thu_KHMUA1b.dungMay` nạp CSS của main.jsx, không nạp CSS do component nhập (vd vi_tien.css) → ảnh màn "Đã nạp" trong bài thiếu kiểu (App thật có).

## Câu hỏi
(không)
