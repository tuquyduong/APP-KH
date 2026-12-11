# KH-SUA-THU-1 — Sửa lỗi máy tự thử tìm ra (KH-THU-TONG-2a): C1 · C2 · N1 · N2 · N4 · N5
<!-- Chat App KH giao máy làm việc 11.12 tối. Nguồn: viec/KH-THU-TONG-2a/bao_cao_loi.md (file:dòng + ảnh anh/). Chủ quán chốt C2 + N2 lúc 21:45 11.12. Việc thường [Th]. -->
## Mục tiêu
- C1 (CẦN SỬA) Bảng "Quà chào mừng" (`.sheet` z 90) không đè màn "Cập nhật điều khoản" (`.dy-man` z 80): còn phải hỏi đồng ý (`canHoiDongY`) thì CHƯA hiện bảng quà;
  đồng ý xong mới hiện — cờ `kh_qua_bao` chưa ghi nên không mất lần báo. Chỉ sửa điều kiện vẽ `<BangQuaChao>` ở `src/App.jsx`.
- C2 (CẦN SỬA, chủ quán 21:45) Thanh toán › Giao tận nơi: đang chọn một địa chỉ sổ (kể cả mặc định chọn sẵn) mà bấm "Lấy địa chỉ giao hàng bằng vị trí của tôi" → bảng hỏi
  "Bạn đang ở chỗ khác "<tên>"?" — [Giao tới chỗ tôi đang đứng] lấy vị trí + XOÁ chữ số nhà / đường, Phường, ghi chú cho shipper của địa chỉ sổ; [Vẫn giao tới "<tên>"] giữ
  địa chỉ sổ, không lấy vị trí. Cách HẸP (chat chốt soát vòng 2 — không mở rộng luật giao hàng trước khai trương): hỏi khi chữ trong ô BẮT NGUỒN từ địa chỉ sổ (đã chọn chip /
  mặc định, KỂ CẢ khi khách đã sửa chữ / Phường hay "Bỏ vị trí"); khách tự gõ (không từ sổ) rồi lấy vị trí → như cũ, giữ Phường khách chọn. Luật báo phí KH-MUA-5 (07.12 15:55)
  GIỮ NGUYÊN: `"<mã>, <đường>, <Phường>, Hà Nội"` — ô Phường ẩn khi có vị trí nhưng Phường đã lưu vẫn gửi (KH-GIAO-TK-2). POS trả DIA_CHI_KHONG_CO → xoá chữ / Phường / ghi chú /
  vị trí của địa chỉ đã mất, không hỏi về nó. Sổ địa chỉ (Hồ sơ) khi SỬA một địa chỉ có sẵn: cùng câu hỏi (cùng lỗi ghép chữ cũ với vị trí mới).
- N1 Menu Highlands › "Theo nhu cầu" chỉ liệt kê nhu cầu có món (`nhuCauCoMon` như Trang chủ).
- N2 (chủ quán 21:45) Xoá tài khoản: "Số dư ví: 30.000đ (trong đó Quà chào mừng: 30.000đ)" một dòng; quà chỉ khi POS gửi số > 0.
- N4 Địa chỉ sổ có phường ngoài 126 phường mới (vd "Phường Trung Hoà"): ô Phường hiện tên đó; khách chỉ sửa chữ đường → báo phí GIỮ phường.
- N5 Màn đồng ý ở máy tính: nội dung một cột ≤ 560 px (như bảng nổi màn rộng), nút không kéo hết bề ngang.
- KHÔNG làm N3 (máy khác), N6 (vận hành). Không đụng src/hopTin.js, src/api.js, src/voucherGio.js, src/dungMenu.js, src/tiengNhac.js, src/nhacMay.js, TiengNhac.jsx, src/chinhSach.js.
## Phạm vi
- src/App.jsx — một dòng `<BangQuaChao>` (C1)
- src/components/KhoiGiao.jsx — `soChu`, `hoiViTri`, `giaoChoDangDung`, `vanGiaoSo`, `HoiViTri`, `OPhuong` nhận `phuongCu`, DIA_CHI_KHONG_CO (C2, N4)
- src/components/SoDiaChi.jsx — hỏi khi sửa, cờ `boPhuong` (C2)
- src/soDiaChi.js — `oSuaTuSo`, `thanSuaDiaChi` (C2)
- src/diaChiGiao.js — `ghepDiaChi` nhận `phuongChu` (N4)
- src/pages/Menu.jsx — N1
- src/pages/XoaTaiKhoan.jsx — N2
- src/giaoDien/man_rong.css — N5
- src/noiDung/nd/giaoHang.js
- src/noiDung/nd/soDiaChi.js
- src/noiDung/nd/chinhSach.js
- thiet_ke/QUYET_DINH_APPKH.md
- cong_cu/thu_KHSUATHU1.js — bài mới
- cong_cu/thu_KHVI2.js — bài cũ đổi theo luật mới (đỏ trên gốc)
- cong_cu/thu_KHIOSWEB2.js — bài cũ xin miễn (dưới)
- viec/KH-SUA-THU-1/**
## Nghiệm thu
- A1 (C1) Khách chưa đồng ý + có quà chưa báo: màn đồng ý không bị phủ, nút "Đồng ý và tiếp tục" bấm được; cờ quà chưa ghi; đồng ý xong → bảng quà hiện. Khách đã đồng ý → bảng quà như cũ.
- A2 (C2) Hỏi đúng lúc (chọn sổ / mặc định / sau "Bỏ vị trí" của địa chỉ sổ / sau khi khách sửa chữ của địa chỉ sổ); hai nút đúng việc; báo phí sau "Giao tới chỗ tôi đang đứng" =
  "<mã>, <chữ khách gõ>, Hà Nội" (không chữ / Phường / ghi chú cũ); "Vẫn giao" → `{ dia_chi_id }`; khách tự gõ (không từ sổ) / không có sổ / thêm địa chỉ mới → không hỏi, Phường khách
  chọn vẫn gửi. Sổ địa chỉ (sửa): [Không — tôi đang ở "<tên>"] giữ chữ — PUT gửi `ma_vi_tri` mới (+ `phuong: null` khi địa chỉ đang có Phường — luật sẵn có của `thanDiaChi`: có vị trí
  thì không Phường), không gửi `chu`; [Đúng — …] xoá chữ + ghi chú, Lưu gửi `phuong: null` khi ô không có Phường (POS bỏ phường cũ, kể cả phường ngoài 126 phường / phường kèm vị trí);
  khách TỰ chọn Phường mới hoặc "Bỏ vị trí" → bỏ cờ, Phường khách chọn được gửi đúng.
- A5 (C1, soát vòng 2) màn đồng ý bật giữa chừng (`hoiDY`, KH-DONG-Y-2) → bảng quà cũng không vẽ.
- A3 (N1, N2, N4, N5) như mục tiêu; quà 0đ không hiện ("Quà chào mừng: 0đ" của bản gốc là số bịa — K3).
- A4 Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin. Khoá thêm: `gh.viTri.hoi`, `gh.viTri.dangDung`, `gh.viTri.van` (nhóm Thanh toán), `hs.so.viTri.khac`, `hs.so.viTri.day` (nhóm Hồ sơ);
  đổi chữ mặc định `xtk.mat.quaChao`. Mục mới tới được ở /admin: Đi tới màn Thanh toán / Thông tin cá nhân → Chữ của màn này / Tìm chữ (manNhom: thanhtoan ⊃ Thanh toán; thongtin ⊃ Hồ sơ, Thanh toán).
## Bài thử cũ sửa
- cong_cu/thu_KHIOSWEB2.js — ca Chromium B2: khối "Khi xoá, bạn sẽ mất" chờ dòng ví "… (trong đó Quà chào mừng: …)" (N2, chủ quán 21:45) thay hai dòng; phần không trình duyệt không đổi (bản gốc vẫn xanh trên code PR)
## Bài thử cũ đổi theo luật mới (ĐỎ trên gốc — không xin miễn)
- thu_KHVI2: A3 — `<BangQuaChao>` chỉ khi `khachToi && !chuaDongY && !hoiDY` (C1).
## Câu hỏi
- Q1 (N4) chọn cách gọn: ô Phường HIỆN tên phường cũ của sổ (có ✕ để bỏ), báo phí giữ tên đó khi khách chỉ sửa chữ đường; chọn phường mới / ✕ / xoá chữ ô → bỏ tên cũ.
  Không tự đoán phường mới (phường cũ có thể bị chia).
## Phát hiện
- thu_KHIOSWEB5 (Chromium) đỏ SẴN trên gốc 4355809: "A1 danh sách quét phủ MỌI trang … — thongbao" (tuyến /thongbao của KH-THONG-BAO chưa có trong danh sách quét). Không thuộc việc này.
