# KH-DOT-CO — trạng thái
- Máy làm việc của chat App KH, 11.12 tối, nhánh `viec/KH-DOT-CO` từ main ab45491 (kho /home/claude/w-ghiam). Không push. Kế hoạch cỡ ly: chủ quán duyệt 22:10 11.12 (ke_hoach.md).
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
  `docBaoGia` đọc `dong[].co`; `docDon` đọc `mon[].co` khi POS trả; "Đặt lại" giữ cỡ còn bán, cỡ không còn → đếm "không còn bán" (không đổi cỡ).
- Trang món: hàng cỡ như demo (`.size-row`, Thường chọn sẵn, tên cỡ POS, giá cỡ của khách), khối `hien.mon.co`; Thêm vào giỏ gửi `co`. Món `co: null` / 1 cỡ → không hàng cỡ.
- Giỏ: tên "Trà Lục Bảo (L)"; `CO_KHONG_BAN` ở báo giá (Giỏ, Thanh toán) hoặc đặt đơn (Thanh toán) → câu theo mã (ô Báo lỗi từ quầy / lời POS) + `menu.taiLai(true)`;
  dòng cỡ hết: "Quán không còn bán cỡ này" + nút "Chọn lại cỡ" (bỏ dòng — Hoàn tác được — và mở Trang món), nút đi tiếp khoá; Thanh toán: cảnh báo `tt.coHet` + "Về giỏ hàng".
- POS giả (`viec/KH-THU-TONG-1/pos_gia.js`): cờ `tinh.dotCo` (+ `tinh.coAn`) — /menu có dot / gia_dot / uu_dai / co, báo giá theo cỡ + dòng `dot` đầu, `dong[].co`, CO_KHONG_BAN,
  tên đơn "(L)", hoá đơn `uu_dai_dot`. Tắt (mặc định) → y như trước (bài cũ không đổi; thu_KHTONG1 / KHNHANMON / KHMUA1c Chromium xanh).
### Khoá danh mục mới (mọi mục tới được ở /admin › Chữ của màn này — bài thu_KHDOTCO C1)
- Sửa được: `mon.co.t` (Kích cỡ), `mon.co.giaThuong`, `hien.mon.co` (battat), `mon.dot.nhan` (-{pt}%), `gio.co.ten` ({ten} ({co})), `gio.co.het`, `gio.co.lai`, `tt.coHet`, `giam.dot`, `giam.dotTron`.
- Khoá 🔒 POS: `mon.co` → "POS › Cài đặt › Cỡ ly"; `mon.dot` → "POS › Quản lý › Khuyến mãi › Đợt giảm giá".
- Đổi mô tả: `menu.hl.uuDai`, `home.uuDai.so` (luật mới). K10 không tăng (không chữ cứng mới).
## Câu hỏi (thư `thiet_ke/trao_doi/YEU_CAU_APPKH_GUI_POS_12122026.md`)
1. `GET /don/:ma` chưa có `mon[].co` → "Đặt lại" đơn có cỡ Lớn đang thêm cỡ Thường (App đã đọc sẵn khi POS trả).
2. `co[]` không có giá sau đợt cho khách KHÔNG hạng → món có đợt, chọn cỡ Lớn: Trang món / dòng giỏ hiện `co[].gia` (giá gốc) trong khi báo giá trừ đợt (tổng tiền vẫn đúng — số POS).
   Đề nghị `co[].gia_dot` hoặc `co[].uu_dai`. Khách có hạng không bị (`co[].gia_hang` đã gồm đợt).
3. Xác nhận `uu_dai.pt` / `hang[].pt` là % so với giá gốc `gia` (App gạch `gia`).
## Phát hiện
- Sau CO_KHONG_BAN ở Giỏ, câu báo của POS chỉ hiện tới khi /menu mới về (báo giá thôi hỏi vì giỏ có dòng không bán) — dòng giỏ thay bằng câu `gio.co.het`. Câu mã CO_KHONG_BAN
  hiện rõ ở Thanh toán (đặt đơn). Nếu chủ quán muốn câu POS đứng lâu ở Giỏ → việc nhỏ sau.
- `dungMenu` (đổi phiên) bỏ `gia_hang` nhưng giữ `uu_dai.hang[]` / `co[].gia_hang` — vô hại (giá chọn theo hạng của khách đang đăng nhập; khách vãng lai dùng `uu_dai.gia`).
## Đột biến (`viec/KH-DOT-CO/dot_bien.py`; đối chứng XANH 37 · 0 và Chromium 93 · 0)
| Chỗ vá | Đột biến | Kết quả |
|---|---|---|
| `dongGui` gửi `co` | VS-BO-GUI-CO | ĐỎ (B2 thân báo giá) |
| `khoaDong` gồm cỡ | VS-KHOA-DONG-KHONG-CO | ĐỎ (B2 ×4 — L và Thường gộp) |
| Ưu đãi chỉ món `uu_dai` | VS-UU-DAI-MON-KHONG-DOT | ĐỎ (A3 ×3) |
| cỡ Thường không mang `co` | VS-CO-THUONG-GUI | ĐỎ (B2 ×3) |
| `coHet` | BV-CO-HET | ĐỎ (B4) |
| dòng `dot` lên đầu | VS-DOT-KHONG-DAU | ĐỎ (A4) |
| `uu_dai.hang[]` theo hạng khách | VS-UU-DAI-HANG-CHUNG | ĐỎ (A1, A3 ×5) |
| giá theo cỡ | VS-GIA-CO-THUONG | ĐỎ (B1 ×2) |
| Đặt lại không đổi cỡ | VS-DAT-LAI-DOI-CO | ĐỎ (B3) |
| topping sau đợt | VS-TOPPING-KHONG-DOT | ĐỎ (A2, B1) |
| tải lại /menu khi CO_KHONG_BAN (Giỏ) | BV-TAI-LAI-MENU-CO | ĐỎ sau khi bài chuyển màn trong App (89 · 4) — lần đầu sống vì bài tải lại trang |
| tên "(L)" trên dòng giỏ | BV-TEN-CO-GIO | ĐỎ (Chromium B2) |
Tên đột biến: VS-BO-GUI-CO, VS-KHOA-DONG-KHONG-CO, VS-UU-DAI-MON-KHONG-DOT, VS-CO-THUONG-GUI, BV-CO-HET, VS-DOT-KHONG-DAU, VS-UU-DAI-HANG-CHUNG, VS-GIA-CO-THUONG,
VS-DAT-LAI-DOI-CO, VS-TOPPING-KHONG-DOT, BV-TAI-LAI-MENU-CO, BV-TEN-CO-GIO.
## Kiểm (máy làm việc)
- Chromium (NODE_PATH=$(npm root -g)), từng bài một: thu_KHDOTCO 93/0 · thu_KHMENUHL2 46/0 · thu_KHND2 151/0 · thu_KHTN3 63/0 · thu_KHTOPPING1 158/0 · thu_KHUI3a 87/0 ·
  thu_KHMUA1 130/0 · thu_KHTHEMON1 32/0 · thu_KHNHANMON 43/0 · thu_KHMUA1c 113/0 · thu_KHTONG1 56/0.
- Không trình duyệt: thu_KHDOTCO 37/0 · thu_KHMENUHL2 15/0 · thu_KHND2 30/0 · thu_KHTN3 47/0.
- K5: giỏ cũ (không `co`) mở được, báo giá không `co`, đi tiếp được (Chromium "giỏ cũ"); POS cũ (dotCo tắt): thẻ như trước, không hàng cỡ, không tab Ưu đãi (không món `uu_dai`).
## Thử tay (chủ quán, điện thoại)
1. Mở Trà Lục Bảo (khi POS bật cỡ + đợt): thấy giá gạch + "-x%", hàng "Kích cỡ" Thường / Lớn; chọn Lớn → nút Thêm vào giỏ đổi giá; thêm cả Thường và Lớn → Giỏ có 2 dòng, dòng "(L)".
2. Trang chủ → tab "Ưu đãi nhiều nhất": chỉ món đang có đợt / Giờ vàng, % lớn trước (đăng nhập hạng khác thì thứ tự theo % của hạng mình).
3. Giỏ có dòng Lớn, ở POS ẩn cỡ Lớn → mở Giỏ: dòng Lớn "Quán không còn bán cỡ này" + "Chọn lại cỡ", nút Tiếp tục mờ.
## Cổng
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 146 đạt · 0 hỏng.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . ab45491 HEAD viec/KH-DOT-CO` (HEAD 4df369c): ✓ CỔNG CHẠY ĐẠT — A11 / A12: 4 bài đỏ hợp lệ trên gốc, không xin miễn;
  hai cảnh báo A16 (thu_KHMENUHL2, thu_KHTN3 dừng sớm trên gốc vì hàm cũ ném lỗi — đúng dự kiến).
- Chưa chạy: soát độc lập `/ra-soat` (chat App KH làm khi gộp).
HEAD ĐÃ KIỂM: 4df369c
