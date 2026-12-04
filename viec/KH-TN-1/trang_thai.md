# KH-TN-1 — trạng thái

## Bước 1 (đối chiếu bản chụp)
- HEAD = FETCH_HEAD = dbafb0e (không kéo, đã đồng bộ), nhánh `viec/KH-TN-1`.
```
dbafb0e PHIEU: KH-TN-1
d6b7c18 TIEN-DO: mo KH-DOI-2, KH-VI-2 (Opus), KH-TN-1, KH-NGHI-1, KH-HOSO-1 (Sonnet) - lo 1 theo trang duyet mot lan 03.12; so v85; quyet dinh 03-04.12 (chat tu gop, hop dong v32, cai App, ngay sinh)
444650d HOP-DONG: chep hop dong POS v32 (v27-v32) + cau noi iOS khoa Always (ITMS-90683); bai thu_KHMUA3 D1 nhan ban moi nhat
```
- Kế hoạch: bước 3 không nhờ agent phụ soát riêng (việc thường, không tiền / bảo mật, ~60 dòng); soát độc lập làm ở bước 8 (`/ra-soat`).

## A3 — mọi chỗ App dùng thể chất khách (grep `klLuu|goiYMon|ketLuan|picks|TU_KHOA_MON|THE_CHAT` trong `src/`)
| Chỗ | Việc nó làm | Xử lý |
|---|---|---|
| `pages/TracNghiemKetQua.jsx` — lưới "Thức uống gợi ý tại quán" (`goiYMon().mon`) | gợi ý món theo thể | CHẶN: chỉ khi `hienGoiYTheChat(phuHop)` |
| cùng tệp — thẻ "Nên chọn / Nên hạn chế" + lưu ý (`luuYAnToan` / `luuYThuong`) | gợi ý theo thể | CHẶN: cùng điều kiện |
| `components/KhoiTheChat.jsx` — "Thức uống gợi ý:" (`g.tea`) và câu "Mức này còn nhẹ… thức uống X" | thức uống theo thể | CHẶN qua cờ `goiY` |
| `KhoiTheChat.jsx` — khối "Gợi ý chăm sóc" (`g.care`: nếp sinh hoạt, có câu nhắc món ăn) | CHƯA chặn — phiếu định nghĩa mục "Gợi ý theo thể chất" là MÓN / thức uống gợi ý; `care` là lời khuyên nếp sống thuộc mô tả thể chất | GIỮ tạm — xem `## Câu hỏi` 1 (chủ quán quyết) |
| `KhoiTheChat.jsx` — Đặc điểm thường gặp; `moTaKetQua` (tên thể, kết luận tổng thể, điểm), `GhiChu` (xung đột, nhiều thể, **lời nhắc an toàn**) | MÔ TẢ thể chất / an toàn, không phải gợi ý món | GIỮ — phiếu: "kết quả (mô tả thể chất, lời nhắc an toàn) vẫn xem được đầy đủ dù chọn gì" |
| `components/OTracNghiem.jsx` (Trang chủ), `pages/TaiKhoan.jsx` dòng "Thể trạng của tôi", `pages/TracNghiem.jsx` thẻ "Kết quả đã lưu" | hiện TÊN thể đã lưu + lối mở kết quả | GIỮ — là lối xem kết quả, không gợi ý món |
| `pages/KeHoach.jsx` (`coKetQuaTn`) | chỉ hỏi "đã có kết quả chưa" để hiện lời mời làm khảo sát | GIỮ — không gợi ý |
| `pages/KeHoach.jsx` / `pages/TienIch.jsx` (`TU_KHOA_MON`, `ghepMon`) | món theo TIẾT KHÍ / MÙA (lịch), không theo thể chất khách | GIỮ — không đọc kết quả trắc nghiệm |
| `pages/Menu.jsx`, `menuLoc.js`, `pages/TrangChu.jsx` | KHÔNG có khối gợi ý theo thể chất (bài thu_KHTN1 khoá bằng grep: không `goiYMon` / `ketLuan`) | không có gì để chặn — xem Phát hiện 1 |

## Chỗ vá → đột biến (`node viec/KH-TN-1/dot_bien_tay.js [--trinh-duyet]`, đối chứng xanh 55 ca; 23 đột biến, MỌI cái ĐỎ — chạy lại sau soát vòng 1)
| Chỗ vá | Đột biến (tên) |
|---|---|
| `tracNghiemLuu.hienGoiYTheChat` chỉ `tren80` | VS-GOI-Y-HIEN-KHI-DUOI80 · VS-GOI-Y-HIEN-KHI-CHUA-TRA-LOI |
| màn kết quả: lưới món / Nên chọn bọc `coGoiY` | VS-LUOI-MON-LUON-HIEN · BV-NEN-CHON-LUON-HIEN |
| `KhoiTheChat` cờ `goiY` | BV-THUC-UONG-GOI-Y-LUON-HIEN · BV-CAU-MUC-NHE-LUON-HIEN |
| lời nhắc an toàn không phụ thuộc câu trả lời | VS-AN-CA-LOI-NHAC-AN-TOAN-KHI-DUOI80 |
| công tắc /admin tắt khối hỏi → không gợi ý | VS-CONG-TAT-KHONG-CHAN-GOI-Y |
| `luuLai` / `hien` đưa `phuHop` vào state (mở lại bản lưu trong cùng phiên) | VS-LUU-LAI-STATE-PHUHOP-NULL · VS-HIEN-TU-BAN-LUU-ROI-PHUHOP |
| `ghiKetQua` / `docKetQua` chỉ 2 giá trị | VS-GHI-NHAN-GIA-TRI-LA · VS-DOC-NHAN-GIA-TRI-LA |
| `xoaKetQua` xoá cả `phuHop` (một khoá) | BV-KHONG-XOA-PHUHOP-KHI-XOA-KET-QUA |
| `luuLai` / `rutGon` mang `phuHop` | BV-LUU-LAI-ROI-PHUHOP · BV-RUT-GON-ROI-PHUHOP |
| `datPhuHop` ghi NGAY khi đã lưu | BV-KHONG-GHI-NGAY-KHI-DA-LUU · BV-CHUA-GHI-KHI-CHON-SAU-KHI-LUU-O-CHROMIUM |
| làm lại → kết quả mới không mang `phuHop` cũ | VS-LAM-LAI-GIU-PHUHOP-CU |
| không gửi mạng | VS-GUI-MANG-PHUHOP · VS-GUI-MANG-PHUHOP-O-MAN |
| danh mục /admin | BV-BO-MUC-CONG-TAC-HIEN · VS-MUC-PHU-HOP-SAI-NHOM-MAN |
| nút "Đổi" mở lại hai nút | VS-DOI-KHONG-MO-LAI-NUT |

## Nghiệm thu từng mục (bằng chứng)
- A1 — `thu_KHTN1` Phần 1 (ghi / đọc hai giá trị; giá trị lạ, số, null, rỗng, mảng, đối tượng → không ghi / đọc null; bản cũ không trường đọc được; sửa tay → null; kho chặn → false) — 52 ca không trình duyệt đạt.
- A2 — Phần 1b (kết xuất: câu hỏi + 2 nút; "Bạn đã chọn: Trên / Dưới 80% · Đổi"; chưa lưu vẫn chọn được) + Chromium (bấm → ghi NGAY vào `kh_tracnghiem`; chưa lưu → giữ trong bộ nhớ, ghi lúc "Đồng ý lưu"); ảnh `so_anh/1_chua_tra_loi.png`, `2_duoi_80.png`, `3_tren_80.png`, `3b_tren_80_goi_y.png` (390×844). Vị trí khối: SAU khối thể chính / phụ, NGAY TRƯỚC phần gợi ý (khách đọc mô tả → được hỏi → gợi ý hiện bên dưới) — chủ quán xem ảnh, muốn đổi chỗ thì nói.
- A3 — bảng grep trên; Phần 1b + Chromium (Dưới 80% / chưa trả lời không gợi ý; Trên 80% có; mô tả + lời nhắc an toàn luôn còn).
- A4 — `luuMay.js` KHÔNG đổi (`KHOA_TRAC_NGHIEM` đã trong `KHOA_DU_LIEU`); Chromium: "Xoá kết quả" và "Đăng xuất" → `kh_tracnghiem` mất (kèm `phuHop`).
- A5 — 7 mục danh mục trong `src/noiDung/nd/tienIch.js` (`man: 'Trắc nghiệm'`, nhóm đã gắn `manNhom.js` cho 3 tuyến trắc nghiệm nên `manNhom.js` KHÔNG đổi): `tnk.phuHopHoi`, `tnk.phuHopPhu`, `tnk.phuHopTren`, `tnk.phuHopDuoi`, `tnk.phuHopDaChon`, `tnk.phuHopDoi`, `hien.tnk.phuHop` (công tắc ẩn / hiện khối; ẩn → khối hỏi ẩn VÀ không bao giờ hiện gợi ý, kể cả khách đã lưu Trên 80% — `TracNghiemKetQua.jsx` `coGoiY = ndHien('hien.tnk.phuHop') && …`; ca thử ở `thu_KHTN1` Phần 1b; lỗi này do soát vòng 1 bắt, đã vá). Mọi mục gắn `ndDau` / `<Chu>`. Mục mới tới được ở /admin: Đi tới màn → Chữ của màn này / Tìm chữ. K10 (chữ cứng) không tăng.
- A6 — `src/api.js` KHÔNG đổi; ba tệp + `KhoiTheChat` không `fetch` / `sendBeacon` / `XMLHttpRequest` / `api.js` (bài thử grep); Chromium: không yêu cầu mạng nào mang `phuHop` / `tren80` / `duoi80`.
- K2 đột biến — 23 đột biến, mỗi cái ĐỎ, đối chứng XANH (bảng trên).
- K1 — `cong_cu/thu_KHTN1.js`: 55 ca không trình duyệt (`SỐ CA`), 74 ca có Chromium; đỏ trên gốc (`bang_chung_do.txt`: 12 đạt · 43 hỏng). Phần Menu của K1 / K3: không có khối ở Menu (Phát hiện 1) → thử ở màn kết quả.
- K3 — ảnh 390×844 trong `viec/KH-TN-1/so_anh/` (`1_chua_tra_loi`, `2_duoi_80`, `3_tren_80`, `3b_tren_80_goi_y`); ảnh Menu: không có (xem trên). Cổng / `npm test` / `--day-du`: ghi ở cuối file.
- K4 thử tay: xem `## Thử tay` dưới.

## Thử tay (K4 — 2 thao tác trên điện thoại)
1. Đăng nhập → Trang chủ › ô Trắc nghiệm › làm bài tới kết quả → ở câu "Bạn cảm thấy kết quả phù hợp với bạn bao nhiêu %?" bấm **Dưới 80%** → kết quả KHÔNG còn "Thức uống gợi ý tại quán", "Nên chọn / Nên hạn chế", "Thức uống gợi ý:"; mô tả thể chất và điểm vẫn còn. (Lời nhắc an toàn, nếu có chọn tình trạng đặc biệt, vẫn hiện.)
2. Bấm **Làm lại trắc nghiệm** → làm xong, kết quả mới HỎI LẠI (không gợi ý) → bấm **Trên 80%** → gợi ý hiện. Bấm "Đổi" để đổi câu trả lời bất cứ lúc nào. (Máy chưa thử trên điện thoại thật — chỉ Chromium 390×844.)

## Bài thử cũ sửa (xin chủ quán thêm mục `## Bài thử cũ sửa` vào phiếu — gốc vẫn xanh với phần sửa)
- `cong_cu/thu_KHUI5a.js` — `hienTu()` thêm `phuHop: 'tren80'` mặc định (bài này soi PHẦN GỢI Ý của màn kết quả, mà gợi ý nay chỉ hiện khi Trên 80%); regex hook `rutGon(moi.kl, moi.ngay)` → `rutGon(moi.kl, moi.ngay, moi.phuHop)`. Trên code vá, CHƯA sửa bài: 330 đạt · 27 hỏng; sau sửa: 357 · 0. Trên gốc: bài mới sửa đỏ ở ca regex hook (gốc chưa có `moi.phuHop`), các ca gợi ý vẫn xanh.
- `cong_cu/thu_KHUI5f.js` — ca F4 "không mục thừa" cho phép khoá `tnk.*` / `hien.tnk.*` của nhóm Trắc nghiệm trong `tienIch.js` (Phạm vi phiếu chỉ cho đặt mục mới ở `tienIch.js`, không cho `taiKhoan.js`). Trên code vá, chưa sửa bài: 174 đạt · 1 hỏng; sau sửa: 84 đạt · 0 hỏng (KHONG_TRINH_DUYET=1). Trên gốc bài sửa vẫn xanh (đây là ca A11).

## Phát hiện (ngoài Phạm vi, không sửa)
1. **Menu và Trang chủ của App chưa có khối "gợi ý theo thể chất"** (demo có `homeQuiz` — `thiet_ke/app_kh_demo.html` `renderHome`; App chưa làm). Phiếu viết điều kiện "nếu Menu đang có". Vì vậy K1 / K3 phần "Menu có / không có gợi ý" KHÔNG thể thử trên Menu; đã thử đúng chỗ App đang gợi ý (màn kết quả). Khi có việc làm khối `homeQuiz` / gợi ý ở Menu: dùng `hienGoiYTheChat(luu.phuHop)` ở `src/tracNghiemLuu.js` (một chỗ quyết định) — đã sẵn cho việc đó.
2. **Mở thẳng / tải lại `/tracnghiem/ketqua` bị chuyển về `/tracnghiem`** (khi chưa biết khách là ai: `App.jsx:117` `tn.hien = null` cho tới khi `daBiet`; trang kết quả `return null` → quay về). CLAUDE.md §5 đòi "mở thẳng, tải lại … đều đúng". Bài thử đi qua Trang chủ → "Xem kết quả" để tránh. Ngoài Phạm vi (App.jsx).
3. Mục `tnk.*` cũ nằm ở `src/noiDung/nd/taiKhoan.js` (ngoài Phạm vi của phiếu này); 7 mục mới đặt ở `tienIch.js` theo Phạm vi, cùng `man: 'Trắc nghiệm'` nên hiện chung nhóm ở /admin. Có thể gom về một tệp ở việc dọn sau.

## Câu hỏi
1. **"Gợi ý chăm sóc" (`g.care`) trong khối thể có thuộc "Gợi ý theo thể chất" không?** Hiện còn hiện cả khi chưa trả lời / Dưới 80% (ảnh `so_anh/1_chua_tra_loi.png`). Nội dung là lời khuyên nếp sống, có câu nhắc món ăn (vd thể Khí hư: "Ăn các món dễ tiêu, ấm bụng: gạo, kê, khoai, táo đỏ, nấm hương, thịt gà"). Phiếu định nghĩa mục là "món gợi ý theo thể chính / phụ, đúng như hiện có ở kết quả" và dặn mô tả thể chất vẫn xem được dù chọn gì → máy GIỮ. Nếu chủ quán muốn ẩn cả "Gợi ý chăm sóc" khi chưa Trên 80%: sửa một điều kiện `goiY &&` ở `KhoiTheChat.jsx` + đổi ca thử; không cần việc mới lớn.
2. **Xin thêm mục `## Bài thử cũ sửa` vào phiếu** (cổng A11): `cong_cu/thu_KHUI5a.js` và `cong_cu/thu_KHUI5f.js` bị sửa theo (xem mục trên); cả hai nằm trong Phạm vi (`cong_cu/thu_*.js`).
(Phát hiện 1 là chỗ phiếu giả định có Menu theo thể chất; máy làm theo vế điều kiện của phiếu — không chặn việc.)

## Soát độc lập — vòng 1 (agent độc lập; báo cáo chép nguyên ý, rút gọn câu chữ)
KHÔNG ĐẠT. Lỗi tìm được: (1) `thu_KHUI5a` đỏ 27 ca, bài cũ không sửa theo; (2) "Gợi ý chăm sóc" vẫn hiện khi chưa Trên 80% (máy tự quyết, chưa ghi Câu hỏi); (3) công tắc `hien.tnk.phuHop` tắt không chặn gợi ý, trong khi chữ nói ngược; (4) `## Thử tay` thiếu; ảnh 3 và 3b trùng md5. Nghi ngờ: đột biến `phuHop: null` ở `luuLai` có thể lọt (Chromium không mở lại bản lưu trong phiên); `datPhuHop` ghi `{...luu, phuHop}` khác dạng `rutGon` (vô hại, `docKetQua` tính lại); "Đổi" không có đường huỷ; nút ở Chế độ sửa chưa khoá (chưa có /admin).
Đã xử lý: (1) sửa `thu_KHUI5a` + `thu_KHUI5f` (F4 báo mục thừa do chính việc này — soát chưa thấy, `npm test` bắt); (2) ghi `## Câu hỏi` 1, giữ nguyên; (3) vá `coGoiY` đọc `ndHien`, thêm 2 ca; (4) thêm `## Thử tay`, ảnh 3 / 3b khác nhau; nghi ngờ: thêm ca Chromium "lưu xong → Trang chủ → Xem kết quả trong phiên" + 2 đột biến (VS-LUU-LAI-STATE-PHUHOP-NULL, VS-HIEN-TU-BAN-LUU-ROI-PHUHOP) — cả hai bị bắt. Không sửa: "Đổi" không có đường huỷ (UX nhỏ, ngoài nghiệm thu); `datPhuHop` / `rutGon` hai dạng bản lưu (vô hại); khoá nút ở Chế độ sửa (việc KH-ADMIN-1 chưa làm; khi có, chặn bằng `dangCheDoSua()`).
Nghiệm thu theo soát: 7/10 → sau xử lý: A1–A6, K1, K2 có bằng chứng; K3 (cổng, `npm test`) và K4 (thử tay trên điện thoại thật) chờ chạy cuối / chủ quán.
