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
| `KhoiTheChat.jsx` — Đặc điểm thường gặp, Gợi ý chăm sóc; `moTaKetQua` (tên thể, kết luận tổng thể, điểm), `GhiChu` (xung đột, nhiều thể, **lời nhắc an toàn**) | MÔ TẢ thể chất / an toàn, không phải gợi ý món | GIỮ — phiếu: "kết quả (mô tả thể chất, lời nhắc an toàn) vẫn xem được đầy đủ dù chọn gì" |
| `components/OTracNghiem.jsx` (Trang chủ), `pages/TaiKhoan.jsx` dòng "Thể trạng của tôi", `pages/TracNghiem.jsx` thẻ "Kết quả đã lưu" | hiện TÊN thể đã lưu + lối mở kết quả | GIỮ — là lối xem kết quả, không gợi ý món |
| `pages/KeHoach.jsx` (`coKetQuaTn`) | chỉ hỏi "đã có kết quả chưa" để hiện lời mời làm khảo sát | GIỮ — không gợi ý |
| `pages/KeHoach.jsx` / `pages/TienIch.jsx` (`TU_KHOA_MON`, `ghepMon`) | món theo TIẾT KHÍ / MÙA (lịch), không theo thể chất khách | GIỮ — không đọc kết quả trắc nghiệm |
| `pages/Menu.jsx`, `menuLoc.js`, `pages/TrangChu.jsx` | KHÔNG có khối gợi ý theo thể chất (bài thu_KHTN1 khoá bằng grep: không `goiYMon` / `ketLuan`) | không có gì để chặn — xem Phát hiện 1 |

## Chỗ vá → đột biến (`node viec/KH-TN-1/dot_bien_tay.js [--trinh-duyet]`, đối chứng xanh 52 ca; 20 đột biến, MỌI cái ĐỎ)
| Chỗ vá | Đột biến (tên) |
|---|---|
| `tracNghiemLuu.hienGoiYTheChat` chỉ `tren80` | VS-GOI-Y-HIEN-KHI-DUOI80 · VS-GOI-Y-HIEN-KHI-CHUA-TRA-LOI |
| màn kết quả: lưới món / Nên chọn bọc `coGoiY` | VS-LUOI-MON-LUON-HIEN · BV-NEN-CHON-LUON-HIEN |
| `KhoiTheChat` cờ `goiY` | BV-THUC-UONG-GOI-Y-LUON-HIEN · BV-CAU-MUC-NHE-LUON-HIEN |
| lời nhắc an toàn không phụ thuộc câu trả lời | VS-AN-CA-LOI-NHAC-AN-TOAN-KHI-DUOI80 |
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
- A5 — 7 mục danh mục trong `src/noiDung/nd/tienIch.js` (`man: 'Trắc nghiệm'`, nhóm đã gắn `manNhom.js` cho 3 tuyến trắc nghiệm nên `manNhom.js` KHÔNG đổi): `tnk.phuHopHoi`, `tnk.phuHopPhu`, `tnk.phuHopTren`, `tnk.phuHopDuoi`, `tnk.phuHopDaChon`, `tnk.phuHopDoi`, `hien.tnk.phuHop` (công tắc ẩn / hiện khối; ẩn → không bao giờ hiện gợi ý — mặc định an toàn). Mọi mục gắn `ndDau` / `<Chu>`. Mục mới tới được ở /admin: Đi tới màn → Chữ của màn này / Tìm chữ. K10 (chữ cứng) không tăng.
- A6 — `src/api.js` KHÔNG đổi; ba tệp + `KhoiTheChat` không `fetch` / `sendBeacon` / `XMLHttpRequest` / `api.js` (bài thử grep); Chromium: không yêu cầu mạng nào mang `phuHop` / `tren80` / `duoi80`.
- K2 đột biến — 20 đột biến, mỗi cái ĐỎ, đối chứng XANH (bảng trên).
- K4 thử tay: xem `## Thử tay` dưới.

## Phát hiện (ngoài Phạm vi, không sửa)
1. **Menu và Trang chủ của App chưa có khối "gợi ý theo thể chất"** (demo có `homeQuiz` — `thiet_ke/app_kh_demo.html` `renderHome`; App chưa làm). Phiếu viết điều kiện "nếu Menu đang có". Vì vậy K1 / K3 phần "Menu có / không có gợi ý" KHÔNG thể thử trên Menu; đã thử đúng chỗ App đang gợi ý (màn kết quả). Khi có việc làm khối `homeQuiz` / gợi ý ở Menu: dùng `hienGoiYTheChat(luu.phuHop)` ở `src/tracNghiemLuu.js` (một chỗ quyết định) — đã sẵn cho việc đó.
2. **Mở thẳng / tải lại `/tracnghiem/ketqua` bị chuyển về `/tracnghiem`** (khi chưa biết khách là ai: `App.jsx:117` `tn.hien = null` cho tới khi `daBiet`; trang kết quả `return null` → quay về). CLAUDE.md §5 đòi "mở thẳng, tải lại … đều đúng". Bài thử đi qua Trang chủ → "Xem kết quả" để tránh. Ngoài Phạm vi (App.jsx).
3. Mục `tnk.*` cũ nằm ở `src/noiDung/nd/taiKhoan.js` (ngoài Phạm vi của phiếu này); 7 mục mới đặt ở `tienIch.js` theo Phạm vi, cùng `man: 'Trắc nghiệm'` nên hiện chung nhóm ở /admin. Có thể gom về một tệp ở việc dọn sau.

## Câu hỏi
Không có câu hỏi chặn việc. (Phát hiện 1 là chỗ phiếu giả định có Menu theo thể chất; máy làm theo vế điều kiện của phiếu.)
