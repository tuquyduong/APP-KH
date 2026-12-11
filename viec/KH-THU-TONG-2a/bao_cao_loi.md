# KH-THU-TONG-2a — Thử như khách thật trước thử tổng CN 13.12 (máy THỬ, không sửa code) — 11.12.2026

Cách thử: bản dựng THẬT (`vite build`, giống Cloudflare) của `main` e8db606, xuất ra `/tmp` (kho không đổi), chạy trong Chromium + POS giả
`viec/KH-THU-TONG-1/pos_gia.js` (hợp đồng v52: sổ địa chỉ, hộp tin, voucher xét, nhãn món, thông tin quán, Web Push bật). Công cụ: `di_thu.js` (cách chạy ở đầu tệp).
- **Trạng thái a** = như hiện tại (Chính sách bản 1, Điều kiện GD chung tắt, POS chưa bắt buộc đồng ý).
- **Trạng thái b** = sau lần gộp cuối 19:30 T7: bản xuất sửa tạm `PHIEN_BAN_CHINH_SACH = 2`, `BAT_DIEU_KIEN = true`; POS giả `dong_y_bat_buoc = 2`, khách cũ đã đồng ý bản 1.
- Cỡ: 390×844 mọi luồng (a và b); b thêm 360, 430, 1280 cho Trang chủ / Menu / Trang món / giỏ / đăng ký / Tài khoản / Hồ sơ / Thanh toán / giao / sổ địa chỉ.
- Mỗi bước tự kiểm: tràn ngang, phần tử thò ra ngoài màn, chữ "nợ", chữ lạ (NaN / undefined / null đ / {biến}), lỗi trang / console. **Không bước nào bị** (trừ /admin hiện
  chỗ điền `{kieu}` trong bảng tìm chữ — đúng, đó là chữ mẫu cho người sửa).

Mức: **CHẶN** khai trương · **CẦN SỬA** trước khai trương · **NHỎ**.

## Kết quả: 0 CHẶN · 2 CẦN SỬA · 6 NHỎ

| Mã | Mức | Màn | Thấy gì → đúng ra | Tái hiện | File:dòng (đã đọc) | Ảnh |
|---|---|---|---|---|---|---|
| C1 | CẦN SỬA | Mở App / đăng nhập (b) | Khách cũ còn Quà chào mừng chưa báo: bảng "Bạn được tặng Quà chào mừng" ĐÈ lên màn "Cập nhật điều khoản" — màn đồng ý bị phủ mờ, không bấm được "Đồng ý và tiếp tục" tới khi đóng bảng quà; hai hộp chồng nhau ngay lần đầu mở App sau 19:30. Đúng ra: hỏi đồng ý trước, bảng quà sau (hoặc không hiện khi còn màn đồng ý) | Khách cũ (dong_y 1) có quà còn hạn, máy chưa từng báo quà → mở App / đăng nhập bằng mật khẩu | `src/App.jsx:452` (BangQuaChao vẽ khi `dangNhap`, không xét `canHoiDongY`); lớp: `src/giaoDien/demo_1.css:191` `.sheet` z-index 90 > `src/giaoDien/chinh_sach.css:44` `.dy-man` z-index 80 | anh/C1_qua_chao_de_man_dong_y_390.png, _1280.png, C1_dang_nhap_mat_khau_390.png |
| C2 | CẦN SỬA | Thanh toán › Giao tận nơi | Địa chỉ sổ (mặc định) đã chọn sẵn, khách bấm "Lấy địa chỉ giao hàng bằng vị trí của tôi": ô xanh "Đã xác định…" nhưng ô đường VẪN là chữ của địa chỉ sổ ("12 Láng Hạ, ngõ 3"), phường bị ẩn mà vẫn gửi → báo phí `"<mã vị trí chỗ đang đứng>, 12 Láng Hạ, ngõ 3, Phường Láng, Hà Nội"`. Khách đang ở chỗ khác → ghim một nơi, chữ một nơi; shipper nhầm (giao sai do địa chỉ thì không hoàn tiền). Đúng ra: lấy vị trí thì xoá chữ / phường của địa chỉ sổ (hoặc nhắc "kiểm tra lại số nhà") — chủ quán chọn | Khách có sổ → Thanh toán → Giao tận nơi → Lấy vị trí → Tính phí | `src/components/KhoiGiao.jsx:83` (`datViTri` chỉ đổi vị trí + `soId=null`, giữ `o.duong`, `o.phuong`), `:95` (`layViTri`), `:121` (ghép `duong` + `o.phuong` cũ) | anh/C2_lay_vi_tri_giu_chu_dia_chi_so_390.png, C2_tinh_phi_vi_tri_moi_chu_cu_390.png |
| N1 | NHỎ | Menu kiểu Highlands (khi bật ở /admin) | Tấm chọn › "Theo nhu cầu" liệt kê cả nhu cầu không có món nào (Bổ khí) → chọn ra "Chưa có món phù hợp". Trang chủ thì ẩn đúng | /admin bật Kiểu Highlands → Menu → nút chọn nhóm → Bổ khí | `src/pages/Menu.jsx:61` (thiếu `nhuCauCoMon` như `src/pages/TrangChu.jsx:138`) | anh/N1_HL_nhu_cau_khong_mon_390.png |
| N2 | NHỎ | Xoá tài khoản | "Khi xoá, bạn sẽ mất: Số dư ví: 30.000đ · Quà chào mừng: 30.000đ" — hai dòng ngang hàng, khách hiểu là mất 60.000đ; quà nằm TRONG số dư (hợp đồng v40/v32). Đúng ra "Trong đó Quà chào mừng: …" (chủ quán sửa được ở /admin, khoá `xtk.mat.quaChao`) | Khách mới có quà → Tài khoản › Xoá tài khoản | `src/pages/XoaTaiKhoan.jsx:24`, chữ `src/noiDung/nd/chinhSach.js:36` | anh/N2_xoa_tk_vi_va_qua_390.png |
| N3 | NHỎ | Thanh toán | Giỏ đã vẽ voucher TU200K mờ + lý do (khách không chọn), sang Thanh toán lại hiện khối "Voucher chưa dùng được: TU200K: Đơn chưa đủ tối thiểu…" — lặp, khách tưởng mình đã chọn. Không sai tiền | Giỏ có voucher chưa đủ điều kiện → Thanh toán | `src/App.jsx:208` (`dsGui` gửi mọi voucher ví), `src/pages/ThanhToan.jsx:154`, `:346` | anh/N3_gio_voucher_mo_390.png, N3_thanh_toan_lap_voucher_390.png |
| N4 | NHỎ | Thanh toán › Giao | Địa chỉ sổ có tên phường cũ / quầy gõ (vd "Phường Trung Hoà"): chip ghi phường nhưng ô Phường trống; báo phí theo sổ vẫn đúng, nhưng khách sửa chữ đường thì phường mất hẳn (`"45 Trần Duy Hưng, ngõ 2, Hà Nội"`) | Sổ có phường ngoài 126 phường mới → chọn chip → sửa chữ → Tính phí | `src/components/KhoiGiao.jsx:87` + ô `OPhuong` `:160` (chỉ nhận mục trong danh sách) | anh/N4_phuong_cu_o_trong_390.png |
| N5 | NHỎ | Màn "Cập nhật điều khoản" ở máy tính 1280 | Hai nút "Đồng ý và tiếp tục" / "Để sau" kéo dài hết bề ngang (~1236 px) | Máy tính, khách cũ đăng nhập | `src/giaoDien/chinh_sach.css:44` (`.dy-man` không giới hạn bề rộng) | anh/N5_man_dong_y_1280.png |
| N6 | NHỎ (vận hành) | Thanh toán — App bản cũ còn mở khi POS đã gõ 2 | Trang mở từ trước 19:30 (bản 1) bấm Đặt → màn đồng ý → đồng ý gửi bản 1 → POS vẫn chặn → câu đỏ "Để tiếp tục, bạn cần đọc và đồng ý…" lặp, không đặt được tới khi tải lại App. Không đơn, không trừ tiền (2 lượt cùng khoá, 0 đơn). Cách tránh: gõ số 2 ở POS SAU khi bản mới đã lên; khách tải lại App là hết | Bản a + POS `dong_y_bat_buoc` 2 → đặt đơn | `src/api.js:94` (gửi lại MỘT lần rồi trả lỗi gốc — đúng hợp đồng v50) | anh/N6_app_cu_pos_2_390.png |

## Đã thử, chạy ĐÚNG
- **Trang chủ** (a, b; 360/390/430/1280): tab Bán chạy nhất · Ưu đãi nhiều nhất · Món mới · Hot · Đặc biệt đúng món theo `nhan[]`; chip màu POS; "Mới" không vẽ từ `moi`
  (Trà Lục Bảo đủ 2 nhãn); chuông 🔔 số 2 → Hộp tin vãng lai (tin chung + mời đăng nhập), chạm tin mở Menu + gửi `/cham` một lần; chân trang chỉ ở Trang chủ, đủ thông tin hộ
  kinh doanh; b thêm 5 dòng Điều kiện GD chung ở nhóm Chính sách, a chỉ Chính sách riêng tư.
- **Menu**: chip nhãn trên tên món, lọc nhóm, tìm không dấu, không thấy có câu báo; kiểu Highlands (bật qua kho nội dung): nút chọn nhóm (nhóm quán → Bán chạy … Đặc biệt →
  Thẻ · Nạp · Tất cả → Theo nhu cầu), nhóm Bán chạy, 🔍 tìm.
- **Trang món**: ô vàng "Không phải thuốc" có ở món có nhu cầu / chip "Hợp:" / "Công dụng:", KHÔNG ở topping không công dụng; đặt trước khối công dụng, trên nút Thêm; nút
  "Nghe giới thiệu"; "Xem giới thiệu" mở lớp video youtube-nocookie (bấm mới phát, như demo: phát không tiếng); thêm giỏ → giỏ đếm đúng → vãng lai "Tiếp tục" → Đăng nhập.
- **Đăng ký mới** (a, b; 360/390/430/1280): a "…đồng ý với Chính sách riêng tư"; b MỘT ô hai văn bản, hai liên kết `<a>` chảy liền trong câu (cụm dài được ngắt dòng
  tự nhiên — đúng thiết kế KH-DKGD), chạm liên kết mở bảng đọc tại chỗ, ô không bị tích; chưa tích → nút Hoàn tất mờ; gửi `dong_y_chinh_sach` = 1 (a) / 2 (b); khách
  mới không bị hỏi lại.
- **Khách cũ (b)**: màn "Cập nhật điều khoản" (hai liên kết đọc, Đồng ý / Để sau) → `POST /toi/dong-y {2}` → tải lại không hỏi nữa; "Để sau" → thoát phiên, về Menu, giữ
  dữ liệu máy. Trạng thái a: không hỏi.
- **DONG-Y-2 (b)** — 4 cửa: Đặt đơn (2 lượt `POST /don` CÙNG khoá → 1 đơn, tự sang màn QR), Nhận điểm bằng mã bill (+25 điểm), Đổi quà (−100 điểm, voucher mới),
  Nhập thẻ quà (+100.000đ): mỗi cửa → câu POS "Để tiếp tục, bạn cần đọc và đồng ý Chính sách của quán" + màn đồng ý → đồng ý → tự làm tiếp đúng một lần; "Để sau" → không gửi lại.
- **Đặt tại quầy + giao Ahamove**: voucher mờ + lý do POS ở giỏ, không chạm được; QR → tiền về; giao: địa chỉ mặc định chọn sẵn kèm ghi chú shipper, chạm địa chỉ khác
  đổi chữ + ghi chú, báo phí `{ dia_chi_id }`, "Ahamove hiểu là…" → đặt, `giao.ghi_chu` gửi đúng, voucher ship tự áp khi giao, thẻ tài xế.
- **Sổ địa chỉ (Hồ sơ)**: thêm (kèm lấy vị trí → `ma_vi_tri`, không hiện mã), sửa chỉ gửi khoá đã đổi, đặt mặc định, xoá có hỏi lại.
- **Tài khoản / Hồ sơ**: hai dòng "Thông báo đơn hàng" + "Ưu đãi & tin mới" (câu mới "Bật để không bỏ lỡ khuyến mãi…"); Email / Giới tính CHỈ ở b, lưu `PUT /toi {email, gioi_tinh}`;
  "Về Tứ Quý Đường & chính sách"; /dieu-kien-giao-dich (cả a — mở bằng đường dẫn; `?dieu=10`); xoá tài khoản bằng mật khẩu → POS xoá, máy xoá hết kể cả số nhớ.
- **Kế hoạch, trắc nghiệm**: thêm thuốc nhắc 07:30; 60 câu → hỏi chia sẻ → kết quả có câu "không phải chẩn đoán bệnh".
- **Hai khách một máy** (a, b): Linh dùng (sổ, tin đơn, thuốc, trắc nghiệm, giỏ) → Đăng xuất (còn `kh_sdt_may` + dữ liệu công khai) → "Không phải bạn?" → Nam: giỏ trống,
  hộp tin chỉ tin chung, không thuốc / kết quả / địa chỉ / đơn / tên của Linh; b: Nam được hỏi đồng ý.
- **/admin**: Chế độ sửa, Đi tới màn 36 màn (có Về TQĐ, Điều kiện GD chung, Hộp tin; màn cần khách có 🔒), Tìm chữ ra đúng mục cho: Không phải thuốc, không phải chẩn
  đoán, Thông báo đơn hàng, Ưu đãi & tin mới, Điều kiện giao dịch, Ghi chú cho shipper, Địa chỉ đã lưu, Bán chạy, Ưu đãi nhiều nhất, Kiểu Menu, Về Tứ Quý Đường; bảng sửa
  ô "không phải thuốc" không có công tắc ẩn.
- **POS thiếu dữ liệu**: món không giá hạng / không nhãn / `con_hang: null`, `/quan` thiếu số, POS cũ v42: ẩn mục, không số bịa, không vỡ.

## Không thử được ở máy (để thử tay sáng CN)
Bật thông báo thật (Chromium không cho quyền thông báo — chỉ thấy câu "Máy đang chặn…"), tin đẩy chạm mở đúng chỗ, máy iPhone chung chuyển sang khách sau ở trạng thái TẮT;
tiếng đọc / video YouTube thật (mạng máy thử chặn); GPS thật; App iPhone TestFlight; Ahamove bản thử thật; tiền QR về thật.
