# KH-ND-2b — Video YouTube mở bằng lớp phủ toàn màn như demo (Trang món + video hướng dẫn)

<!-- Chat App KH soạn 06.12.2026 12:00. **Sonnet**, việc giao diện thường, KHÔNG chờ duyệt kế hoạch (chủ quán 05.12 13:22: chat duyệt thay).
     Nguồn: Câu hỏi 2 của KH-ND-2 (trang_thai.md) — KH-ND-2 làm khung 16:9 TẠI CHỖ (`VideoYT.jsx`, `.yt-khung`); demo mở lớp phủ toàn màn `.vp.yt`.
     Chat chốt 06.12 11:40: làm NHƯ DEMO (CLAUDE.md §5 không cho khác demo ngoài 5 lý do).
     Demo `thiet_ke/app_kh_demo.html`: CSS `.vp`, `.vp.yt`, `.vp-yt`, `.vp-x`, `.vp-b`, `.vp-b.yt` (dòng ~1533–1565); nút `.v-play` "▶ Xem giới thiệu" trên ảnh
     Trang món (dòng ~3433, ẩn khi Chế độ sửa bật); `openVideo` bản YouTube (dòng ~4564–4575); video hướng dẫn (dòng ~4590–4602); `closeVideo`.
     Đọc CLAUDE.md §5, §11; `src/components/VideoYT.jsx`, `src/components/TheHuongDan.jsx`, `src/pages/TrangMon.jsx`, `src/youTube.js`, `src/giaoDien/video.css`. -->

## Vì sao
Demo (bản chuẩn) mở video bằng lớp phủ đen toàn màn: ✕ đóng, dải dưới có tên món + giá + nút "Đặt món này". App đang phát video tại chỗ dưới phần giới thiệu — khác demo.

## Quyết định
1. **Trang món:** bỏ khung video tại chỗ dưới phần giới thiệu. Món có link YouTube đúng → nút **"▶ Xem giới thiệu"** (`.v-play`) đặt TRÊN ảnh món như demo; bấm → lớp phủ
   `.vp.yt` toàn màn (`.phone`), iframe `youtube-nocookie.com/embed/<mã>?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=<mã>` (đúng tham số demo),
   ✕ đóng (`.vp-x`), dải dưới `.vp-b.yt`: tên món · giá (đúng giá khách thấy trên Trang món — cùng hàm giá, theo luật Giờ vàng / hạng sẵn có) · nút **"Đặt món này"** (đóng lớp phủ,
   ở lại Trang món — khách đang ở đó rồi). Giá không đọc được → ẩn phần giá (không số bịa).
2. **Video hướng dẫn** (bảng danh sách của thẻ "Xem cách dùng app"): bấm một video → cùng lớp phủ; dải dưới: tên video + "Video hướng dẫn · Tứ Quý Đường" + nút "Đã hiểu" (đóng) như demo dòng ~4600.
3. **Không nạp gì của YouTube trước khi bấm** (giữ luật KH-ND-2 A4: chỉ iframe khi lớp phủ mở; đóng lớp phủ → gỡ iframe, video dừng). Back của máy / phím Esc đóng lớp phủ.
4. Trong **Chế độ sửa** (/admin): nút ▶ ẩn như demo (`!CMS.on`); chỗ sửa link vẫn như KH-ND-2.
5. Một thành phần dùng chung (ví dụ `LopPhuVideo` trong `src/components/VideoYT.jsx`) cho cả hai chỗ. Bỏ CSS `.yt-khung` nếu không còn dùng.
6. Chữ mới (nút "▶ Xem giới thiệu", "Đặt món này", "Đã hiểu", "Video hướng dẫn · Tứ Quý Đường", nhãn ✕ "Đóng" cho máy đọc màn hình) → mục danh mục + `data-nd`
   (CLAUDE.md §11), gắn nhóm màn ở `src/noiDung/manNhom.js` (mon, trangchu). Giá → mục khoá `pos`.

## Nghiệm thu
- A1 Trang món: nút ▶ trên ảnh; bấm → lớp phủ toàn màn có iframe nocookie đúng tham số; ✕ / Back / "Đặt món này" đóng và gỡ iframe; món không link → không nút.
- A2 Video hướng dẫn mở cùng lớp phủ, nút "Đã hiểu" đóng.
- A3 Trước khi bấm không có lời gọi tới `youtube.com` / `youtube-nocookie.com` (bài thử bắt mạng, như KH-ND-2).
- A4 360 / 390 / 430 và chữ 130 %: lớp phủ không tràn, ✕ không bị tai thỏ che (dùng `--dinh-an` / safe-area sẵn có của KH-IOS-WEB-4).
- A5 Ảnh demo ↔ App (Trang món có nút ▶, lớp phủ mở) 390 / 360 / 430 + `doi_chieu_demo.md`.
- A6 Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin; mục mới tới được ở /admin: Đi tới màn → Chữ của màn này / Tìm chữ.

## Kiểm
- K1 Sửa `cong_cu/thu_KHND2.js` (ca video tại chỗ → ca lớp phủ) — đỏ trên gốc, xanh sau; ghi `## Bài thử cũ sửa` cho bài đổi.
- K2 `dot_bien_tay.js` ≥ 5: nạp iframe trước khi bấm · `youtube.com` thay nocookie · đóng mà không gỡ iframe · nút ▶ hiện khi Chế độ sửa · giá hiện khi không đọc được.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay`; `HEAD ĐÃ KIỂM`.
- K4 Thử tay: mở một món có video trên iPhone → bấm ▶ → video chạy toàn màn → ✕ đóng.

## Phạm vi
- viec/KH-ND-2b/**
- src/components/VideoYT.jsx
- src/components/TheHuongDan.jsx
- src/pages/TrangMon.jsx
- src/youTube.js
- src/giaoDien/video.css
- src/noiDung/nd/*.js
- src/noiDung/manNhom.js
- cong_cu/thu_KHND2.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Bài thử cũ sửa
- cong_cu/thu_KHND2.js — ca video tại chỗ (khung .yt-khung, VideoYT, linkNhung một tham số) → ca lớp phủ toàn màn (LopPhuVideo); đỏ trên gốc (chat chép theo Câu hỏi 1 của máy, 06.12)

## Ngân sách
~150 dòng + ~120 dòng thử. **Phương án đơn giản nhất đã xét:** một thành phần lớp phủ dùng chung, CSS chép nguyên demo.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa `src/api.js`, `index.html`, `public/**`, `thiet_ke/**`, `tu_chay/**`, `kiem_tra_truoc_khi_giao.js`; không sửa kho POS / iPhone.
- Chỉ push `git push -u origin viec/KH-ND-2b`. Không đụng `main`, không merge, không tạo PR.
