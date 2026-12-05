# KH-TAI-1 — kế hoạch

Phiếu KHÔNG chờ duyệt kế hoạch. Chủ quán đã gộp `main` (có KH-CAI-1) vào nhánh: HEAD `feb3457`. Câu hỏi 1 ở `trang_thai.md` đã được giải bằng đường (A).

## Code thật đã đọc (K1)
- (Số dòng dưới đây là của bản gốc feb3457 TRƯỚC khi sửa; sau sửa: `docVaXoaMaTrenDiaChi` dòng 70-77, `maCho` dòng 102, `canDangNhap` ở `luongDangNhap.js:8`.) `src/App.jsx:66-75` `docVaXoaMaTrenDiaChi()` — đọc `?ma=`, **luôn** `replaceState` về `/uudai` (mọi đường dẫn), trả mã vào `MA_TU_LINK` → `maCho` (state, dòng 99), truyền `UuDai maSan={maCho}` (dòng 294). `canDangNhap(trang, dangNhap, maCho)` (`luongDangNhap.js:9`) chỉ chặn `trang === 'uudai'` khi còn `maCho`. → `/tai?ma=` hiện nay bị đẩy sang `/uudai`: phải sửa đúng MỘT chỗ này để ở lại `/tai`.
- `src/maBill.js` `docMaTuDiaChi`, `boMaKhoiDiaChi` — chỗ đọc mã DUY NHẤT (chỉ `App.jsx` gọi). Trang mới KHÔNG tự đọc địa chỉ: nhận `ma` từ `maCho`.
- `src/components/NhanMa.jsx` — `maSan` điền sẵn ô mã `#ma-bill`, khách bấm "Nhận điểm"; mã sai / hết hạn báo lỗi tại đó (đúng phiếu mục 6: không kiểm trước).
- `src/caiApp.js` (CAI-1): `loaiMay({ua, coHop, daCai, chamDuoc})` → `'trinh-duyet-nho' | 'da-cai' | 'ios-khac' | 'ios-safari' | 'android-hop' | 'android-khac' | 'khong'`; `duongAppStore()`; `docLoaiMay()`; `ngheCaiApp`. `'khong'` gồm khung App iPhone (WKWebView không có "Safari/"), máy tính, WebView app khác.
- `src/components/BangCaiApp.jsx` `dungCaiApp()` → `{ loai, chamVao, bang }`: `chamVao` = hộp cài Android (nếu có sự kiện) / mở thẳng link App Store (iPhone, có link, không ở Chế độ sửa) / bảng hướng dẫn. **Đây là hàm cài của CAI-1 — trang `/tai` GỌI LẠI, không viết lại.**
- `src/pages/CaiApp.jsx` — mẫu một trang không cần đăng nhập, đúng khuôn (`Man`, `Chu`, `ndDau`, lớp `cai-t-*`).
- `src/duongDan.js` bảng `BANG`; `src/noiDung/manNhom.js` `NHOM_THEO_TRANG`; `src/noiDung/nd/index.js` `DANH_MUC`; `src/noiDung/nd/caiApp.js` khoá `cai.appStore`, `brand.slogan`.
- **`trongAppIphone()` / `src/iphone.js` (KH-IOS-WEB-1) CHƯA có trên nhánh** (`ls src/iphone.js` → không có; phiếu: "nếu có"). Hợp đồng cầu nối cấm dò user-agent trong `iphone.js`, nhưng CAI-1 đã chốt khung App iPhone = máy iPhone/iPad mà `loaiMay` ra `'khong'` (`caiApp.js:25`). Quyết định nhỏ 1 dưới đây.
- `main.jsx` KHÔNG ở Phạm vi và `thu_KHCAI1.js:160` bắt MỌI lớp trong `cai_app.css` phải bắt đầu `.cai-` → CSS riêng `src/giaoDien/tai_app.css` (lớp `tai-*`), nạp bằng `import` trong `TaiApp.jsx` (tiền lệ `UuDai.jsx:24-29`, `ChuKy.jsx:2`). Không sửa `cai_app.css`.
- `thu_KHUI3d.js:82` kiểm `App.jsx` bằng `/'\/uudai' \+ boMaKhoiDiaChi/` → giữ NGUYÊN cụm đó ở nhánh không phải /tai (không sửa bài cũ → không cần `## Bài thử cũ sửa`). `thu_KHLINK1.js:126` vẫn xanh.

## Phương án
| Phần | A (chọn) | B | Chọn vì |
|---|---|---|---|
| Chọn nhánh thiết bị | hàm thuần `nhanhTai({ loai, trongApp, linkAppStore })` trong `src/caiApp.js` (cạnh `loaiMay`; Phạm vi cho phép `caiApp.js`, KHÔNG cho tệp `src/*.js` mới) ~14 dòng | tệp `src/nhanhTai.js` | A: B ngoài Phạm vi |
| "Trong App iPhone" | hàm thuần `laKhungIphone(ua, loai, chamDuoc)` (`loai==='khong'` + UA iPhone/iPad/iPod, hoặc UA Macintosh + cảm ứng = iPadOS) ~3 dòng, truyền vào `nhanhTai`; khi KH-IOS-WEB-1 vào thì thay thân bằng `trongAppIphone()` (ghi ở Phát hiện) | đọc `window.Capacitor` ở trang | B vi phạm "một chỗ gọi khung" (hợp đồng cầu nối §1) |
| Giữ mã trên `/tai` | sửa `docVaXoaMaTrenDiaChi`: nếu `docDuongDan(pathname).trang === 'tai'` (nhận cả `/Tai`, `/tai/`) → `replaceState` về `/tai` + phần còn lại, ngược lại như cũ (+3 dòng, MỘT chỗ đọc mã) | trang tự đọc `?ma=` | B tạo hàm đọc mã thứ hai (cấm, A1) |
| Nhánh "trong App" | trang gọi `thay(ma ? /uudai : /trangchu)` trong `useLayoutEffect` (không vẽ lời mời, không nháy) | vẽ lời mời rồi tự chuyển | A: đúng "bỏ qua lời mời tải" |
| Nút cài / App Store | gọi `chamVao` của `dungCaiApp()` (CAI-1): Android → hộp cài; iPhone + link → `location.href` App Store | viết lại | A: phiếu cấm viết lại |
| Chữ / nút | danh mục mới `src/noiDung/nd/taiApp.js` + một dòng ở `nd/index.js`; nhóm "Trang /tai (mã QR hoá đơn)" gắn `manNhom.js` | chữ cứng | A: §11, K10 |
| Sao chép mã | `navigator.clipboard.writeText` trong try; lỗi / không có → ô `input readOnly` chọn sẵn (như `BangTrinhDuyet`) | `document.execCommand` | A: cùng khuôn CAI-1, ít dòng |

Tệp / dòng ước lượng: `TaiApp.jsx` ~70 · `caiApp.js` +18 · `App.jsx` +4 · `duongDan.js` +1 · `manNhom.js` +1 · `nd/taiApp.js` ~22 mục (kể cả `tieuDe.tai`, tên tab + "Đi tới màn") · `nd/index.js` +2 · `tai_app.css` ~30 (tệp mới) · thử `thu_KHTAI1.js` ~220 + `dot_bien_tay.js` ~40 + `chup_anh.js` (nháp công cụ). Tổng code ≈ 150 dòng — đúng ngân sách.

## Hành vi (bảng nhánh × mã)
`loai` = `docLoaiMay()` (cập nhật khi sự kiện cài tới); `trongApp = laKhungIphone(ua, loai) || loai === 'da-cai'`.
| nhánh (`nhanhTai`) | khi | có `ma` | không `ma` |
|---|---|---|---|
| `trong-app` | App iPhone / PWA đã cài / Android đã cài | `thay(/uudai)` (mã đã ở `maCho`) | `thay(/trangchu)` |
| `android` | `android-hop` · `android-khac` | [Cài App Tứ Quý Đường] + [Nhận điểm ngay trên web] | [Cài App…] + [Mở App bản web] |
| `ios-appstore` | `ios-safari`/`ios-khac` + `duongAppStore(cai.appStore)` ≠ '' | khối **mã to + Sao chép mã + câu hướng dẫn** + [Tải trên App Store] + [Nhận điểm ngay trên web] | [Tải trên App Store] + [Mở App bản web] |
| `ios-web` | iPhone, link trống | [Mở App bản web] (→ `/uudai`, mã điền sẵn) | [Mở App bản web] (→ `/trangchu`) |
| `khac` | máy tính / `khong` / trình duyệt nhỏ Zalo, FB | [Nhận điểm ngay trên web] | [Mở App bản web] |
Mã sai dạng (`?ma=!!`) → `docMaTuDiaChi` trả '' → coi như không có mã. Không lưu mã vào `localStorage` / `sessionStorage` (§7, mã chỉ ở bộ nhớ trang như `maCho` hiện nay).

## Quyết định nhỏ (ghi để chủ quán rà)
1. **Nhận ra "trong App iPhone" bằng `laKhungIphone(ua, loai)`** (UA iPhone/iPad/iPod mà `loaiMay` = `'khong'`) vì `trongAppIphone()` chưa có. Hợp đồng cầu nối cấm dò UA TRONG `iphone.js`; đây là nơi khác và là đúng cách CAI-1 đã tách khung App (`caiApp.js:25`). KH-IOS-WEB-1 vào → thay một dòng. Ghi `## Phát hiện`.
2. **Thêm nút phụ vào web ở MỌI nhánh ngoài "trong App"** (phiếu chỉ nêu cho Android / iPhone chưa có link / máy khác). Lý do: khách iPhone không muốn tải App không bị kẹt. Không thêm hàm mới (cùng `vaoDiem` / `vaoApp`).
3. Trình duyệt nhỏ (Zalo / Facebook) → nhánh `khac` đúng phiếu mục 5; không dùng bảng "Mở bằng trình duyệt" của CAI-1 (ngoài phiếu) → ghi `## Phát hiện`.
4. Khối `hien.tai.ma` (mã to + sao chép) và `hien.tai.moi` (nút Cài / App Store) tắt được ở /admin; nút vào web luôn hiện (tránh kẹt).

## Ca thử ↔ Nghiệm thu (bài `cong_cu/thu_KHTAI1.js`)
| Nghiệm thu | Ca |
|---|---|
| A1 | `docDuongDan('/tai')` / `('/tai?ma=ABC')` → trang `tai`, `tv` rỗng; `DS_MAN` có `tai`; đọc nguồn: `docMaTuDiaChi(` chỉ được gọi ở `App.jsx`, `TaiApp.jsx` KHÔNG có `URLSearchParams` / `location.search` / `localStorage` / `sessionStorage`; Chromium: `/tai?ma=ABC` → `location.pathname==='/tai'`, `search===''` NGAY khi `.phone` có mặt; tải lại vẫn `/tai`; mở từ `/trangchu` bấm nút → Back về `/tai`; `/tai?ma=ABC` đăng nhập sẵn bấm "Nhận điểm ngay trên web" → `/uudai`, `#ma-bill` = `ABC`; `/tai?ma=!!` coi như không mã |
| A2 | `nhanhTai` ≥ 14 ca bằng UA mẫu từ bài CAI-1 (Chrome Android có / chưa có sự kiện, Samsung, Firefox Android, Safari iPhone có / không link, Chrome iOS, App iPhone, PWA standalone, Zalo, Facebook, máy tính, link sai dạng) + `laKhungIphone`; Chromium: 6 nhánh render đúng nút |
| A3 | Chromium: clipboard giả → `Đã sao chép ✓` và `window.__clip==='ABC'`; clipboard ném lỗi / không có → `input[readonly]` giá trị `ABC`, được chọn sẵn, không có chữ "Đã sao chép" |
| A4 | `chup_anh.js` (nháp, không phải bài thử): 5 nhánh × 390/360/430 → `so_anh/`; `kiemDanhMuc` rỗng; mọi khoá `tai.*` trên màn có `data-nd`; `hien.tai.*` tắt → khối mất; `manNhom`: nhóm mới + tuyến `tai` (bài `thu_KHADMIN2` xanh); K10 = 0 cho `TaiApp.jsx` |
| A4 (/admin) | thêm ca: `nhomCuaTrang('tai')` có nhóm mới; `timChu(DANH_MUC, 'Sao chép mã')` ra `tai.ma.sao`; `tieuDe.tai` có trong danh mục |
| K9 | ca `tai_app.css`: màu có trong demo, lớp `tai-*` |
| A5 | ghi vào `trang_thai.md` câu cho chat App KH báo POS |
| K5 (không chặn oan) | khách đã đăng nhập vào `/tai?ma=` trong App iPhone / PWA → thẳng `/uudai` + mã điền sẵn; khách chưa đăng nhập bấm Nhận điểm → `/dangnhap?tiep=/uudai` rồi về `/uudai` (luồng sẵn có); mã không lưu máy; cờ `maCho` vẫn xoá sau khi nhận (`khiNhanXong`) |

Đường song song cần canh: `/uudai?ma=` (QR cũ đang in) vẫn đi `/uudai` như hôm nay; `/cai-app?ma=` (không dùng) → `/uudai`; `?ma=` trên `/trangchu` → `/uudai` như cũ; sự kiện cài tới muộn (loại đổi `android-khac` → `android-hop`); tab "Ưu đãi" nhận `maCho` sau `/tai`.

## Đột biến tay (`dot_bien_tay.js`, ≥ 5 — phiếu K2)
`VS-GIU-MA-TREN-DIA-CHI` (không xoá `?ma=` trước lần vẽ đầu) · `VS-DOC-MA-HAM-RIENG` (trang tự `URLSearchParams`) · `VS-IPHONE-CO-LINK-KHONG-HIEN-MA` · `VS-TRONG-APP-IPHONE-VAN-MOI-TAI` · `VS-LUU-MA-VAO-LOCALSTORAGE` · `BV-TAI-BI-DAY-SANG-UUDAI` (bỏ nhánh `/tai` ở `docVaXoaMaTrenDiaChi`) · `VS-NUT-CAI-VIET-LAI` (không qua `chamVao`) · `VS-SAO-CHEP-DANH-DAU-XONG-KHI-LOI`. `dot_bien_tay.js` + `chup_anh.js` nằm ở `viec/KH-TAI-1/` (trong Phạm vi). Ngân sách thử vượt ~200 dòng (~260) vì 5 nhánh × có / không mã + 3 đường song song — ghi ở báo cáo. Mỗi cái ĐỎ; đối chứng (không đột biến) XANH.
