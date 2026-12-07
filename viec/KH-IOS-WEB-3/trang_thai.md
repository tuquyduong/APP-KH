# KH-IOS-WEB-3 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KH-IOS-WEB-3`; cây sạch; HEAD = FETCH_HEAD = `faea357` (không kéo gì).
- `git log --oneline -3`:
  - `faea357 PHIEU: KH-IOS-WEB-3`
  - `d28d56c TIEN-DO: mo KH-IOS-WEB-1 + KH-IOS-WEB-3 (Sonnet, chi tren nhanh; WEB-1 gop toi 06.12, WEB-3 sau khi nop Apple); them KH-IOS-WEB-2 + KH-TB-WEB (cho POS); hop dong cau noi iOS v1; K12/K12b; CLAUDE.md §8 chuyen du lieu bang tep; quyet dinh 01.12 App iPhone`
  - `ab97385 TIEN-DO: mo KH-GD-1 (Sonnet: the moi Trang chu, o khoa, the hoi vien o Menu, chu hang khac chim, nhap lai mat khau, co chu o nhap 16px); quyet dinh 01.12 giao dien; K9 DUYET_NGOAI_DEMO 13 mau chu_hang.css (chu quan duyet)`

## Khoá dữ liệu — chọn khoá nào vào `KHOA_CHUYEN` (đọc `src/luuMay.js` dòng 14–17 + nơi định nghĩa từng khoá)
| Khoá | Chuyển? | Lý do (code đã đọc) |
|---|---|---|
| `kh_kehoach` | CÓ | khách TỰ nhập: việc, thuốc, xe, người thân… (`src/kehoach.js:16`) |
| `kh_tracnghiem` | CÓ | khách tự làm, chỉ lưu trên máy (`src/tracNghiemLuu.js:4`) |
| `kh_dia_chi_giao` | CÓ | địa chỉ khách TỰ gõ lúc đặt, tối đa 3, không SĐT / mã báo phí (`src/giaoHang.js:50–52`) |
| `kh_tom_tat` | KHÔNG | bản chép từ POS (tên, hạng, ví, điểm) — nguồn là POS, nhập lại sẽ hiện số cũ (K3) |
| `kh_dung_vi` | KHÔNG | công tắc ví, không phải dữ liệu khách nhập |
| `kh_gio` | KHÔNG | giỏ hàng (phiếu cấm) |
| `kh_don_gui` | KHÔNG | đơn đang gửi (phiếu cấm) |
| `kh_gia_han` | KHÔNG | ngày gia hạn phiên (phiếu cấm) |
| `kh_token`, `kh_sdt_may`, `kh_chu` | KHÔNG | phiên / số điện thoại / dấu vết chủ — phiếu cấm |

## Câu hỏi
1. **Nhận diện App iPhone (B1).** Phiếu: nút "Lưu dữ liệu ra tệp" ẨN khi `trongAppIphone()`. Hàm đó cần chữ `Capacitor` (hợp đồng `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` dòng 12),
   mà K12 (`kiem_tra_truoc_khi_giao.js:69–74`) chỉ cho chữ này ở `src/iphone.js` — chưa có trên nhánh này, và `kiem_tra_truoc_khi_giao.js` / `src/iphone.js` ngoài Phạm vi.
   → Máy KHÔNG viết chữ khung. `src/chuyenDuLieu.js` có MỘT hàm `trongAppIphone()` tạm trả `false` (một dòng, ghi chú); nút Lưu hiện trên App iPhone tới khi chat nối hàm này vào
   `iphone.js` lúc gộp WEB-1 + WEB-3 (đổi thân hàm thành `import { trongAppIphone } from './iphone.js'`). Chủ quán / chat xác nhận cách này.

2. **Không có tiêu đề nhóm riêng "Dữ liệu trên máy".** Bài cũ `thu_KHND3c.js` ca E1 đòi ĐÚNG ba nhóm (Của tôi / Sức khỏe / Cài đặt). Thêm nhóm thứ tư làm ca đó đỏ; phiếu cấm sửa bài cũ cho đổi màu
   → hai dòng "Lưu dữ liệu ra tệp" / "Nhập dữ liệu từ tệp" nằm trong nhóm **Cài đặt**, trước "Đăng xuất". Khoá `dl.nhom` chỉ còn là tiêu đề bảng báo lỗi. Nếu chủ quán muốn có tiêu đề nhóm → thêm `## Bài thử cũ sửa` (thu_KHND3c E1) vào phiếu.
3. **Kho git nông ở máy mây** (500 commit): `thu_KHND3e.js` B1 (so datDon.js với commit `PHIEU: KH-ND-3e`) đỏ vì thiếu lịch sử, KHÔNG liên quan việc này (không đụng datDon.js). Đã `git fetch --unshallow` (chỉ tải lịch sử) → xanh 43/0.

## Phát hiện (ngoài Phạm vi — máy KHÔNG sửa)
1. **Chế độ sửa (/admin) chưa khoá nút làm thật của màn mới.** `src/noiDung/quanTri.js:11` (`NUT_KHOA_KHI_SUA`) không có nút "Đồng ý" của bảng nhập tệp (`dl.nhap.dongY`: ghi đè localStorage rồi tải lại) và ô chọn tệp; bài canh `cong_cu/thu_KHADMIN1.js:300` chỉ quét tên có `xoa|dangXuat`.
   Đề xuất (chat soát): thêm `dl.nhap.dongY` vào `NUT_KHOA_KHI_SUA` + mở rộng bài canh quét mọi nút ghi localStorage / tải lại. Ngoài Phạm vi nên máy không sửa.
2. Lời cảnh báo bảng lưu (`dl.luu.canhBao`, chữ do phiếu chốt) chỉ nhắc "dữ liệu sức khoẻ"; tệp còn có địa chỉ giao đã nhớ (`kh_dia_chi_giao`) và dấu vết SĐT (cyrb53 — đoán ngược được, §8 đã ghi "không phải bí mật"). Chủ quán xem có muốn thêm chữ "địa chỉ" vào lời cảnh báo không (sửa được ở /admin, không cần code).
3. Nhập tệp chỉ kiểm "là JSON hợp lệ", không kiểm hình dạng từng khoá; bộ đọc `kehoach.js` / `tracNghiemLuu.js` / `giaoHang.js` lọc khi đọc (không vỡ), nhưng tệp có `kh_kehoach:"null"` vẫn ghi đè Kế hoạch bằng rỗng. Khoá vắng trong tệp thì giữ nguyên trên máy (đúng A3 "ghi đè đúng các khoá nhận được").
4. Trên App iPhone (WKWebView) khi gộp WEB-1: `<a download>` thường không tải được và `canShare` với JSON có thể trả false — việc nối hàm lưu tệp của cầu nối (hợp đồng v2) là việc của chat khi gộp, đã ghi ở Câu hỏi 1.

## Báo cáo soát độc lập — vòng 1 (agent `general-purpose`, KHÔNG ĐẠT)
LỖI TÌM ĐƯỢC:
1. `DuLieuMay.jsx` (mở `sdt` từ `khach.sdt` của `dungCua(cuaToi)`) + `duLieuKhach.js:95` (`napTomTat` gieo `khach` từ `kh_tom_tat` KHÔNG có `sdt`): lúc mở app / mạng lỗi `sdt` = undefined mà hai dòng vẫn hiện → bấm Lưu tạo tệp `"dau_vet":""` không nhập lại được; bấm Nhập tệp đúng của chính khách → báo "tài khoản khác" (chặn oan). K3 / K5. → **ĐÃ SỬA**: `DuLieuMay` trả `null` khi `dauVet(sdt)` rỗng; ca `B1 chưa biết khách: KHÔNG hiện dòng Lưu / Nhập` + đột biến `BV-CHO-LUU-NHAP-KHI-CHUA-BIET-KHACH`.
2. `src/noiDung/quanTri.js:11` — nút "Đồng ý" của bảng nhập không có trong `NUT_KHOA_KHI_SUA` (Chế độ sửa). K4. → ngoài Phạm vi, ghi **Phát hiện 1**.
3. `src/chuyenDuLieu.js:18` — `Object.hasOwn` là chỗ duy nhất dùng hàm này trong `src/`; Safari / WKWebView < 15.4, Android WebView / Zalo cũ ném TypeError → cả Lưu lẫn Nhập hỏng đúng nhóm khách cần chuyển. → **ĐÃ SỬA**: `Object.prototype.hasOwnProperty.call`; bài thử cấm `.hasOwn(` trong hàm thuần + màn.
4. `DuLieuMay.jsx:50` — `ghiDuLieu` ghi từng khoá không hoàn tác: khoá sau hết dung lượng thì báo "chưa được nhập" nhưng đã đè một phần. K4. → **ĐÃ SỬA**: `ghiDuLieu` trả khoá đã ghi như cũ rồi trả 0; ca `A3 kho hỏng giữa chừng` + đột biến `VS-GHI-DO-KHONG-HOAN-TAC`.
NGHI NGỜ (tóm): B1 ẩn nút Lưu / nhánh `canShare` chỉ kiểm bằng nguồn (hàm iPhone là hàm tạm — Câu hỏi 1); `navigator.share(...).catch(() => {})` nuốt lỗi không phải huỷ → **ĐÃ SỬA** (lỗi khác `AbortError` → tải về); dấu vết SĐT đoán ngược được (Phát hiện 2); nhập không kiểm hình dạng (Phát hiện 3).
NGHIỆM THU: 10/11 mục có bằng chứng · mục thiếu: C4 (máy ghi sau soát).
CHƯA SOÁT ĐƯỢC: hành vi thật trên iOS Safari / WKWebView; đột biến chạy lại (máy chạy lại sau sửa — 13/13 đỏ).
BÀI HỌC (agent): màn dùng `khach.sdt` để tính dấu vết phải kiểm `dauVet(sdt) !== ''` (bản tóm tắt cố ý bỏ `sdt`); mở rộng bài canh `NUT_KHOA_KHI_SUA`; cấm API mới (`Object.hasOwn`, `.at(`, `structuredClone`, `replaceAll`) khi chưa có polyfill / target thấp.

## Báo cáo soát độc lập — vòng 2 (agent `general-purpose`, KHÔNG ĐẠT — chỉ vì thiếu bài thử cho chỗ vừa sửa; code đúng)
LỖI TÌM ĐƯỢC:
1. `DuLieuMay.jsx` `giaoTep` (sửa số 4: share lỗi → tải về) không có bài thử đỏ khi gỡ; `hasOwnProperty` (sửa số 2) có ca regex nhưng không có đột biến. K5 / LUAT_XAY_APP §6. → **ĐÃ THÊM**: 2 ca Chromium tiêm `navigator.share` giả (AbortError → không tải; NotAllowedError → tải về) + đột biến `BV-SHARE-LOI-KHONG-TAI-VE`, `VS-SHARE-HUY-VAN-TAI-VE`, `VS-DUNG-OBJECT-HASOWN`.
2. `chuyenDuLieu.js` nhánh hoàn tác `removeItem` (khoá chưa có) chưa có ca — kho trống mới là trường hợp thật ở App iPhone. K5. → **ĐÃ THÊM**: ca `A3 kho trống + hỏng giữa chừng` + đột biến `VS-HOAN-TAC-GHI-CHUOI-NULL`.
NGHI NGỜ (tóm): `navigator.share` ném đồng bộ (WebView cũ) → **ĐÃ SỬA** (`try/catch` rơi về tải về); `taiVe` sau share lỗi có thể bị WKWebView chặn (Phát hiện 4); `taoTepDuLieu` không giới hạn kích thước nên tạo được tệp > 2 MB mà chính App từ chối nhập → **ĐÃ SỬA** (`moLuu` báo `TEP_LON` trước khi mở bảng lưu) + ca Chromium + đột biến `BV-CHAN-TEP-LON-KHI-LUU`; `DuLieuMay` chỉ dựa `dauVet(khach.sdt)`, không đối chiếu `docChu()` — an toàn vì `doiKhach` chạy ngay khi có hồ sơ (`App.jsx:189`, `:301`), phòng thủ nhiều tầng còn thiếu, chưa phải lỗi.
ĐÃ KIỂM KHÔNG LỖI (agent): thứ tự hook (`return null` sau mọi hook); `File.name` đúng; `ghiDuLieu` khi `getItem` ném lỗi; tệp chỉ 3 khoá, Đăng xuất xoá hết; K5 không chặn oan; chữ qua `nd()`; mọi tệp đổi trong Phạm vi.
CHƯA SOÁT ĐƯỢC: hành vi thật iOS Safari / WKWebView (canShare với JSON, mã lỗi khi huỷ, `<a download>`); `dot_bien.py` (agent không được chạy — máy chạy 18/18 đỏ).
BÀI HỌC (agent): mỗi chỗ sửa theo soát kèm đúng một đột biến + ca đỏ khi gỡ; bài hoàn tác phủ cả hai nhánh (khoá có sẵn / chưa có); hàm tạo tệp cùng giới hạn kích thước với hàm đọc.

## Đột biến (`viec/KH-IOS-WEB-3/dot_bien.py` — 18 đột biến, TẤT CẢ ĐỀU BỊ BẮT; số "đạt·hỏng" ở `bang_chung_do.txt`)
| Chỗ vá | Đột biến |
|---|---|
| `KHOA_CHUYEN` chỉ 3 khoá khách nhập (`chuyenDuLieu.js`) | `VS-KHOA-PHIEN-VAO-TEP` (thêm `kh_token`) |
| tệp mang dấu vết, không số thô | `VS-SDT-THO-VAO-TEP` |
| kiểm dấu vết khi nhập | `BV-KIEM-DAU-VET` |
| chưa đăng nhập không nhập được (`!dv`) | `VS-NHAP-KHI-CHUA-DANG-NHAP` |
| chỉ nhận khoá trong `KHOA_CHUYEN` (`loc`) | `VS-GHI-KHOA-LA` |
| giới hạn 2 MB | `BV-GIOI-HAN-2-MB` |
| khoá chuyển nằm trong `KHOA_DU_LIEU` (Đăng xuất xoá) — `luuMay.js` | `BV-KHOA-CHUYEN-KHONG-BI-XOA-KHI-DANG-XUAT` |
| ẩn nút Lưu trong App iPhone | `BV-AN-NUT-LUU-TRONG-APP-IPHONE` |
| bảng xác nhận trước khi lưu | `BV-BANG-XAC-NHAN-LUU` |
| chỉ ghi sau khi khách bấm Đồng ý | `VS-GHI-TRUOC-KHI-DONG-Y` |
| tải lại App sau khi nhập | `BV-TAI-LAI-SAU-KHI-NHAP` |
| ghi dở được trả lại như cũ (`ghiDuLieu`) | `VS-GHI-DO-KHONG-HOAN-TAC` |
| chưa biết khách thì không hiện Lưu / Nhập (`DuLieuMay`) | `BV-CHO-LUU-NHAP-KHI-CHUA-BIET-KHACH` |
| hoàn tác khoá chưa có = gỡ, không ghi chuỗi "null" | `VS-HOAN-TAC-GHI-CHUOI-NULL` |
| không dùng `Object.hasOwn` (WebView cũ / Zalo) | `VS-DUNG-OBJECT-HASOWN` |
| share bị từ chối vì lỗi lạ → tải về | `BV-SHARE-LOI-KHONG-TAI-VE` |
| khách huỷ bảng chia sẻ (AbortError) → không tải thêm | `VS-SHARE-HUY-VAN-TAI-VE` |
| không tạo tệp > 2 MB lúc lưu | `BV-CHAN-TEP-LON-KHI-LUU` |

## Báo cáo soát độc lập — vòng 3 (agent `general-purpose`, ĐẠT)
LỖI TÌM ĐƯỢC: không có. Đã đọc `git diff 6061957 HEAD`; cả 18 chuỗi `cu` của `dot_bien.py` khớp đúng 1 lần ở tệp đích và khác `moi`; từng ca mới đi đúng qua nhánh sửa (`thu_KHIOSWEB3.js` ca `A3 kho trống…`, hai ca Chia sẻ, ca tệp > 2 MB); ngưỡng 2 MB nhất quán giữa `moLuu`, `docTepDuLieu`, `docTep` (byte UTF-8, cùng `TEP_TOI_DA`); không chặn oan; chữ qua `nd()`; mọi tệp đổi trong Phạm vi.
NGHI NGỜ (nhẹ): chữ `dl.loi.TEP_LON` nói "không nhập được" khi gặp lúc bấm Lưu (chỉ là chữ — chủ quán sửa ở /admin hoặc thêm khoá `dl.loi.TEP_LON_LUU`); nhánh `catch` khi `navigator.share` ném đồng bộ chưa có ca / đột biến; `navigator.canShare(...)` nằm ngoài `try`, rủi ro thấp.
CHƯA SOÁT ĐƯỢC: Safari / App iPhone thật; agent không chạy `dot_bien.py` (máy chạy 18/18 đỏ).

## Nghiệm thu — đếm từng mục (phiếu `## Nghiệm thu`)
| Mục | Bằng chứng |
|---|---|
| A1 `taoTepDuLieu` | `thu_KHIOSWEB3.js` 6 ca A1 (KHOA_CHUYEN ⊆ KHOA_DU_LIEU; loai/phien_ban/ngay/dau_vet; 3 khoá giống từng byte; KHÔNG phiên / SĐT máy / giỏ / đơn gửi / gia hạn / tóm tắt / ví / kh_chu / SĐT thô; kho chặn; tenTep) + đột biến VS-KHOA-PHIEN-VAO-TEP, VS-SDT-THO-VAO-TEP |
| A2 `docTepDuLieu` | 9 ca A2 (TEP_LA, TEP_MOI_HON, KHAC_KHACH, chưa đăng nhập, TEP_LON, tệp ≤ 2 MB vẫn nhận, khoá lạ bỏ, giá trị hỏng bỏ, du_lieu thiếu) + BV-KIEM-DAU-VET, VS-NHAP-KHI-CHUA-DANG-NHAP, VS-GHI-KHOA-LA, BV-GIOI-HAN-2-MB |
| A3 `ghiDuLieu` | 5 ca A3 (ghi đúng khoá + đếm; kho chặn; vòng tròn lưu→xoá→nhập từng byte; Đăng xuất xoá 3 khoá; hỏng giữa chừng hoàn tác — kho có sẵn / kho trống) + VS-GHI-DO-KHONG-HOAN-TAC, VS-HOAN-TAC-GHI-CHUOI-NULL, BV-KHOA-CHUYEN-KHONG-BI-XOA-KHI-DANG-XUAT |
| B1 màn chỉ khi đã đăng nhập, ẩn Lưu trong App iPhone | ca Chromium "chưa đăng nhập không thấy" + "đã đăng nhập thấy"; ca nguồn `{!trongAppIphone() && <Dong …}`; ca `ve(undefined)===''` (chưa biết khách) + BV-AN-NUT-LUU-TRONG-APP-IPHONE, BV-CHO-LUU-NHAP-KHI-CHUA-BIET-KHACH. Hạn chế: `trongAppIphone()` tạm `false` (Câu hỏi 1) |
| B2 Lưu: tên tệp, Chia sẻ / tải về, bảng xác nhận | Chromium: bấm Lưu chỉ mở bảng cảnh báo, CHƯA tải; "Lưu tệp" → `TQD-du-lieu-<ngày>.json`, nội dung đúng; 2 ca Chia sẻ (AbortError / NotAllowedError); ca tệp > 2 MB + BV-BANG-XAC-NHAN-LUU, BV-SHARE-LOI-KHONG-TAI-VE, VS-SHARE-HUY-VAN-TAI-VE, BV-CHAN-TEP-LON-KHI-LUU |
| B3 Nhập: lỗi dễ hiểu, hỏi xác nhận, ghi, tải lại | Chromium: hỏi có ngày, CHƯA ghi; Đồng ý → 3 khoá + trang mới (`window.__truocTaiLai` mất) + vẫn đăng nhập; khách khác → "tài khoản khác"; tệp sai; tệp quá 2 MB + VS-GHI-TRUOC-KHI-DONG-Y, BV-TAI-LAI-SAU-KHI-NHAP. TEP_MOI_HON: ca thuần + khoá danh mục |
| B4 danh mục `duLieuMay.js` + `index.js` | ca `kiemDanhMuc` sạch, mọi khoá `dl.*` của màn có, `hien.tk.dulieu` có, 4 mã lỗi có câu; ca chữ cứng = 0 |
| C1 bài `thu_KHIOSWEB3.js` | 30 ca (KHONG_TRINH_DUYET=1) / 47 ca đủ Chromium; vòng lưu → đăng xuất → đăng nhập lại → nhập → Kế hoạch hiện lại ("Uống thuốc bổ chiều"); khách khác từ chối; ĐỎ trên gốc: `bang_chung_do.txt` (0 đạt · 1 hỏng) |
| C2 không mạng / atob / eval / thư viện / chữ khung | ca C2 của bài + K1/K2/K2c/K6/K12/K10 trong `npm test`, `--day-du` (78 đạt · 0 hỏng) |
| C3 đột biến tay ≥ 6 | 18 đột biến, 18/18 đỏ (bảng ở mục Đột biến) — đủ 6 loại phiếu đòi |
| C4 `npm test`, `--day-du`, cổng `tinh` + `chay`, HEAD ĐÃ KIỂM | `npm test` 75 đạt · 0 hỏng; `--day-du` 78 · 0; cổng `chay` ĐẠT (xem dưới); cổng `tinh` chỉ còn A19 trước khi có dòng HEAD ĐÃ KIỂM; không sửa bài cũ (không cần `## Bài thử cũ sửa`) |
Đủ 11/11 mục, mỗi mục có bằng chứng.

Cổng (máy mây có Chromium): `node tu_chay/cong.js chay` ở chế độ đúng điều kiện GitHub (`KHONG_TRINH_DUYET=1`): `✓ CỔNG CHẠY ĐẠT` (cảnh báo A16 "gốc in 1 ca ≠ 30" là bình thường: trên gốc chưa có module nên dừng ngay). Chạy KHÔNG đặt `KHONG_TRINH_DUYET` thì `✗ [A13]` (npm test / --day-du quá giới hạn 15 phút `cong.js:295` vì có Chromium, đầu ra bị cắt ở `thu_KHUI5c`) và `✗ [A16]` (đếm 47 ≠ 30) — khác biệt môi trường, không phải lỗi (CLAUDE.md §9: `SỐ CA` ghi số khi `KHONG_TRINH_DUYET=1`).

## Báo cáo 7 mục
1. **VIỆC:** KH-IOS-WEB-3 — Tài khoản › "Lưu dữ liệu ra tệp" / "Nhập dữ liệu từ tệp" (web; nhập dùng được cả trong App iPhone).
2. **ĐÃ SỬA:** `src/chuyenDuLieu.js` (mới, ~60 dòng); `src/components/DuLieuMay.jsx` (mới, ~100 dòng); `src/noiDung/nd/duLieuMay.js` (+`index.js` 2 dòng, mục `hien.tk.dulieu` + 20 khoá chữ); `src/pages/TaiKhoan.jsx` +2 dòng; `src/luuMay.js` chỉ thêm `export` (không đổi luật xoá). Khoá danh mục mới: `hien.tk.dulieu`, `dl.nhom`, `dl.luu`, `dl.luu.phu`, `dl.nhap`, `dl.nhap.phu`, `dl.luu.canhBao`, `dl.luu.nut`, `dl.nhap.hoi`, `dl.nhap.hoiKhongNgay`, `dl.nhap.dongY`, `dl.huy`, `dl.dong`, `dl.loi.{TEP_LA,KHAC_KHACH,TEP_MOI_HON,TEP_LON,KHONG_DOC,TRONG,KHO_CHAN}` — sửa được ở /admin, chữ gắn `data-nd`.
3. **BÀI THỬ:** `cong_cu/thu_KHIOSWEB3.js` mới — đỏ trên gốc (0 đạt · 1 hỏng); xanh 47/0 đủ Chromium, 30/0 `KHONG_TRINH_DUYET=1` (`SỐ CA … : 30`); 18/18 đột biến đỏ; `npm test` 75/0; `--day-du` 78/0; cổng `chay` ĐẠT.
4. **ĐÃ RÀ K4:** grep mọi `localStorage` / khoá dữ liệu khách trong `src/`; chỉ 3 khoá vào tệp, đều ∈ `KHOA_DU_LIEU` (Đăng xuất xoá); `kh_chu`, phiên, `kh_sdt_may`, giỏ, đơn gửi, `kh_tom_tat`, `kh_dung_vi` KHÔNG vào tệp; trang giữ bản cũ → nhập xong `location.reload()`; nút "Xoá toàn bộ dữ liệu Kế hoạch" giữ nguyên. Chế độ sửa (`quanTri.js`) ngoài Phạm vi → Phát hiện 1.
5. **CHƯA KIỂM:** hành vi thật trên iOS Safari / WKWebView (bảng Chia sẻ với JSON, `<a download>`, bộ chọn tệp); `trongAppIphone()` tạm `false` — nút Lưu còn hiện trong App iPhone tới khi gộp với KH-IOS-WEB-1 (Câu hỏi 1); nhánh `catch` khi `navigator.share` ném đồng bộ chưa có ca; ca Chromium thử trên một máy, chưa lặp nhiều lần; thử tay trên điện thoại (xem dưới).
6. **GIT:** nhánh `viec/KH-IOS-WEB-3`, đã đẩy; không merge, không PR. Kho mây từng nông (500 commit) → `git fetch --unshallow` chỉ tải lịch sử.
7. **BÀI HỌC:** xem mục `## Bài học`.

**Chủ quán thử tay trên điện thoại (2 thao tác):** (1) Đăng nhập → Tài khoản → "Lưu dữ liệu ra tệp" → "Lưu tệp" (iPhone: chọn Lưu vào Tệp). (2) Đăng xuất, đăng nhập lại cùng số → "Nhập dữ liệu từ tệp" → chọn tệp → "Đồng ý": Kế hoạch / trắc nghiệm hiện lại.

## Bài học
Sự cố gom: (a) vòng 1 soát bắt 4 lỗi, vòng 2 bắt thiếu bài thử cho chỗ vừa sửa; (b) người gác chặn chạy bài thử có cụm bí mật khi chưa commit (`B-BIMAT-CHU`) và `git -C`, `git worktree`, `cd … ;` (`B-CD-VITRI`, `GIT-TUYCHON`, `GIT-LENH`); (c) kho nông làm `thu_KHND3e` đỏ; (d) cổng `chay` trên máy có Chromium quá 15 phút / đếm khác GitHub; (e) bài cũ `thu_KHND3c` E1 chặn tiêu đề nhóm mới.
- **KHOÁ (ngoài Phạm vi — đề xuất, máy không làm):** (1) `kiem_tra_truoc_khi_giao.js`: phép kiểm cấm API trình duyệt mới (`Object.hasOwn`, `.at(`, `structuredClone`, `replaceAll`) trong `src/` khi chưa có target thấp — đỏ trước: thêm `Object.hasOwn` vào một tệp `src/`. (2) `cong_cu/thu_KHADMIN1.js:300` + `src/noiDung/quanTri.js:11`: danh sách nút khoá khi Chế độ sửa quét theo tên `xoa|dangXuat` nên bỏ sót `dl.nhap.dongY` — đề xuất quét mọi nút ghi localStorage / tải lại; ca đỏ: thêm nút ghi localStorage không tên `xoa`.
- **KHOÁ (trong Phạm vi, đã làm):** ca `B1 chưa biết khách → không hiện Lưu / Nhập`, ca hoàn tác kho trống, ca Chia sẻ, ca tệp > 2 MB — mỗi ca một đột biến.
- **NGUYÊN TẮC (đề xuất `KHUON_LOI.md` K13, ngoài Phạm vi):** "Màn dùng `khach.sdt` / dấu vết số phải kiểm có số trước" — Đã gây: KH-IOS-WEB-3 vòng 1 (`napTomTat` cố ý bỏ `sdt`, lúc mở app `sdt` rỗng nên Lưu tạo tệp `dau_vet:""` không nhập lại được). Dấu hiệu: `khach.sdt` từ `cuaToi` đưa vào `dauVet()` không kiểm rỗng. Chặn: `if (!dauVet(sdt)) return null` + ca gieo bản tóm tắt không có số. Và: bài thử có kho giả phải phủ nhánh khôi phục bằng kho TRỐNG (khoá chưa có → gỡ, không ghi chuỗi "null").
- **BỎ:** kho git nông (hạ tầng, hook mở phiên đã kéo đủ ở lần sau); cổng `chay` 15 phút trên máy có Chromium (chạy với `KHONG_TRINH_DUYET=1` như GitHub); bài thử bị người gác chặn khi chưa commit (đã có hướng dẫn trong skill); chữ khung `Capacitor` (K12 chặn đúng — Câu hỏi 1).
- **Dọn:** không có lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` đã có phép kiểm thay thế để đề xuất xoá trong việc này.

HEAD ĐÃ KIỂM: 8b8cd5b

## Chat App KH chuẩn bị gộp (07.12.2026 12:30 — chưa gộp, chờ nộp Apple xong)
- Ghép main `2cd0b39`: gỡ trùng `src/luuMay.js` (giữ danh sách của main gồm `kh_qua_bao`, `kh_thong_bao`, thêm `export`), `src/noiDung/nd/index.js` (gộp cả hai), `src/pages/TaiKhoan.jsx` (giữ cả dòng Chính sách và DuLieuMay).
- Tệp chuyển dữ liệu chỉ lấy `KHOA_CHUYEN` (Kế hoạch, trắc nghiệm, địa chỉ giao) → KHÔNG mang `kh_thong_bao` (gắn với máy, KH-TB-WEB) — đúng, không phải sửa.
- `chuyenDuLieu.js`: hàm tạm `trongAppIphone` thay bằng hàm chung của `src/iphone.js` (KH-IOS-WEB-1 đã ở main); `thu_KHIOSWEB3.js` nhận cả hai dạng + điền ô "Nhập lại mật khẩu" của main.
- Kiểm: `KHONG_TRINH_DUYET=1` 115 đạt · 0 hỏng (sau sửa bài); Chromium riêng KHIOSWEB3 47/0, KHADMIN2 75/0, KHTBWEB 135/0, KHLUU1 34/0.

## Chat App KH khi gộp (07.12.2026 21:40, gop-37)
- Ghép nhánh chuẩn bị `chuan-bi/gop-KH-IOS-WEB-3` vào main 7ad5014 — không xung đột. Đổi thứ tự Tài khoản: 2 dòng tệp lên trên Hỗ trợ (giữ Hỗ trợ → Chính sách → Đăng xuất liền nhau, bài KHIOSWEB2 A4/B1).
- Tĩnh 118 đạt; build; Chromium: KHIOSWEB3 47 · KHLUU1 34 · KHIOSWEB2 317 · KHADMIN2 75 · KHTONG1 56 · KHMK1 208 · KHSUATONG3 31 — 0 hỏng.
- Thử tay: Tài khoản › "Lưu dữ liệu ra tệp" → bảng xác nhận → tải tệp; máy khác (cùng SĐT) › "Nhập dữ liệu từ tệp" → chọn tệp → dữ liệu Kế hoạch / trắc nghiệm hiện lại.
