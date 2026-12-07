# KH-SUA-TONG-4 — trạng thái

## Đối chiếu bản chụp (SKILL bước 1)
- Nhánh `viec/KH-SUA-TONG-4`; HEAD khi bắt đầu `70e545c` = origin; `git log --oneline -3`: `70e545c PHIEU: KH-SUA-TONG-4` · `88aad2f gop-18: KH-THU-TONG-1 …` · `c577c7d Merge … gop-18`.
- Máy làm ở `/home/claude/may/KH-SUA-TONG-4/app-kh`. Phiên Claude khởi động lại một lần giữa chừng (lệnh `--day-du` vẫn chạy tiếp, không chạy lại). Không có thông báo đổi model; Stop hook không đòi gì.

## Câu hỏi (chỉ là giấy tờ — đã làm tiếp, chat duyệt khi gộp)
1. Cổng `chay` báo `[A11]` cho `thu_KHHD1.js`, `thu_KHHUY1.js`, `thu_KHMUA1b.js` (và chữ mẫu `thu_KHND3e.js`): bài cũ phải đổi chữ "Đã hủy" → "Đã huỷ" (đúng mục T-08 của phiếu) nhưng xanh trên code gốc, còn dòng `## Bài thử cũ sửa` của phiếu ghi chung `cong_cu/thu_*.js` nên cổng không nhận. Xin chat thêm tên bốn bài này vào `## Bài thử cũ sửa` của phiếu (máy không sửa phiếu). Đổi đúng: KHHD1 (1 ca B3 đơn huỷ), KHMUA1b (ca F4/F6 ×2), KHHUY1 (chữ trong tên ca dòng 173), KHND3e (câu mẫu `dh.nhan.huy` của ca A4).
2. T-12: demo cũng xuống 2 dòng ở 360px (`so_anh/gio_demo_360.png`). Sửa theo phiếu (lề nút 20 → 15px ≤ 380px, gợi ý ô mã 12.5px), không đổi chữ. Chat duyệt là khác demo theo phiếu.
3. T-09: đã xong ở KH-IOS-WEB-2 (commit 99461e3) — không sửa code.

## Báo cáo 7 mục
**VIỆC** KH-SUA-TONG-4: 5 lỗi lặt vặt T-06, T-08, T-09, T-11, T-12.

**ĐÃ SỬA**
- T-06 `src/noiDung/bieuTuongMua.js`: cung cuối đường mái `i-store` `…0 010z` → `…0 01-2.2 0z`; console hết lỗi `attribute d`. Ghi chú ngoại lệ "demo hỏng đường vẽ (chat App KH duyệt 07.12)" ở đầu tệp và `doi_chieu_demo.md`.
- T-08 `src/noiDung/nd/donHang.js:138`: `dh.nhan.huy` "Đã hủy" → "Đã huỷ" (khoá giữ). Rà K4: không còn "hủy" (từ riêng) trong `src/noiDung/**` (còn "Thủy…" là tên riêng, và chú thích `Don.jsx:21` ngoài phạm vi).
- T-09: ĐÃ XONG ở KH-IOS-WEB-2 — `HoTro.jsx` luôn vẽ dòng Chính sách + dòng địa chỉ mặc định; ca thử Chromium mở thẳng `/taikhoan/hotro` có tiêu đề, ≥ 1 dòng, nút lui.
- T-11 `src/components/PinSheet.jsx`: nghe `keydown` ở pha BẮT (`addEventListener(…, true)`) nên Enter không bị `bam()` ở dòng phía sau chặn. `bam.js` không đổi (Enter trên dòng menu vẫn mở — ca K5).
- T-12 `src/giaoDien/giaoDien.css`: `.promo-box input::placeholder{font-size:12.5px}` (cỡ demo; chữ gõ vẫn 16px) + `@media (max-width:380px){.checkout-btn{padding-left/right:15px}}`. Nút 360px cao 64 → 47px, một dòng.
- Khoá danh mục thêm: KHÔNG (không có chữ / khối mới cho khách); chữ mặc định `dh.nhan.huy` chỉ đổi dấu.

**BÀI THỬ** `cong_cu/thu_KHSUATONG4.js` (6 ca khi `KHONG_TRINH_DUYET=1`, 26 ca có Chromium): đỏ trên gốc (4 đỏ ở cổng, 11 đỏ có Chromium — `bang_chung_do.txt`), xanh sau vá. Đột biến `dot_bien_tay.js`: 9 đột biến (BV-T06, VS-T06, BV-T08, VS-T08, BV-T11-PHA-NOI, VS-T11-ENTER-KHONG-XAC-NHAN, BV-T12-GOI-Y-CO-16, VS-T12-GOI-Y-CO-14, BV-T12-NUT-LE-20) → bắt ở cổng 7 · chỉ bắt ở Chromium 2 · sót 0 (`ket_qua_dot_bien.txt`; đột biến VS-T11-KHONG-CHAN-DONG-SAU sót nên bỏ cả đoạn `stopPropagation` thừa khỏi code). Bài cũ sửa: `thu_KHHD1`, `thu_KHHUY1`, `thu_KHMUA1b`, `thu_KHND3e` (chữ "Đã huỷ").
`--day-du` (máy tải ~10): 107 đạt · 6 hỏng — KHUI3c, KHNAP2, KHNHANH1, KHIOSWEB5 chạy riêng xanh (hết giờ / goto quá hạn do tải); KHND3e + KHTHU2 là hồi quy thật của T-08 → đã sửa `thu_KHND3e.js` (xanh, KHTHU2 xanh). `vite build` + dist đạt.

**ĐÃ RÀ K4** `grep` mọi `hủy` trong src/cong_cu; mọi `addEventListener('keydown'` (VideoYT đã pha bắt, BangNoi/CheDoSua không dính Enter của `bam`); mọi chỗ dùng `PinSheet` đều hưởng sửa; `.checkout-btn` ở giao_hang / the_hang / chinh_sach không bị đổi ngoài ≤ 380px.

**CHƯA KIỂM** Bàn phím thật trên máy tính (Chromium giả lập Enter); Zalo / iPhone thật; ảnh so demo chỉ ở giỏ + biểu tượng (không đổi màn khác); soát độc lập `/ra-soat` bằng agent phụ: CHƯA CÓ (tự rà theo khuôn K1–K3) — chat App KH soát khi gộp.

**GIT** nhánh `viec/KH-SUA-TONG-4`: b79e54a (code + bài thử), ee015a3 (bằng chứng), 2f788a4 (KHND3e) + commit trạng thái.

**BÀI HỌC** KHOÁ: bài cũ khoá cứng chữ mặc định (KHND3e A4, KHTHU2) bắt hồi quy ngay — đã có. NGUYÊN TẮC (đề xuất, ngoài phạm vi): bộ kiểm "một ô nhập: chữ gợi ý vừa ô" cho mọi màn ở 360px; đừng viết regex cung SVG có quay lui (số dính cờ `010`). BỎ: bài chạy quá giờ khi máy tải — chạy riêng.

## Thao tác thử tay (điện thoại / máy tính)
1. Điện thoại 360px: thêm 2 món → Giỏ hàng: nút "Tiếp tục · chọn cách nhận hàng …đ →" một dòng, gợi ý ô mã đọc trọn.
2. Máy tính: Tài khoản › Mật khẩu & mã PIN › Đặt mã PIN → gõ 1234 Enter → nhập lại 1234 Enter → xong.
3. Tài khoản › Đơn hàng: đơn đã huỷ ghi "Đã huỷ".

## Cổng `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . origin/main HEAD viec/KH-SUA-TONG-4`
✗ [A11] bài thử `cong_cu/thu_KHHD1.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
✗ [A11] bài thử `cong_cu/thu_KHHUY1.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
✗ [A11] bài thử `cong_cu/thu_KHMUA1b.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá
✗ CỔNG ĐỎ (CHẠY) — 3 lý do (chỉ còn A11, thuộc ## Câu hỏi 1: chờ chat thêm tên bài vào `## Bài thử cũ sửa` của phiếu; mọi cổng khác đạt)

HEAD ĐÃ KIỂM: b12d1a2

## Chat App KH khi gộp (07.12.2026 08:15, gop-20)
- Câu hỏi 1 (bài cũ sửa thu_KHHD1, thu_KHHUY1, thu_KHMUA1b, thu_KHND3e — chỉ chữ "Đã hủy" → "Đã huỷ"): DUYỆT, giấy tờ. Câu hỏi 2 (nút giỏ 360 px khác demo theo phiếu): DUYỆT.
- Soát: chat đọc diff `src/` (PinSheet pha bắt, giaoDien.css, i-store, donHang.js) — ĐẠT.
- Kiểm sau gộp (cùng KH-TB-WEB đã ở main): `KHONG_TRINH_DUYET=1` 111 đạt · 0 hỏng; `vite build` đạt; Chromium riêng: KHSUATONG4 26/0, KHTBWEB 135/0, KHHUY1 99/0, KHHD1 87/0, KHND3e 43/0, KHTHU2 9/0, KHTONG1 53/0.
