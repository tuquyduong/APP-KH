# KH-KHOP-2 — Sửa 4 chỗ lệch nhỏ App ↔ POS (bản rà soát độc lập 12.12 sáng)

<!-- Chat App KH giao 12.12.2026 dưới mã "KH-KHOP-1". Mã KH-KHOP-1 ĐÃ DÙNG (trang /kiemkhop, 31.10 — viec/KH-KHOP-1/, cong_cu/thu_KHKHOP1.js,
     có trong TIEN_DO_APPKH.json) → máy đặt mã KH-KHOP-2 để không đè hồ sơ việc cũ. Việc thường [Th], chạy thẳng tới hết. Hạn: cổng ĐẠT trước 13:00 12.12.
     KHÔNG đụng src/hoaDon.js, src/giaHang.js, src/datDon.js, MonO.jsx, TrangMon.jsx, GioHang.jsx, ThanhToan.jsx (nhánh khác đang sửa). -->

## Mục tiêu
Bốn chỗ App lệch POS / hợp đồng mà khách hoặc chủ quán có thể thấy: câu nhận điểm lộ SĐT, bảng Kiểm khớp báo sai, báo phí giao bằng chữ quá 200 ký tự bị POS
trả lỗi khó hiểu, bản chép hợp đồng /api/nd thiếu đoạn 16.11.

## Nghiệm thu
### A. Nhận điểm (src/components/NhanMa.jsx)
- A1 Thành công: câu App `nm.diemCong` ("Đã cộng {so} điểm", sửa được ở /admin) từ số `diem_cong` POS trả (POS routes/signup-codes.js), gắn `data-nd="nm.diemCong"`.
  KHÔNG hiện `message` của POS (câu quầy có SĐT). Không có số nguyên dương → `nm.daNhanDiem`.
- A2 Lỗi: lời POS (`error`) như cũ, khoá `nm.loi` — khoá này CHỈ ở nhánh lỗi.
### B. Bảng "App KH cần gì từ POS" (src/kiemKhop/canTuPos.js)
- B1 Bỏ dòng `gio_vang_gia` (gia_mon[] — hợp đồng GET /gio-vang không có, không code nào đọc); dòng `gio_vang` kiểm đủ 5 trường hợp đồng trả.
- B2 Bỏ dòng "Nhiều địa chỉ" (ho_so_them co:false) — sổ địa chỉ v48 đã có (GET /toi dia_chi_ds; POST / PUT / DELETE /toi/dia-chi).
- B3 Thêm dòng `GET /ma-san-sale` (v53, không token) — /admin/kiemkhop gọi bằng `layMaSanSale` có sẵn.
### C. Báo phí bằng chữ ≤ 200 ký tự (src/diaChiGiao.js, src/components/KhoiGiao.jsx)
- C1 `ghepDiaChi` không vượt 200 nếu còn cách: giữ mã + đường + Phường đã chọn; tên phường sổ App không nhận ra (`phuongChu`) cắt theo từ / bỏ.
- C2 Chỉ đường đã quá (chữ sổ dài) → nhắc khách rút gọn bằng mục danh mục mới `gh.diaChi.dai` (data-nd), KHÔNG gửi POS.
- C3 Ca biên 200 / 201.
- Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin; mục mới tới được ở /admin: Đi tới màn Thanh toán → Chữ của màn này / Tìm chữ (nhóm `Thanh toán` đã gắn).
### D. Hợp đồng /api/nd
- D1 `thiet_ke/HOP_DONG_API_ND.md` chép đúng bản POS origin/main (có đoạn 16.11 `nguoi` là chuỗi hoặc null); bài ghim bản chép (thu_KHADMIN1 A1) cập nhật.

## Phạm vi
- viec/KH-KHOP-2/**
- src/components/NhanMa.jsx
- src/kiemKhop/canTuPos.js
- src/pages/KiemKhop.jsx
- src/diaChiGiao.js
- src/components/KhoiGiao.jsx
- src/noiDung/nd/giaoHang.js
- thiet_ke/HOP_DONG_API_ND.md
- cong_cu/thu_KHKHOP2.js
- cong_cu/thu_KHKHOP1.js
- cong_cu/thu_KHADMIN1.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~30 dòng app + ~150 dòng thử.
**Phương án đơn giản nhất đã xét:** sửa tại chỗ, dùng lại hàm có sẵn (`layMaSanSale`, `ghepDiaChi`, `nd`), không thư viện, không đổi POS.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa src/hoaDon.js, src/giaHang.js, src/datDon.js, MonO.jsx, TrangMon.jsx, GioHang.jsx, ThanhToan.jsx.
- KHÔNG push, KHÔNG worktree, KHÔNG npm ci / npm install, không đụng main.
