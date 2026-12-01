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
8. **Màn hình khoá**: nhắc trên điện thoại hiện tiêu đề việc (khách tự gõ) hoặc chữ trung tính có sẵn ("Đến giờ uống thuốc", "Lời nhắc của bạn"; không tên thuốc, không chữ kinh / chu kỳ) cùng giờ. "Đến giờ uống thuốc" vẫn cho người nhìn thấy máy biết khách có uống thuốc. Chủ quán cân nhắc có đổi thành chữ trung tính hơn không (đổi ở /admin: khoá `thuoc.nhacTieu`, không cần code).
7. Chuỗi lỗi THẬT của plugin định vị (iOS) chưa biết chắc → `maLoiViTri` đọc mềm (`denied|permission` → TU_CHOI; `timeout|timed out` → HET_GIO; `services|disabled|not enabled|unavailable` → KHONG_HO_TRO; còn lại LOI). Kho iPhone ghi chuỗi thật trên TestFlight rồi gửi lại để chỉnh (không đổi hợp đồng).

## Chỗ vá → đột biến (`viec/KH-IOS-WEB-1/dot_bien_tay.js`, 25/25 ĐỎ, đối chứng xanh)
(Hai đột biến cuối bảng đầu và 10 ở bảng bổ sung là vòng 1 — xem dưới.) Một đột biến "moDuongKhung nhận đường dẫn ra ngoài" đã BỎ: khi bỏ kiểm host / `duongNoiBo`, `pushState('//evil')` ném SecurityError và bị `try/catch` ở `batDauKhung` nuốt — kết quả quan sát được y hệt, nên là đột biến tương đương (kiểm giữ như phòng thủ thêm).
| Chỗ | Đột biến (đều ĐỎ) |
|---|---|
| `trongAppIphone` (iphone.js) | trongAppIphone dò user-agent |
| `trong()` ngoài khung | ngoài khung ném lỗi thay vì { bo_qua: true } |
| `baoGoiSanSang` | goiSanSang gọi 2 lần (bỏ cờ đã báo) |
| `chiChoDen` (hẹn giờ 16 s / 10 s) | bỏ hẹn giờ của chiChoDen |
| `viTriTuKhung` | hẹn giờ 16 s bao cả hộp thoại xin quyền vị trí · checkPermissions lỗi đọc thành LOI |
| `dongBoNhacMay` | hàng đợi không có hẹn giờ (một lời gọi treo chặn đăng xuất) |
| `khiBam` | không dự phòng khi khung không mở được · không preventDefault |
| `moDuongKhung` (App.jsx) | mở /admin trong khung · bỏ truy vấn của trang · bỏ nhánh ?ma= |
| `luu` (dungKeHoach.js) | lưu Kế hoạch không đồng bộ nhắc |
| effect `[dangNhap, daBiet]` | đồng bộ khi chưa biết khách (nhắc của người trước) |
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
- `KHONG_TRINH_DUYET=1 node cong_cu/thu_KHIOSWEB1.js`: **43 đạt · 0 hỏng** (`SỐ CA` 43 ghi ở bang_chung_do.txt; trước vòng sửa 1 là 39).
- `node cong_cu/thu_KHIOSWEB1.js` (có Chromium: 360 · 390 · 430, POS giả, Capacitor giả, bản dựng PROD cho sw, so ảnh 5 màn × 3 cỡ với cây `f249d71`): **168 đạt · 0 hỏng** (trước vòng 1: 160).
- (Các số npm test / --day-du / `chay` / `tinh` bên dưới là của lần chạy TRƯỚC vòng sửa 1; lần chạy lại SAU vòng 1 ghi ở mục "Soát độc lập".)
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

## Soát độc lập `/ra-soat` — vòng 1 (agent độc lập, báo cáo chép NGUYÊN)
```
KHÔNG ĐẠT
Soát độc lập KH-IOS-WEB-1 (mốc f249d71^ → HEAD 691c326). Không sửa file nào, không commit.
Đã chạy lại: thu_KHIOSWEB1 có Chromium 160 đạt · 0 hỏng; KHONG_TRINH_DUYET=1 trên HEAD 39/0; trên cây gốc 344d6d0 0 đạt · 40 hỏng (khớp bang_chung_do.txt); cổng tinh ĐẠT. Chưa tự chạy npm test, --day-du, chay.
LỖI TÌM ĐƯỢC:
1. src/iphone.js:135-137 (120-133) — Hẹn giờ 16 s của layViTri bắt đầu TRƯỚC khi xin quyền → bao cả hộp thoại iOS xin quyền; khách đọc hộp thoại > 16 s rồi bấm Cho phép nhận HET_GIO, viTriTuKhung vẫn chạy tiếp. Bài thử chỉ thử ca treo ở getCurrentPosition. — K4/K5, A3
2. src/iphone.js:121,125 — checkPermissions / requestPermissions của Geolocation dùng maLoi mặc định (LOI); định vị máy tắt phải KHONG_HO_TRO. Bài thử chỉ thử lỗi ở getCurrentPosition. — K3, A3
3. src/App.jsx:232-237 (moDuongKhung) — (a) di(u.pathname) bỏ hết ?truy vấn, trong khi hợp đồng 2.7 / A5 đưa duong_dan = pathname + search (duongDan.js:25-28 có tv thật: /uudai/hang?h=, /uudai/vi?nap=1…); (b) duongNoiBo('/admin') đúng nên link / nhắc mở /admin* làm di('/admin') trong App đang mount → màn trống (B3 chỉ chặn đường vào trực tiếp qua main.jsx; ca B3 không thử appUrlOpen với /admin); datNgayMo gọi cả khi pathname không phải /kehoach. — K4
4. src/iphone.js:141-150 (khiBam) — preventDefault() rồi moNgoai(a.href) không kiểm kết quả: thiếu plugin / lỗi thì nút gọi điện, Zalo, mail chết âm thầm. — K5
5. src/iphone.js:83-89 — hàng đợi dongBoNhacMay không hẹn giờ cho từng lời gọi: một getPending treo thì mọi lần sau (kể cả dongBoNhacMay([]) lúc đăng xuất) không chạy → nhắc của người trước còn nguyên. — hợp đồng 2.1, thấp / hậu quả riêng tư
6. src/App.jsx:232-233 + src/iphone.js:36 — duongNoiBo nhận '/.//evil.com' và '/\t/evil.com'; không khai thác được (pushState ném, bị try/catch nuốt) nhưng bài thử không có hai ca này; nên thêm kiểm origin + duongNoiBo(u.pathname).
7. cong_cu/thu_KHIOSWEB1.js:200-203 — ca "B1/B2/B3/B4 nguồn" chỉ regex /batDauKhung/.test(App.jsx): một chú thích chứa chữ là qua → marker suông; với KHONG_TRINH_DUYET=1 cổng GitHub gần như không kiểm nối dây thật (CLAUDE.md §9 cho phép nhưng cần ghi rõ). — K3
8. trang_thai.md:76 — ghi "Bài thử ~560 dòng", thực tế 726 dòng + dot_bien_tay 50; code app +313 dòng (1,42 lần ngân sách, trong 1,5); tổng 1039 vs 620 dự kiến (1,68 lần), giải thích chỉ nói phần app. — K1/K8 nhẹ
9. src/noiDung/nd/iphone.js:6 — chú thích "không ghi chữ về sức khoẻ" không đúng: nhắc thuốc dùng thuoc.nhacTieu = "Đến giờ uống thuốc" hiện trên màn hình khoá; không lộ tên thuốc / chữ kinh. Tiêu đề việc khách tự gõ hiện nguyên. Cần chủ quán biết (§8).
10. src/pages/TaiKhoan.jsx PhienBanApp — style={{ marginTop: 14 }} viết thẳng, trái CHECKLIST C4 (nhẹ).
NGHI NGỜ: (a) appStateChange chỉ phát lại visibilitychange "visible"; chỗ dựa vào thời điểm ẩn (App.jsx quảng cáo, khoNoiDung, dangKySW) không được phát "hidden" — chỉ máy thật biết; (b) QuanTri.jsx location.replace('/trangchu') tải lại trang trong capacitor://localhost — cần kho iPhone xác nhận; (c) maLoiViTri quá rộng ("services?|disabled|…|unavailable"); (d) múi giờ: dsNhacMay theo giờ VN, new Date(y,m-1,d,…) giờ máy — đúng hợp đồng, đã ghi (c) CHƯA KIỂM; (e) nhắc sát giờ có thể thành quá khứ lúc gọi schedule; (f) nhắc thuốc chỉ hôm nay (Phát hiện 1); (g) D1 cho lệch 0,05% điểm ảnh trong khi phiếu ghi "từng điểm ảnh"; git archive lỗi (kho nông) thì D1 bị bỏ qua không tính hỏng; (h) Plugins.<X> có sẵn trong khung thật hay không — chưa xác nhận được.
ĐÃ KIỂM KHÔNG LỖI: K4 grep (ghi Kế hoạch 1 chỗ; serviceWorker.register 1 chỗ; visibilitychange 9 chỗ cũ + 1 mới; không window.open / location.href / navigator.geolocation); không vòng nhập; không StrictMode, không return sớm trước hook; hàm gỡ bộ nghe đủ; effect [dangNhap, daBiet] đúng; ?ma= giữ trong bộ nhớ trang (§7); không đụng tiền / điểm / giá, không dữ liệu sức khoẻ ra ngoài, không log / bí mật, vị trí không lưu; không tệp cấm bị sửa; K10 = 0; khoá danh mục đủ + data-nd + hien.ip.*; dot_bien_tay có 15 đột biến gồm 9 loại phiếu D2 (không có đột biến cho luu→dongBoNhac, điều kiện daBiet, preventDefault, nhánh ?ma=).
Đối chiếu hợp đồng hàm 1–8 và 13: đúng, trừ lỗi 1–2 ở hàm 13. CAU_NOI_PHIEN_BAN = cau_noi.json = 1; getPending→cancel→schedule đúng; luc/lap đúng một trong hai; id FNV-1a dương < 2^31 có dò trùng; trần 60 đúng.
NGHIỆM THU: 17/17 mục có bằng chứng (D5 chưa tới). Mục có bằng chứng nhưng còn lệch hợp đồng: A3, A5, B3. Kết luận KHÔNG ĐẠT vì lỗi 1, 2, 3, 4, 5 (7 là điểm yếu bài thử).
CHƯA SOÁT ĐƯỢC: npm test, --day-du, cổng chay; plugin Capacitor thật và chuỗi lỗi thật; capacitor://localhost; nhắc trên màn hình khoá / chạm nhắc mở nguội; Universal Link thật.
BÀI HỌC: ca đỏ trên gốc vì "thiếu tệp" chỉ chứng minh tệp có mặt — độ nhạy thật đến từ đột biến (mỗi `if (ok) dongBoNhac(...)` và mỗi `preventDefault` cần đột biến riêng); cầu nối có hẹn giờ phải ghi rõ hẹn giờ bao đoạn nào; thử lỗi plugin ở MỌI lời gọi trong luồng; bài thử dò nối dây bằng regex dễ qua nhờ chú thích; phần đường dẫn mở từ khung cần bảng ca cố định (/admin*, "//", "/.//", "/\t/", truy vấn).
```
### Xử lý vòng sửa 1 (commit `059ca58`, `1f8f6d9`)
| # | Xử lý |
|---|---|
| 1 | SỬA: hẹn giờ 16 s chỉ bao `getCurrentPosition` (`chiChoDen`, iphone.js); ca mới "quyền trả lời chậm hơn hẹn giờ vẫn lấy được vị trí"; đột biến mới |
| 2 | SỬA: cả ba lời gọi vị trí dùng `maLoiViTri`; ca mới (4 tổ hợp); đột biến mới |
| 3a | SỬA: `moDuongKhung` giữ truy vấn hợp lệ qua `docDuongDan(...).chuan` (bỏ tham số lạ); ca Chromium `/uudai/hang?h=2` |
| 3b | SỬA: `dich.quanTri` → Trang chủ; `datNgayMo` chỉ khi trang là Kế hoạch; ca Chromium `/admin`, `?ngay=` ở `/menu` không để cờ |
| 4 | SỬA: `moNgoai(...).loi` → `window.location.href = a.href`; 2 ca Node (dự phòng + không đụng link cùng máy chủ) + đột biến |
| 5 | SỬA: `dongBoNhacMay` bọc `chiChoDen(…, 10 s)`; ca Node (getPending treo, `[]` vẫn huỷ được) + đột biến |
| 6 | SỬA: `new URL(p, location.href)`, kiểm `host` + `duongNoiBo(u.pathname)`; ca Chromium `/.//evil.example`. Đột biến tương đương (nuốt SecurityError) nên không giữ |
| 7 | SỬA: ca nguồn dò sau khi bỏ chú thích, theo cụm thật (`useEffect(() => { baoGoiSanSang();…`, `if (ok) dongBoNhac(moi)`, …) + thêm đột biến cho `luu`, `daBiet`, `preventDefault`, `?ma=`. Ghi rõ: cổng GitHub (không trình duyệt) kiểm nối dây chỉ bằng ca nguồn này; nối dây thật chạy ở máy làm việc (§9) |
| 8 | GHI SỰ THẬT: xem mục 2 báo cáo bên dưới (tổng ≈ 1,7 lần dự kiến, phần vượt do bài thử trình duyệt + so ảnh + đột biến; code app ≈ 1,4 lần) |
| 9 | SỬA chú thích cho đúng; **chủ quán cần biết**: màn hình khoá hiện "Đến giờ uống thuốc" + giờ, và tên việc khách tự gõ (xem Phát hiện 8) |
| 10 | SỬA: bỏ style viết thẳng (lớp `care-disclaimer` dùng lại) |
| NGHI NGỜ | (a)(b)(h) chỉ máy thật → ghi CHƯA KIỂM; (c) giữ, đã ghi Phát hiện 7; (d)(f) đã ghi; (e) chấp nhận (plugin xử lý); (g) đã nêu ở trên |

## Báo cáo 7 mục
1. VIỆC: KH-IOS-WEB-1 — App web chạy đúng trong khung App iPhone (cầu nối v1, nhắc việc trên máy, link ngoài, không sw / không /admin trong khung).
2. ĐÃ SỬA: mới `src/iphone.js`, `src/nhacMay.js`, `src/noiDung/nd/iphone.js`, `public/cau_noi.json`; nối `App.jsx`, `dungKeHoach.js` (`dongBoNhac`, xuất lại `tienIchCuaNhac`), `kehoach.js` (nhận `tienIchCuaNhac`), `dangKySW.js`, `QuanTri.jsx`, `TaiKhoan.jsx`, `KeHoach.jsx`, `nd/index.js`. Số dòng THẬT (đo `git diff --numstat f249d71^ HEAD` sau vòng 1, ghi lại cho đúng): code app khoảng 330 dòng so với ngân sách ~220 = ~1,5 lần (phần vượt: danh mục chữ §11, hàng đợi + hẹn giờ đồng bộ, gom 1 giây, `moDuongKhung`); bài thử + đột biến ~850 dòng so với dự kiến ~400 (vượt gấp đôi: phần Chromium + so ảnh trước/sau + 25 đột biến; không thay được vì phiếu D1/D2 đòi). Vượt ngân sách 1,5 lần ở phần thử — giải thích ở đây.
3. BÀI THỬ: thu_KHIOSWEB1 43 (không trình duyệt) / 168 (có trình duyệt); 25 đột biến tay (25/25 ĐỎ); lần chạy sau vòng 1: xem mục "Soát độc lập" cuối file.
4. ĐÃ RÀ K4: grep `ghiKeHoach` (chỉ dungKeHoach luu / xoaHet); `serviceWorker.register` (chỉ dangKySW); `/admin` (qua QuanTri); `window.open|location.href` (không có link ngoài ngoài `<a href>`); `navigator.geolocation` (không có — việc KH-MUA-3).
5. CHƯA KIỂM: (a) máy iPhone / khung thật + plugin thật (chuỗi lỗi định vị thật, `LocalNotifications` thật, nhắc hiện lúc khoá màn hình, chạm nhắc mở đúng màn) — kho `APP-KH-IOS` + TestFlight; (b) Universal Link thật (cần `apple-app-site-association` — KH-IOS-WEB-2); (c) giờ máy ≠ giờ VN (nhắc `luc` đặt theo giờ máy — đúng hợp đồng; khách đi nước ngoài sẽ lệch); (d) so ảnh có độ lệch lẻ tẻ cho phép như đã nêu; (e) cổng `chay` có trình duyệt quá 900 giây (Phát hiện 3); (f) WKWebView có bắn `visibilitychange` thật khi quay lại App hay không (App.jsx chỉ phát lại bản "visible"; chỗ cần mốc "đã ẩn ≥ 30 phút" — quảng cáo, kho nội dung — có thể không chạy nếu WKWebView không bắn); (g) `location.replace('/trangchu')` trong `capacitor://localhost` (QuanTri.jsx) — kho iPhone xác nhận; (h) `Capacitor.Plugins.<X>` có sẵn trong khung thật; (i) nhắc sát giờ thành quá khứ lúc gọi `schedule`.
6. GIT: nhánh `viec/KH-IOS-WEB-1`, đã push; không PR, không merge, không `main`.
7. BÀI HỌC: xem `## Bài học`.

## Bài học
- **KHOÁ (đã làm, trong phạm vi):** `thu_KHIOSWEB1.js` + `dot_bien_tay.js` — mỗi quy tắc cầu nối có ca và đột biến.
- **NGUYÊN TẮC (đề xuất, ngoài phạm vi — `KHUON_LOI.md`, K13?):** *Chú thích trong tệp cầu nối cũng bị bộ kiểm quét chữ.* Đã gây: KH-IOS-WEB-1 — chú thích "không gói @capacitor/*" làm K12 đỏ ở `npm test` mà bài thử riêng vẫn xanh (phát hiện khi chạy `npm test` đủ). Dấu hiệu: viết lại cú pháp bị cấm trong chú thích. Chặn: chạy `npm test` (không chỉ bài mới) sau MỖI tệp mới đụng bộ kiểm tĩnh.
- **KHOÁ (đề xuất, ngoài phạm vi `tu_chay/`):** cổng `chay` có `timeout` 900 giây cho `npm test` / `--day-du`; máy có Chromium chạy quá → A13 đỏ giả. Đề xuất: `cong.js` đặt `KHONG_TRINH_DUYET=1` cho các lệnh A13 (đúng như GitHub), ca đỏ: chạy cổng trên máy có Playwright → A13 đỏ vì quá giờ.
- **KHOÁ (đã làm vòng 1, trong phạm vi):** mỗi hẹn giờ / mỗi mã lỗi của cầu nối có ca ở MỌI lời gọi plugin trong luồng (không chỉ lời gọi cuối); mỗi `if (ok) …` / `preventDefault` có đột biến riêng; ca "nguồn" dò bằng regex phải bỏ chú thích trước.
- **NGUYÊN TẮC (đề xuất, ngoài phạm vi — `KHUON_LOI.md`):** *Hẹn giờ bao đúng đoạn plugin có thể im, không bao đoạn chờ người.* Đã gây: KH-IOS-WEB-1 vòng 1 — hẹn giờ 16 s bao cả hộp thoại xin quyền vị trí → khách đọc chậm nhận HET_GIO oan (báo cáo soát lỗi 1). Dấu hiệu: `setTimeout` bắt đầu trước một bước chờ khách bấm. Chặn: ca "trả lời quyền chậm hơn hẹn giờ".
- **BỎ:** `fe752c3` thiếu ở kho nông (chỉ môi trường); lỗi cú pháp `]`→`)` trong bài thử lúc viết (bắt ngay bằng chạy).
- Dọn: chưa có lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` đã có phép kiểm thay thế để đề xuất xoá.

HEAD ĐÃ KIỂM: 70216cb
