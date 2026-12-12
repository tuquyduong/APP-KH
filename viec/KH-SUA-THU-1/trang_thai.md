# KH-SUA-THU-1 — trạng thái
- Máy làm việc của chat App KH, 11.12 tối, nhánh `viec/KH-SUA-THU-1` (kho /home/claude/w-thongbao, gốc main 4355809). Chưa push.
## Soát độc lập vòng 3 (chat App KH, 12.12) — KHÔNG ĐẠT 4/5 → chủ quán duyệt vòng sửa 4 (sáng 12.12), chỉ sửa 2 chỗ Hồ sơ › Sổ địa chỉ › Sửa
1. [Đúng — lấy vị trí chỗ tôi đang đứng…] không xoá vị trí cũ → vị trí mới bị từ chối / lỗi → Lưu không gửi `ma_vi_tri` → POS giữ mã cũ ghép chữ mới. Sửa: `traLoi(true)` thêm `dv: null`
   (src/components/SoDiaChi.jsx) → Lưu gửi `ma_vi_tri: null` (ca "Cửa hàng", vị trí bị từ chối → PUT `{ chu: "5 Tràng Tiền", ma_vi_tri: null, phuong: null, … }`).
2. "Bỏ vị trí" đặt `boPhuong: false` → không chọn Phường → Lưu không gửi `phuong` → POS giữ Phường cũ. Sửa: bỏ `boPhuong: false` ở nút "Bỏ vị trí" (`!than.phuong` của
   thanSuaDiaChi đã giữ Phường khách tự chọn). Ca "Văn phòng" (không chọn Phường → `phuong: null`), "Cửa hàng" (chọn Khương Đình → `phuong: "Phường Khương Đình"`).
## Soát độc lập vòng 2 (chat App KH, 11.12 ~23:00) — KHÔNG ĐẠT (3/5) → đã sửa (vòng sửa cuối)
1. Chat chốt KHÔNG mở rộng luật giao hàng trước khai trương: bỏ `diaChiBaoPhi` (báo phí có vị trí bỏ Phường) — trả về KH-MUA-5 `"<mã>, <đường>, <Phường>, Hà Nội"`; thu_KHMUA3 về
   NGUYÊN bản main (Chromium 185/0). C2 sửa HẸP: chữ bắt nguồn từ địa chỉ sổ (kể cả đã sửa chữ / Phường) mà bấm lấy vị trí → VẪN hỏi; [Giao tới chỗ tôi đang đứng] xoá chữ / Phường /
   ghi chú; khách tự gõ (không từ sổ) → như cũ, Phường khách chọn vẫn gửi. Phiếu sửa bằng commit PHIEU riêng (bỏ A5 mở rộng).
2. Cờ `boPhuong` (sổ địa chỉ › [Đúng…]): chỉ ép `phuong: null` khi ô không có Phường; khách tự chọn Phường mới / "Bỏ vị trí" → bỏ cờ (ca thử: [Đúng] → Bỏ vị trí → gõ + chọn
   "Khương Đình" → PUT `phuong: "Phường Khương Đình"`).
3. DIA_CHI_KHONG_CO → xoá chữ / Phường / ghi chú / vị trí của địa chỉ đã mất (ca thử thân báo phí "<mã>, 5 Tràng Tiền, Hà Nội").
4. C1: thêm `!hoiDY` (màn đồng ý bật giữa chừng — KH-DONG-Y-2 — bảng quà cũng không đè).
5. Phiếu A2 ghi đúng thân PUT của [Không…]; doi_chieu_demo bỏ chỗ dẫn "Q1".
## Soát độc lập vòng 1 (chat App KH, 11.12 ~22:15) — KHÔNG ĐẠT (3/4) → đã sửa
1. Sổ địa chỉ › Sửa › [Đúng — lấy vị trí chỗ tôi đang đứng…] → Lưu không xoá phường cũ ở POS (cũ / mới cùng null → PUT không có khoá `phuong`) → POS ghép "<mã mới>, <chữ mới>, <phường cũ>".
   Sửa: quy tắc thân PUT chuyển vào `src/soDiaChi.js` (`oSuaTuSo`, `thanSuaDiaChi`); chọn [Đúng…] đặt cờ `boPhuong` → PUT gửi `phuong: null` khi địa chỉ gốc có phường (kể cả phường ngoài
   126 phường, phường kèm vị trí). Kèm: bản cũ so với địa chỉ gốc không có `ma` (thiếu vị trí) — nay so đúng, "Bỏ vị trí" gửi `ma_vi_tri: null`.
2. Thanh toán: sửa chữ "Nhà" → lấy vị trí (không hỏi) → báo phí vẫn gửi Phường ẩn. Sửa: `diaChiBaoPhi` (src/diaChiGiao.js) — có vị trí thì không gửi Phường / tên phường cũ (cùng luật
   `thanDiaChi`); bài cũ thu_KHMUA3 đổi theo luật này (B3 / C3 / B5).
3. POS trả DIA_CHI_KHONG_CO → bỏ cả `soChu` (không hỏi về địa chỉ đã mất).
4. Sổ quyết định: phần Hồ sơ ghi "chat App KH chọn 22:15, chủ quán có thể đổi"; bỏ Q1 khỏi phiếu.
5. Bài không trình duyệt thử thẳng `dongSeMat` (esbuild gói tạm), `diaChiBaoPhi`, `thanSuaDiaChi`; Chromium kiểm thân PUT + thân báo phí.
## Kiểm (máy làm việc)
- Sau vòng sửa 4 (Chromium): thu_KHSUATHU1 71/0 · KHSODIACHI 87/0.
- Sau soát vòng 2 (Chromium): thu_KHSUATHU1 63/0 · KHMUA3 (bản main) 185/0 · KHSODIACHI 87/0 · KHMUA2 214/0 · KHVI2 100/0 · KHDONGY2 98/0.
- Chromium (NODE_PATH=$(npm root -g)), sau soát vòng 1: thu_KHSUATHU1 57/0 · KHVI2 100/0 · KHIOSWEB2 337/0 · KHMUA3 185/0 · KHSODIACHI 87/0 · KHMUA2 214/0 · KHMUA4 58/0 · KHGIAO2 96/0 · KHTOPPING1 158/0.
- Lần đầu (trước soát): thu_KHSUATHU1 46/0 · KHVI2 100/0 · KHIOSWEB2 337/0.
- Bài liên quan trực tiếp (Chromium, chạy từng bài): KHSODIACHI 87/0 · KHMUA3 185/0 · KHMUA4 58/0 · KHGIAOTK1 30/0 · KHDONGY2 98/0 · KHDKGD 114/0 · KHMENUHL 44/0 · KHMENUHL2 47/0 ·
  KHTHONGBAO 85/0 · KHUI2 78/0 · KHIOSWEB5 360/1 (ca "A1 … thongbao" đỏ SẴN trên gốc 4355809 — Phát hiện trong phiếu).
## Thử tay (chủ quán, điện thoại)
1. Thanh toán › Giao tận nơi (địa chỉ mặc định chọn sẵn) → bấm "Lấy địa chỉ giao hàng bằng vị trí của tôi" → hỏi "Bạn đang ở chỗ khác "Nhà"?": thử [Vẫn giao tới "Nhà"] (giữ nguyên)
   rồi bấm lại → [Giao tới chỗ tôi đang đứng]: ô số nhà / đường + ghi chú trống, gõ số nhà nơi đang đứng → Tính phí → "Ahamove hiểu là…" đúng chỗ đang đứng.
2. Khách cũ có Quà chào mừng (sau 19:30 T7 khi bật bản chính sách mới): mở App → chỉ thấy màn "Cập nhật điều khoản" → Đồng ý → bảng "Bạn được tặng Quà chào mừng" mới hiện.
3. Tài khoản › Xoá tài khoản (khách có quà): một dòng "Số dư ví: … (trong đó Quà chào mừng: …)"; không bấm xoá.
## Cổng
- Sau vòng sửa 4 (mốc 2b21d87, HEAD de726cf): `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du` 149 đạt · 0 hỏng · `cong.js chay` ✓ CỔNG CHẠY ĐẠT (miễn A11: thu_KHIOSWEB2)
  · `cong.js tinh` ✓ (ghi ở commit này).
- Sau soát vòng 2 (mốc 078727b, HEAD 1d5e13e): `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du` 148 đạt · 0 hỏng · `cong.js chay` ✓ CỔNG CHẠY ĐẠT
  (miễn A11: thu_KHIOSWEB2) · `cong.js tinh` ✓ (ghi ở commit này).
- Lịch sử nhánh gộp lại (chưa push): PHIEU + một commit code / hồ sơ + commit ghi kiểm — để cổng tĩnh A7 xanh (vòng 1 từng sửa phiếu ngoài commit PHIEU, commit PHIEU vòng 2 lỡ
  kèm thu_KHMUA3). Bản trước khi gộp giữ ở nhánh máy `luu/KH-SUA-THU-1-truoc-gop` (cùng nội dung code; xoá được sau khi gộp).
- Sau soát vòng 1 + rebase lên f5970b0: `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 147 đạt · 0 hỏng.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . f5970b0 HEAD viec/KH-SUA-THU-1`: ✓ CỔNG CHẠY ĐẠT (miễn A11: thu_KHIOSWEB2 — bản gốc xanh trên code PR).
- Lần đầu (mốc 4355809): --day-du 144/0; cổng ĐẠT (miễn A11: thu_KHIOSWEB2).

HEAD ĐÃ KIỂM: de726cf
