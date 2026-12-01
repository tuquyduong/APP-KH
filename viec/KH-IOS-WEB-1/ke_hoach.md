# Kế hoạch KH-IOS-WEB-1 (máy làm 01.12.2026, đọc code thật ở `f249d71`)

Đã đọc: phiếu, hợp đồng `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` (đủ mục 0–7), `kiem_tra_truoc_khi_giao.js` K12 / K12b, `src/App.jsx`, `src/main.jsx`, `src/dangKySW.js`,
`src/pages/{TaiKhoan,KeHoach,QuanTri}.jsx`, `src/components/{dungKeHoach.js,DaiNhacViec.jsx}`, `src/kehoach.js`, `src/kehoachLap.js`, `src/duongDan.js`, `src/dieuHuong.js`,
`src/duLieuKhach.js` (dungLamMoiNgam), `src/heThong.js`, `src/noiDung/{nd.js,nd/index.js,nd/taiKhoan.js}`, khuôn bài thử `cong_cu/thu_KHMK1.js` + máy giả `cong_cu/thu_KHMUA1b.js` (`dungMay`).

## Điều đọc được làm nên kế hoạch
- Mọi nhắc của màn Kế hoạch đi qua MỘT hàm: `bangCoNhac(bang, homNay, xung)` (kehoach.js:367) → việc thật + việc ảo (sinh nhật / giỗ, dịp văn khấn, xe, thuốc, chu kỳ) có trường `nhac`;
  `mocNhacTrong(bang, tu, den)` (kehoachLap.js:214) đã tính mọi lần lặp, bỏ lần đã xong, trả `{ v, j, moc }` (moc = phút kiểu `phutTuGio`). → `dsNhacMay` chỉ GỌI hai hàm này, không đặt luật nhắc mới.
- Bản Kế hoạch chỉ ghi ở MỘT chỗ: `luu` / `xoaHet` của `dungKeHoach()` (components/dungKeHoach.js:25–26); mọi màn tiện ích qua `dungLuuBao` → cùng `luu`. (grep `ghiKeHoach` ngoài kehoach.js: chỉ dòng 25.)
- Link ngoài trong App đều là `<a href>`: `tel:` (HoTro, KhoiGiao, TheoDoiDon), `https://zalo.me/…` (HoTro), `mailto:` (HoTro) → MỘT bộ nghe bấm ở `document` là đủ.
- `main.jsx` (cấm sửa) dựng `QuanTri` riêng cho `/admin*` → chặn trong khung phải ở `QuanTri.jsx` (trong phạm vi).
- Nhiều chỗ nghe `visibilitychange` (heThong.js:32, duLieuKhach.js:127, App.jsx:145, khoNoiDung.js:86, DaiNhacViec, BaoDonXong) nằm ở tệp ngoài phạm vi → "cùng hàm làm mới" = phát lại đúng sự kiện đó.
- `?ngay=` không thuộc bảng `duongDan.js` (ngoài phạm vi): `moDuong` ở App.jsx tự lấy `ngay` ra, gọi `datNgayMo(ngay, true)` rồi đi tới `/kehoach` (đường sạch).

## Phương án cho từng phần
| Phần | A (chọn) | B | Chọn vì |
|---|---|---|---|
| iphone.js | MỘT tệp ~125 dòng, hàm `goi()` chung (ném đồng bộ = thiếu plugin; reject `UNIMPLEMENTED` = thiếu hàm; còn lại `{loi}`), hàng đợi nối đuôi cho `dongBoNhacMay` | mỗi hàm tự try/catch ~170 dòng | A ngắn hơn, một chỗ đọc lỗi; hàng đợi chặn hai lần đồng bộ chồng nhau (cancel-hết rồi schedule — chồng thì nhắc đã xoá sống lại) |
| Danh sách nhắc | `nhacMay.js` ~55 dòng: `bangCoNhac` + `mocNhacTrong` + chuyển mốc → `luc` + id băm FNV-1a ổn định | tự lặp lại luật lặp / nhắc | A: khớp màn Kế hoạch từng ca, không luật thứ hai |
| `luc` thay `lap` | luôn dùng `luc` (từng lần đã mở ra) | dùng `lap` cho việc lặp | việc lặp âm lịch / tháng / "sau khi xong" không diễn đạt được bằng `{gio, phut, thu}`; hợp đồng cho phép "đúng một trong hai" |
| Nối đồng bộ | `dongBoNhac(b)` trong `dungKeHoach.js` gọi từ `luu` / `xoaHet` + App.jsx (mở App có `daBiet`, quay lại, đăng xuất / hết phiên → `[]`) | vá từng màn | A: một chỗ; không sửa `luuMay.js` |
| `tienIchCuaNhac` | chuyển sang `kehoach.js` (cạnh `bangCoNhac` tạo id việc ảo), `dungKeHoach.js` xuất lại — tránh vòng nhập `nhacMay ⇄ dungKeHoach` | nhập vòng | A; thu_KHUI5f vẫn gọi `DK.tienIchCuaNhac` (xuất lại) |
| Quay lại App | trong App.jsx: `khiQuayLaiApp(true)` → sau 1 giây, nếu không có `visibilitychange` thật trong ±1 giây thì phát `new Event('visibilitychange')` lên `document` | gọi riêng từng hàm làm mới | A: đúng "cùng hàm làm mới", không nhân đôi |
| `/admin` trong khung | `QuanTri.jsx`: `trongAppIphone()` → `location.replace('/trangchu')` + không vẽ gì | sửa main.jsx (cấm) | A |
| `dangKySW` | thêm `|| trongAppIphone()` vào điều kiện đầu hàm; nếu trong khung: `getRegistrations()` → `unregister()` các bản của gói | — | |
| Dải C3 | trong `KeHoach.jsx`, dùng lớp CSS sẵn có (`nt-state` / `nt-bar` + nút `bao-don-xem` của DaiNhacViec) | thêm CSS (cấm) | A |

## Ước lượng (≈ ngân sách ~220 dòng app)
`src/iphone.js` ~125 · `src/nhacMay.js` ~55 · `public/cau_noi.json` 1 · `App.jsx` +~28 · `dangKySW.js` +~6 · `QuanTri.jsx` +~4 · `TaiKhoan.jsx` +~5 · `KeHoach.jsx` +~14 ·
`dungKeHoach.js` ~+6 / −3 · `kehoach.js` ~+2 · `nd/iphone.js` ~25 · `nd/index.js` +2 → ≈ 275 dòng (vượt ~1,25 lần: phần chữ danh mục, §11, không tránh được). Bài thử ~450 dòng.

## Ca thử ánh xạ `## Nghiệm thu` (bài `cong_cu/thu_KHIOSWEB1.js`)
| Mục | Ca |
|---|---|
| A1 | `cau_noi.json` = `{cau_noi:1}`; `CAU_NOI_PHIEN_BAN = 1`; mỗi hàm 1–8, 13 gọi ĐÚNG cặp plugin.hàm + tham số + trả về theo bảng hợp đồng (Capacitor giả ghi lời gọi) |
| A2 | `trongAppIphone()` đúng công thức (cần `isNativePlatform() === true` VÀ `getPlatform() === 'ios'`; user-agent iPhone mà không có Capacitor → false); ngoài khung (không Capacitor / `android` / `web`) MỌI hàm → `{ bo_qua: true }`, hàm nghe → hàm gỡ rỗng, không ném lỗi, không đụng plugin |
| A3 | plugin ném → `{loi:'LOI'}`; thiếu plugin → `KHONG_CO_PLUGIN`; `layViTri`: granted → lấy luôn · prompt → xin ĐÚNG MỘT lần · denied từ đầu → `TU_CHOI` không xin · xin xong vẫn denied → `TU_CHOI` · treo → `HET_GIO` (hẹn 16000 ms, tham số `timeout: 15000`) · plugin báo hết giờ → `HET_GIO` · định vị máy tắt → `KHONG_HO_TRO` · lỗi lạ → `LOI` |
| A4 | `moNgoai`: `tel:` `mailto:` `https:` `zalo:` mở; `http:` `javascript:` `data:` `capacitor:` rác → `URL_LA`, plugin không bị gọi |
| A5 | Node (DOM giả): `batDauKhung` nghe `appUrlOpen` / `localNotificationActionPerformed`; host lạ · `//x` · không `/` → bỏ qua; Chromium: bấm `<a href="tel:">` / `https://zalo.me` / `mailto:` → `openUrl`, trang không điều hướng; bấm link `https://tuquyduong.com/…` và link nội bộ → KHÔNG chặn; ngoài khung → không bộ nghe |
| B1 | Chromium: `goiSanSang` đúng 1 lần (kể cả khi đổi màn / mở lại Menu); `appStateChange(true)` → một `visibilitychange`; có `visibilitychange` thật cùng lúc → không phát thêm |
| B2 | Bản dựng PROD + `navigator.serviceWorker.register` ghi lại: trong khung 0 lần + `unregister` bản cũ; ngoài khung 1 lần `/sw.js` |
| B3 | `/admin`, `/admin/lichsu` trong khung → về `/trangchu`, không thấy ô đăng nhập quản trị; ngoài khung: còn ô đăng nhập `#qt-dang-nhap` |
| B4 | dòng "Phiên bản App 1.0.0 · abcdef0" trong khung (7 ký tự đầu của `ma_goi_web`); `thongTin` lỗi / thiếu plugin → không dòng; ngoài khung → không dòng |
| C1 | Node: việc có nhắc · không nhắc · đã xong · quá khứ · lặp · thuốc chưa uống · hạn xe · sinh nhật / giỗ · dịp văn khấn bật nhắc · chu kỳ (ẩn với xưng anh/chú/bác/ông) → `luc` đúng từng phút; ≤ 60 gần nhất; id ổn định giữa hai lần gọi, không trùng, > 0; `duong_dan` mở đúng màn; chữ từ danh mục; so với `mocNhacTrong(bangCoNhac…)` |
| C2 | Chromium: mở App có Kế hoạch → `schedule` đúng danh sách (sau `cancel` hết); thêm việc có nhắc → đồng bộ lại; quay lại App → đồng bộ lại; Đăng xuất → `cancel` hết + `schedule` không gọi; nút "Xoá toàn bộ dữ liệu Kế hoạch" (`xoaHet`) → `cancel` hết; khách khác đăng nhập → danh sách mới (không còn nhắc cũ) |
| C3 | Chromium: dải chỉ khi trong khung + ≥ 1 việc có nhắc + `chua_hoi`; "Bật" → `requestPermissions` → `cho_phep` → đồng bộ ngay; `tu_choi` → dòng hướng dẫn, nút ẩn; `cho_phep` / ngoài khung → không dải |
| C4 | `kiemDanhMuc` sạch; mọi khoá `ip.*` / `hien.ip.*` dùng ở mã đều có trong danh mục; K10 (`no_chu_cung.txt`) không tăng |
| D1 | Chromium KHÔNG có Capacitor: ảnh Trang chủ · Menu · Kế hoạch · Tài khoản · Ưu đãi 360/390/430 SO VỚI bản dựng từ commit phiếu `f249d71` (cây git archive) — giống từng điểm ảnh |
| D2 | `dot_bien_tay.js`: 9 đột biến ĐỎ (xem phiếu D2) + tên ghi vào `trang_thai.md`; bản không đột biến XANH |
| D3 | `npm test`, `--day-du`, cổng `tinh` + `chay` |

Đường song song cần canh: (1) `dongBoNhacMay` chồng nhau → hàng đợi; (2) cả `appStateChange` lẫn `visibilitychange` bắn → gom 1 giây; (3) đăng xuất bằng nút vs hết phiên 401 → cùng `donPhien` → cùng hiệu ứng `!dangNhap`;
(4) mở link `?ma=` qua Universal Link: trong khung `appUrlOpen` mang `?ma=` — `moDuong` phải đọc mã, xoá khỏi địa chỉ (CLAUDE.md §7) và vào `/uudai` như `docVaXoaMaTrenDiaChi`, không để rơi mất.
Luồng hợp lệ KHÔNG được chặn (K5): link `tuquyduong.com` + link nội bộ + `http(s)` trong cùng máy chủ App; thiếu quyền nhắc ≠ lỗi (`TU_CHOI` im lặng); khách ngoài khung không thấy gì đổi.

## Bổ sung sau soát độc lập (agent phụ, 4 câu)
Thêm ca: B3 `/admin/kiemkhop` + `?tiep=`; C2 `xoaHet` và khách khác đăng nhập (`docLaiGio`); B1 phát `visibilitychange` giả khi đang ở màn Mã thành viên (ManQR xin khoá màn hình) không gây lỗi JS. Số dòng trích dẫn ở trên đã sửa theo code.
