# KH-THU-TONG-1 — Báo cáo lỗi chạy thử toàn App (POS giả) — 06.12.2026

Máy chạy App thật (bản `src/` ở `c4cb522`, dựng bằng esbuild như các bài Chromium cũ) trong Chromium, POS giả `pos_gia.js` (hợp đồng `/api/kh` bản chép
**v38** — phiếu ghi v39 nhưng kho chưa có v39, xem `trang_thai.md` § Phát hiện) + kho nội dung `/api/nd` v1. Giờ giả: T4 09.12.2026 10:30 (giờ VN).
Công cụ đi luồng: `di_luong.js` (chạy lại: `NODE_PATH=$(npm root -g) node viec/KH-THU-TONG-1/di_luong.js [số luồng]`, ảnh ra `$LUU_ANH_DIR` hoặc `/tmp/may_thutong_anh`).
Ảnh của từng lỗi: `so_anh/T-xx.png` (nén 128 màu). Ảnh từng bước không vào kho (≈ 300 ảnh) — chạy lại công cụ là có.

Mức: **CHẶN** = mất tiền / đơn sai / khách kẹt không đi tiếp / thấy dữ liệu người khác / vỡ giao diện · **NÊN** sửa trước khai trương · **nhỏ**.

## Kết luận nhanh
- **Không thấy lỗi mức CHẶN.** Tiền / đơn đi đúng ở mọi ca đã thử: báo giá do POS tính, ví đủ / ví + QR / chỉ QR, PIN sai không tạo đơn, huỷ đơn chờ nhả ví,
  bấm "Đặt" hai lần chỉ MỘT `POST /don`, tải lại giữa chừng giữ đúng đơn, đăng xuất / khách khác đăng nhập xoá đúng dữ liệu máy (§8), không màn nào lộ dữ liệu khách khác.
- 4 lỗi **NÊN** sửa (T-01…T-04, đều ở luồng tiền / đơn — khách hoang mang, không mất tiền), 1 lỗi **NÊN** ở /admin (T-05), 7 lỗi **nhỏ**.

## Bảng lỗi
| Mã | Luồng / bước | Mức | Thấy gì → đúng ra | File + dòng (đọc thật) | Tái hiện | Ảnh |
|---|---|---|---|---|---|---|
| T-01 | L3 Theo dõi đơn (đơn chờ trả / đơn giao chờ trả) | NÊN | "Chi tiết đơn" chỉ có dòng món + phí giao + Tổng, KHÔNG có dòng giảm (hạng, mã, voucher, Mã Ahamove) → 70.000 + 22.000 mà "Tổng cộng 62.000đ" đúng lúc khách đang quét QR. Đúng ra: thêm dòng "Đã giảm" từ `don.giam` (v12) khi `hoa_don[]` rỗng | `src/pages/TheoDoiDon.jsx:196-210` (nhánh tự vẽ khi `docHoaDon(don)` rỗng: vẽ `mon[]`, `giao.phi`, `tong`, bỏ `giam`) | Đăng nhập → giỏ 2 Trà Lục Bảo, voucher → Thanh toán → Giao → tính phí → "Thanh toán qua QR" → xem Chi tiết đơn | so_anh/T-01.png |
| T-02 | L8 hết phiên giữa Thanh toán | NÊN | Bấm Đặt lúc token hết hạn (401) → App lặng lẽ về Trang chủ chế độ khách, không một lời báo; lần đặt thành "chưa rõ". Đúng ra: báo "Phiên đăng nhập đã hết — đăng nhập lại để tiếp tục" và mời về `/dangnhap?tiep=/thanhtoan` | `src/App.jsx:203` (`donPhien`: `thay('/trangchu')`, không `datThongBao`) | Thanh toán → (POS trả 401 `KH_TOKEN_SAI`) → bấm "Thanh toán qua QR" | so_anh/T-02.png |
| T-03 | L8 món vừa hết hàng | NÊN | Ở Thanh toán (mở thẳng, tải lại, Back, hoặc menu làm mới khi đang ở màn) giỏ có món `con_hang: false` → không báo giá, không lời giải thích, nút "Xác nhận" mờ, KHÔNG có nút "Về giỏ hàng". (Giỏ thì có nhãn "Hết hàng" và khoá "Tiếp tục".) Đúng ra: báo "<món> vừa hết" + nút về giỏ như nhánh lỗi POS | `src/pages/ThanhToan.jsx:126` (`coThe` = false → `dungBaoGia` không chạy), `:146` (`khoa`), `:330` (nút về giỏ chỉ khi `monLoi`) | Giỏ có Trà Lục Bảo → POS đổi món đó hết hàng → mở `/thanhtoan` | so_anh/T-03.png |
| T-04 | L3 Theo dõi đơn chờ trả | NÊN | "Huỷ đơn" một chạm là huỷ ngay, không hỏi lại — chạm nhầm lúc đang quét QR (nút ngay dưới mã) là mất đơn; tiền chuyển sau đó về ví chứ không thành đơn. Đúng ra: hỏi lại một lần (khuôn `HoiXoa` sẵn có) | `src/pages/TheoDoiDon.jsx:165-167` (`huy` gọi `huyDon` ngay), `:214` (nút); cùng khuôn (K4): `src/pages/ThanhToan.jsx:213-216`, `:274` ("Huỷ đơn đó" ở Thanh toán) | Đặt đơn ví + QR → ở màn QR bấm "Huỷ đơn" | so_anh/T-04.png |
| T-05 | L7 /admin › Đi tới màn | NÊN | 17 / 31 màn trong "Đi tới màn" cần đăng nhập khách (Tài khoản, Ví, Thanh toán, Kế hoạch, Trắc nghiệm…) → bấm là rơi vào màn Đăng nhập, danh sách không báo trước (thêm 2 màn Đổi quà về Ưu đãi vì công tắc `hien.dq` tắt — đúng QĐ); người sửa phải đăng nhập một tài khoản khách thật mới sửa được chữ trên các màn đó (vẫn tới được bằng "Tìm chữ"). Cờ `dn` đã tính nhưng không dùng. QĐ 14.11 hoãn "dữ liệu mẫu" → cần chủ quán chọn: (a) đánh dấu 🔒 "cần đăng nhập khách" trong danh sách, hoặc (b) làm dữ liệu mẫu | `src/components/CheDoSua.jsx:52` (`dn: !!e.canDN` không dùng), `:207` | /admin → Bật Chế độ sửa → Đi tới màn → "Tài khoản" | so_anh/T-05.png |
| T-06 | mọi màn có biểu tượng cửa hàng | nhỏ | Lỗi console mỗi lần vẽ: `<path> attribute d: Expected number, "… 0 2.2 2.2 0 010z"` — biểu tượng `i-store` (Lấy tại quầy…) cắt cụt nửa dưới. Lỗi chép nguyên từ demo | `src/noiDung/bieuTuongMua.js:4` (symbol `i-store`, cung cuối thiếu toạ độ y); demo `thiet_ke/app_kh_demo.html:1862` cùng lỗi | Mở bất kỳ màn nào, xem console | so_anh/T-06.png |
| T-07 | L7 /admin | nhỏ | Giờ hiện thô dạng máy: "2026-12-09T10:38:00 · Chủ quán Linh", "Phiên quản trị hết hạn lúc 2026-12-09T22:30:00". Đúng ra: `dinhDangNgay` (CLAUDE.md §6) | `src/pages/QuanTri.jsx:75`, `:124`; cùng khuôn (K4): `src/components/CheDoSua.jsx:141` ("Người khác vừa lưu … lúc {luc}"), `src/components/CheDoSuaBang.jsx:189` ("Có nháp chưa cập nhật · … · {luc}") | /admin → Lịch sử phiên bản | so_anh/T-07.png |
| T-08 | L3 Lịch sử đơn | nhỏ | Chính tả lệch: nhãn danh sách "Đã hủy", nút / Theo dõi đơn "Huỷ đơn", "Đã huỷ" | `src/noiDung/nd/donHang.js:138` (`dh.nhan.huy` = "Đã hủy") vs `:105` | Huỷ một đơn chờ → Tài khoản › Đơn hàng | so_anh/T-08.png |
| T-09 | Hỗ trợ | nhỏ (việc chủ quán) | `/taikhoan/hotro` trắng trơn khi chưa điền số điện thoại / Zalo / email ở /admin (mặc định rỗng). Lối vào ở Tài khoản ẩn đúng, nhưng link thẳng vẫn mở được màn trống. Chủ quán điền `ht.dienThoai`, `ht.zalo`, `ht.email` ở /admin TRƯỚC khai trương; App nên chuyển về Tài khoản khi chưa có | `src/pages/HoTro.jsx:8`, `src/noiDung/lienHe.js:6,12` | Mở `/taikhoan/hotro` | so_anh/T-09.png |
| T-10 | L7 Đi tới màn | nhỏ | Tên trùng / mã thô: "Thanh toán" ×2 (đơn / thẻ), "Trắc nghiệm" ×2, "Kế hoạch và nhắc việc · theomua", "Văn khấn và lễ cúng · vankhan" | `src/components/CheDoSua.jsx:52` (ghép `tham.tienich` thô; `tieuDe` trùng) | /admin → Đi tới màn | so_anh/T-10.png |
| T-11 | L2 Mật khẩu & mã PIN (bàn phím máy tính) | nhỏ | Bấm "Đặt mã PIN" rồi gõ 4 số + Enter: chấm điền đủ nhưng Enter không "Xác nhận" (tiêu điểm còn ở dòng phía sau bảng; `bam()` chặn Enter nổi lên `window`). Chạm số trên màn thì chạy đúng. Chỉ khách dùng máy tính | `src/components/bam.js:7` (`stopPropagation`), `src/components/PinSheet.jsx:40` (nghe `keydown` ở `window`) | Máy tính: Tài khoản › Mật khẩu & mã PIN › Đặt mã PIN → gõ 1234 Enter | so_anh/T-11.png |
| T-12 | L3 Giỏ hàng 360 px | nhỏ | Ở 360 px nút "Tiếp tục · chọn cách nhận hàng 40.000đ →" xuống 2 dòng, chữ gợi ý ô mã khuyến mãi bị cắt "(nếu c…". Không vỡ, không tràn ngang | CSS `.checkout-btn` / ô mã (giaoDien) — chưa khoanh dòng | Giỏ 2 món ở 360 × 844 | so_anh/T-12.png |

## Đã thử, chạy ĐÚNG (không ghi lỗi)
- L1: "/" → `/trangchu`; màn mở + "Bỏ qua"; Trang chủ đủ khối cho vãng lai (khối cần tài khoản mờ + 🔒); Menu 6 món, nhóm theo `nhom_ten`; lọc nhóm `/menu/nuoc-ep`;
  tìm không dấu "tra"; tìm không thấy có câu báo; nhu cầu ở Trang chủ → Menu lọc + "Xoá lọc"; Trang món: topping (hết hàng mờ, không chọn), ghi chú nhanh, số lượng,
  giá nút = (ly + topping) × số lượng; thêm xong về trang trước, giỏ đếm đúng; vãng lai bấm Tiếp tục → `/dangnhap?tiep=%2Fthanhtoan`; `/taikhoan` → đăng nhập.
- L2: mã sai hiện lời POS; khách mới → "Thông tin của bạn" (Tên + xưng hô bắt buộc, địa chỉ + mã giới thiệu tuỳ chọn); hai mật khẩu lệch / khớp; xong về đúng `tiep`;
  bảng Quà chào mừng một lần; Đăng xuất giữ `kh_sdt_may`, màn đăng nhập che số; sai mật khẩu một câu chung; quên mật khẩu → mã → "Đặt mật khẩu mới"; đổi mật khẩu
  (cần mật khẩu cũ); đặt PIN (chạm số).
- L3: voucher tự chọn, mã GIAM10, ví đủ (Trừ ví) + dòng "Trong đó trả bằng Quà chào mừng", ví thiếu (ví + QR, "Đã giữ … trong ví"), PIN sai giữ bảng, huỷ đơn chờ
  nhả ví, đơn chờ chặn đặt đơn mới ("Bạn có đơn … đang chờ trả"), tiền QR về → Theo dõi đổi trạng thái, giỏ dọn đúng một lần, Lịch sử đơn 3 đơn.
- L4: Giao tận nơi — ô đường / phường (danh sách 126 phường Hà Nội), người nhận điền sẵn, Tính phí → "Ahamove hiểu là … · Đúng địa chỉ này", phí 22.000đ + "Mã Ahamove
  của quán giảm 10.000đ", "Xem chỗ ghim", câu không hoàn của POS, đặt QR, Theo dõi: thẻ Ahamove + tài xế + "Gọi tài xế". "Lấy vị trí": ở máy thử (trang `https` giả,
  Chromium không cấp toạ độ thật) báo "Chưa lấy được vị trí chính xác" — đúng nhánh lỗi; nhánh có toạ độ CẦN thử trên điện thoại thật.
- L5: Ví (số dư + Quà chào mừng còn hạn), chọn gói nạp, Thanh toán nạp (chỉ QR) → tiền về "Đã nạp 105.000đ vào ví!"; Hạng thành viên so sánh + Thanh toán thẻ →
  "Chào mừng hội viên Bạc", Ưu đãi đổi sang thẻ hạng; Thẻ quà: mua (chỉ QR) → "Thẻ quà sẵn sàng / Xem thẻ đã mua"; `/nhanqua?ma=` mã điền sẵn, xoá khỏi địa chỉ,
  "Đã cộng 100.000đ"; Giới thiệu bạn bè (mã, Chia sẻ, đã mời, thưởng tháng); `/tai?ma=BILL123` → Ưu đãi mã điền sẵn → "Đã cộng 25 điểm". Đổi điểm lấy quà: công tắc
  `hien.dq` mặc định TẮT → không có nút (đúng QĐ; chưa thử màn Đổi quà).
- L6: trắc nghiệm 60 câu + câu khí hậu → kết quả, "Đồng ý lưu", Trên 80 % (hiện gợi ý món) / Dưới 80 % (không); Kế hoạch, Văn khấn, Ngày cần nhớ, Uống thuốc (thêm thuốc,
  nhắc 07:30); Đăng xuất xoá `kh_kehoach`, `kh_tracnghiem`, `kh_tom_tat`, `kh_chu`, `kh_token`; khách khác đăng nhập cùng máy không thấy dữ liệu của khách trước.
  (Ghi âm trong Kế hoạch: KHÔNG thử — cần micro thật.)
- L7: /admin sai / đúng mật khẩu, Bật Chế độ sửa, Đi tới màn (31 màn, ảnh từng màn), bút ✎ sửa chữ → Lưu (nháp) → Cập nhật toàn bộ → máy khách khác thấy chữ mới,
  ẩn khối Giờ vàng (công tắc `hien.home.gv`) → khách không còn ô Giờ vàng; bản 2 → Lịch sử → Quay lại bản 1 thành bản 3 (không xoá gì) → khách thấy lại chữ bản 1.
- L8: quán đóng (lời POS + "Quán đang nghỉ, mở lại 07:00 ngày mai", nút khoá); POS 500 (Menu: lời POS + "Thử lại"; Thanh toán: "Chưa đọc được số dư · Bấm để thử lại";
  Tài khoản hiện bản tóm tắt trên máy); mạng chậm 3 s (khung chờ + vòng xoay rồi dữ liệu); bấm Đặt hai lần → 1 `POST /don`; tải lại ở Theo dõi đơn giữ nguyên QR;
  đăng nhập lại sau 401 → Thanh toán báo "Lần đặt trước chưa rõ kết quả · Gửi lại đúng đơn này"; Back / Tiến giữa Menu ↔ Trang món; đường dẫn lạ → "Không tìm thấy trang".

## Các luồng đã đi (A1) — mỗi dòng một cỡ màn, tên ảnh `L<luồng>_<cỡ>_<nn>_<bước>.png`
| Luồng | Cỡ | Số bước | Các bước (mỗi bước một ảnh) |
|---|---|---|---|
| L1 | 1280 | 18 | man_mo · trang_chu · trang_chu_cuon · menu · menu_loc_nhom · menu_tim_tra_khong_dau · menu_tim_khong_thay · loc_nhu_cau_ngu_ngon · trang_mon · chon_topping_2_phan · topping_het_khong_chon · ghi_chu · so_luong_2 · da_them_quay_lai · gio_hang · bam_tiep_tuc_moi_dang_nhap · uu_dai_vang_lai · tai_khoan_vang_lai_chuyen_dang_nhap |
| L1 | 360 | 18 | man_mo · trang_chu · trang_chu_cuon · menu · menu_loc_nhom · menu_tim_tra_khong_dau · menu_tim_khong_thay · loc_nhu_cau_ngu_ngon · trang_mon · chon_topping_2_phan · topping_het_khong_chon · ghi_chu · so_luong_2 · da_them_quay_lai · gio_hang · bam_tiep_tuc_moi_dang_nhap · uu_dai_vang_lai · tai_khoan_vang_lai_chuyen_dang_nhap |
| L1 | 390 | 18 | man_mo · trang_chu · trang_chu_cuon · menu · menu_loc_nhom · menu_tim_tra_khong_dau · menu_tim_khong_thay · loc_nhu_cau_ngu_ngon · trang_mon · chon_topping_2_phan · topping_het_khong_chon · ghi_chu · so_luong_2 · da_them_quay_lai · gio_hang · bam_tiep_tuc_moi_dang_nhap · uu_dai_vang_lai · tai_khoan_vang_lai_chuyen_dang_nhap |
| L1 | 430 | 18 | man_mo · trang_chu · trang_chu_cuon · menu · menu_loc_nhom · menu_tim_tra_khong_dau · menu_tim_khong_thay · loc_nhu_cau_ngu_ngon · trang_mon · chon_topping_2_phan · topping_het_khong_chon · ghi_chu · so_luong_2 · da_them_quay_lai · gio_hang · bam_tiep_tuc_moi_dang_nhap · uu_dai_vang_lai · tai_khoan_vang_lai_chuyen_dang_nhap |
| L2 | 1280 | 23 | dang_nhap · nhap_ma · ma_sai · thong_tin_cua_ban · thong_tin_da_dien · tao_mat_khau · mk_lech · mk_khop · dang_ky_xong · dong_bang_qua_chao · tai_khoan · da_dang_xuat · dang_nhap_may_nho_so · mk_sai · dang_nhap_mk_xong · quen_mk_nhan_ma · quen_mk_dat_moi · quen_mk_xong · man_mat_khau_pin · doi_mk_xong · pin_bang · pin_nhap_lai · pin_xong |
| L2 | 360 | 23 | dang_nhap · nhap_ma · ma_sai · thong_tin_cua_ban · thong_tin_da_dien · tao_mat_khau · mk_lech · mk_khop · dang_ky_xong · dong_bang_qua_chao · tai_khoan · da_dang_xuat · dang_nhap_may_nho_so · mk_sai · dang_nhap_mk_xong · quen_mk_nhan_ma · quen_mk_dat_moi · quen_mk_xong · man_mat_khau_pin · doi_mk_xong · pin_bang · pin_nhap_lai · pin_xong |
| L2 | 390 | 23 | dang_nhap · nhap_ma · ma_sai · thong_tin_cua_ban · thong_tin_da_dien · tao_mat_khau · mk_lech · mk_khop · dang_ky_xong · dong_bang_qua_chao · tai_khoan · da_dang_xuat · dang_nhap_may_nho_so · mk_sai · dang_nhap_mk_xong · quen_mk_nhan_ma · quen_mk_dat_moi · quen_mk_xong · man_mat_khau_pin · doi_mk_xong · pin_bang · pin_nhap_lai · pin_xong |
| L2 | 430 | 23 | dang_nhap · nhap_ma · ma_sai · thong_tin_cua_ban · thong_tin_da_dien · tao_mat_khau · mk_lech · mk_khop · dang_ky_xong · dong_bang_qua_chao · tai_khoan · da_dang_xuat · dang_nhap_may_nho_so · mk_sai · dang_nhap_mk_xong · quen_mk_nhan_ma · quen_mk_dat_moi · quen_mk_xong · man_mat_khau_pin · doi_mk_xong · pin_bang · pin_nhap_lai · pin_xong |
| L3 | 1280 | 21 | bang_qua_chao_mung · gio_2_mon · ma_giam_GIAM10 · thanh_toan · thanh_toan_cuon · bat_vi · bang_pin · dat_vi_qr_xong · theo_doi_da_tra_cuon · gio_truoc_dat_2 · thanh_toan_2_vi_qr · bang_pin_2 · pin_sai · dat_vi_qr_xong · hoi_huy · da_huy · thanh_toan_chi_qr · dat_qr_xong · sau_tien_ve · lich_su_don · gio_sau_tien_ve |
| L3 | 360 | 21 | bang_qua_chao_mung · gio_2_mon · ma_giam_GIAM10 · thanh_toan · thanh_toan_cuon · bat_vi · bang_pin · dat_vi_qr_xong · theo_doi_da_tra_cuon · gio_truoc_dat_2 · thanh_toan_2_vi_qr · bang_pin_2 · pin_sai · dat_vi_qr_xong · hoi_huy · da_huy · thanh_toan_chi_qr · dat_qr_xong · sau_tien_ve · lich_su_don · gio_sau_tien_ve |
| L3 | 390 | 21 | bang_qua_chao_mung · gio_2_mon · ma_giam_GIAM10 · thanh_toan · thanh_toan_cuon · bat_vi · bang_pin · dat_vi_qr_xong · theo_doi_da_tra_cuon · gio_truoc_dat_2 · thanh_toan_2_vi_qr · bang_pin_2 · pin_sai · dat_vi_qr_xong · hoi_huy · da_huy · thanh_toan_chi_qr · dat_qr_xong · sau_tien_ve · lich_su_don · gio_sau_tien_ve |
| L3 | 430 | 21 | bang_qua_chao_mung · gio_2_mon · ma_giam_GIAM10 · thanh_toan · thanh_toan_cuon · bat_vi · bang_pin · dat_vi_qr_xong · theo_doi_da_tra_cuon · gio_truoc_dat_2 · thanh_toan_2_vi_qr · bang_pin_2 · pin_sai · dat_vi_qr_xong · hoi_huy · da_huy · thanh_toan_chi_qr · dat_qr_xong · sau_tien_ve · lich_su_don · gio_sau_tien_ve |
| L4 | 390 | 11 | bang_qua_chao_mung · thanh_toan · chon_giao · lay_vi_tri_gps · go_phuong · chon_phuong · tinh_phi · dung_dia_chi · bang_tien_giao · dat_giao_xong · theo_doi_co_tai_xe |
| L5 | 390 | 21 | bang_qua_chao_mung · uu_dai · vi · chon_goi_nap · thanh_toan_nap · nap_qr · nap_tien_ve · hang_bac · thanh_toan_the · the_qr · the_tien_ve · the_qua · mua_the_qua · the_qua_qr · the_qua_tien_ve · nhan_qua_link · nhan_qua_xong · moi_ban_be · tai_ma_bill · tai_vao_diem · nhan_diem_xong |
| L6 | 390 | 20 | bang_qua_chao_mung · trac_nghiem · trac_nghiem_bat_dau · trac_nghiem_cau_11 · trac_nghiem_khi_hau · trac_nghiem_ket_qua · dong_y_luu · phu_hop_tren_80 · goi_y_mon · phu_hop_duoi_80 · ke_hoach · van_khan · ngay_le · uong_thuoc · them_thuoc · da_them_thuoc · dang_xuat · khach_khac_dang_nhap · khach_khac_ke_hoach · khach_khac_trac_nghiem |
| L7 | 390 | 47 | admin_dang_nhap · admin_sai_mk · admin_bang · che_do_sua_trang_chu · di_toi_man · Trang_chủ · Menu · Món · Giỏ_hàng · Thanh_toán · Ưu_đãi · Hạng_thành_viên · Thanh_toán · Ví_của_tôi · Nạp_tiền_vào_ví · Thẻ_quà_tặng · Mua_thẻ_quà_tặng · Nhận_thẻ_quà · Đổi_quà_bằng_điểm · Quà_đã_đổi · Tài_khoản · Giới_thiệu_bạn_bè · Thông_tin_cá_nhân · Mật_khẩu_mã_PIN · Đơn_hàng · Hỗ_trợ · Mã_thành_viên · Đăng_nhập · Cài_App · Tải_App · Trắc_nghiệm · Trắc_nghiệm · Kết_quả_thể_trạng · Kế_hoạch_và_nhắc_việc · Kế_hoạch_và_nhắc_việc_theomua · Văn_khấn_và_lễ_cúng_vankhan · sua_chu · luu_nhap · bang_an_khoi · an_khoi_gio_vang · xem_lai_cap_nhat · da_cap_nhat · cap_nhat_ban_2 · lich_su · xem_ban_1 · hoi_quay_lai · da_quay_lai |
| L8 | 390 | 19 | bang_qua_chao_mung · quan_dong_trang_chu · quan_dong_thanh_toan · mon_het_menu · mon_het_gio_hang · mon_het_thanh_toan · pos_500_menu · pos_500_thanh_toan · pos_500_tai_khoan · mang_cham_0_5s · mang_cham_4s · bam_dat_hai_lan · tai_lai_theo_doi · truoc_het_phien · het_phien_bam_dat · dang_nhap_lai_thanh_toan · back_ve_menu · tien_ve_mon · trang_la |

Bỏ / không thử được (ghi rõ lý do): ghi âm trong Kế hoạch (cần micro thật); "Lấy vị trí" có toạ độ (cần GPS thật — xem L4); thông báo đẩy "Đơn đã sẵn sàng"
(POS mặc định tắt THONG-BAO-1 → 404, App ẩn); Đổi điểm lấy quà (công tắc `hien.dq` tắt); Universal Link / khung App iPhone (cần máy iPhone); trình duyệt Zalo (cần máy thật).
L2 ở 360 / 430 chạy bản công cụ gõ PIN bằng bàn phím → chính là ảnh tái hiện T-11; 390 / 1280 chạm số → PIN đặt đúng.

## Phát hiện / câu hỏi cho chủ quán (không phải lỗi code)
- Màn đăng ký không có ô "Tôi đồng ý Điều khoản & Chính sách bảo vệ dữ liệu cá nhân" (phiếu ghi "nếu có"). Sổ quyết định chưa có mục này — chủ quán quyết có cần
  trước khai trương không (Nghị định 13/2023 về dữ liệu cá nhân; App Store cũng đòi link chính sách).
- Liên hệ hỗ trợ (`ht.dienThoai`…) đang rỗng → xem T-09.

## Đề xuất nhóm việc sửa (mỗi nhóm ≤ 1 phiếu)
| Phiếu gợi ý | Lỗi | Model | File đụng tới |
|---|---|---|---|
| KH-SUA-TONG-1 "tiền / đơn rõ ràng" | T-01, T-03, T-04 | Opus (màn tiền, có bài Chromium; bật lại ca BIẾT LỖI T-01, T-03 của `thu_KHTONG1.js`) | `src/pages/TheoDoiDon.jsx`, `src/pages/ThanhToan.jsx`, `src/noiDung/nd/donHang.js` (chữ mới) |
| KH-SUA-TONG-2 "hết phiên có lời báo" | T-02 | Sonnet | `src/App.jsx` (`donPhien` + `Thongbao`), `src/noiDung/nd/khungChung.js` (chữ) — bật ca BIẾT LỖI T-02 |
| KH-SUA-TONG-3 "/admin gọn" | T-05 (sau khi chủ quán chọn a/b), T-07, T-10 | Sonnet | `src/components/CheDoSua.jsx`, `src/pages/QuanTri.jsx`, `src/noiDung/quanTri.js` |
| KH-SUA-TONG-4 "lặt vặt" | T-06, T-08, T-09, T-11, T-12 | Sonnet | `src/noiDung/bieuTuongMua.js`, `src/noiDung/nd/donHang.js`, `src/pages/HoTro.jsx`, `src/components/PinSheet.jsx` hoặc `bam.js`, CSS giỏ |
