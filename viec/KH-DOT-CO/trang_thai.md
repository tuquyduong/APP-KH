# KH-DOT-CO — trạng thái
- Máy làm việc của chat App KH, 11.12 tối, nhánh `viec/KH-DOT-CO` (kho /home/claude/w-ghiam), làm từ main ab45491, rebase lên main 078727b (soát vòng 1) rồi 2b21d87 (soát vòng 2, có KH-PHIEN-TAB), rồi 5f20c57 (KH-SUA-THU-1) và b7ebedf (KH-KHOP-2) — soát vòng 3 ĐẠT về code. Không push.
  Kế hoạch cỡ ly: chủ quán duyệt 22:10 11.12 (ke_hoach.md).
## Đã làm
### Phần 1 — v54 đợt giảm giá (chỉ hiển thị)
- `src/giaHang.js` `uuDaiChoKhach(mon, hangToi)`: `uu_dai.hang[]` của hạng khách → không có thì `uu_dai.gia/pt`; null / sai dạng / pt ≤ 0 → null. `giaToppingChoKhach`: `gia_hang` (đã gồm đợt) → `gia_dot` → `gia`.
- Thẻ món (`MonO.jsx`) + Trang món: có ưu đãi → `.prod-tag` / `.detail-hero .tag` "-{pt}%" + `GiaUuDai` (`.now` giá của khách, `.old` giá gốc gạch — CSS chép demo). Không ưu đãi → như cũ.
- "Ưu đãi nhiều nhất" (`monPos.uuDaiNhieuNhat(menu, toiDa, hangToi)`, dùng chung Trang chủ / Menu Highlands / gợi ý qua `dungUuDai`): chỉ món còn bán có `uu_dai`, pt của khách
  lớn → nhỏ, trần `home.uuDai.so`; không món → tab / nhóm ẩn. Thôi luật D5 bỏ món Giờ vàng (POS đã gộp Giờ vàng vào `uu_dai`). Ghi sổ QUYET_DINH_APPKH 11.12 22:10.
- Báo giá: `docGiam` giữ `ten`, dòng `dot` lên đầu; `tenGiam` → "Ưu đãi {ten}" (`giam.dot`; thiếu tên `giam.dotTron`). Hoá đơn: `uu_dai_dot` vào nhóm tiền, màu giảm.
### Phần 2 — v55 cỡ ly (đụng tiền)
- Giỏ (`src/gio.js`): dòng có `co` CHỈ khi khác Thường (chuỗi 1–20 ký tự, ≠ "thuong"); `khoaDong` gồm cỡ; themMon / chenDong / boTopping / boToppingKhongCon / boDongDaGui giữ cỡ;
  `trangThaiDong` thêm `coHet` (cỡ không còn trong `mon.co`) → không bán; `giaHinhDung(…, co)` theo `giaMotLy` (tra `co[].gia_hang` / `co[].gia`, Thường = giá ưu đãi / bảng hạng).
- Thân (`src/datDon.js` `dongGui`): `co` chỉ ở dòng có cỡ → giỏ không cỡ gửi y như trước (băm `khoa_gui` POS không đổi); `kh_don_gui` lưu thân đã gửi (có `co`) → gửi lại đúng thân;
  `docBaoGia` đọc `dong[].co`; "Đặt lại" = cỡ Thường (GET /don/:ma chưa có mã cỡ trong hợp đồng — không đọc trường lạ, không suy từ tên; Câu hỏi 1).
- Trang món: hàng cỡ như demo (`.size-row`, Thường chọn sẵn, tên cỡ POS, giá cỡ của khách), khối `hien.mon.co`; cỡ đang chọn nhớ theo MÃ cỡ; Trang món key theo món
  (MonTheoDuong.jsx — mở món khác không giữ cỡ cũ); Thêm vào giỏ gửi `co`. Món `co: null` / 1 cỡ → không hàng cỡ.
### Soát vòng 1 (chat 11.12 ~22:45 — KHÔNG ĐẠT 8/10) — đã sửa
- Giá / % luôn theo HẠNG khách (`uu_dai.hang[]` đã gồm luật chọn với Giờ vàng): bỏ `dangGv ? null : hangToi` ở MonO, TrangMon, GioHang; tab Ưu đãi xếp theo cùng % in trên thẻ.
  Luật D5 cũ (Giờ vàng → bỏ hạng) chỉ còn cho POS cũ chưa có `uu_dai` (`giaMotLy(…, dangGv)`); topping trong Giờ vàng giữ `hangTopCua` (topping không có `uu_dai` ở v54).
- Không số sai (`giaMotLy` → null): cỡ ≠ Thường khi món đang Giờ vàng (`uu_dai` không đợt hoặc /gio-vang đang chạy), hoặc có đợt mà khách không có dòng `co[].gia_hang`
  → ô cỡ chỉ tên + "-{pt}%" của POS, không hàng giá / bậc giá, nút Thêm và dòng giỏ không số. Tổng vẫn từ báo giá.
- Trang món Giờ vàng: nhãn ảnh "-x% Giờ vàng" (mục `mon.gvNhan`, % của khách); đợt: "-x%".
- `home.deal.so` (mục khoá thứ tự tab Ưu đãi): chỉ đường theo luật 22:10 — POS › Quản lý › Khuyến mãi › Đợt giảm giá + POS › Giờ vàng.
- Thư POS câu 2: chỉ đề nghị `co[].uu_dai` + hỏi `co[].gia_hang` trong Giờ vàng.
- POS giả: cờ `tinh.gv` (món Giờ vàng 30%, hạng Vàng 33%); rebase: gỡ dấu xung đột còn sót ở pos_gia.js (commit riêng 1d42170).
- Giỏ: tên "Trà Lục Bảo (L)"; `CO_KHONG_BAN` ở báo giá (Giỏ, Thanh toán) hoặc đặt đơn (Thanh toán) → câu theo mã (ô Báo lỗi từ quầy / lời POS) + `menu.taiLai(true)`;
  dòng cỡ hết: mờ (ảnh / tên / số lượng .55) + "Quán không còn bán cỡ này" + nút "Chọn lại cỡ" — CHỈ mở Trang món, dòng cũ GIỮ (số lượng / topping / ghi chú), khách tự xoá bằng ✕;
  nút đi tiếp khoá tới khi dòng đó được xoá; Thanh toán: cảnh báo `tt.coHet` + "Về giỏ hàng".
- POS giả (`viec/KH-THU-TONG-1/pos_gia.js`): cờ `tinh.dotCo` (+ `tinh.coAn`) — /menu có dot / gia_dot / uu_dai / co, báo giá theo cỡ + dòng `dot` đầu, `dong[].co`, CO_KHONG_BAN,
  tên đơn "(L)", hoá đơn `uu_dai_dot`. Tắt (mặc định) → y như trước (bài cũ không đổi; thu_KHTONG1 / KHNHANMON / KHMUA1c Chromium xanh).
### Soát vòng 2 (chat 12.12 — chức năng 11/11, KHÔNG ĐẠT vì hồ sơ + chữ) — đã sửa
- Hai % "Giờ vàng" trái nhau: nhãn ảnh Trang món kèm chữ "Giờ vàng" CHỈ khi % của khách BẰNG % Giờ vàng (/gio-vang) — giá khách đang là giá Giờ vàng; khác (giá hạng thấp hơn)
  → chỉ "-x%" (chat quyết 12.12). Thẻ món giữ nhãn "-x%" (không chữ Giờ vàng) + chip Giờ vàng của /gio-vang như cũ.
- Chữ mô tả /admin: `gio.co.lai` (nút không xoá dòng), `tt.coHet` ({mon} = tên trơn); chú thích TrangMon về giá cỡ khi có ưu đãi.
- Bài: G2 (hạng 33% thấp hơn Giờ vàng 30% → "-33%"), G4 (vãng lai, 30% = Giờ vàng → "-30% Giờ vàng"), G3 (dòng giỏ cỡ Thường đang Giờ vàng = 26.000đ giá hạng);
  đột biến VS-GV-NHAN-ANH (luôn "Giờ vàng"), VS-GV-NHAN-ANH-MAT (không bao giờ), VS-GV-GIO-D5 (dòng giỏ quay về luật D5).
### Khoá danh mục mới (mọi mục tới được ở /admin › Chữ của màn này — bài thu_KHDOTCO C1)
- Sửa được: `mon.co.t` (Kích cỡ), `mon.co.giaThuong`, `hien.mon.co` (battat), `mon.dot.nhan` (-{pt}%), `gio.co.ten` ({ten} ({co})), `gio.co.het`, `gio.co.lai`, `tt.coHet`, `giam.dot`, `giam.dotTron`.
- Khoá 🔒 POS: `mon.co` → "POS › Cài đặt › Cỡ ly"; `mon.dot` → "POS › Quản lý › Khuyến mãi › Đợt giảm giá".
- Đổi mô tả: `menu.hl.uuDai`, `home.uuDai.so` (luật mới); `home.deal.so` (khoá) chỉ đường luật 22:10, khoaBoi pos. K10 không tăng (không chữ cứng mới).
## Câu hỏi (thư `thiet_ke/trao_doi/YEU_CAU_APPKH_GUI_POS_12122026.md`)
1. `GET /don/:ma` chưa có `mon[].co` → "Đặt lại" đơn có cỡ Lớn thêm cỡ Thường (App chờ POS — không đọc trường ngoài hợp đồng).
2. Giá từng cỡ khi món có ưu đãi: đề nghị `co[].uu_dai` (cùng dạng `uu_dai` món, phủ cả Giờ vàng); hỏi `co[].gia_hang` trong Giờ vàng chứa gì. Tới khi có: App ẩn số cho cỡ ≠ Thường.
3. Xác nhận `uu_dai.pt` / `hang[].pt` là % so với giá gốc `gia` (App gạch `gia`).
## Phát hiện
- Sau CO_KHONG_BAN ở Giỏ, câu báo của POS chỉ hiện tới khi /menu mới về (báo giá thôi hỏi vì giỏ có dòng không bán) — dòng giỏ thay bằng câu `gio.co.het`. Câu mã CO_KHONG_BAN
  hiện rõ ở Thanh toán (đặt đơn). Nếu chủ quán muốn câu POS đứng lâu ở Giỏ → việc nhỏ sau.
- `dungMenu` (đổi phiên) bỏ `gia_hang` nhưng giữ `uu_dai.hang[]` / `co[].gia_hang` — vô hại (giá chọn theo hạng của khách đang đăng nhập; khách vãng lai dùng `uu_dai.gia`).
- Trang món Giờ vàng: ô ghi chú Giờ vàng (GhiChuGioVang, từ /gio-vang) in % CHUNG (vd −30%) trong khi nhãn ảnh / giá theo % của hạng khách (vd -33%) — có từ trước, ngoài phiếu;
  nếu chủ quán muốn cùng một số → việc nhỏ sau (ghi chú lấy `uu_dai` của khách).
## Đột biến (`viec/KH-DOT-CO/dot_bien.py`; đối chứng XANH 41 · 0 và Chromium 138 · 0) — 22 / 22 bị bắt
| Chỗ vá | Đột biến | Ca đỏ |
|---|---|---|
| `dongGui` gửi `co` | VS-BO-GUI-CO | B2 thân báo giá |
| `khoaDong` gồm cỡ | VS-KHOA-DONG-KHONG-CO | B2 ×4 (L và Thường gộp) |
| Ưu đãi chỉ món `uu_dai` | VS-UU-DAI-MON-KHONG-DOT | A3 ×3 |
| cỡ Thường không mang `co` | VS-CO-THUONG-GUI | B2 ×3 |
| `coHet` | BV-CO-HET | B4 |
| dòng `dot` lên đầu | VS-DOT-KHONG-DAU | A4 |
| `uu_dai.hang[]` theo hạng khách | VS-UU-DAI-HANG-CHUNG | A1, A3, B5 ×6 |
| giá theo cỡ | VS-GIA-CO-THUONG | B1 ×4 |
| Đặt lại không đọc `co` ngoài hợp đồng | VS-DAT-LAI-DOC-CO | B3 |
| cỡ ≠ Thường trong Giờ vàng → null | VS-CO-GV-GIA-SAI | B5 |
| cỡ ≠ Thường + đợt + không dòng hạng → null | VS-CO-DOT-VANG-LAI-GIA-GOC | B5 ×2 |
| `boToppingKhongCon` giữ cỡ | VS-BO-TOPPING-KHONG-CON-MAT-CO | B2 |
| topping sau đợt | VS-TOPPING-KHONG-DOT | A2 |
| tải lại /menu khi CO_KHONG_BAN (Giỏ) | BV-TAI-LAI-MENU-CO | Chromium B4 ×5 |
| thẻ món Giờ vàng theo hạng (`dangGv ? null` cũ) | VS-GV-BO-HANG-THE | Chromium G1 ×2 |
| Trang món Giờ vàng theo hạng | VS-GV-BO-HANG-TRANG-MON | Chromium G2 ×2 |
| nhãn "Giờ vàng" chỉ khi % khách = % Giờ vàng | VS-GV-NHAN-ANH, VS-GV-NHAN-ANH-MAT | Chromium G2, G4 |
| dòng giỏ cỡ Thường Giờ vàng theo hạng | VS-GV-GIO-D5 | Chromium G3 |
| "Chọn lại cỡ" không xoá dòng | VS-CHON-LAI-XOA-DONG | Chromium B4 ×3 |
| Thanh toán: CO_KHONG_BAN khi đặt đơn | BV-TT-CO-KHONG-BAN | Chromium B4 ×2 |
| tên "(L)" trên dòng giỏ | BV-TEN-CO-GIO | Chromium B2 ×4 |
Tên đột biến: VS-BO-GUI-CO, VS-KHOA-DONG-KHONG-CO, VS-UU-DAI-MON-KHONG-DOT, VS-CO-THUONG-GUI, BV-CO-HET, VS-DOT-KHONG-DAU, VS-UU-DAI-HANG-CHUNG, VS-GIA-CO-THUONG,
VS-DAT-LAI-DOC-CO, VS-CO-GV-GIA-SAI, VS-CO-DOT-VANG-LAI-GIA-GOC, VS-BO-TOPPING-KHONG-CON-MAT-CO, VS-TOPPING-KHONG-DOT, BV-TAI-LAI-MENU-CO, VS-GV-BO-HANG-THE,
VS-GV-BO-HANG-TRANG-MON, VS-GV-NHAN-ANH, VS-GV-NHAN-ANH-MAT, VS-GV-GIO-D5, VS-CHON-LAI-XOA-DONG, BV-TT-CO-KHONG-BAN, BV-TEN-CO-GIO.
## Kiểm (máy làm việc, sau soát vòng 2, trên 2b21d87)
- Chromium (NODE_PATH=$(npm root -g)), từng bài một: thu_KHDOTCO 138/0 · thu_KHMUA1 130/0 · thu_KHPHIENTAB 55/0.
  (Vòng 1 trên 078727b: thu_KHTOPPING1 158/0 · thu_KHMENUHL2 46/0; vòng đầu trên ab45491: thu_KHND2 151/0 · thu_KHTN3 63/0 · thu_KHUI3a 87/0 · thu_KHTHEMON1 32/0 ·
  thu_KHNHANMON 43/0 · thu_KHMUA1c 113/0 · thu_KHTONG1 56/0.)
- Không trình duyệt: thu_KHDOTCO 41/0 · thu_KHMENUHL2 15/0 · thu_KHND2 30/0 · thu_KHTN3 47/0.
- K5: giỏ cũ (không `co`) mở được, báo giá không `co`, đi tiếp được; POS cũ (dotCo tắt): thẻ như trước, không hàng cỡ, không tab Ưu đãi (không món `uu_dai`).
- Ảnh (`so_anh/`): ảnh App chụp lại TOÀN BỘ sau commit code soát vòng 2 (390 / 360 / 430; Giờ vàng: the_mon_gio_vang_390, trang_mon_gio_vang_hang_390 "-33%",
  trang_mon_gio_vang_vang_lai_390 "-30% Giờ vàng", trang_mon_gio_vang_lon_390, gio_gio_vang_390) — đã mở xem; cặp khối demo ↔ App + tô lệch (`cap_the_*`, `cap_co_*`) từ vòng 1 (hai khối không đổi).
## Thử tay (chủ quán, điện thoại)
1. Mở Trà Lục Bảo (khi POS bật cỡ + đợt): thấy giá gạch + "-x%", hàng "Kích cỡ" Thường / Lớn; chọn Lớn → nút Thêm vào giỏ đổi giá; thêm cả Thường và Lớn → Giỏ có 2 dòng, dòng "(L)".
2. Trang chủ → tab "Ưu đãi nhiều nhất": chỉ món đang có đợt / Giờ vàng, % lớn trước (đăng nhập hạng khác thì thứ tự theo % của hạng mình).
3. Giỏ có dòng Lớn, ở POS ẩn cỡ Lớn → mở Giỏ: dòng Lớn mờ "Quán không còn bán cỡ này" + "Chọn lại cỡ" (mở Trang món, dòng cũ vẫn trong giỏ), nút Tiếp tục mờ tới khi xoá dòng đó.
## Cổng (soát vòng 2, gốc 2b21d87)
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 149 đạt · 0 hỏng.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 2b21d87 HEAD viec/KH-DOT-CO` (HEAD 0197d03, node_modules thật): ✓ CỔNG CHẠY ĐẠT — 4 bài đỏ hợp lệ trên gốc, không xin miễn;
  hai cảnh báo A16 (thu_KHMENUHL2, thu_KHTN3 dừng sớm trên gốc vì hàm cũ ném lỗi — đúng dự kiến).
- `node tu_chay/cong.js tinh . 2b21d87 HEAD viec/KH-DOT-CO`: chạy sau khi ghi dòng dưới.
## Kiểm lại sau rebase lên b7ebedf (chat App KH, 12.12 ~09:10)
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 151 đạt · 0 hỏng.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . b7ebedf HEAD viec/KH-DOT-CO` (node_modules thật): ✓ CỔNG CHẠY ĐẠT.
- Soát vòng 3 (agent độc lập): ĐẠT về code; chỉ thiếu ghi lại mốc hồ sơ (đã sửa ở đây). Nghi ngờ không chặn: nhãn "Giờ vàng" khi % đợt = % GV (hiếm, số % vẫn đúng); câu gv.ghi.dangDuoi cạnh giá hạng (chữ cũ, sửa được ở /admin) — ghi ## Câu hỏi cho chủ quán.
HEAD ĐÃ KIỂM: 2dd32fc
