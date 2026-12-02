# KH-MUA-4 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KH-MUA-4`; cây sạch (không file sửa dở); fetch OK.
- HEAD = FETCH_HEAD = `bdc7c6a` (hai SHA bằng nhau, không cần kéo).
- `git log --oneline -3`:
  - `bdc7c6a PHIEU: KH-MUA-4`
  - `f2a7e86 TIEN-DO: KH-MUA-3 + KH-ND-4 xong (PR gop); mo KH-MUA-4 (Sonnet: khong lo ma vi tri o Chi tiet / Lich su don + hop "Ahamove hieu la"; nhac chon Phuong moi khi co ten quan cu); demo Van khan theo QD 02.12 (ruou -> tra, ruou nep -> nep cam); quyet dinh 02.12 lech phieu MUA-3`
  - `2ce864c Merge pull request #53 from tuquyduong/viec/KH-ND-4`
- Có commit `PHIEU: KH-MUA-4`.

## Ghi chú máy
- Chưa có hook Stop đòi `git config` / amend / rebase ở bước này.

## Tiến độ (giữa chừng)
- Bài mới `cong_cu/thu_KHMUA4.js`: gốc 29 đạt · 23 hỏng (đỏ); sau vá 52 đạt · 0 hỏng (có Chromium 390); `KHONG_TRINH_DUYET=1` = 13 ca (`SỐ CA` đã ghi).
- `npm test`: 76 đạt · 1 hỏng — hỏng duy nhất là `thu_KHND3e.js` do kho NÔNG (bài đọc lịch sử git của KH-ND-3e); `git fetch --unshallow` rồi chạy lại: 43 đạt · 0 hỏng. Không liên quan (`src/datDon.js` không đổi).
- Soát kế hoạch bằng agent phụ: nhận 3 ý (thêm `!dv` ở A3; thêm ca "chọn Phường trước rồi gõ quận cũ" và "đã định vị trước khi /toi về"; ghi Phát hiện bên dưới). Giữ `nhanChip` không cắt 120, tiền tố "Quận/Huyện/Thị xã/Q./H." và khoá `hien.gh.huyenCu` (luật §11 mọi khối mới phải ẩn / hiện được).
- Còn: `--day-du`, cổng `tinh` + `chay`, `/ra-soat`, `HEAD ĐÃ KIỂM`, báo cáo 7 mục.

## Câu hỏi
(chưa có)

## Phát hiện
- `src/pages/HoSo.jsx:111,121` (ô sửa địa chỉ hồ sơ) và `src/kehoach.js:394` (điền sẵn mục "Địa chỉ" của Văn khấn, `VanKhanMan.jsx:24`) in `dia_chi` hồ sơ nguyên chữ — nếu hồ sơ có Plus Code ở cuối, khách sẽ thấy mã. Ngoài Phạm vi KH-MUA-4, không sửa; đề xuất việc nhỏ dùng `boMaCuoi`.
- Hai `BaoDong` dưới ô đường (`gh.thieuSo`, `gh.huyenCu`) có thể hiện cùng lúc (đều `role="alert"`); chưa có quy định ưu tiên — chủ quán xem có cần.
