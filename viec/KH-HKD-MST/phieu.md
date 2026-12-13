# KH-HKD-MST — thông tin hộ kinh doanh theo lựa chọn chủ quán 13.12 17:12 (ẩn số GCN + người đại diện; MST kèm ngày / nơi cấp)

## Mục tiêu
Thư `TRA_LOI_CONGBO_GUI_POS_APPKH_13122026.md` (chat Thông báo website, 17:15): chủ quán chốt ô "Hiện trên web" ở POS › Thông tin quán: Tên hộ CÓ · Địa chỉ CÓ ·
Mã số thuế CÓ · Số GCN KHÔNG (trùng MST) · Ngày cấp, Nơi cấp CÓ · Người đại diện KHÔNG. Web không được để trống chỗ / nhãn trống.
Trước việc này: số GCN null → ngày / nơi cấp BIẾN MẤT (chỉ nối sau số GCN) ở chân trang và /ve-tu-quy-duong; chân trang MST đứng đầu dòng với nhãn "MST" không dấu hai chấm.

## Nghiệm thu
- Chân trang ≥ 1024 px (lựa chọn 17:12): "Hộ kinh doanh …" · "Địa chỉ: …" · "Mã số thuế: <số> · cấp ngày … tại …" · "Điện thoại: … · Email: …"; không dòng "Đăng ký kinh doanh số" / "Chủ hộ".
- Đủ ô: như cũ ("Đăng ký kinh doanh số: … · cấp ngày … tại …", MST trùng không lặp, "Chủ hộ: …").
- /ve-tu-quy-duong (390 + 1280): Tên hộ · Địa chỉ · Mã số thuế kèm "· <nơi> cấp ngày <ngày>"; không dòng Giấy chứng nhận / Người đại diện.
- Mục mới `ct.hkd.mstDau` "Mã số thuế:" (nhóm Chân trang) sửa được ở /admin; kiemDanhMuc sạch; tới được ở /admin (Đi tới màn Trang chủ → Chữ của màn này). K9 / K10.

## Phạm vi
- viec/KH-HKD-MST/phieu.md
- viec/KH-HKD-MST/bang_chung_do.txt
- viec/KH-HKD-MST/trang_thai.md
- src/components/PhapLy.jsx
- src/pages/VeTuQuyDuong.jsx
- src/noiDung/nd/phapLy.js
- cong_cu/thu_KHHKDMST.js
- cong_cu/thu_KHCHANTRANG3.js
- cong_cu/no_chu_cung.txt
- thiet_ke/QUYET_DINH_APPKH.md

## Bài thử cũ sửa
- cong_cu/thu_KHCHANTRANG3.js — chỉ phần Chromium D3: chủ quán 17:12 đổi luật, số GCN ẩn thì ngày / nơi cấp nối sau MST và nhãn "Mã số thuế:" (trước: bỏ ngày / nơi cấp, nhãn "MST")

## Ngân sách
~10 dòng src + ~120 dòng thử. **Phương án đơn giản nhất:** một biến `cap` dùng chung, nối sau số GCN nếu có, không thì sau MST.
