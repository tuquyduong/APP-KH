# KH-MUA-3 — kế hoạch (máy, 02.12.2026)

Phiếu không chờ duyệt → làm thẳng. Không đụng tiền / bảo mật (không dot_bien.py — chỉ `src/`; đột biến tay `dot_bien_tay.js` theo G3).

## Phần và phương án

| Phần | A (chọn) | B (bỏ) | Rủi ro |
|---|---|---|---|
| Dữ liệu 126 phường | `src/duLieu/phuongHaNoi.js` sinh bằng script từ JSON, một mục / dòng, + `TEN_LOAI`, `TINH` (chữ dữ liệu cố định của dạng (a)) — ~135 dòng | nạp `.json` qua import attributes (tệp .json ngoài Phạm vi) | K10 đếm chữ có dấu trong tệp mới → ghi số nợ cho tệp dữ liệu (như `tracNghiem.js` 62) — xem Câu hỏi 1 |
| Hàm địa chỉ | `src/diaChiGiao.js` thuần ~120 dòng: boDau, timPhuong, tenCuBiChia, ghepDiaChi, coSoNha, tachDiaChi, nhanChip, docToaDo, lechXa, duongBanDo, dinhVi | rải trong KhoiGiao | — |
| Plus Code | `src/plusCode.js` ~25 dòng, số nguyên theo đặc tả OLC (chỉ mã đôi 10 ký tự) | thư viện `open-location-code` (cấm) | sai làm tròn ở mép ô → ca chính thức của OLC |
| Vị trí | `src/viTri.js` ~35 dòng, chốt 16 s riêng, không bao giờ ném | gọi thẳng trong KhoiGiao | iPhone đổi riêng hàm này (WEB-1) |
| Khối Giao đến | `KhoiGiao.jsx`: thêm trạng thái định vị + ô Phường (combobox nhỏ trong cùng tệp) ~+120 | combobox tệp riêng (thêm tệp ngoài Phạm vi) | tệp ~300 dòng — dưới 500 |
| CSS | `giao_hang.css` +~40 dòng chép từ `mau.html` (đổi tên lớp sang `gh-`, min-height ≥ 44) | — | K9 màu: chỉ màu demo |
| Chữ | `nd/giaoHang.js` +~25 mục; ĐỔI CHỮ `gh.diaChi`, `gh.diaChi.goiY`, `gh.chiTiet`, `gh.diaChi.ngan` (giữ khoá — bài cũ thu_KHMUA2 E1 đòi khoá còn) | gỡ khoá (bản gốc thu_KHMUA2 đỏ trên code PR — cổng A11 HOC-1 d) | — |
| v26 | chép hợp đồng; `canTuPos`: `co_pin` co:true; bao-phi thêm trường `toa_do` | — | — |
| E2 | đồng hồ chờ lượt: về 0 → `datChoDen(0)` trong nhịp 1 giây | — | — |
| E3 | `dungDatDon`: trạng thái giao lạ → đếm ≤ 30 lần rồi dừng nhịp | — | — |

**Lệch phiếu có lý do (D2):** `docToaDo` đặt ở `src/diaChiGiao.js` (cùng mọi hàm toạ độ), KHÔNG ở `giaoHang.js`; `KhoiGiao.jsx` không chứa chữ `toa_do` / `lat` / `lng`.
Lý do: ca thuần "Cấm" của `thu_KHMUA2.js` (bản ở mốc) quét `giaoHang.js`, `KhoiGiao.jsx`, `ThanhToan.jsx`, `TheoDoiDon.jsx`, `api.js`, `datDon.js` tìm `toa_do|\blat\b|\blng\b`;
cổng chạy BẢN GỐC bài này trên code PR và đòi XANH (G2 "ca THUẦN cũ phải xanh nguyên văn"). Một chỗ cho toạ độ cũng gọn hơn. `docBaoPhi` giữ nguyên.

## Ca thử ↔ nghiệm thu (thu_KHMUA3.js; T = thuần, B = Chromium 360 · 390 · 430)
- A1 T sha256 JSON + 126 / 51 p / 75 x / 526 tên cũ / 198 bị chia + PHUONG_HN === JSON.
- A2 T boDau; timPhuong "kim ma" (3, khop cu, câu "gồm một phần…"), "thanh liet" (Thanh Liệt đầu, rồi Định Công, Hoàng Liệt), "phuc tho", có / không dấu, "p. kim mã", "phường kim mã", q < 2 → [], ≤ 8; "phuong liet" → Phương Liệt (không cắt nhầm chữ "Phương"); tên cũ không chia → "gồm phường … cũ".
- A3 T tenCuBiChia("kim ma") → Kim Mã / 3 / phường; "phuc tho" → null. B dòng vàng đầu danh sách, không chọn được.
- B1 B thứ tự khối; ô đường maxLength 120 + autocomplete address-line1; combobox role / aria; ↓ ↑ Enter Esc; chạm ngoài đóng.
- B2 B gõ rồi rời ô không chọn → về giá trị cũ; nút xoá ≥ 44px; xoá chữ → bỏ chọn.
- B3 T ghepDiaChi (có / không phường / mã, dấu phẩy thừa, tên dài nhất ≤ 200). B thân POST đúng dạng (a); đường < 3 ký tự → lỗi ô, không gọi POS.
- B4 B phường trống vẫn tính phí.
- B5 T 6 ca coSoNha + vài ca thêm. B lần 1 không gọi POS + câu + viền; lần 2 gọi; sửa ô → nhắc lại.
- B6 T tachDiaChi (có / không mã, có / không "Phường", chuỗi cũ, cắt 120). B hồ sơ điền ô; chip không hiện mã, chip có mã → "Đã định vị" không hỏi GPS; khoá kh_dia_chi_giao giữ nguyên chữ ký (ca cũ thu_KHMUA2 A5 xanh).
- C1 T 2 ca phiếu + 3 ca chính thức OLC + số sai → ''; MA_PLUS_CUOI.
- C2 T giả navigator.geolocation: được · 150 m → XA · mã 1/2/3 · im lặng 16 s → HET_GIO · không geolocation · không bảo mật.
- C3 B GPS được → mã cuối thân, ô xanh; từ chối → câu TU_CHOI, không tự hỏi lại; không localStorage toạ độ.
- C4 B "Cách quán X km"; "Bỏ vị trí" → thân lần sau không mã; liên kết bản đồ ngay sau định vị (gps) rồi theo toa_do.
- C5 B toa_do lệch 500 m → bỏ mã + báo phí + câu lỗi. T lechXa.
- D1 T canTuPos (co_pin co:true, bao-phi toa_do); hợp đồng v26 khớp bản chép. Sửa ca cũ thu_KHKHOP1 / thu_KHMK1 (đỏ trên gốc).
- D2 T docToaDo (đủ, thiếu, chuỗi, ngoài khung VN) + docBaoPhi nguyên.
- D3 T duongBanDo. B "Xem chỗ ghim" hiện / ẩn theo toa_do, theo báo phí mới; đã định vị → không lặp ở hộp phí.
- E1 ghi trang_thai. E2 B (đồng hồ giả của Playwright) đếm về 0 → nút "Tính phí giao". E3 T (đọc nguồn) + B đồng hồ giả: lạ → dừng sau 30 lần; biết → vẫn hỏi.
- F T mọi khoá mới có trong danh mục, sửa được; khoá cũ đổi chữ; kiemDanhMuc sạch. B khối có data-nd.
- G3 đột biến tay ≥ 10 (danh sách phiếu). G4 ảnh 4 trạng thái. G5 npm test, --day-du, cổng.

## Đường song song cần canh
- Báo phí đến muộn sau khi khách bấm GPS / Bỏ vị trí / sửa ô → `luot` bỏ (đã có).
- Lấy vị trí xong khi đang tính phí → bỏ báo phí cũ.
- Chip có mã rồi bấm GPS → mã mới thay mã chip.

## Không chặn oan (K5)
- Không định vị, phường trống, không số nhà (bấm lần 2) → vẫn tính phí và đặt được.
- Trình duyệt không vị trí (Zalo) → câu lỗi, nhập chữ vẫn đặt được.
- Địa chỉ hồ sơ / chip kiểu cũ (một dòng) → cả chuỗi vào ô đường, tính phí được.
