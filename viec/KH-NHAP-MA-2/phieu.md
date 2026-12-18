# KH-NHAP-MA-2 — hợp đồng v61 (+ v60): màn Nhập mã hoá đơn nối POST /nhap-ma-bill; bỏ nút "Nhận ưu đãi khách mới"; QR bill cũ + ô mã Ưu đãi → /nhapma
<!-- Việc thường [Th] (App chỉ HIỆN số POS trả, không tính tiền). Thư POS THONG_BAO_POS_GUI_APPKH_17122026b (v60) + THONG_BAO_POS_GUI_APPKH_18122026 (v61, main d37c83d).
     Chủ quán 18.12 09:11: "đọc là triển khai những gì cần làm". Chuẩn bị trên nhánh từ 17.12 tối (thư TRA_LOI_APPKH_GUI_POS_17122026c). -->
## Mục tiêu
1. Hợp đồng v61 (gồm Ghi chú v60 hoan_ngoai — App đã đọc từ KH-HOAN-NGOAI) chép từng byte; Kiểm khớp: don_hoan_ngoai_v60, quan_ma_bill_v61, vi_tien_thua_v61.
2. /nhapma gửi `POST /nhap-ma-bill` (nhapMaBill, trong CUA_CAN_DONG_Y); thẻ kết quả đọc NGUYÊN số POS qua `docKetQua` (src/maBill.js, hàm thuần): +điểm, "Điểm ×k" (k > 1),
   câu `ly_do_diem.error` POS khi điểm 0, "+x tiền thừa vào ví", "Số dư ví", "Điểm hiện có" (tong_diem), "Mã này bạn đã nhận rồi" (da_nhan_truoc); 429 → "thử lại sau {giay} giây"
   (thu_lai_sau_giay); MA_SAI_DANG / DON_DA_TICH_DIEM đúng câu POS. Ô mã bàn phím số (mã 8 số; mã cũ 6 ký tự hết hạn theo hạn POS, mặc định 24 giờ).
3. Bỏ nút "Nhận ưu đãi khách mới" (POS v61 luôn 400 UU_DAI_DANG_TAT): gỡ NhanMa.jsx + 10 khoá nm.* chỉ nó dùng (giữ nm.loi). Ưu đãi: khối "Nhập mã trên hoá đơn" = hàng mở /nhapma.
4. Link QR bill cũ `?ma=` → /nhapma điền sẵn (không tự gửi); đăng nhập xong còn mã → /nhapma; /tai trong App có mã → /nhapma. QR bill mới chỉ /tai (không mã) — không đổi gì.
5. Lịch sử ví: `tien_thua` có tên dòng `vt.loai.tien_thua` (sửa được ở /admin › Ví).
6. Dạng nhóm ô mã: App chia nhóm 4 cố định (đúng `ma_bill { do_dai: 8, nhom: [4,4] }` POS gửi); KHÔNG đọc `ma_bill` để dựng ô — đơn giản, POS đổi dạng thì báo App (Kiểm khớp có mục quan_ma_bill_v61 để thấy).
## Phạm vi
viec/KH-NHAP-MA-2/phieu.md
viec/KH-NHAP-MA-2/hop_dong_v61.md
viec/KH-NHAP-MA-2/bang_chung_do.txt
viec/KH-NHAP-MA-2/trang_thai.md
viec/KH-NHAP-MA-2/so_anh/
viec/KH-THU-TONG-1/pos_gia.js
thiet_ke/HOP_DONG_API_KH.md
src/api.js
src/App.jsx
src/maBill.js
src/luongDangNhap.js
src/viTien.js
src/kiemKhop/canTuPos.js
src/pages/NhapMaBill.jsx
src/pages/UuDai.jsx
src/pages/TaiApp.jsx
src/components/NhanMa.jsx
src/noiDung/nd/nhapMa.js
src/noiDung/nd/loiQuay.js
src/noiDung/nd/taiKhoan.js
src/noiDung/nd/viTien.js
cong_cu/no_chu_cung.txt
cong_cu/thu_KHNHAPMA2.js
cong_cu/thu_KHNHAPMA.js
cong_cu/thu_KHKHOP2.js
cong_cu/thu_KHND3c.js
cong_cu/thu_KHUI3d.js
cong_cu/thu_KHTAI1.js
cong_cu/thu_KHNHANH1.js
cong_cu/thu_KHDONGY2.js
cong_cu/thu_KHLINK1.js
cong_cu/thu_KHXEM1.js
cong_cu/thu_KHVC2.js
cong_cu/thu_KHHD59.js
cong_cu/thu_KHIOSWEB1.js
cong_cu/thu_KHQUA1.js
src/noiDung/manNhom.js
viec/KH-NHAP-MA-2/doi_chieu_demo.md
## Bài cũ đổi theo luật mới
<!-- KHÔNG miễn: mỗi bản sửa ĐỎ trên gốc, xanh trên nhánh. -->
- cong_cu/thu_KHNHAPMA.js — A3 cửa /nhan-diem → /nhap-ma-bill + docKetQua + 429; A5 thêm lối vào từ Ưu đãi + maSan; B2 mất mạng chặn /nhap-ma-bill.
- cong_cu/thu_KHKHOP2.js — A1–A6 + P1/P2: NhanMa.jsx (baoNhanDiem, /nhan-diem) → NhapMaBill (docKetQua, /nhap-ma-bill).
- cong_cu/thu_KHND3c.js — NhanMa.jsx gỡ khỏi danh sách tệp A1 + câu gốc; 3 khoá nm.* gỡ khỏi bảng chữ gốc; thêm ca "NhanMa.jsx gỡ, nm.nhanMoi… không còn".
- cong_cu/thu_KHUI3d.js — B2 Ưu đãi: <NhanMa> / #ma-bill → <HangNhapMa> / .nmb-vao; B3 đăng nhập xong + link ?ma= → /nhapma.
- cong_cu/thu_KHTAI1.js — A1 ?ma= → /nhapma (không /uudai); A2/K5 /tai trong App có mã → /nhapma, ô #nmb-o.
- cong_cu/thu_KHNHANH1.js — D3 nhận mã ở /nhapma (NhapMaBill lamMoi) thay ô mã Ưu đãi.
- cong_cu/thu_KHDONGY2.js — N1 CUA_CAN_DONG_Y thêm nhap-ma-bill (6 cửa).
- cong_cu/thu_KHLINK1.js, cong_cu/thu_KHXEM1.js — dichSauDangNhap còn mã → /nhapma.
- cong_cu/thu_KHVC2.js — B6 bỏ nm.daThemVi khỏi danh sách + ca "nm.nhanMoi / nm.daThemVi đã gỡ".
- cong_cu/thu_KHHD59.js — A1 hợp đồng PHIEN_BAN ≥ 61.
- cong_cu/thu_KHDONGY2.js (thêm) — B3/B5 Chromium: nhận mã qua /nhapma + /nhap-ma-bill (403 CHUA_DONG_Y → đồng ý → gửi lại).
## Soát vòng 1 (KHÔNG ĐẠT) — sửa
- ly_do_diem hiện dưới số điểm cả khi điểm > 0 (×1 thay vì ×k — hợp đồng v61); 429 đếm ngược + khoá nút tới hết `thu_lai_sau_giay`, thiếu trường → lời POS (không số bịa);
  he_so lẻ (1,5) hiện; canDangNhap bỏ nhánh uudai + mã (mã nhận ở /nhapma); maSan đổi khi đang ở /nhapma → ô nhận mã mới; Ưu đãi: công tắc hien.ud.nhapMa + manNhom uudai gắn nhóm Nhập mã;
  3 bài Chromium cũ (KHDONGY2 B3/B5, KHIOSWEB1 A5, KHQUA1 1.13) theo luật mới; thêm ca tiền thừa chuỗi / âm / 0.
## Bài thử cũ sửa
<!-- Sửa CHỈ ở phần Chromium (cổng chạy KHONG_TRINH_DUYET=1 → bản gốc vẫn xanh trên mã nhánh); phần trình duyệt chạy thật ở máy làm việc, ghi trong trang_thai.md. -->
- cong_cu/thu_KHIOSWEB1.js — A5 Chromium: Universal Link ?ma= → /nhapma, ô #nmb-o điền sẵn (luật KH-NHAP-MA-2)
- cong_cu/thu_KHQUA1.js — 1.13 Chromium: /menu?ma= → /nhapma (luật KH-NHAP-MA-2)
## Nghiệm thu
- Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin: nmb.ok.heSo, nmb.ok.tienThua, nmb.ok.soDu, nmb.ok.daNhan, nmb.loiNhieuLan (nhóm "Nhập mã hoá đơn"), vt.loai.tien_thua (nhóm Ví)
  — mục mới tới được ở /admin: Đi tới màn → Nhập mã hoá đơn / Ví → Chữ của màn này / Tìm chữ.
- Thử tay: (1) Ưu đãi → "Nhập mã hoá đơn" → gõ 8 số trên bill vãng lai tiền mặt có tiền thừa → thấy +điểm và "+…đ tiền thừa vào ví". (2) Ví → Lịch sử: dòng "Tiền thừa hoá đơn".
  (3) Gõ lại cùng mã → "Mã này bạn đã nhận rồi".
