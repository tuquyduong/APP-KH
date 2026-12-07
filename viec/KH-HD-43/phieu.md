# KH-HD-43 — Dùng ảnh nhóm / thẻ hạng / gói nạp / quà + thông tin quán từ POS (ANH-APP-1, hợp đồng v43) — LÀM SẴN, gộp khi POS gộp

<!-- Chat App KH soạn 07.12.2026 21:45. **Opus**, việc giao diện thường, KHÔNG chờ duyệt kế hoạch (chủ quán 05.12: chat duyệt thay).
     Nguồn: chủ quán 17:37 "ảnh nhóm đã lên POS mà App không cập nhật", 17:39 "thêm nhóm / món ở POS thì App tự cập nhật" (NGUYÊN TẮC — thiet_ke/QUYET_DINH_APPKH.md 07.12).
     Thư App → POS: project doc claude/YEU_CAU_APPKH_GUI_POS_07122026e.md (bản 18:05). POS trả lời claude/TRA_LOI_POS_07122026e.md (18:30): việc ANH-APP-1, hợp đồng **v43**, CHƯA gộp.
     Trường POS ĐÃ HẸN (chép nguyên từ thư POS 18:30 — chưa có trong thiet_ke/HOP_DONG_API_KH.md v42):
       GET /menu: `nhom_ds[] { ma, ten, anh, thu_tu }` (mọi nhóm đang có món bán, kể cả `topping`) + `o_co_dinh { tat_ca, nap, the }` (mỗi mục đường ảnh hoặc null)
       GET /hang: mỗi hạng + `anh` · GET /goi-nap: mỗi gói + `anh` · GET /qua: mỗi quà + `anh` (null khi chưa có; ảnh công khai, đường có phiên bản như ảnh món v21)
       GET /quan (KHÔNG token): `{ ten, dia_chi, dien_thoai, zalo, email }` — hôm nay zalo, email luôn null.
     Máy làm trên nhánh, KHÔNG gộp. Khi POS gộp v43: chat App KH chép hợp đồng, gỡ DA_HEN_POS, so tên trường; lệch → sửa rồi gộp. -->

## Mục tiêu
Ảnh nhóm món, ảnh thẻ hạng, ảnh gói nạp, ảnh quà đổi điểm, số điện thoại + địa chỉ quán lấy từ POS: chủ quán đổi ở POS là App đổi theo (≈ 1 phút với /menu, /hang); chưa có ảnh / trường null → App y như hôm nay.

## Nghiệm thu
- A1 **Ô nhóm + tiêu đề nhóm ở Menu** dùng `nhom_ds[].anh` (khớp theo `ma` = `data[].nhom`) qua MỘT hàm ảnh dùng chung với ảnh món (cách ghép gốc POS + đường của `AnhMon` / `duongAnhMon`, ảnh lỗi → biểu tượng cũ `bieuTuongNhom`).
  Không ảnh / không có `nhom_ds` (POS cũ) → như hôm nay. Thứ tự nhóm: giữ cách xếp hiện có (`nhom_thu_tu`); `nhom_ds[].thu_tu` chỉ dùng khi món không có `nhom_thu_tu`.
- A2 Ô cố định của Menu: **Tất cả / Nạp tiền / Thẻ thành viên** dùng `o_co_dinh.tat_ca / nap / the` nếu có; ô Topping (nếu Menu có ô riêng) = ảnh nhóm `topping`. Null → biểu tượng cũ.
- A3 **Thẻ hạng** (TheHoiVien — Trang chủ, Ưu đãi, Tài khoản, Mua thẻ) có `/hang[].anh` → hiện ảnh thẻ (giữ tỉ lệ, `object-fit`, bo góc như thẻ hiện nay); không ảnh → tô màu như cũ (`mauThe`).
  Chữ trên thẻ (tên khách, hạng, hạn) vẫn đọc được — nếu ảnh thẻ đã có chữ sẵn của quán thì đặt chữ App lên vùng đã có (như demo thẻ) hoặc chỉ dùng ảnh làm nền; ghi lựa chọn + ảnh so vào `so_anh/`.
- A4 **Gói nạp** (ViTien / Nạp tiền) dùng `/goi-nap[].anh` khi có; **quà đổi điểm** (DoiQua) dùng `/qua[].anh` khi có. Null → như cũ.
- A5 **Thông tin quán:** `GET /quan` (cửa MỚI, không token — thêm hàm ở `src/api.js`, CUA_CONG_KHAI) đọc khi mở App, lưu nhẹ trên máy như /hang. `dien_thoai`, `dia_chi` từ POS THẮNG
  `ht.dienThoai`, `ht.diaChi` của /admin (`src/noiDung/lienHe.js` — MỘT chỗ); `zalo`, `email` null → dùng /admin như cũ. Ở /admin: `ht.dienThoai`, `ht.diaChi` thành mục khoá 🔒 "Lấy từ POS — sửa ở POS › Cài đặt quán"
  KHI POS đã trả giá trị (POS null → mục vẫn sửa được ở /admin). Cửa lỗi / mất mạng → dùng bản lưu / /admin, không vỡ.
- A6 Chưa có trong hợp đồng: thêm `'GET /quan'` vào `DA_HEN_POS` (kiem_tra_truoc_khi_giao.js — sửa bằng commit, ghi lý do); `src/kiemKhop/canTuPos.js` các mục mới `co: false, viec_pos: 'ANH-APP-1'`;
  POS giả (`viec/KH-THU-TONG-1/pos_gia.js`) trả các trường / cửa mới (có ảnh + null).
- A7 Mọi thứ mới khách thấy có mục danh mục + `data-nd` / `data-nd-khoa` (CLAUDE.md §11): ảnh nhóm / hạng / gói / quà là 🔒 POS (chỉ đường POS, chữ chỉ đường để `POS › …` — chat sửa đúng chữ khi POS gửi). Tới được ở /admin.
- K5 Luồng cũ không đổi khi POS chưa có trường mới (POS v42): Menu, Ưu đãi, Ví, Đổi quà, Tài khoản, Hỗ trợ y hệt (so ảnh trước / sau 390×844 + 360 + 430 — `so_anh/`).

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHHD43.js` (phần thuần `KHONG_TRINH_DUYET=1` + Chromium): có / không có từng trường, ảnh lỗi → biểu tượng cũ, `/quan` thắng /admin, null → /admin, POS cũ (không trường) → y như cũ. Đỏ trên gốc.
- K2 Đột biến ≥ 1 / mục, mỗi cái ĐỎ (`viec/KH-HD-43/dot_bien_tay.js`).
- K3 `npm test`, kiểm theo phần (mỗi lệnh ≤ 9 phút), cổng `tinh` + `chay` ĐẠT (mốc `origin/main`); `bang_chung_do.txt` (SỐ CA với KHONG_TRINH_DUYET=1), `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>`;
  `doi_chieu_demo.md` + `so_anh/`. Bài cũ đỏ vì tên trường mới → ghi `## Bài thử cũ sửa`.

## Phạm vi
- viec/KH-HD-43/**
- src/api.js
- src/menuLoc.js
- src/monPos.js
- src/theHoiVien.js
- src/components/TheHoiVien.jsx
- src/components/MonO.jsx
- src/pages/Menu.jsx
- src/pages/UuDai.jsx
- src/pages/ViTien.jsx
- src/pages/DoiQua.jsx
- src/pages/HoTro.jsx
- src/pages/TaiKhoan.jsx
- src/App.jsx
- src/noiDung/lienHe.js
- src/noiDung/nd/*.js
- src/noiDung/manNhom.js
- src/kiemKhop/canTuPos.js
- src/pages/KiemKhop.jsx
- src/giaoDien/*.css (chỉ tệp App thêm — KHÔNG sửa demo*.css)
- kiem_tra_truoc_khi_giao.js (chỉ DA_HEN_POS)
- viec/KH-THU-TONG-1/pos_gia.js
- cong_cu/thu_KHHD43.js
- cong_cu/thu_*.js (chỉ bài cũ đỏ vì trường mới — ghi `## Bài thử cũ sửa`)
- cong_cu/no_chu_cung.txt

## Bài thử cũ sửa
<!-- máy ghi (phiếu dặn "máy ghi nếu cần") — mọi bài dưới đây xanh trên gốc, đỏ trên code việc này vì cửa hẹn / mục mới; chỉ sửa đúng chỗ đó. -->
- cong_cu/thu_KHDOI1.js — K8: DA_HEN_POS nay có 'GET /quan' (hẹn v43, A6 của phiếu) thay vì rỗng; ca K8d dựng bản lỗi từ dòng DA_HEN_POS mới
- cong_cu/thu_KHQUA1.js — A1: DA_HEN_POS chỉ còn 'GET /quan' (hẹn v43, A6) thay vì rỗng
- cong_cu/thu_KHMUA1b.js — A2: mục canTuPos `moi` trên GET /menu thêm việc POS 'ANH-APP-1' (A6: nhom_ds / o_co_dinh); bản giả lienHe.js của máy dựng chung thêm napQuan / dungQuan / tuPos (A5) — thiếu thì esbuild không dựng được App cho ~36 bài dùng dungMay
- cong_cu/thu_KHIOSWEB2.js — bản giả lienHe.js thêm napQuan / dungQuan / tuPos (A5) — thiếu thì không dựng được App
- cong_cu/thu_KHUI3d.js — B4: danh sách cửa App gọi khi mở Ưu đãi thêm '/quan' (A5: đọc thông tin quán khi mở App)
- cong_cu/thu_KHADMIN2.js — A2: nhóm "Hỗ trợ" có thêm mục khoá ht.pos (A5/A7) → 11 mục thay vì 10

## Ngân sách
~250 dòng code + ~400 dòng thử. Vượt 1,5 lần thì giải thích. Phương án đơn giản nhất: MỘT hàm ảnh POS dùng chung (đã có `duongAnhMon` — tổng quát hoá), mọi chỗ "có ảnh thì ảnh, không thì như cũ".

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa `thiet_ke/**` (hợp đồng chỉ chép khi POS gộp — chat làm), `TIEN_DO_APPKH.json`, `CLAUDE.md`, `LUAT_XAY_APP.md`, `tu_chay/`, `.claude/`, `.github/`, `public/sw.js`, `demo*.css`.
- KHÔNG đoán tên trường ngoài danh sách trên. KHÔNG thêm màu ngoài bảng demo (K9). Không hiện số / chữ mẫu khi thiếu (K3).
- Chỉ push `git push -u origin viec/KH-HD-43`. Không đụng `main`, không merge, không tạo PR.

## Câu hỏi
(máy ghi)
