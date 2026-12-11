# KH-SO-DIA-CHI — Sổ địa chỉ giao hàng (hợp đồng /api/kh v48, POS SO-DIA-CHI-1)
<!-- Chủ quán chọn cách B (sổ ở POS) 08.12; POS gộp v48 CHỐT 11.12 13:25 (thư THONG_BAO_POS_GUI_APPKH_11122026b). Việc thường [Th], chat App KH làm. -->
## Mục tiêu
1. Tài khoản › Thông tin cá nhân › Giao hàng: sổ tối đa 5 địa chỉ có tên (Nhà / Cơ quan / Khác hoặc khách gõ), một mặc định — Thêm · Sửa · Xoá (hỏi lại) · Đặt làm mặc định.
   Ô theo thứ tự chủ quán chốt: vị trí (khoá, không hiện mã) → chữ → Phường (chỉ khi KHÔNG có vị trí) → Ghi chú cho shipper. Có vị trí thì không cần chữ.
2. Thanh toán › Giao tận nơi: hàng "Địa chỉ đã lưu" (thay 3 địa chỉ đã giao trên máy khi có sổ); mặc định chọn sẵn; chạm = điền chữ / vị trí + ghi chú của địa chỉ;
   Tính phí gửi `{ dia_chi_id }`. Khách sửa chữ / phường / vị trí → bỏ chọn, gửi chữ như cũ.
3. Ghi chú máy đang giữ tạm (`kh_ghi_chu_giao`) gửi MỘT lần lên địa chỉ mặc định (`PUT /toi/dia-chi/<id> { ghi_chu }`) rồi bỏ bản máy.
4. POS chưa có sổ (không trả `dia_chi_ds`) → ô một địa chỉ như trước (App chạy được cả trước khi POS lên bản).
## Phạm vi
thiet_ke/HOP_DONG_API_KH.md (chép v48), src/kiemKhop/canTuPos.js, src/api.js (themDiaChi / suaDiaChi / xoaDiaChi), src/soDiaChi.js (mới, thuần),
src/components/SoDiaChi.jsx (mới), src/pages/HoSo.jsx, src/components/KhoiGiao.jsx, src/noiDung/nd/taiKhoan.js + giaoHang.js + loiQuay.js (6 mã lỗi v48), src/noiDung/quanTri.js (khoá nút xoá khi sửa), src/kehoach.js (văn khấn bỏ mã vị trí), src/giaoDien/giao_hang.css + so_dia_chi.css (mới), src/main.jsx,
viec/KH-THU-TONG-1/pos_gia.js (sổ giả, bật bằng `tinh.soDiaChi`). Bài thu_KHSODIACHI (mới); sửa theo: thu_KHHD47, thu_KHADMIN1, thu_KHND3c.
## Nghiệm thu
- A1 Sổ: thêm (POST đúng thân), sửa (PUT chỉ khoá đổi), xoá (hỏi lại → DELETE), đặt mặc định (PUT { mac_dinh: true }); đủ 5 → ẩn Thêm + câu báo; thiếu tên / chữ → báo, không gửi.
- A2 Thanh toán: chọn sẵn mặc định, ghi chú điền theo địa chỉ, báo phí { dia_chi_id }; sửa ô → gửi chữ; không hiện mã Plus Code.
- A3 Ghi chú máy lên sổ một lần, bản máy bỏ; mở lại không gửi lần hai.
- A4 POS cũ → ô một địa chỉ cũ.
- A5 mọi thứ mới có khoá + `data-nd`, sửa được ở /admin: hs.so.* (18 khoá, nhóm Hồ sơ), loiQuay.<6 mã v48> (nhóm Báo lỗi từ quầy), gh.so (Thanh toán); gh.ghiChu.goiY đổi đúng chữ dùng chung v48.
  Mục mới tới được ở /admin: Đi tới màn Thông tin cá nhân / Thanh toán → Chữ của màn này / Tìm chữ (nhóm Hồ sơ, Thanh toán đã gắn sẵn trong manNhom.js).
- A6 360 / 390 / 430 không tràn; không lỗi JS; ảnh ở so_anh/.
## Bài thử cũ sửa
- cong_cu/thu_KHADMIN1.js — ca D7: thêm 'hs.so.xoa' (chỉ mở hỏi lại) và 'hs.so.xoa.hoi' (chữ câu hỏi) vào nhóm KHONG_XOA; nút xoá thật hs.so.xoa.co vào NUT_KHOA_KHI_SUA (quanTri.js) — số ca không đổi
- cong_cu/thu_KHND3c.js — ca D1: thêm src/components/SoDiaChi.jsx vào danh sách tệp dùng khoá taiKhoan.js (DUNG_TEP) — sổ địa chỉ của Hồ sơ là thành phần riêng; số ca không đổi
- cong_cu/thu_KHHD47.js — ca A1 nới "hợp đồng đúng v47" thành "từ v47 trở lên, còn Ghi chú v46 + v47, bản chép v47 còn nguyên" (cùng cách KH-HD-47 nới thu_KHHD45); số ca không đổi
## Thử tay (chủ quán, trên điện thoại)
1. Tài khoản › Thông tin cá nhân › Giao hàng → "+ Thêm địa chỉ" → chạm "Cơ quan", gõ địa chỉ → Lưu địa chỉ.
2. Chạm "Đặt làm mặc định" ở địa chỉ khác → địa chỉ đó lên đầu, có nhãn Mặc định.
3. Giỏ hàng → Thanh toán → Giao tận nơi → chạm từng địa chỉ trong "Địa chỉ đã lưu" → Tính phí giao.
