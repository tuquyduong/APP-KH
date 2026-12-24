# KH-HD64 — chép hợp đồng /api/kh v62 + v63 + v64 (POS origin/main 2be4389): Giờ vàng mức riêng từng món + giá báo trước, Quán tặng, hệ số điểm
<!-- Việc thường [Th] (chỉ hiện — App không tính tiền / điểm). Thư POS `THONG_BAO_POS_GUI_APPKH_18122026c.md`. Không cửa mới, không mã lỗi mới. Model: Opus (chat làm thẳng). -->
## Mục tiêu
1. thiet_ke/HOP_DONG_API_KH.md = bản POS mới nhất: v64 (viec/KH-HD64/hop_dong_v64.md) rồi v66 (mục 8–9, viec/KH-HD64/hop_dong_v66.md) — trùng từng byte.
2. v62 GIOVANG-1 (luật chủ quán GV-TRUOC-1 13.12):
   - `gia_mon[]` → % RIÊNG từng món (nhãn món, nhãn ảnh, Trang món); món thật sự giảm = mã trong `gia_mon` (mon[] có thể gồm món không giảm được).
   - Các món khác % → chữ chung "giảm đến X%" (Ưu đãi, đầu nhóm Giờ vàng ở Menu), "tới −X%" (ô Trang chủ, dải / banner App tự viết); cùng % giữ câu cũ.
   - `uu_dai_gv_sap` (trước giờ): thẻ Menu nhãn MỜ "Mở lúc HH:MM · giá" (khách vẫn mua giá thường); tab Giờ vàng ở Ưu đãi: thẻ mờ không bấm được, giá báo trước + giá gốc gạch, hết hàng "Đã bán hết";
     Trang món: "…: còn X (−Y%). Đặt trước HH:MM vẫn tính giá thường." theo cỡ đang chọn (cỡ POS báo trước null → không câu Giờ vàng). POS báo trước `null` cho món (đợt đã rẻ hơn) → món không dính Giờ vàng
     ở MỌI chỗ (một hàm `gvCuaMon` — giaHang.js). Giá báo trước chỉ hiện khi giờ mở khớp /gio-vang (`gvSapHien`). KHÔNG nút "Nhắc tôi".
   - Giờ vàng vừa chạy → lấy lại /menu ngầm ngay (giá thật `uu_dai` thay giá báo trước).
3. v63 TANG-TAY-1: lịch sử điểm `type: "quan_tang"` → "Quán tặng" (chữ /admin, không lộ lý do nội bộ); voucher `nguon: "quan_tang"` → chip "Quán tặng".
4. v64 DIEM-HESO-2: `he_so_diem` > 1 → nhãn "×N điểm" (thẻ món + Trang món, công tắc /admin); `diem_du_kien` > 0 → "Dự kiến nhận N điểm" dưới Tổng cộng (giỏ + Thanh toán); đang trả một phần bằng quà chào mừng → ẩn (POS tính khi không dùng quà). App không tự cộng / nhân.
5. Kiểm khớp: gio_vang kiểm thêm gia_mon; dòng mới menu_gv_sap_v62, diem_quan_tang_v63, voucher_quan_tang_v63, menu_he_so_v64, bao_gia_diem_v64.
7. KH-GV-TRONG-TAB (chủ quán 20.12 19:30, chọn phương án B — sổ thiet_ke/QUYET_DINH_APPKH.md): giá Giờ vàng CHỈ ở tab Giờ vàng (Ưu đãi › Giờ vàng, nhóm Giờ vàng ở Menu,
   Trang món mở từ đó — dấu lịch sử `gv`). Chỗ khác: `anGioVang` (giaHang.js) — giá thường, không nhãn. "Ưu đãi nhiều nhất" bỏ món chỉ giảm nhờ Giờ vàng. Giỏ: nhãn "Giờ vàng"
   cạnh giá món được giảm (`gio.gvNhan`). Banner / dải Giờ vàng mở nhóm Giờ vàng (`DICH_GV`). Demo duyệt: trang "So sánh hai cách hiện giá Giờ vàng" + "Giờ vàng: giỏ hàng và chỗ mời khách".
6. Sửa kèm (phát hiện khi chụp demo): nhãn "Đã bán hết" trên thẻ món bị ".prod-img > *{position:relative}" đè → ô nhỏ lệch; trả lại lớp phủ cả ảnh.
8. v65 DIEM-HESO-3 (thư `THONG_BAO_POS_GUI_APPKH_21122026_DIEMHESO3.md`, POS gộp #256): `he_so_diem` 1 – 10 bước 0,5 → "×1,5 điểm" (dấu phẩy);
   `nhan_diem_dot { he_so, den }` → số là hệ số đợt + dòng 2 "tới dd/mm" (một nhãn, không vẽ cả hai); App không tự cộng / nhân điểm. Kiểm khớp: dòng menu_diem_dot_v65.
   Chủ quán chọn 23.12 (demo F + ngày như G): nhãn điểm là viên nhỏ góc phải trên ẢNH món (thẻ Menu + Trang món), không còn dưới giá.
9. v66 LOI-NHO-1 (thư `THONG_BAO_POS_GUI_APPKH_22122026_LOINHO1.md`, POS gộp #258): chỉ đổi chữ câu lỗi máy chủ — App hiện nguyên câu POS, so `code`; kiểm App không có chữ
   "flash" nào khách thấy. HOP_DONG = bản POS v66 (trùng từng byte viec/KH-HD64/hop_dong_v66.md; v64 giữ để đối chiếu).
10. Điều kiện giao dịch chung BẢN 2 (chủ quán 24.12 07:57: "việc 2 ra bản mới ngay không có sót. Cần nhất quán tất cả luôn"): tệp mới
   `src/noiDung/coDinh/dieu_kien_v2.md` (bản 1 giữ nguyên — bằng chứng khách đã đồng ý), `PHIEN_BAN_DIEU_KIEN = 2`; đăng 24.12, hiệu lực 31.12 (Điều 13: 7 ngày).
   6 dòng đổi, đối chiếu code POS: 2.3 (xác nhận lại theo Điều 13), 5.4 (làm tròn — lamTron.js), 7.3 (đơn Giờ vàng mất giảm hạng cả đơn — chonGioVang), 8.3 (quà chào mừng
   không tích điểm, nhân điểm món / đợt không nhân dồn, mã hoá đơn áp thêm, đơn Giờ vàng 0 điểm), 8.4 ("Giờ vàng"; đơn có giảm Giờ vàng không dùng voucher / mã %, trừ voucher
   giao hàng), dòng hiệu lực. Khách KHÔNG phải đồng ý lại. App: món đang giảm Giờ vàng ẩn nhãn "×N điểm" (gvDangGiam). Báo POS + chat Thông báo website.
## Phạm vi
viec/KH-HD64/phieu.md
viec/KH-HD64/hop_dong_v64.md
viec/KH-HD64/hop_dong_v66.md
viec/KH-HD64/bang_chung_do.txt
viec/KH-HD64/trang_thai.md
viec/KH-HD64/doi_chieu_demo.md
viec/KH-HD64/chup_demo.js
viec/KH-HD64/chup_demo_hang.js
viec/KH-HD64/chup_diem_anh.js
viec/KH-HD64/so_anh/*
viec/KH-THU-TONG-1/pos_gia.js
thiet_ke/HOP_DONG_API_KH.md
src/gioVang.js
src/giaHang.js
src/heThong.js
src/quangCao.js
src/datDon.js
src/App.jsx
src/main.jsx
src/components/GiaMon.jsx
src/components/MonO.jsx
src/components/OGioVang.jsx
src/pages/TrangMon.jsx
src/pages/UuDai.jsx
src/pages/GioHang.jsx
src/pages/Menu.jsx
src/dungMenu.js
src/dieuHuong.js
src/monPos.js
src/components/KhoiGoiYMon.jsx
thiet_ke/QUYET_DINH_APPKH.md
src/noiDung/coDinh/dieu_kien_v2.md
src/chinhSach.js
cong_cu/thu_KHDKGD.js
cong_cu/thu_KHDIACHICS.js
cong_cu/thu_KHDIEUSO.js
thiet_ke/trao_doi/THONG_BAO_APPKH_GUI_POS_CONGBO_24122026.md
thiet_ke/trao_doi/TRA_LOI_APPKH_GUI_POS_20122026.md
cong_cu/thu_KHMENUHL2.js
cong_cu/thu_KHTN3.js
cong_cu/thu_KHQC1.js
cong_cu/thu_KHUI5d.js
cong_cu/thu_KHUI5g.js
src/giaoDien/gio_vang_diem.css
src/giaoDien/menu_deu.css
src/noiDung/nd/menu.js
src/noiDung/nd/khungChung.js
src/noiDung/nd/taiKhoan.js
src/noiDung/nd/trangChu.js
src/kiemKhop/canTuPos.js
cong_cu/thu_KHHD64.js
cong_cu/thu_KHDOI1.js
cong_cu/thu_KHKHOP1.js
cong_cu/thu_KHKHOP2.js
cong_cu/thu_KHNHAPMA2.js
cong_cu/thu_KHUUDAIGON.js
cong_cu/thu_KHDOTCO.js
cong_cu/thu_KHHD56.js
cong_cu/thu_KHANHNHAN.js
cong_cu/thu_KHND2.js
cong_cu/thu_KHND3b.js
cong_cu/thu_KHUI3a.js
## Bài cũ đổi theo luật mới
<!-- KHÔNG miễn: bản sửa ĐỎ trên gốc, xanh trên nhánh. -->
- cong_cu/thu_KHDOI1.js — B7 "lịch sử điểm hiện nguyên reason POS" → vẫn vậy, TRỪ quan_tang (v63, luật chủ quán 13.12: khách thấy "Quán tặng").
- cong_cu/thu_KHKHOP1.js — A1 "không dòng nào đòi gia_mon" → hợp đồng v62 có gia_mon: chỉ dòng gio_vang kiểm.
- cong_cu/thu_KHKHOP2.js — B1 cùng lý do.
- cong_cu/thu_KHNHAPMA2.js — A1 (2 ca) "hợp đồng = bản v61 từng byte / phien_ban 61" → bản chép v61 còn nguyên + hợp đồng ≥ 64.
- cong_cu/thu_KHUUDAIGON.js — C2 (2 ca) "món chưa tới giờ chỉ −X% lúc HH:MM, không số tiền" → v62 POS báo trước giá: hiện giá + giá gốc gạch; hết hàng "Đã bán hết".
  C1 + C2 (KH-GV-TRONG-TAB): tab Ưu đãi nhiều nhất truyền maGv; tab Giờ vàng vẽ thẻ trongGv.
- cong_cu/thu_KHMENUHL2.js — S2: dungUuDai truyền maGv (bỏ món chỉ giảm nhờ Giờ vàng — KH-GV-TRONG-TAB).
- cong_cu/thu_KHTN3.js — A2 "món đang Giờ vàng VẪN ở Ưu đãi" → luật 20.12: món chỉ giảm nhờ Giờ vàng KHÔNG ở phần Ưu đãi.
- cong_cu/thu_KHQC1.js — B4/C2, cong_cu/thu_KHUI5d.js — A3 (2 ca) + A4, cong_cu/thu_KHUI5g.js — C2.2 (2 ca): đích banner / dải Giờ vàng 'menu' → 'giovang' (nhóm Giờ vàng — luật 20.12).
- cong_cu/thu_KHDOTCO.js — G1/G4 (Chromium) "thẻ món Menu + Trang món mở thẳng hiện giá Giờ vàng; Phổ Nhĩ đứng đầu Ưu đãi mới" → luật 20.12: giá Giờ vàng xem ở tab Giờ vàng (và Trang món mở từ tab đó); Menu thường, Ưu đãi nhiều nhất, Trang món mở thẳng giữ giá thường.
- cong_cu/thu_KHHD56.js — B1 (Chromium) cỡ Lớn Giờ vàng: mở Trang món từ tab Giờ vàng; mở thẳng không giá Giờ vàng.
- cong_cu/thu_KHANHNHAN.js — món E thêm `dot` + `gia_dot` + ca mới B4 (món chỉ giảm nhờ Giờ vàng không vào nhóm "Nhiều ưu đãi nhất") — gốc 15/1 đỏ.
- Dữ liệu mẫu (KHÔNG đổi điều kiện kiểm — trên gốc vẫn xanh, đúng như mong đợi): cong_cu/thu_KHTN3.js món GIAM là món giảm của ĐỢT nhưng thiếu `dot` / `gia_dot` — theo hợp đồng v54 `uu_dai` không `dot` chỉ có thể là Giờ vàng, nên thêm `dot` + `gia_dot` cho đúng hợp đồng (ca KHTN3 "món chỉ giảm nhờ Giờ vàng" dùng bản bỏ `dot`).
- Phần Chromium theo luật 20.12 (KH-GV-TRONG-TAB): cong_cu/thu_KHUI3a.js E1/D5/E2 (nhãn + giá Giờ vàng xem trong nhóm Giờ vàng; Menu thường không nhãn), cong_cu/thu_KHUI5d.js A5 + cong_cu/thu_KHUI5g.js E1 (banner / dải Giờ vàng → /menu/gio-vang), cong_cu/thu_KHUUDAIGON.js C1 (Cà phê Muối chỉ giảm nhờ Giờ vàng không ở "Ưu đãi nhiều nhất") + D6 (xem ở tab Giờ vàng).
- Đường đi / dữ liệu mẫu (không đổi điều kiện): cong_cu/thu_KHND3b.js E1 vào Trang món qua ô "Giờ vàng" của Menu rồi về "Tất cả"; cong_cu/thu_KHND2.js món mẫu giảm đợt thêm `dot` + `gia_dot`.
- cong_cu/thu_KHDKGD.js A5, cong_cu/thu_KHDIACHICS.js A0 (+ kiểm địa chỉ ở cả bản 2), cong_cu/thu_KHDIEUSO.js A4 (bản đang dùng dẫn đúng Điều 9) — "Điều kiện đang dùng bản 1" → bản 2 (chủ quán 24.12); gốc đỏ: 24/1 · 4/3 · 4/1. KHDKGD B1 (Chromium) đọc dòng hiệu lực bản 2 + không "Flash".
## Bài thử cũ sửa
- cong_cu/thu_KHDOTCO.js — ca G1/G4 (phần trình duyệt, luật chủ quán 20.12 KH-GV-TRONG-TAB): giá Giờ vàng xem ở tab Giờ vàng; Menu thường, "Ưu đãi nhiều nhất", Trang món mở thẳng không giá Giờ vàng. Trên gốc chạy trình duyệt: 137/3 đỏ.
- cong_cu/thu_KHHD56.js — ca B1 (phần trình duyệt, cùng luật): cỡ Lớn Giờ vàng mở Trang món từ tab Giờ vàng; mở thẳng không 32.830đ. Trên gốc chạy trình duyệt: 35/1 đỏ.
- cong_cu/thu_KHUI3a.js — ca E1/D5/E2 (phần trình duyệt, cùng luật): nhãn / giá Giờ vàng xem trong nhóm Giờ vàng của Menu; Menu thường không nhãn.
- cong_cu/thu_KHND3b.js — ca E1 (phần trình duyệt): chỉ đổi ĐƯỜNG ĐI (vào Trang món qua ô "Giờ vàng" của Menu, rồi về "Tất cả"); điều kiện kiểm giữ nguyên.
- cong_cu/thu_KHND2.js — dữ liệu mẫu: món giảm đợt thêm `dot` + `gia_dot` cho đúng hợp đồng v54 (`uu_dai` không `dot` chỉ là Giờ vàng); điều kiện kiểm giữ nguyên.
## Nghiệm thu
- Mọi thứ mới khách thấy có khoá + `data-nd`, sửa được ở /admin: gio.gvNhan (Giỏ hàng), menu.gv.khungDen (Menu), gv.nhan.truocGia, gv.ghi.sapC, mon.heSo, hien.mon.heSo (Khung chung / Trang món), gio.diemDuKien, hien.gio.diemDuKien (Giỏ hàng),
  qc.dai.gvDen, qc.gv.tieuDeDen (Khung chung), ud.gv.giamDen, ud.vc.nguon.quan_tang, ud.loai.quan_tang (Ưu đãi), home.gv.den (Trang chủ). Tới được: Đi tới màn → Chữ của màn này / Tìm chữ.
- Demo ảnh cho chủ quán duyệt TRƯỚC khi gộp (trang demo 20.12).
- Thử tay (sau khi gộp): POS › Giờ vàng đặt mức riêng từng món, giờ bắt đầu sau giờ hiện tại → App Menu › nhóm Giờ vàng thấy nhãn mờ "Mở lúc …" (Menu thường KHÔNG thấy — luật 20.12); Ưu đãi › Giờ vàng thẻ mờ có giá; tới giờ sáng lên. Trong giờ: Menu thường giá như ngày thường, giỏ có nhãn "Giờ vàng".
  POS › Kho › Món & công thức đặt hệ số 3 → thẻ món "×3 điểm", giỏ "Dự kiến nhận N điểm". POS tặng tay 5 điểm → Lịch sử điểm "Quán tặng".
  v65: hệ số 1,5 → "×1,5 điểm"; POS › Cài đặt › Đợt nhân điểm ×2 tới 25/12 cho một món → thẻ món (góc phải trên ảnh) chỉ một nhãn "✦ ×2 điểm / tới 25/12"; Trang món cũng vậy trên ảnh lớn.
- v65 mục mới có khoá + `data-nd`, sửa được ở /admin: mon.heSoDen (Khung chung — Đi tới màn Menu → Chữ của màn này / Tìm chữ "tới"); dùng chung công tắc hien.mon.heSo.
## Phát hiện
- (ĐÃ XỬ LÝ 24.12 — mục 10: bản 2) (v66, 22.12) Điều kiện sử dụng `src/noiDung/coDinh/dieu_kien_v1.md` mục 8.4 còn chữ "giờ Flash sale". Văn bản pháp lý có số bản (đổi chữ = bản mới, khách có thể phải đồng ý lại) → KHÔNG tự sửa; hỏi chủ quán (ghép vào lần sửa điều kiện tới hoặc ra bản v2 ngay).
- src/App.jsx (daTra — sau khi trả QR) lấy lại /menu bằng `ngam(() => menu.taiLai(true))`: POS lỗi lúc đó → menu lật sang "Giá cập nhật lúc …". Nên đổi sang `menu.lamMoiNgam()` ở một việc nhỏ sau (soát vòng 3 KH-HD64).
