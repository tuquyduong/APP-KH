# Trạng thái KH-IOS-WEB-1

## Đối chiếu bản chụp (bước 1, 01.12.2026)
- Nhánh: `viec/KH-IOS-WEB-1`; HEAD = FETCH_HEAD = `f249d71` (kho nông `true`, không lệch).
- `git log --oneline -3`:
  - `f249d71 PHIEU: KH-IOS-WEB-1`
  - `d28d56c TIEN-DO: mo KH-IOS-WEB-1 + KH-IOS-WEB-3 (Sonnet, chi tren nhanh; WEB-1 gop toi 06.12, WEB-3 sau khi nop Apple); them KH-IOS-WEB-2 + KH-TB-WEB (cho POS); hop dong cau noi iOS v1; K12/K12b; CLAUDE.md §8 chuyen du lieu bang tep; quyet dinh 01.12 App iPhone`
  - `ab97385 TIEN-DO: mo KH-GD-1 (Sonnet: the moi Trang chu, o khoa, the hoi vien o Menu, chu hang khac chim, nhap lai mat khau, co chu o nhap 16px); quyet dinh 01.12 giao dien; K9 DUYET_NGOAI_DEMO 13 mau chu_hang.css (chu quan duyet)`
- Model phiên này: Sonnet 5.5 (`claude-sonnet-5-5`), không có thông báo đổi model giữa phiên.
- Giữa phiên người dùng báo hết hạn mức rồi được cấp lại; máy làm tiếp từ bước cổng (không mất việc).

## Câu hỏi
(chưa có) — D4: KHÔNG sửa bài thử cũ nào (chỉ thêm `cong_cu/thu_KHIOSWEB1.js`), nên không cần mục `## Bài thử cũ sửa`.

## Phát hiện (ngoài phạm vi, không sửa)
1. **Nhắc thuốc chỉ tới hết hôm nay**: `bangCoNhac` (kehoach.js) chỉ sinh nhắc thuốc cho HÔM NAY (giờ chưa uống) — màn Kế hoạch cũng vậy. `dsNhacMay` giữ nguyên luật đó nên trên điện thoại nhắc thuốc ngày mai chỉ có sau lần mở App kế tiếp. Muốn nhắc thuốc lặp mỗi ngày (`lap`) cần luật mới + chủ quán duyệt (sức khoẻ).
2. **Phiếu nhắc `thu_KHGD1.js` làm khuôn nhưng tệp chưa có** ở kho này (chỉ có `thu_KHMK1.js`, `thu_KHMUA1b.js`) — máy dùng hai tệp có thật.
3. **Cổng `chay` có trình duyệt quá 900 giây ở A13** (bộ `npm test` + `--day-du` chạy hết thu_* với Chromium > 15 phút trên máy này, không phải lỗi code): phải chạy `KHONG_TRINH_DUYET=1` như GitHub. Không đổi khung (đóng băng tới khai trương).
4. **Bài thử `thu_KHND3e` cần commit gốc `fe752c3`**: ở kho nông (phiên mở từ bản chụp) hai ca B1 đỏ; sau `git fetch --unshallow` xanh. Không phải lỗi việc này.
5. Máy giả `dungMay` (thu_KHMUA1b.js) nạp CSS rút gọn (không có `ke_hoach.css`…), nên bài thử trình duyệt bấm bằng DOM (`el.click()`), không bằng toạ độ.
6. `?ma=` qua Universal Link: phiếu không nói; máy xử lý trong `moDuongKhung` (App.jsx) giống `docVaXoaMaTrenDiaChi` (đọc mã, xoá khỏi địa chỉ, vào `/uudai`) để mã nhận điểm không rơi mất. Chat soát xem có hợp ý không.
7. Chuỗi lỗi THẬT của plugin định vị (iOS) chưa biết chắc → `maLoiViTri` đọc mềm (`denied|permission` → TU_CHOI; `timeout|timed out` → HET_GIO; `services|disabled|not enabled|unavailable` → KHONG_HO_TRO; còn lại LOI). Kho iPhone ghi chuỗi thật trên TestFlight rồi gửi lại để chỉnh (không đổi hợp đồng).

## Chỗ vá → đột biến (`viec/KH-IOS-WEB-1/dot_bien_tay.js`, 15/15 ĐỎ, đối chứng xanh)
| Chỗ | Đột biến (đều ĐỎ) |
|---|---|
| `trongAppIphone` (iphone.js) | trongAppIphone dò user-agent |
| `trong()` ngoài khung | ngoài khung ném lỗi thay vì { bo_qua: true } |
| `baoGoiSanSang` | goiSanSang gọi 2 lần (bỏ cờ đã báo) |
| `layViTri` | bỏ hẹn giờ 16 giây của layViTri |
| `dsNhacMay` trần | nhắc > 60 (trần nới ra 200) |
| App.jsx đăng xuất / hết phiên | không huỷ nhắc khi đăng xuất / hết phiên |
| `khiBam` link ngoài | bộ nghe bấm chặn cả link tuquyduong.com và link nội bộ |
| dangKySW.js | đăng ký sw.js trong khung |
| QuanTri.jsx | /admin mở trong khung |
| `duongTuLink` | appUrlOpen nhận cả host lạ |
| `duongNoiBo` | đường dẫn "//…" lọt qua |
| `dongBo` | đồng bộ không huỷ nhắc cũ trước khi đặt |
| `dongBo` quyền | xin quyền ngay trong dongBoNhacMay thay vì TU_CHOI |
| App.jsx gom 1 giây | quay lại App luôn phát thêm visibilitychange |
| `nhacChoMay` | nhắc quá khứ vẫn được đặt |

## Kết quả kiểm (01.12.2026, máy làm việc có Chromium)
- `KHONG_TRINH_DUYET=1 node cong_cu/thu_KHIOSWEB1.js`: 39 đạt · 0 hỏng (`SỐ CA` 39 ghi ở bang_chung_do.txt).
- `node cong_cu/thu_KHIOSWEB1.js` (có Chromium: 360 · 390 · 430, POS giả, Capacitor giả, bản dựng PROD cho sw, so ảnh 5 màn × 3 cỡ với cây `f249d71`): **160 đạt · 0 hỏng**.
- `npm test`: sau sửa K12 (chú thích iphone.js có chuỗi gói thư viện) và unshallow: xanh (K12 / K12b xanh; thu_KHND3e 43 đạt).
- `node kiem_tra_truoc_khi_giao.js --day-du`: **78 đạt · 0 hỏng** (có `vite build`, K2d xanh).
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . f249d71^ HEAD viec/KH-IOS-WEB-1` tại `70216cb`: **✓ CỔNG CHẠY ĐẠT**.
- `node tu_chay/cong.js tinh …` tại `6a6657c`: chỉ còn `✗ [A19]` (thiếu dòng HEAD ĐÃ KIỂM — ghi ở cuối file này).
- Chromium trước / sau (ngoài khung): 5 màn × 3 cỡ ≤ 0,05% điểm ảnh lệch (> 16/255) — hai lần dựng CÙNG cây cũng lệch lẻ tẻ do nền mờ, nên tiêu chuẩn là "lệch lẻ tẻ", không phải 0 tuyệt đối.

## Nghiệm thu từng mục (bằng chứng)
| Mục | Bằng chứng |
|---|---|
| A1 | `cau_noi.json` = `{"cau_noi":1}`; `CAU_NOI_PHIEN_BAN = 1`; ca A1 × 12 trong thu_KHIOSWEB1 (đúng cặp plugin.hàm, tham số, trả về); K12 + K12b xanh |
| A2 | ca "trongAppIphone chỉ khi …" + ca "ngoài khung: mọi hàm bo_qua, hàm nghe trả hàm gỡ, không đụng plugin"; đột biến 1, 2 |
| A3 | ca A3 × 8 (LOI, KHONG_CO_PLUGIN, TU_CHOI, HET_GIO 16000, KHONG_HO_TRO, xin MỘT lần); đột biến 4 |
| A4 | ca A4 × 2 (4 loại cho phép, 12 địa chỉ lạ → URL_LA, không gọi plugin) |
| A5 | ca A5 Node (batDauKhung) + Chromium: bấm tel / zalo.me / mailto / https lạ → openUrl; tuquyduong.com / nội bộ / http không chặn; appUrlOpen → /mathanhvien; host lạ, "//" bỏ qua; đột biến 6, 10, 11 |
| B1 | Chromium: goiSanSang đúng 1 lần (360/390/430, cả chưa đăng nhập); appStateChange → 1 visibilitychange; cùng bắn → không nhân đôi; ra nền → không làm gì; đột biến 3, 14 |
| B2 | Chromium bản dựng PROD: trong khung 0 lần register + unregister bản cũ; ngoài khung đúng `["/sw.js"]`; đột biến 8 |
| B3 | Chromium: `/admin`, `/admin/lichsu`, `/admin/kiemkhop`, `/admin?tiep=…` → `/trangchu`; ngoài khung còn `#qt-dang-nhap`; đột biến 9 |
| B4 | Chromium: "Phiên bản App 1.0.0 · abcdef0" cuối trang; lỗi / thiếu plugin / ngoài khung → ẩn |
| C1 | 11 ca Node `dsNhacMay` (việc, lặp, ≤ 60, id ổn định, thuốc, xe, sinh nhật / giỗ, văn khấn, chu kỳ, khớp `mocNhacTrong(bangCoNhac)`, rỗng / hỏng); đột biến 5, 15 |
| C2 | Chromium: mở App (huỷ 999, đặt 2 nhắc, thứ tự getPending → cancel → schedule, không xin quyền), tick, xoaHet, Đăng xuất, khách khác, chưa đăng nhập, quay lại App; đột biến 6, 12 |
| C3 | Chromium: 4 trạng thái quyền + không việc + ngoài khung; "Bật" xin ĐÚNG MỘT lần; từ chối → hướng dẫn, hết nút |
| C4 | `src/noiDung/nd/iphone.js` + `nd/index.js`; ca C4 kiemDanhMuc sạch + mọi khoá có trong danh mục + K10 = 0 chữ cứng. Khoá đã thêm: `ip.nhac.coGio`, `ip.nhac.caNgay`, `hien.ip.dai`, `ip.dai.chu`, `ip.dai.nut`, `ip.dai.tuChoi`, `hien.ip.phienBan`, `ip.phienBan` (gắn `data-nd`; sửa được ở /admin) |
| D1 | thu_KHIOSWEB1: đỏ trên gốc (40 hỏng khi không trình duyệt; 75 hỏng khi có trình duyệt) → xanh |
| D2 | 15 đột biến (> 8) ĐỎ, đối chứng XANH |
| D3 | npm test, --day-du, `tinh`, `chay` (KHONG_TRINH_DUYET=1): xem trên; A19 ghi dòng cuối |
| D4 | không sửa bài cũ |
| D5 | chưa tới (chờ chat ghi "làm D5" sau khi KH-MUA-3 gộp) — máy dừng ở D3 |

## Báo cáo 7 mục
1. VIỆC: KH-IOS-WEB-1 — App web chạy đúng trong khung App iPhone (cầu nối v1, nhắc việc trên máy, link ngoài, không sw / không /admin trong khung).
2. ĐÃ SỬA: mới `src/iphone.js` (~150 dòng), `src/nhacMay.js` (~50), `src/noiDung/nd/iphone.js` (~25), `public/cau_noi.json`; nối `App.jsx` (+~30), `dungKeHoach.js` (`dongBoNhac`, xuất lại `tienIchCuaNhac`), `kehoach.js` (nhận `tienIchCuaNhac`), `dangKySW.js`, `QuanTri.jsx`, `TaiKhoan.jsx`, `KeHoach.jsx`, `nd/index.js`. Tổng ≈ 290 dòng app (ngân sách ~220 → 1,3 lần; phần vượt là danh mục chữ §11 + hàng đợi đồng bộ + gom 1 giây — cần cho nghiệm thu). Bài thử ~560 dòng.
3. BÀI THỬ: thu_KHIOSWEB1 39 (không trình duyệt) / 160 (có trình duyệt); 15 đột biến tay; npm test, --day-du, cổng `chay` xanh.
4. ĐÃ RÀ K4: grep `ghiKeHoach` (chỉ dungKeHoach luu / xoaHet); `serviceWorker.register` (chỉ dangKySW); `/admin` (qua QuanTri); `window.open|location.href` (không có link ngoài ngoài `<a href>`); `navigator.geolocation` (không có — việc KH-MUA-3).
5. CHƯA KIỂM: (a) máy iPhone / khung thật + plugin thật (chuỗi lỗi định vị thật, `LocalNotifications` thật, nhắc hiện lúc khoá màn hình, chạm nhắc mở đúng màn) — kho `APP-KH-IOS` + TestFlight; (b) Universal Link thật (cần `apple-app-site-association` — KH-IOS-WEB-2); (c) giờ máy ≠ giờ VN (nhắc `luc` đặt theo giờ máy — đúng hợp đồng; khách đi nước ngoài sẽ lệch); (d) so ảnh có độ lệch lẻ tẻ cho phép như đã nêu; (e) cổng `chay` có trình duyệt quá 900 giây (Phát hiện 3).
6. GIT: nhánh `viec/KH-IOS-WEB-1`, đã push; không PR, không merge, không `main`.
7. BÀI HỌC: xem `## Bài học`.

## Bài học
- **KHOÁ (đã làm, trong phạm vi):** `thu_KHIOSWEB1.js` + `dot_bien_tay.js` — mỗi quy tắc cầu nối có ca và đột biến.
- **NGUYÊN TẮC (đề xuất, ngoài phạm vi — `KHUON_LOI.md`, K13?):** *Chú thích trong tệp cầu nối cũng bị bộ kiểm quét chữ.* Đã gây: KH-IOS-WEB-1 — chú thích "không gói @capacitor/*" làm K12 đỏ ở `npm test` mà bài thử riêng vẫn xanh (phát hiện khi chạy `npm test` đủ). Dấu hiệu: viết lại cú pháp bị cấm trong chú thích. Chặn: chạy `npm test` (không chỉ bài mới) sau MỖI tệp mới đụng bộ kiểm tĩnh.
- **KHOÁ (đề xuất, ngoài phạm vi `tu_chay/`):** cổng `chay` có `timeout` 900 giây cho `npm test` / `--day-du`; máy có Chromium chạy quá → A13 đỏ giả. Đề xuất: `cong.js` đặt `KHONG_TRINH_DUYET=1` cho các lệnh A13 (đúng như GitHub), ca đỏ: chạy cổng trên máy có Playwright → A13 đỏ vì quá giờ.
- **BỎ:** `fe752c3` thiếu ở kho nông (chỉ môi trường); lỗi cú pháp `]`→`)` trong bài thử lúc viết (bắt ngay bằng chạy).
- Dọn: chưa có lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` đã có phép kiểm thay thế để đề xuất xoá.

HEAD ĐÃ KIỂM: 70216cb
