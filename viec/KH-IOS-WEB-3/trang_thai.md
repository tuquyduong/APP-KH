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
