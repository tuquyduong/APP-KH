# KH-MUA-3 — Địa chỉ giao có cấu trúc (126 phường / xã mới) + nút lấy vị trí (Plus Code) + "Xem chỗ ghim"

<!-- Chat App KH soạn 02.12.2026. **Opus**, KHÔNG chờ duyệt kế hoạch (thiết kế chủ quán đã duyệt 02.12). Hạn 04.12 (khai trương T7 05.12). Không đụng tiền.
     Mở trên main d28d56c SONG SONG KH-GD-1 (GD-1 chưa gộp — nó đổi `src/giaoDien/giaoDien.css`: mọi ô nhập 16px, nhãn 13px; ảnh d1–d4 đã vẽ theo cỡ đó). MUA-3 KHÔNG sửa
     `giaoDien.css`. GD-1 gộp xong → chat gộp main vào nhánh này bằng script (máy KHÔNG merge); máy chạy lại bài sau khi chat báo.
     THIẾT KẾ ĐÃ DUYỆT: trang https://claude.ai/artifact/VEpKRmHYSvXUFaMH4k5p2g "Địa chỉ giao hàng mới (KH-MUA-3)" — chủ quán trả lời 02.12: 1a 2a 3a 4a (2, 3 theo bản 2).
     Ảnh: `viec/KH-MUA-3/anh/d1.webp` (màn đầu) · `d2.webp` (gõ phường cũ) · `d3.webp` (đã định vị + phí) · `d4.webp` (không lấy được vị trí + thiếu số nhà).
     Mẫu HTML của 4 ảnh: `viec/KH-MUA-3/mau.html` (CSS mẫu trong thẻ <style> — chỉ biến / màu demo; `.gh-da` nền #E9F6EE = `.nt-state.on` của demo).
     Căn cứ: `thiet_ke/QUYET_DINH_APPKH.md` mục 01.12 + 02.12; thư POS 01.12 (dạng (a)), thư chat thử Ahamove 01.12 15:30 (nút GPS → Plus Code), thư POS 01.12 (e)
     (dia_chi sang Ahamove nguyên văn, 5–200 ký tự; gọi xe dùng chữ + toạ độ của báo phí). Đọc CLAUDE.md §4, §5, §8, §9, §11;
     `src/components/KhoiGiao.jsx`, `src/giaoHang.js`, `src/pages/TheoDoiDon.jsx` (dòng ghi địa chỉ đã giao), `src/dungDatDon.js`, `src/kiemKhop/canTuPos.js`. -->

## Vì sao
Hà Nội bỏ cấp quận từ 01.07.2025 (126 phường / xã mới — NQ 1656/NQ-UBTVQH15). Thử Ahamove 01.12: địa chỉ dạng "<số nhà, ngõ, đường>, <Phường MỚI>, Hà Nội" ghim đúng 7/7;
thêm quận / phường CŨ có ca bị đẩy 13 km; thiếu số nhà lệch 0,5–1,1 km (phí sai). Ahamove hiểu Plus Code và THEO MÃ khi có cả chữ lẫn mã → nút lấy vị trí điện thoại cho ghim
đúng tới vài chục mét. Ô địa chỉ một dòng hôm nay không dẫn khách tới dạng đúng.

## Quyết định chủ quán
- 01.12: bỏ ô Quận; số nhà + ngõ LUÔN nằm trong `dia_chi` (không đẩy sang ghi chú); ô "Tòa, tầng, phòng" → `giao.ghi_chu` như hôm nay.
- 01.12 15:23: làm nút GPS → Plus Code đầy đủ ở CUỐI `dia_chi`. KHÔNG làm: bản đồ kéo ghim, ô gợi ý địa chỉ, "báo phí 2 phường", "Tôi không chắc", quán gọi xác nhận,
  bảng ghép tên cũ vào `dia_chi`.
- 01.12 16:20 câu dưới nút: "Vị trí chỉ dùng để giao hàng — hãy bấm khi bạn đang ở nơi nhận hàng. Định vị chính xác giúp đơn được giao đúng nơi, đúng phí."
- 02.12 (trang thiết kế): 1a bố cục · 2a (bản 2) phường cũ bị chia → dòng vàng hướng dẫn, cho để trống · 3a (bản 2) ô xanh có "Xem vị trí trên bản đồ" · 4a thiếu số nhà nhắc một lần.

## Nghiệm thu

### A. Danh sách 126 phường / xã (dữ liệu tĩnh)
- A1 `src/duLieu/phuongHaNoi.js` (mới) = dữ liệu của `viec/KH-MUA-3/phuong_hn.json` CHÉP NGUYÊN (không sửa tay tên nào; chuyển thành `export const PHUONG_HN = [...]`).
  Mỗi mục `{ ma, loai: 'p'|'x', ten, cu: [[loaiCu 'p'|'x'|'tt', tenCu, loaiHuyen 'q'|'h'|'tx', tenHuyen, biChia 0|1], ...] }`. 126 mục: 51 `p`, 75 `x`; 526 tên cũ khác nhau,
  198 tên cũ bị chia (`biChia` 1). Nguồn + cách đối chiếu: `viec/KH-MUA-3/NGUON.md`. Bài thử kiểm sha256 của tệp JSON + số mục.
- A2 Hàm thuần (tệp mới `src/diaChiGiao.js`, KHÔNG gọi mạng): `boDau(s)` (bỏ dấu, thường hoá, đ→d, gộp khoảng trắng); `timPhuong(q)` → tối đa 8 dòng
  `{ phuong, khop: 'ten' | 'cu', cu?: [tên cũ khớp + huyện cũ + biChia] }`: khớp tên MỚI trước (bắt đầu bằng q trước, chứa q sau), rồi khớp tên CŨ; gõ có / không dấu
  đều ra; `q` < 2 ký tự → []. Bỏ chữ "phường / xã / p. / thị trấn" người dùng gõ kèm. Ví dụ phải đúng: "kim ma" → Giảng Võ, Ba Đình, Ngọc Hà (mỗi dòng "gồm một phần
  phường Kim Mã cũ (Ba Đình)"); "thanh liet" → Phường Thanh Liệt (khớp tên mới) đứng đầu, sau đó Định Công, Hoàng Liệt (khớp xã Thanh Liệt cũ); "phuc tho" → Xã Phúc Thọ.
  Tên cũ KHÔNG bị chia → "gồm phường / xã … cũ (…)" (bỏ chữ "một phần").
- A3 (2a bản 2) Khi kết quả có tên CŨ bị chia (biChia 1) khớp q → dòng ĐẦU danh sách (không chọn được, nền #FFF1E8 = nền `.nt-state` của demo): "Phường <b>Kim Mã</b> cũ nay chia vào N phường dưới. <b>Không chắc nhà mình thuộc phường nào?</b> Bấm nút lấy vị trí ở trên, hoặc để trống ô này — tài xế
  vẫn tìm theo số nhà, tên đường." (ảnh d2). Tên cũ không chia → không có dòng này.

### B. Khối "Giao đến" (`KhoiGiao.jsx`, ảnh d1–d4)
- B1 Thứ tự: nút GPS (hồng đặc `--pink-dark`, ≥ 48px, biểu tượng ngắm) + câu chủ quán dưới nút · hàng chip địa chỉ đã giao (như hôm nay) · vạch "hoặc nhập địa chỉ" ·
  ô **Số nhà, ngõ / ngách, tên đường** (bắt buộc, dấu * hồng; `maxLength` 120; `autoComplete="address-line1"`) · ô **Phường / Xã** (hộp chọn có ô gõ — combobox:
  `role="combobox"`, danh sách `role="listbox"` dưới ô, mũi tên ↓ ↑ + Enter chọn, Esc đóng, chạm ngoài đóng; dòng nhỏ dưới ô "Hà Nội có 126 phường / xã mới từ 01.07.2025 —
  gõ tên cũ cũng tìm ra") · ô **Tòa, tầng, phòng (cho tài xế)** (= `chiTiet` hôm nay, ≤ 120) · Người nhận · Ghi chú · nút Tính phí giao. Khi đã định vị (B4) nút GPS + câu
  + vạch được thay bằng ô xanh `.gh-da`.
- B2 Ô Phường chỉ nhận giá trị trong danh sách: gõ rồi rời ô mà không chọn → ô trở về giá trị đã chọn trước (hoặc rỗng). Chọn xong ô hiện "Phường Giảng Võ" / "Xã Phúc Thọ".
  Có nút xoá nhỏ khi đã chọn (≥ 44px vùng chạm) hoặc khách xoá chữ → bỏ chọn.
- B3 `dia_chi` gửi `POST /giao/bao-phi` — MỘT hàm thuần `ghepDiaChi({ duong, phuong, ma })` ở `src/diaChiGiao.js`:
  `"<duong>[, <Phường|Xã> <tên>], Hà Nội[, <PLUS_CODE>]"` (gộp khoảng trắng, bỏ dấu phẩy thừa cuối `duong`; mã LUÔN ở cuối). Tổng ≤ 200 ký tự (ô đường 120 + phường dài nhất
  + ", Hà Nội" + 13 ký tự mã — kiểm bằng ca thử với tên dài nhất). `duong` < 3 ký tự → báo lỗi ô (không gọi POS).
- B4 Phường để trống: được — vẫn tính phí (`dia_chi` không có đoạn phường). Không có lựa chọn "Tôi không chắc" riêng.
- B5 Thiếu số nhà (chỉ khi CHƯA định vị): hàm thuần `coSoNha(duong)` — true khi có một cụm số (vd `12`, `12A`, `12/3`, `12-14`, `số 12`, `nhà 12`, `sn 12`) KHÔNG đứng ngay sau
  "ngõ / ngách / hẻm / kiệt / tổ / khu / tầng / tòa / phòng / p. / km"; hoặc có cụm số đứng đầu một đoạn sau dấu phẩy (vd "Chung cư Hòa Bình Green, 376 Bưởi").
  Ca phải đúng: "12 ngõ 74/3 Trường Chinh" ✓ · "Số 25 Liễu Giai" ✓ · "Chung cư X, 376 Bưởi" ✓ · "Ngõ 5 Láng Hạ" ✗ · "Ngách 74/3 Trường Chinh" ✗ · "Tòa B Vinhomes" ✗.
  Thiếu → lần bấm "Tính phí giao" ĐẦU: không gọi POS, hiện dòng báo + viền ô hồng; khách bấm lần nữa (chưa sửa ô) → tính phí bình thường (4a — không chặn nhầm
  chung cư / thôn xóm). Sửa ô đường → đếm lại từ đầu. Dòng báo dưới ô đường (ảnh d4): "Thêm số nhà (vd 12, 12A) để tài xế tìm đúng cửa và tính đúng phí — hoặc bấm nút lấy vị trí ở trên."
- B6 Địa chỉ hồ sơ (`kh.dia_chi`) và chip địa chỉ đã giao điền vào các ô bằng hàm thuần `tachDiaChi(s)` (ngược với B3): cắt mã Plus Code ở cuối (nếu có) → cắt ", Hà Nội" cuối →
  đoạn cuối trùng một phường / xã MỚI (có hoặc không chữ "Phường / Xã", so không dấu) → ô Phường; còn lại → ô đường. Chuỗi cũ không tách được → cả chuỗi vào ô đường
  (cắt 120), Phường rỗng. Chip hiện "<đường>, <Phường …>" KHÔNG hiện mã; chip có mã thêm biểu tượng ngắm; chạm chip có mã → trạng thái "Đã định vị" (dùng mã đã lưu, không
  hỏi GPS). `ghiDiaChiDaGiao` / `dsDiaChiDaGiao` / khoá `kh_dia_chi_giao` giữ NGUYÊN chữ ký và cách lưu (lưu nguyên `dia_chi` POS đã giữ — đã gồm mã).

### C. Nút lấy vị trí → Plus Code
- C1 `src/plusCode.js` (mới, hàm thuần, KHÔNG thư viện): `maPlus(lat, lng)` → Plus Code ĐẦY ĐỦ 10 ký tự theo đặc tả Open Location Code (vd `7PG7XRXQ+RC`). Ca bắt buộc:
  (20.99955, 105.83852) → `7PG7XRXQ+RC`; (20.99523, 105.85440) → `7PG7XVW3+3Q`; + ít nhất 3 ca lấy từ bộ ca thử chính thức của OLC (ghi nguồn trong bài thử); số không hợp lệ → ''.
  Nhận ra mã ở cuối chữ: `MA_PLUS_CUOI` (regex mã 10 ký tự, bảng chữ OLC).
- C2 `src/viTri.js` (mới): `layViTriGiao()` → Promise `{ lat, lng, saiSo }` hoặc `{ loi: 'TU_CHOI' | 'HET_GIO' | 'KHONG_HO_TRO' | 'XA' | 'LOI' }`. Web:
  `navigator.geolocation.getCurrentPosition` với `{ enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }` + chốt 16 giây của App (trình duyệt im lặng → HET_GIO);
  `saiSo` > 100 m → `XA`; không có `navigator.geolocation` / trang không bảo mật → `KHONG_HO_TRO`; mã lỗi 1 → TU_CHOI, 3 → HET_GIO, 2 → LOI. KHÔNG bao giờ ném.
  ĐÂY LÀ CHỖ DUY NHẤT gọi vị trí — App iPhone (KH-IOS-WEB-1 D5, sau khi gộp việc này) sẽ đổi riêng hàm này sang `layViTri()` của `iphone.js`. KHÔNG dùng `Capacitor` (K12).
- C3 Bấm nút: nút hiện xoay + "Đang lấy vị trí…" (không bấm lặp); xong:
  - được → lưu `ma = maPlus(lat, lng)` + `gps = { lat, lng }` CHỈ trong bộ nhớ trang (không localStorage, không gửi đi đâu ngoài `dia_chi`); hiện ô xanh "Đã định vị" + "Bỏ vị trí";
    bỏ báo phí cũ. Ô đường vẫn bắt buộc (tài xế cần chữ); ô Phường không bắt buộc; B5 không áp.
  - `XA` / `HET_GIO` / `LOI` / `KHONG_HO_TRO` → dòng đỏ "Chưa lấy được vị trí chính xác. Bạn vui lòng nhập địa chỉ bên dưới." · `TU_CHOI` → "Bạn chưa cho phép truy cập vị trí.
    Bạn vẫn có thể nhập địa chỉ bên dưới." App KHÔNG tự hỏi lại; khách bấm nút lần nữa mới gọi lại.
- C4 Có báo phí → ô xanh "Đã định vị · Cách quán X km" (X = `km` báo phí, dạng `dinhDangKm`). "Bỏ vị trí" → xoá mã + gps, bỏ báo phí, về B1 (giữ chữ các ô).
  (3a bản 2) Trong ô xanh, dòng dưới: liên kết **"Xem vị trí trên bản đồ ›"** (ảnh d3) — có NGAY sau khi định vị: mở Google Maps tại `toa_do` của báo phí nếu có, không thì tại
  `gps` vừa lấy; chip có mã mà chưa báo phí → không hiện (App không giải mã Plus Code ngược — hoặc giải mã tâm ô mã nếu gọn, máy chọn, ghi lý do).
- C5 Tự kiểm: báo phí trả `toa_do` và có `gps` (vị trí vừa lấy, không phải mã từ chip) mà khoảng cách (haversine) > 200 m → bỏ mã + báo phí, hiện dòng "Chưa lấy được vị trí chính
  xác…" như C3; khách bấm Tính phí lại (theo chữ).

### D. "Xem chỗ ghim" (hợp đồng v26)
- D1 Chép `HOP_DONG_API_KH.md` PHIEN_BAN 26 của POS (main `pos-tuquyduong`, đã có ở `viec/KH-MUA-3/hop_dong_v26.md` — chép NGUYÊN thành `thiet_ke/HOP_DONG_API_KH.md`).
  `canTuPos.js`: `POST /giao/bao-phi` thêm `toa_do` (co: true); `GET /toi` `khach.co_pin` → co: true (bỏ cờ "mới chờ POS"). Sửa ca THUẦN cũ đang khẳng định `co_pin` co:false
  (`thu_KHKHOP1.js` dòng "khuôn trường mới chờ POS", `thu_KHMK1.js` D2) thành khẳng định mới (đỏ trên gốc — đúng A11).
- D2 Hàm thuần MỚI `docToaDo(r)` (ở `giaoHang.js`) → `{ lat, lng }` khi `r.toa_do` có hai số hữu hạn trong khung Việt Nam (lat 8–24, lng 102–110), ngược lại `null`.
  `docBaoPhi` GIỮ NGUYÊN (bài cũ `thu_KHMUA2` A4 so khớp nguyên văn). Không lưu `toa_do`, không gửi lại POS.
- D3 Đường dẫn bản đồ: `https://www.google.com/maps/search/?api=1&query=<lat>,<lng>` (`target="_blank" rel="noopener"`). Đơn KHÔNG định vị mà báo phí có `toa_do` → trong hộp phí,
  dưới dòng km: "Xem chỗ ghim ›" (khách gõ chữ cũng kiểm được Ahamove ghim đâu). `toa_do` null → không hiện. Đổi báo phí → liên kết theo báo phí mới. Đã định vị → chỉ liên kết
  trong ô xanh (C4), không lặp ở hộp phí.

### E. Ba việc nhỏ còn lại của KH-MUA-2 (trạng thái câu 4)
- E1 Sau "Đúng địa chỉ này" ô địa chỉ GIỮ chữ khách gõ — KHÔNG đổi (chủ quán đồng ý: Ahamove chỉ lặp lại chữ gửi). Ghi vào `trang_thai.md`, không sửa.
- E2 Đồng hồ đếm chờ lượt (`QUA_NHIEU_LAN` của báo phí): về 0 → tự tắt (xoá mốc, dừng nhịp 1 giây), nút trở lại "Tính phí giao".
- E3 Đơn giao có `giao.trang_thai` LẠ (không có trong bảng `BUOC_GIAO`): `dungDatDon` hỏi lại 20 giây tối đa 30 lần (≈ 10 phút) rồi dừng; màn vẫn có nút / kéo để tải lại tay như
  hôm nay. Trạng thái đã biết giữ nguyên luật cũ.

### F. Chữ cho khách (danh mục `src/noiDung/nd/giaoHang.js`, sửa được ở /admin)
- Nút GPS, câu dưới nút (chủ quán), "Đang lấy vị trí…", "hoặc nhập địa chỉ", "Đã định vị", "Đã định vị · Cách quán {km} km", "Bỏ vị trí", hai câu lỗi C3, nhãn 3 ô + gợi ý
  trong ô ("VD: 12 ngõ 74/3 Trường Chinh", "Gõ tên phường, kể cả tên cũ", "VD: Tòa B, tầng 5, P.502"), dòng nhỏ dưới ô Phường, "gồm phường {ten} cũ ({huyen})",
  "gồm một phần phường {ten} cũ ({huyen})" (+ xã / thị trấn), câu thiếu số nhà, "Xem chỗ ghim ›". Khoá cũ `gh.diaChi`, `gh.diaChi.goiY`, `gh.chiTiet` hết nghĩa → đổi chữ
  hoặc gỡ (ghi trong `trang_thai.md` khoá nào bỏ). Câu xin quyền vị trí iPhone (Info.plist) KHÔNG thuộc App web.

### G. Kiểm
- G1 Bài MỚI `cong_cu/thu_KHMUA3.js` (chạy cả `KHONG_TRINH_DUYET=1`; khuôn `thu_KHMUA2.js`, POS giả): ca thuần A1 (sha + đếm), A2 (các ví dụ), B3 (ghép, mã cuối, tổng ≤ 200 với tên
  dài nhất), B5 (6 ca), B6 (tách: có / không mã, có / không "Phường", chuỗi cũ), C1 (≥ 5 ca), C2 (giả `navigator.geolocation`: được · sai số 150 m → XA · mã 1 / 2 / 3 · im lặng
  quá 16 s → HET_GIO · không có geolocation), D2. Chromium 360 · 390 · 430 (giả geolocation bằng `context.grantPermissions` + `setGeolocation`, và bản bị từ chối):
  B1 thứ tự khối; gõ "kim ma" ra 3 phường, chọn bằng bàn phím; thân `POST /giao/bao-phi` đúng dạng (a) có / không phường; GPS được → thân có mã ở cuối, ô xanh, "Cách quán X km";
  "Bỏ vị trí" → thân lần sau không mã; từ chối → đúng câu, không gọi lại tự động; C5 (POS giả trả `toa_do` lệch 500 m); D3 hiện / ẩn theo `toa_do`; chip có mã → "Đã định vị"
  không hỏi GPS; không tràn ngang ở 360. Đỏ trên gốc.
- G2 Bài cũ: ca THUẦN cũ phải xanh nguyên văn (giữ chữ ký `docBaoPhi`, `ghiDiaChiDaGiao`, `dsDiaChiDaGiao`, `KHOA_DIA_CHI_GIAO`). Bài cũ chỉ đổi PHẦN TRÌNH DUYỆT vì ô địa chỉ
  đổi dạng → ghi ở `## Bài thử cũ sửa` (đã ghi sẵn hai bài hay gặp). Cần thêm bài khác vào mục đó → DỪNG, ghi `trang_thai.md` "cần chat thêm vào Bài thử cũ sửa: <bài> — <lý do>".
- G3 Đột biến tay (`viec/KH-MUA-3/dot_bien_tay.js`) ≥ 8, mỗi cái ĐỎ: mã đặt giữa chuỗi · mã ngắn 6 ký tự · bỏ chốt 16 s · nhận sai số 150 m · tự hỏi lại sau TU_CHOI ·
  `timPhuong` chỉ tìm tên mới · bỏ C5 · "Xem chỗ ghim" hiện khi `toa_do` null · lưu toạ độ vào localStorage · B5 coi "Ngõ 5 Láng Hạ" là có số nhà.
- G4 Ảnh 390 → `viec/KH-MUA-3/so_anh/` (4 trạng thái như d1–d4) đặt cạnh ảnh `anh/d*`. Soát cuối so ảnh `LUU_ANH_DIR` gốc ↔ nhánh: chỉ đổi khối Giao đến.
- G5 `npm test`, `--day-du` CÓ Chromium (không chỉ `KHONG_TRINH_DUYET=1` — KH-GD-1 lọt lỗi tràn ngang vì chỉ chạy không trình duyệt), cổng `tinh` + `chay` ĐẠT; K9 / K10 không
  tăng; `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>` (đầu dòng) TRƯỚC `/ra-soat`.
- G6 Sau gộp (ngoài máy): chat thử Ahamove thử tay điện thoại thật (bản thử Ahamove) — so km với Google + "Xem chỗ ghim"; chủ quán thử iPhone Safari + mở App trong Zalo
  (Zalo chặn vị trí → câu C3, nhập chữ vẫn đặt được).

## Bài thử cũ sửa
<!-- Chat soạn sẵn 02.12 (bài học KH-GD-1 A11). Cổng chạy BẢN GỐC từng bài trên code PR với KHONG_TRINH_DUYET=1 và đòi XANH — chỉ dùng mục này khi phần THUẦN của bài vẫn xanh. -->
- cong_cu/thu_KHMUA2.js — ô địa chỉ một dòng đổi thành 3 ô + ô Phường chọn (B1, B3) → các bước điền `.gh-dia-chi` / chip / thân báo phí đổi theo dạng (a); chỉ phần trình duyệt đổi
- cong_cu/thu_KHTOPPING1.js — như trên — bước điền địa chỉ giao (nếu có) đổi theo 3 ô; chỉ phần trình duyệt đổi

## Phạm vi
- viec/KH-MUA-3/**
- src/components/KhoiGiao.jsx
- src/giaoHang.js
- src/diaChiGiao.js
- src/plusCode.js
- src/viTri.js
- src/duLieu/phuongHaNoi.js
- src/giaoDien/giao_hang.css
- src/noiDung/nd/giaoHang.js
- src/pages/ThanhToan.jsx
- src/pages/TheoDoiDon.jsx
- src/dungDatDon.js
- src/kiemKhop/canTuPos.js
- src/kiemKhop/*.js
- thiet_ke/HOP_DONG_API_KH.md
- cong_cu/thu_KHMUA3.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~380 dòng app (diaChiGiao ~110, plusCode ~35, viTri ~45, KhoiGiao ~120, combobox CSS ~40, chữ ~30) + dữ liệu 126 mục (~39 KB, sinh từ JSON) + ~450 dòng thử.
**Phương án đơn giản nhất đã xét:** không thư viện (Plus Code ~35 dòng theo đặc tả; combobox tự viết vì App chưa có); không bản đồ; không lưu cấu trúc mới (tách lại từ chữ `dia_chi`
đã lưu); vị trí chỉ trong bộ nhớ trang. Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không (Plus Code tự viết theo đặc tả Open Location Code — ghi nguồn đặc tả trong chú thích tệp)

## Cấm
- KHÔNG sửa `src/api.js` (đã có `baoPhiGiao` trả nguyên), `src/datDon.js`, `src/luuMay.js`, `src/iphone.js` (nếu đã có), `public/**`, `thiet_ke/**` trừ `HOP_DONG_API_KH.md`,
  `tu_chay/`, `.claude/`, `.github/`, `cong_cu/ha_no_chu.js`, `kiem_tra_truoc_khi_giao.js`, `TIEN_DO_APPKH.json`, `LUAT_XAY_APP.md`, `CLAUDE.md`. Không thêm màu ngoài bảng demo
  (nền ô xanh = màu `.nt-state.on` của demo).
- KHÔNG làm: bản đồ, gợi ý địa chỉ (không gọi `GET /giao/dia-chi`), báo phí hai lần, "Tôi không chắc", lưu / gửi toạ độ ngoài `dia_chi`, ô Quận, tên phường cũ trong `dia_chi`,
  nút GPS cho đơn nhận tại quầy, việc của KH-IOS-WEB-1 (nối `layViTri`).
- Chỉ push `git push -u origin viec/KH-MUA-3`. Không đụng `main`, không merge, không tạo PR.
