# KH-NAP-2 — Nút Nạp tiền ngay trong Menu (ô "Nạp tiền" + nhóm "Nạp tiền vào ví": mỗi gói một thẻ có nút Nạp)

<!-- Chat App KH soạn 02.12.2026 19:30. **Sonnet**, KHÔNG chờ duyệt kế hoạch. Chủ quán 01.12 15:43 muốn Menu có phần Nạp tiền; xem mẫu chụp App thật 01.12; 02.12 18:32 "làm luôn"
     (trước khai trương T7 05.12). KHÔNG đụng tiền: dùng nguyên luồng nạp KH-NAP-1 (`/uudai/vi/nap?goi=<ma>` → Thanh toán nạp QR) — việc này chỉ thêm LỐI VÀO ở Menu.
     Đọc CLAUDE.md §4, §5, §11; `src/pages/Menu.jsx` (ô nhóm `cat-tiles` / `cat-mini`, khối Thẻ thành viên `hienThe` — làm Y KHUÔN đó), `src/pages/ViTien.jsx` (`BangGoi`: thẻ gói `vt-goi`),
     `src/viTien.js` (`goiNapDs`, `thuongGoi`), `src/duLieuKhach.js` (`cuaGoiNap` — cửa công khai, không cần đăng nhập), `src/duongDan.js` (tuyến `napvi`, `canDN` tự đưa sang Đăng nhập
     rồi quay lại). Song song KH-IOS-WEB-2 (App.jsx), KH-IOS-WEB-1 (App.jsx), KH-MUA-4 — Phạm vi dưới tránh tệp của các việc đó, trừ MỘT dòng ở App.jsx. -->

## Vì sao
Khách lướt Menu không biết quán có gói nạp ví có thưởng (lối vào hôm nay chỉ ở Ưu đãi › Ví). Thêm một ô trong Menu, bấm là thấy các gói, bấm "Nạp" là tới thẳng màn trả QR.

## Nghiệm thu
- A1 Ô nhóm mới **"Nạp tiền"** (biểu tượng ví có sẵn của App — `En` / `IcoVe` "wallet" hoặc gần nhất, ghi lý do) đứng NGAY SAU ô "Thẻ thành viên" (trước "Tất cả"), cả hàng ô lớn `cat-tiles` lẫn
  hàng ô nhỏ `cat-mini`. Đường dẫn `?nhom=<slug riêng>` như ô Thẻ (khuôn `THE_SLUG`; slug không trùng mã nhóm POS — lọc như `THE_SLUG`).
- A2 Ô + nhóm CHỈ hiện khi: có ≥ 1 gói từ `/goi-nap` (`goiNapDs`) VÀ `hien.vt.nap` bật (cùng công tắc nút Nạp ở Ví) VÀ `hien.menu.nap` bật (công tắc MỚI, mặc định BẬT, danh mục
  `nd/menu.js`). Lỗi tải `/goi-nap` → ẩn, không báo lỗi trong Menu.
- A3 Nhóm **"Nạp tiền vào ví"** (khuôn khối Thẻ thành viên: hiện khi chọn ô Nạp tiền, và ở cuối "Tất cả" SAU nhóm thẻ; không hiện khi đang tìm / lọc nhu cầu): tiêu đề nhóm (`cat-title`) +
  dòng phụ (chữ mới, mặc định "Nạp trước, trả bằng số dư khi mua — gói lớn có thưởng.") + mỗi gói MỘT thẻ theo đúng thứ tự `/goi-nap`: tên gói, "Trả X → vào ví Y" (DÙNG LẠI khoá
  `vt.goi.so`), nhãn thưởng "+Z" khi có (`thuongGoi`, khoá `vt.goi.thuong`), nút **"Nạp"** bên phải + dòng nhỏ cuối nhóm (DÙNG LẠI `vt.goi.nho`). Không ô chọn (radio) — mỗi thẻ một nút.
- A4 Bấm "Nạp" → `/uudai/vi/nap?goi=<ma>` (đúng tuyến `napvi` có sẵn, qua MỘT hàm `moNapGoi(ma)` App truyền vào Menu). Chưa đăng nhập → App tự sang Đăng nhập rồi quay về đúng Thanh
  toán nạp gói đó (cơ chế `canDN` có sẵn — kiểm bằng bài thử, không viết lại).
- A5 Thẻ gói dùng lại lớp `vt-goi*` có sẵn khi được; phần khác lớp tiền tố `mn-nap-` trong MỘT tệp CSS mới `src/giaoDien/menu_nap.css` (màu chỉ từ demo — K9). Vừa khít 360 / 768 / 1280,
  chữ không tràn (tên gói dài 40 ký tự, số 10.000.000đ).
- A6 Chữ mới (tên ô, tiêu đề nhóm, dòng phụ, nút "Nạp", công tắc `hien.menu.nap`) vào danh mục `src/noiDung/nd/menu.js` — sửa được ở /admin (§11).

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHNAP2.js` (chạy cả `KHONG_TRINH_DUYET=1`; POS giả có `/goi-nap`; khuôn `thu_KHNAP1.js` / `thu_KHGD1.js`). Ca: có gói → ô đứng sau Thẻ thành viên, nhóm đủ
  thẻ đúng thứ tự + nhãn thưởng đúng (gói không thưởng không nhãn); không gói / `hien.vt.nap` tắt / `hien.menu.nap` tắt / `/goi-nap` lỗi → không ô, không nhóm; đang tìm món → không
  nhóm; bấm Nạp khi đã đăng nhập → đúng `/uudai/vi/nap?goi=<ma>` + màn Thanh toán nạp đúng số tiền; chưa đăng nhập → Đăng nhập → đăng nhập xong về đúng Thanh toán nạp gói đó; 360 không
  tràn ngang. Đỏ trên gốc.
- K2 Đột biến tay `viec/KH-NAP-2/dot_bien_tay.js` ≥ 5, mỗi cái ĐỎ: ô đứng trước Thẻ thành viên · bỏ điều kiện `hien.vt.nap` · nhãn thưởng khi vao = tra · đảo thứ tự gói · nút Nạp sai
  `goi` · hiện nhóm khi đang tìm.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT; ảnh Menu 360 + 768 (ô + nhóm) vào `viec/KH-NAP-2/so_anh/`; `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>` trước `/ra-soat`.
- K4 Bài cũ chỉ đổi PHẦN TRÌNH DUYỆT (vd đếm số ô nhóm Menu) → máy ghi `## Câu hỏi` xin chủ quán thêm `## Bài thử cũ sửa`.

## Phạm vi
- viec/KH-NAP-2/**
- src/pages/Menu.jsx
- src/giaoDien/menu_nap.css
- src/noiDung/nd/menu.js
- src/App.jsx
- cong_cu/thu_KHNAP2.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~90 dòng app + ~250 dòng thử. **Phương án đơn giản nhất đã xét:** chép khuôn ô / khối Thẻ thành viên sẵn có trong Menu + dùng lại dữ liệu, chữ, luồng nạp của Ví. App.jsx chỉ MỘT dòng
(truyền `moNapGoi`). Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa `src/pages/ViTien.jsx`, `src/viTien.js`, `src/pages/ThanhToan.jsx`, `src/gio.js`, `src/api.js`, `src/duongDan.js` (luồng nạp giữ nguyên), `src/noiDung/nd/viTien.js` (chỉ ĐỌC lại khoá).
- KHÔNG sửa tệp của việc song song: `src/pages/TaiKhoan.jsx`, `src/pages/DangNhap.jsx`, `src/luuMay.js`, `src/iphone.js`, `src/pages/Don.jsx`, `src/components/KhoiGiao.jsx`, `src/noiDung/nd/index.js`.
- KHÔNG sửa `thiet_ke/**`, `kiem_tra_truoc_khi_giao.js`, `CHECKLIST_CODE.md`, `tu_chay/**`, `public/**`.
- Chỉ push `git push -u origin viec/KH-NAP-2`. Không đụng `main`, không merge, không tạo PR.
