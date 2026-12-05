# KH-NHAC-2 — đối chiếu demo (CLAUDE.md §5)

Khối "Tiếng nhắc" KHÔNG có trong `thiet_ke/app_kh_demo.html` (demo không có ghi âm). Nguồn là quyết định chủ quán 03.12 (phiếu `## Quyết định` mục 1–8) → không có ảnh demo để so; dựng hoàn toàn từ lớp / biến / màu SẴN CÓ của khung "Hẹn giờ nhắc" (bảng việc của ngày, KH-UI-5c).

## Bảng việc của ngày › khung "Hẹn giờ nhắc"
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| Chip nhắc (`.filter-pill` trong `.bn-chips`) | giữ nguyên | không đổi |
| (không có) Khối "Tiếng nhắc" | thêm dưới chip nhắc, chỉ khi việc đã chọn nhắc: tiêu đề `h4` (kiểu `.bn-muc h4`), chip "Chuông của App" + chip từng tiếng (`.filter-pill`), nút "Ghi âm tiếng mới" (`.bn-phu`), nút Dừng / Lưu tiếng (`.bn-xong`), ô tên (kiểu `.bn-o input`), 2 dòng chữ nhỏ (`small`, `--muted`) | khác demo vì: chức năng mới theo quyết định chủ quán 03.12 (ngoài (a)–(e) của §5, ghi rõ ở đây, nguồn là phiếu). Không màu / phông / cỡ chữ mới: dùng `var(--line|muted|ink|white|pink-dark|cream)` và `#AB3F37` đã có trong `bang_ngay.css` |
| Dải nhắc việc (`.bao-don`, KH-UI-5c) | thêm 1 dòng `small` "Tiếng … chưa có trên máy này — ghi lại" chỉ khi việc chọn tiếng mà máy thiếu tệp | như trên |

## Ảnh
`so_anh/tieng_nhac_390.png`, `_360.png`, `_430.png` — chụp bằng `LUU_ANH=… node cong_cu/thu_KHNHAC2.js` (Chromium, đồng hồ giả 09:00 08.11.2026): khung nhắc mở, chip "Sáng cùng ngày 08:00" đã chọn, khối Tiếng nhắc hiện. Ca A5 đo: khối nằm trong màn, `scrollWidth ≤ innerWidth` ở 360 / 390 / 430.

## Nghiệm thu "sửa được ở /admin" (CLAUDE.md §11)
- Khoá đã thêm (nhóm `Kế hoạch › Tiếng nhắc`, gắn vào `KE_HOACH` của `src/noiDung/manNhom.js` → tới được ở /admin: Đi tới màn Kế hoạch → "Chữ của màn này", hoặc ô "Tìm chữ"): `hien.kh.ghiAm` (công tắc, mặc định BẬT) · `kh.tieng.nhan` · `chuong` · `ghiAm` · `dung` · `dangGhi` · `nghe` · `tenAria` · `tenGoiY` · `tenMau` · `luu` · `ghiLai` · `xoa` · `xoaHoiLai` · `lanNhan` · `lan` · `giay` · `chuaCo` · `micGiaiThich` · `gioiHan` · `tuChoi` · `loiGhi` · `khongLuu` · `daLuu` · `daXoa` · `daDay` · `thieu`.
- Mọi nút / chữ ở `TiengNhac.jsx` đi qua `nd()` và gắn `ndDau(<khoá>)` (`data-nd`); không chữ Việt viết thẳng (bài thử đọc nguồn kiểm).
