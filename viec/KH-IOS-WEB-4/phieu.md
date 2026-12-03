# KH-IOS-WEB-4 — Chừa vùng "tai thỏ" phía trên trong App iPhone (chữ + nút đầu màn không bị Dynamic Island / giờ / pin che)

<!-- Chat App KH soạn 03.12.2026 10:45. **Sonnet**, KHÔNG chờ duyệt kế hoạch. Chủ quán 03.12 10:31 cho làm. GỘP tối CN 06.12 cùng KH-IOS-WEB-1 (CHẶN ảnh App Store + nộp 07.12).
     Nguồn: thư chat iPhone `YEU_CAU_IOS_GUI_APPKH_03122026d.md` (ảnh thật iPhone 17 Pro / Pro Max ảo, iOS 26: https://claude.ai/artifact/SUxWmEcDG6TgTtLi7YWQfV).
     `index.html` có `viewport-fit=cover` → trong App iPhone (và web "Thêm vào Màn hình chính") nội dung bắt đầu từ mép trên; thanh dưới `.tabbar` ĐÃ đúng
     (`env(safe-area-inset-bottom)`, demo_1.css:300); phía trên chỉ màn chào (`.e3-skip`, `.e3-snd`) có `env(safe-area-inset-top)`.
     Đọc CLAUDE.md §4, §9 (CSS toàn cục, tiền tố), `src/giaoDien/demo_1.css` dòng 1–10 (CHÉP từ demo — KHÔNG sửa tay, đổi gì ghi ở `giaoDien.css`), `src/giaoDien/giaoDien.css`,
     `src/giaoDien/bao_don.css`, `src/giaoDien/dai_quang_cao.css`, `src/App.jsx` (khung `.phone` › `.screens` › `.screen`).
     Song song: KH-IOS-WEB-1 / -2 / -3, KH-ADMIN-2, KH-MUA-4, KH-NAP-2 — Phạm vi dưới CHỈ tệp CSS + bài thử, tránh tệp JSX của các việc đó. -->

## Vì sao
Trong App iPhone, dòng tiêu đề mọi màn ("Chào …", "Menu", "Kế Hoạch và Nhắc Việc", "Mã thành viên", nút ← / nút mã QR) nằm dưới Dynamic Island + giờ / pin → khách không đọc
được; Apple có thể trả App về (Guideline 4 Design); ảnh App Store phải chụp lại sau khi sửa.

## Nghiệm thu
- A1 MỘT biến CSS ở `:root` (trong `giaoDien.css`): `--an-tren: env(safe-area-inset-top, 0px)`. Mọi chỗ chừa vùng trên dùng `var(--an-tren)` (bài thử đặt `--an-tren: 47px` để giả iPhone).
  Trên Safari / Chrome thường giá trị = 0 → **web KHÔNG đổi một điểm ảnh** (mọi ảnh bài thử cũ giữ nguyên).
- A2 Khung màn chung: CHỮ + NÚT đầu mọi màn khách (`.screen`, kể cả màn chào, đăng nhập, màn con có nút ←, Chi tiết món, Mã thành viên, mọi tuyến `DS_MAN`) xuống dưới vùng `--an-tren`:
  cộng `var(--an-tren)` vào khoảng đệm trên hiện có (vd `.screen{ padding-top: calc(44px + var(--an-tren)) }` — giữ 44px gốc), và mọi chỗ ghi đè `padding-top` của `.screen`
  (vd `.dai-qc ~ .screen`) cũng cộng `--an-tren`. Dải báo đơn (`.bao-don`, đứng trên `.screens`) và dải quảng cáo (`.dai-qc`) nếu nằm sát mép trên cũng chừa `--an-tren`
  (chỉ một lần — không cộng hai lần khi dải đứng trên màn).
- A3 Lớp phủ / bảng gắn MÉP TRÊN (toàn trang hoặc trượt từ trên, thông báo nổi trên cùng, thanh Chế độ sửa nếu ở trên): nội dung chừa `--an-tren`. Bảng trượt từ DƯỚI (`BangNoi`) và thanh
  dưới `.tabbar` KHÔNG đổi. Máy rà MỌI `position:fixed|absolute` có `top:` trong `src/giaoDien/*.css` + `src/**/*.css`, ghi danh sách đã xét / đã sửa vào `trang_thai.md`.
- A4 Nền màu đầu màn (nếu màn có nền màu / ảnh ở đầu) vẫn kéo LIỀN lên tới mép trên dưới tai thỏ (chỉ chữ + nút đẩy xuống) — không có dải màu khác / dải trắng. Nền mặc định `.phone`
  (`--cream`) đã liền.
- A5 Không đổi chữ, không thêm màu (K9), không đổi bố cục khi `--an-tren` = 0. Không sửa `demo_1.css` / `demo_2.css` (CHÉP demo) — luật mới ở `giaoDien.css` (hoặc tệp CSS của khối đó).
- A6 Màn mới của việc song song (KH-IOS-WEB-2: `/chinh-sach-rieng-tu`, màn đồng ý khách cũ, Xoá tài khoản) dùng `.screen` → tự hưởng A2; lớp phủ toàn trang của WEB-2 do chat gắn khi
  gộp (ghi tên lớp cần gắn vào `trang_thai.md` nếu thấy trong nhánh WEB-2).

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHIOSWEB4.js` (chạy cả `KHONG_TRINH_DUYET=1`). Ca đọc nguồn: `--an-tren` khai đúng một lần ở `:root` bằng `env(safe-area-inset-top, 0px)`; luật `.screen` có
  `var(--an-tren)`; không tệp CSS nào khác gọi thẳng `env(safe-area-inset-top` ngoài `--an-tren` và 2 lớp màn chào có sẵn. Chromium 390×844: (a) `--an-tren` = 0 → toạ độ đỉnh tiêu đề
  Trang chủ, Menu, Kế hoạch, Mã thành viên, Chi tiết món (nút ←), Đăng nhập BẰNG đúng số đo trên gốc; (b) tiêm `:root{--an-tren:47px}` → đỉnh chữ / nút đầu mỗi màn trên ≥ 47px và
  dịch xuống đúng 47px so với (a); thanh dưới không đổi; `.phone` không có dải màu khác trong 0–47px (lấy màu điểm ảnh); lớp phủ mép trên (A3) chừa 47px. Đỏ trên gốc.
- K2 Đột biến tay `viec/KH-IOS-WEB-4/dot_bien_tay.js` ≥ 4, mỗi cái ĐỎ: bỏ `var(--an-tren)` ở `.screen` · cộng hai lần ở dải báo đơn · `--an-tren` mặc định khác 0 · bỏ chừa ở một lớp phủ mép trên.
- K3 `npm test`, `--day-du` (so ảnh bài cũ: KHÔNG ảnh nào đổi vì `--an-tren` = 0), cổng `tinh` + `chay` ĐẠT; ảnh 390×844 có / không 47px của 5 màn (Trang chủ, Menu, Kế hoạch, Mã thành viên,
  Chi tiết món) vào `viec/KH-IOS-WEB-4/so_anh/`; `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>`.

## Phạm vi
- viec/KH-IOS-WEB-4/**
- src/giaoDien/giaoDien.css
- src/giaoDien/bao_don.css
- src/giaoDien/dai_quang_cao.css
- src/giaoDien/*.css
- cong_cu/thu_KHIOSWEB4.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~30 dòng CSS + ~200 dòng thử. **Phương án đơn giản nhất đã xét:** một biến `--an-tren` + cộng vào khoảng đệm trên đã có (không đổi cấu trúc, không JS, không đổi khung iPhone —
khung iPhone KHÔNG tự đẩy nội dung vì sẽ lệch thanh dưới đã đúng). Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa: `src/giaoDien/demo_1.css`, `src/giaoDien/demo_2.css` (chép demo), mọi `.jsx` / `.js` trong `src/` (chỉ CSS), `index.html`, `thiet_ke/**`, `kiem_tra_truoc_khi_giao.js`,
  `CHECKLIST_CODE.md`, `tu_chay/**`, `public/**`. Không đổi màu / chữ.
- Chỉ push `git push -u origin viec/KH-IOS-WEB-4`. Không đụng `main`, không merge, không tạo PR.
