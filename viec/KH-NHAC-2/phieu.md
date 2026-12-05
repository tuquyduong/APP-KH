# KH-NHAC-2 — Nhắc việc bằng tiếng khách tự ghi âm (lặp 1–3 lần) — phần App web

<!-- Chat App KH soạn 05.12.2026 14:00. **Sonnet**, KHÔNG chờ duyệt kế hoạch (chủ quán 05.12 13:22: chat duyệt thay; câu hỏi nhỏ → chọn phương án đơn giản an toàn, ghi `## Phát hiện`, không dừng). Hạn gộp T3 08.
     Nguồn: quyết định chủ quán 03.12 (thư `claude/TRA_LOI_APPKH_IOS_03122026c.md` chép dưới), trả lời chat iPhone 03.12 (giới hạn iOS). Kế hoạch và nhắc việc chỉ trên máy (CLAUDE.md §8, khoá `kh_kehoach`).
     Đọc CLAUDE.md §4, §5, §8, §11; `src/pages/KeHoach.jsx`, `src/components/BangNgay.jsx` (biểu mẫu việc: `nhac`, `lap`), `src/kehoach.js`, `src/components/dungKeHoach.js`, mô-đun nhắc việc / chuông hiện có (grep `nhac`), `src/luuMay.js`, `src/iphone.js` (nếu đã có trên main: `trongAppIphone()`, số `cau_noi`). -->

## Quyết định (chủ quán 03.12)
1. Trong biểu mẫu việc có nhắc: chọn **tiếng nhắc**: "Chuông của App" (mặc định, như hôm nay) hoặc một **tiếng tự ghi âm**. Khách ghi âm tối đa **25 giây**, đặt **tên dễ nhớ** (vd "Uống thuốc tối"), nghe thử, ghi lại, xoá. Một khách có nhiều tiếng, mỗi việc chọn một.
2. **Lặp 1–3 lần, mặc định 2**, cách nhau 30 giây. Khách tắt (bấm "Tắt" / mở việc) → ngừng lặp.
3. Tiếng ghi âm CHỈ lưu trên máy khách (IndexedDB của trình duyệt — tệp lớn, không dùng localStorage). KHÔNG gửi lên máy chủ, KHÔNG đưa vào tệp chuyển dữ liệu (KH-IOS-WEB-3) — tệp chuyển chỉ mang tên tiếng; máy mới thiếu tệp → nhắc dùng "Chuông của App" và báo "Tiếng 'X' chưa có trên máy này — ghi lại".
4. Xoá theo `src/luuMay.js`: thêm kho IndexedDB tiếng ghi âm vào danh sách xoá khi Đăng xuất / khách khác đăng nhập / khách bấm xoá. Hết phiên (401) không xoá.
5. **Giới hạn trình duyệt — nói thẳng cho khách** (một dòng nhỏ dưới ô chọn tiếng, sửa được ở /admin): "Tiếng ghi âm phát khi App đang mở. App đóng thì điện thoại báo bằng chuông thông báo thường." Web / Android: phát bằng `<audio>` khi đến giờ và App đang mở (dùng chỗ hẹn giờ nhắc hiện có); App đóng → thông báo sẵn có (nếu có) với tiếng mặc định.
6. **App iPhone:** ghi âm do KHUNG làm (cầu nối bản 2 — chưa có). Khi `trongAppIphone()` và `cau_noi < 2` → ẨN phần ghi âm (chỉ "Chuông của App"). Không gọi `getUserMedia` trong App iPhone. Không tự viết lời gọi `window.Capacitor`.
7. Quyền micro: chỉ xin khi khách bấm "Ghi âm" (không xin lúc mở App); từ chối → câu báo + vẫn dùng chuông App. Câu xin quyền (trên web là của trình duyệt; câu giải thích trước khi xin, sửa được ở /admin): "Micro chỉ dùng để bạn tự ghi tiếng nhắc việc; tiếng ghi âm chỉ lưu trên điện thoại này."
8. Mọi chữ / nút mới khai danh mục (nhóm Kế hoạch) + `manNhom.js`; khối `hien.kh.ghiAm` (mặc định BẬT).

## Nghiệm thu
- A1 Ghi (MediaRecorder, dừng tự động ở 25 giây), đặt tên, nghe thử, xoá; lưu IndexedDB; kho bị chặn (riêng tư) → báo "không lưu được", KHÔNG báo đã lưu.
- A2 Việc có nhắc chọn tiếng; đến giờ khi App mở → phát tiếng đó, lặp đúng số lần, cách 30 giây, "Tắt" dừng ngay.
- A3 `luuMay.js` xoá kho tiếng đúng các trường hợp mục 4; tệp chuyển dữ liệu không chứa âm thanh.
- A4 Trong App iPhone (`cau_noi < 2`) phần ghi âm ẩn; trình duyệt không có MediaRecorder → ẩn, chỉ chuông App.
- A5 Ảnh 390 / 360 / 430 biểu mẫu có phần tiếng nhắc; mục mới tới được ở /admin.

## Kiểm
- K1 Bài mới `cong_cu/thu_KHNHAC2.js` (cả `KHONG_TRINH_DUYET=1`): hàm thuần lịch lặp (1–3, 30 giây), tên tiếng, chọn tiếng thiếu tệp → chuông App; Chromium (micro giả `--use-fake-device-for-media-stream`): ghi, lưu, phát, lặp, tắt, đăng xuất xoá. Đỏ trên gốc.
- K2 `dot_bien_tay.js` ≥ 6 (lưu localStorage · không xoá khi đăng xuất · xoá khi 401 · lặp quá 3 · không dừng khi Tắt · xin micro lúc mở App), mỗi cái ĐỎ, đối chứng XANH.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay`; bài cũ đổi theo → `## Bài thử cũ sửa` trong `trang_thai.md`; `HEAD ĐÃ KIỂM`.
- K4 Thử tay (điện thoại Android / Safari): ghi tiếng "Uống thuốc", đặt nhắc sau 2 phút, để App mở → nghe 2 lần.

## Phạm vi
- viec/KH-NHAC-2/**
- src/tiengNhac.js
- src/luuMay.js
- src/pages/KeHoach.jsx
- src/components/*.jsx
- src/kehoach.js
- src/components/dungKeHoach.js
- src/nhac*.js
- src/kehoachLap.js
- src/noiDung/nd/*.js
- src/noiDung/manNhom.js
- src/giaoDien/*.css
- cong_cu/thu_KHNHAC2.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~300 dòng + ~300 dòng thử. **Phương án đơn giản nhất đã xét:** IndexedDB thuần (không thư viện), `<audio>` + bộ hẹn giờ nhắc sẵn có.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG gửi âm thanh đi đâu; không thêm thư viện; không sửa `src/api.js`, `src/iphone.js`, `index.html`, `public/**`, `thiet_ke/**`, `tu_chay/**`; không sửa kho iPhone / POS.
- Chỉ push `git push -u origin viec/KH-NHAC-2`. Không đụng `main`, không merge, không tạo PR.
