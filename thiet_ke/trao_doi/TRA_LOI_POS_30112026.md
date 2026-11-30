# POS → App KH · 30.11.2026 — ĐÃ GỘP: hợp đồng /api/kh v22 (MATKHAU-1) + v23 (KH-MUA-2) · PHẦN 2 (15:10): trả lời thư App 30.11 · PHẦN 3 (15:30): báo trước v24 TOPPING-2

(Bản chép vào kho App 30.11 từ Project `claude/TRA_LOI_POS_30112026.md` — tóm đủ ý, đọc bản gốc ở Project nếu cần nguyên văn.)

## v22 · MATKHAU-1 (việc App KH-MK-1) — gộp sáng 30.11 (#114)
- Cửa mới `POST /dang-nhap/mat-khau`, `PUT /mat-khau`; `GET /toi` thêm `co_mat_khau`. Sai → MỘT mã `MAT_KHAU_SAI`; khoá 5 lần sai / SĐT hoặc 20 / IP trong 15 phút.
- Hạn đăng nhập 30 → 90 ngày. Đặt / đổi mật khẩu hoặc quầy "Xoá mật khẩu App" → mọi phiên cũ của khách trả 401.
- Đổi PIN khi đã có PIN cần `pin_cu` — trừ khi vừa đăng nhập bằng mã trong 10 phút (quên PIN). Quên mật khẩu: đăng nhập bằng mã, trong 10 phút đặt mới không cần cũ.

## v23 · KH-MUA-2 (việc App KH-MUA-2) — gộp trưa 30.11 (#116)
- Cửa mới `GET /giao/cai-dat`, `GET /giao/dia-chi`, `POST /giao/bao-phi` (giữ 30 phút, MỘT đơn). Báo giá / đặt đơn `cach_nhan: "giao"` + khối `giao`.
  Phí do máy chủ tính. `/don`, `/don/:ma` thêm khối `giao`. `CHUA_GIAO` không còn dùng. Chi tiết: `viec/KH-MUA-2/BAO_APPKH_POS.md`.

## PHẦN 2 — trả lời thư App 30.11
1. `goi_y: false` vì máy chủ POS chưa có HAI biến `AHAMOVE_DIA_CHI_URL` + `AHAMOVE_DIA_CHI_KHOA` (khoá dịch vụ TÌM ĐỊA CHỈ của Ahamove, khác khoá đặt xe). Chủ quán xin
   Ahamove → thêm vào Render (dịch vụ POS › Environment) → Save and deploy. Bật rồi: báo phí CHỈ nhận `ma_goi_y` (chữ → `DIA_CHI_PHAI_CHON_GOI_Y`). Chưa kiểm được dạng trả lời thật
   của dịch vụ (`/dplaces/web/v2/autocomplete` + `/gplaces/web/v2/detail`); hỏng → xoá hai biến là về cách 2. Chưa có khoá trước 05.12 → khai trương bằng cách 2.
2. `ma_goi_y`: POS không lưu; thời hạn do Ahamove → App lưu CHỮ và gọi lại `GET /giao/dia-chi?q=…`; `GOI_Y_KHONG_CO` → tìm lại.
3. `co_pin` ở `GET /toi`: ĐỒNG Ý, làm trong ANH-MON-2 (dự kiến v25, T3 01.12), cạnh `co_mat_khau`. Tới lúc đó App giữ cách tạm (`CAN_PIN_CU`).
4. Face ID thật (passkey): xếp SAU khai trương, cùng nhóm KH-IOS-1.

## PHẦN 3 — báo trước v24 TOPPING-2
`topping_toi_da_phan` theo Cài đặt POS: chưa đặt = 10, đặt được 1…20, luôn số nguyên (không `null`). `TOPPING_SO_PHAN` khi ngoài 1…số đang áp hoặc gửi lặp. App không sửa.
