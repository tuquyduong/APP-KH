# KH-GOOGLE-1 — Thẻ "Đánh giá quán trên Google" ở Tài khoản (cửa POS v29 DANH-GIA-1)

<!-- Chat App KH soạn 04.12.2026 19:30. **Sonnet**, KHÔNG chờ duyệt kế hoạch. Gộp T3 08. POS mặc định TẮT — chủ quán bật ở POS (Quản lý › Đánh giá) khi muốn.
     Hợp đồng `thiet_ke/HOP_DONG_API_KH.md` v29 ("Ghi chú v29"): `GET /danh-gia` → `moi`: `null` | `{ link, cau_moi, moi_luc, het_han, da_mo }`; `POST /danh-gia/mo` → `{ link }`; `POST /danh-gia/da-danh-gia` → `{}`; hai cửa POST 404 `KHONG_TIM_THAY` khi tắt / hết lời mời.
     Đọc CLAUDE.md §4–§6, §11; `src/pages/TaiKhoan.jsx`, cầu nối mở ngoài (`moNgoai` hàm 6 trong App iPhone; web: tab mới). -->

## Quyết định + hợp đồng
1. Thẻ gọn ở Tài khoản (đã đăng nhập) CHỈ khi `moi` khác `null`: câu `cau_moi` NGUYÊN VĂN của POS + nút "Đánh giá trên Google" + nút nhỏ "Tôi đã đánh giá". `null` / lỗi → không vẽ gì.
2. Bấm "Đánh giá trên Google" → `POST /danh-gia/mo` → mở `link` POS trả ra NGOÀI (App iPhone: `moNgoai`; web: tab mới) — chỉ mở link bắt đầu `https://g.page/` hoặc `https://search.google.com/local/writereview` (POS đã kiểm; App kiểm lại, sai → không mở). Thẻ vẫn còn sau khi mở.
3. "Tôi đã đánh giá" → `POST /danh-gia/da-danh-gia` → ẩn thẻ. `KHONG_TIM_THAY` → ẩn thẻ, không báo lỗi.
4. Đọc `GET /danh-gia` khi vào Tài khoản (không gọi liên tục). Không thông báo đẩy ở việc này.
5. Chữ nút / tiêu đề sửa được ở /admin + `hien.tk.danhGia`; `cau_moi` là nhóm A (🔒 "Lấy từ POS — sửa ở POS › Đánh giá").

## Nghiệm thu
- A1 `src/api.js` 3 cửa (đã trong hợp đồng v29 → K8 xanh, không thêm `DA_HEN_POS`).
- A2 Thẻ + 2 nút đúng mục 1–3; kiểm link đúng mục 2.
- A3 `src/kiemKhop/canTuPos.js` 3 cửa `co: true` + nếu `/admin/kiemkhop` gọi thử cửa GET thì thêm hàm gọi `GET /danh-gia` ở `src/pages/KiemKhop.jsx` (cửa POST KHÔNG gọi thử).
- A4 Ảnh 390 / 360 / 430; mục mới tới được ở /admin.

## Kiểm
- K1 Bài mới `cong_cu/thu_KHGOOGLE1.js` (cả `KHONG_TRINH_DUYET=1`): `moi` null / có; link lạ không mở; 404 ẩn; Chromium 390×844. Đỏ trên gốc.
- K2 `dot_bien_tay.js` ≥ 4 (mở link không kiểm · hiện khi null · sửa `cau_moi` · báo lỗi khi 404), mỗi cái ĐỎ, đối chứng XANH.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay`; `so_anh/`; `HEAD ĐÃ KIỂM`.
- K4 Thử tay (chủ quán bật ở POS, đặt "mời sau 0 giờ" để thử): đơn hoàn tất → Tài khoản thấy thẻ → bấm → mở Google.

## Phạm vi
- viec/KH-GOOGLE-1/**
- src/api.js
- src/pages/TaiKhoan.jsx
- src/pages/KiemKhop.jsx
- src/components/*.jsx
- src/noiDung/nd/*.js
- src/noiDung/manNhom.js
- src/kiemKhop/canTuPos.js
- src/giaoDien/*.css
- cong_cu/thu_KHGOOGLE1.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~120 dòng + ~180 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa `thiet_ke/**`, `CHECKLIST_CODE.md`, `tu_chay/**`, `public/**`, `index.html`; không sửa kho POS / kho iPhone. Không bịa trường ngoài bản hẹn / hợp đồng — thiếu → `## Câu hỏi`.
- Chỉ push `git push -u origin viec/KH-GOOGLE-1`. Không đụng `main`, không merge, không tạo PR.
