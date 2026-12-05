# KH-TAI-1 — trạng thái

## Đối chiếu bản chụp (bước 1, lần chạy `tiep` 05.12.2026)
- Nhánh `viec/KH-TAI-1` (đúng), cây sạch. Chat đã gộp `main` (có KH-CAI-1) vào nhánh → câu hỏi lần 1 (bên dưới) đã được giải bằng đường (A).
- `git rev-parse --short HEAD` = `082e033`, `FETCH_HEAD` = `81838d4` (FETCH_HEAD là tổ tiên của HEAD: máy có commit chưa push → làm tiếp, không kéo).
- Ba dòng `git log --oneline -3` lúc mở lần `tiep`:
  ```
  082e033 KH-TAI-1: anh so sanh /tai (5 nhanh x 360/390/430 + man rong)
  81838d4 KH-TAI-1: cong cu chup anh + doi chieu demo (ban nhap, anh chup sau)
  78411c2 KH-TAI-1: trang /tai - mot QR thong minh (tai App + nhan diem), nhanhTai, danh muc, /admin
  ```
- Có commit `PHIEU: KH-TAI-1` (`6be6dcf`). Lần mở đầu (trước khi gộp main): HEAD = FETCH_HEAD = `6be6dcf`.

## Câu hỏi
**1. (ĐÃ GIẢI)** KH-CAI-1 chưa vào nhánh → chủ quán chọn (A): chat gộp `main` vào nhánh (`feb3457`), máy dùng lại `dungCaiApp()` / `chamVao` / `duongAppStore` của CAI-1. Không còn câu hỏi mở.

## Phát hiện (ngoài Phạm vi / để chủ quán chốt — máy không sửa)
1. **Zalo trên iPhone → nhánh `khac`** (phiếu mục 5 cho phép): không hiện mã to, không nút App Store dù đã có link, và chưa có câu "mở bằng Safari" (caiApp.js `nhanhTai`). Zalo là đường quét QR phổ biến ở Việt Nam. **Cần chủ quán chốt:** khách iPhone trong Zalo / Facebook có thấy mã to + nút App Store (hoặc bảng "Mở bằng trình duyệt" của CAI-1) không? Đề xuất: có (đổi một dòng `nhanhTai` + ca thử), làm ở việc sau.
2. **`trongAppIphone()` / `src/iphone.js` (KH-IOS-WEB-1) chưa có** → trang dùng `laKhungIphone(ua, loai, chamDuoc)` (iPhone / iPad / iPod mà `loaiMay` = `khong`; iPadOS giả UA Mac + cảm ứng). Khi IOS-WEB-1 vào: thay thân hàm bằng `trongAppIphone()` (một dòng), giữ nguyên bài thử.
3. **Khách mới quét lần đầu** (chưa có bản nội dung đệm): `cai.appStore` rỗng ở lần vẽ đầu → hiện nút "Mở App bản web" khoảng 1 giây rồi khối mã chen vào, bố cục dịch (ca `iPhone + link tới MUỘN` chứng minh trang tự đổi, mã không mất). Giao diện, không phải lỗi dữ liệu. Đề xuất việc sau: nhớ link App Store ở bản đệm / chờ ngắn trước khi vẽ nhánh iPhone.
4. **Android cài xong** (`appinstalled`): `loai` thành `da-cai` → trang tự đi thẳng Nhận điểm (có mã) hoặc Trang chủ, không có lời "Đã cài ✓" (có ca chứng minh, không kẹt). Chủ quán xem có muốn thêm lời báo không.
5. **Chế độ sửa trên máy tính** không thấy khối mã / nút App Store / nút Cài (phụ thuộc thiết bị và `?ma=`); chỉ sửa được qua "Chữ của màn này" / "Tìm chữ" (có ca `A4 tới được ở /admin`). CLAUDE.md §11 nói "Đi tới màn … kể cả trạng thái hiếm (dữ liệu mẫu)" — `/tai` chưa có dữ liệu mẫu. Cùng tiền lệ KH-CAI-1. Đề xuất việc sau: dữ liệu mẫu cho Chế độ sửa (mã mẫu + giả iPhone).
6. **`cong_cu/thu_KHADMIN2.js` `TEP_MAN` không có `tai`** → ca C1(e) không kiểm `TaiApp.jsx` đúng nhóm. Sửa bài CŨ cần mục `## Bài thử cũ sửa` trong phiếu (A11) — để chat soát gom vào phiếu việc sau (thêm `tai: ['TaiApp']`).
7. **Cổng `tinh` lệch do gộp main:** `node tu_chay/cong.js tinh . 6be6dcf^ HEAD viec/KH-TAI-1` báo 78 `✗` — 77 dòng `[A6]`/`[A10]` là file do chat gộp `main` mang vào (viec/KH-CAI-1/**, viec/KH-CHU-MA-1/**, `src/pages/CaiApp.jsx`, `src/main.jsx`, `public/manifest.webmanifest`, `TIEN_DO_APPKH.json`, `thiet_ke/**`…), KHÔNG phải sửa của việc này; mọi file KH-TAI-1 tự sửa đều trong Phạm vi. Cổng so với `main` (khi mở PR) sẽ không có các dòng đó.
8. `ke_hoach.md` trích số dòng của bản gốc (trước khi sửa) — đã ghi chú số dòng mới.

## Kế hoạch
`ke_hoach.md` (phương án A/B, ca thử ↔ nghiệm thu). Agent phụ soát kế hoạch bắt 4 điều (xem `bang_chung_do.txt` [4]) — đã sửa trước khi viết code.

## Đã làm — nghiệm thu (đếm từng mục)
| Mục | Bằng chứng |
|---|---|
| A1 `/tai` mở thẳng, tải lại, Back; `?ma=` xoá trước lần vẽ đầu; không có hàm đọc mã thứ hai | `thu_KHTAI1.js`: ca Chromium "ở LẦN VẼ ĐẦU địa chỉ đã là /tai" (`__veDau`), "tải lại vẫn /tai", "Back / Tiến", "/Tai/?ma=", "mã sai dạng"; đọc nguồn "`docMaTuDiaChi(` gọi đúng MỘT lần, ở App.jsx; không tệp nào khác đọc tham số ma"; "Nhận điểm → /uudai, `#ma-bill` = ABC" (cùng luồng `maCho → maSan`); "không tệp nào ghi mã ra localStorage / sessionStorage / cookie" |
| A2 bốn nhánh thiết bị, hàm thuần chọn nhánh | `nhanhTai`/`laKhungIphone` 12 ca bằng UA thật (Chrome Android có/không sự kiện, Samsung, Safari iPhone/iPad, Chrome iOS, link đúng/sai dạng/rỗng, khung App iPhone, standalone, Zalo, Facebook, máy tính, iPadOS giả UA Mac, UA rỗng); Chromium: Android / iPhone có link / iPhone chưa link / máy tính / Zalo / App iPhone / PWA ×2 |
| A3 Sao chép mã | Chromium: `clipboard.writeText('ABC')` → "Đã sao chép ✓"; `writeText` ném lỗi và `navigator.clipboard` không có → ô `input[readonly]` giá trị ABC, chọn sẵn (selection 0–3), nút không đổi "Đã sao chép" |
| A4 ảnh 390/360/430 từng nhánh; mục mới tới được ở /admin | `so_anh/` 34 ảnh (`chup_anh.js`), `doi_chieu_demo.md`; ca "A4 390/360/430: không tràn ngang, nút ≥ 44px, mọi data-nd là khoá danh mục"; `kiemDanhMuc` rỗng; `manNhom.NHOM_THEO_TRANG.tai`; ca "A4 tới được ở /admin" (`nhomCuaTrang('tai')`, `timChu` ra `tai.ma.sao` và `tai.nut.cai`, `tieuDe.tai` cho "Đi tới màn"); `hien.tai.ma` / `hien.tai.moi` tắt → khối mất (2 ca Chromium) |
| A5 câu báo POS | xem dưới |
| K1 bài mới `thu_KHTAI1.js` (cả `KHONG_TRINH_DUYET=1`), đỏ trên gốc | `bang_chung_do.txt` [1]: gốc 4 đạt · 27 hỏng (thuần), 16 đạt · 56 hỏng (Chromium); vá 31 / 78 đạt · 0 hỏng; `SỐ CA` = 31 |
| K2 `dot_bien_tay` ≥ 5, mỗi cái ĐỎ, đối chứng XANH | `bang_chung_do.txt` [3]: 16/16 bị bắt (đối chứng 31 và 78 xanh) |
| K3 `npm test`, `--day-du`, cổng `tinh` + `chay`, `HEAD ĐÃ KIỂM` | xem mục "Cổng" cuối file |
| K4 thử tay in hoá đơn có QR `/tai?ma=…`, quét bằng Android và iPhone | **chưa — chủ quán làm** (máy không có điện thoại thật) |

### A5 — câu để chat App KH báo POS
> **`/tai` đã chạy** (nhánh `viec/KH-TAI-1`, chờ gộp `main`): POS đổi mẫu link QR hoá đơn trong Cài đặt thành `https://tuquyduong.com/tai?ma={ma}`. Link cũ `https://tuquyduong.com/uudai?ma={ma}` vẫn chạy y như hôm nay (có ca thử). Lưu ý cho chủ quán: (1) khi `cai.appStore` (link App Store ở /admin › Cài App) còn trống, khách iPhone thấy nút "Mở App bản web" (vào thẳng Nhận điểm, mã điền sẵn); có link → thấy mã to + Sao chép + nút App Store; (2) khách đã cài App iPhone quét QR được mở thẳng App nhờ Universal Link — chờ KH-AASA-1 vào `main`; (3) POS không cần thêm cửa nào.

## Báo cáo 7 mục (CLAUDE.md §7)
**VIỆC:** KH-TAI-1 — trang `/tai`: MỘT QR thông minh trên hoá đơn (tải App + nhận điểm đơn này).
**ĐÃ SỬA:** `src/pages/TaiApp.jsx` (mới, 62 dòng) · `src/giaoDien/tai_app.css` (mới) · `src/noiDung/nd/taiApp.js` (mới, 16 mục) · `src/caiApp.js` (+`laKhungIphone`, `nhanhTai`) · `src/App.jsx` (+`docDuongDan` import, `/tai` giữ ở lại, gắn `<TaiApp>`) · `src/duongDan.js` (+1 dòng `tai`) · `src/noiDung/manNhom.js` (+1 dòng) · `src/noiDung/nd/index.js` (+2). Code ≈ 125 dòng (ngân sách ~150).
**BÀI THỬ:** `cong_cu/thu_KHTAI1.js` (≈ 310 dòng so với ~200 dự kiến — vượt vì 5 nhánh × có/không mã + 3 đường song song + 3 ca do soát bổ sung); đỏ trên gốc (4/27 · 16/56), xanh vá (31 · 78); `dot_bien_tay.js` 16/16; `npm test` không bài cũ nào đỏ.
**ĐÃ RÀ K4:** `?ma=` — chỉ `App.jsx` đọc (grep + ca tĩnh); `/uudai?ma=`, `/trangchu?ma=` vẫn như cũ (2 ca); `maCho` — chỗ dùng: `canDangNhap`, `dichSauDangNhap`, `UuDai maSan`, `DangNhap coMaHoaDon` đều không đổi; tuyến — `duongDan.js` BANG, `DS_MAN`, `manNhom.NHOM_THEO_TRANG` (thu_KHADMIN2 xanh); lưu mã ra máy — ca tĩnh quét cả `src/`.
**CHƯA KIỂM:** (1) thử tay trên iPhone / Android thật, WKWebView, Zalo thật; (2) Universal Link / `apple-app-site-association` (KH-AASA-1 chưa vào); (3) Cloudflare Pages phục vụ `/tai` như `/cai-app` (SPA fallback) — chỉ kiểm bằng giả lập route; (4) POS thật đổi mẫu QR; (5) chữ phóng to theo cài đặt máy (C2) — chỉ kiểm không tràn ngang ở 360/390/430 và nút ≥ 44 px; (6) K4 in hoá đơn thật.
**GIT:** nhánh `viec/KH-TAI-1`, không merge, không PR; commit từng file; đã push.
**BÀI HỌC:** xem mục `## Bài học`.

## Soát độc lập (/ra-soat, vòng 1) — báo cáo của agent, chép nguyên
```
KẾT LUẬN: ĐẠT CÓ ĐIỀU KIỆN. Không thấy lỗi chặn khai trương. Có 3 lỗi nhỏ, nên sửa trước khi gộp. Kho sạch (git status rỗng), tôi chỉ chạy trong thư mục nháp.

LỖI TÌM ĐƯỢC:
1. src/pages/TaiApp.jsx:43-44 — nhánh 'trong-app' không chừa Chế độ sửa (dangSua()). CaiApp.jsx:~20 và BangCaiApp.jsx (chamVao) đều chừa. PWA đã cài mở /tai → bị thay sang /trangchu (ca X12). — K5 (chặn nhầm). Sửa: thêm && !dangSua().
2. cong_cu/thu_KHTAI1.js:72-78 — bài thử tĩnh (CI không có Chromium) không bắt được vi phạm D2 và §7: dòng 76 chỉ đòi có chữ replaceState/'/tai'/'/uudai'; đột biến '/tai' + window.location.search chỉ bị bắt khi có Chromium; dòng 78 chỉ quét TaiApp.jsx (thêm localStorage.setItem('kh_ma_cho', MA_TU_LINK) vào App.jsx: 29/29 vẫn xanh ở chế độ CI). — K3.
3. Bảng NGHIỆM THU của bài thử chưa phủ ba luồng thật phiếu K5 nêu: 'trong-app' chưa đăng nhập có mã; link App Store về muộn; appinstalled sau khi bấm Cài. — K3.

NGHI NGỜ: (1) Zalo trên iPhone vào nhánh 'khac' — cần chủ quán chốt; (2) appinstalled làm trang tự nhảy, không có lời "đã cài"; (3) khách mới chưa có bản nội dung đệm: hiện [Mở App bản web] ~1 giây rồi khối mã chen vào làm dịch bố cục; (4) Android đã cài WebAPK mở trong tab: Chrome không bắn beforeinstallprompt (giống KH-CAI-1); (5) Chế độ sửa trên máy tính không thấy khối mã / nút (cùng tiền lệ CAI-1).

NGHIỆM THU: 6/9 mục có bằng chứng (A1, A2, A3, A4, K1, K2) · K3 một phần; A5 và K4 chưa có (dự kiến, trang_thai.md chưa viết / thử tay).
CHƯA SOÁT ĐƯỢC: npm test Chromium đầy đủ, --day-du, cổng cong.js chay, thử tay iPhone / Android thật, Universal Link, SPA fallback Cloudflare, việc POS đổi mẫu QR.
BÀI HỌC: nguyên tắc — bài thử tĩnh chạy ở CI phải chặn được mọi vi phạm D2 / §7 ở MỌI tệp đụng tới mã, không để ca then chốt chỉ chạy khi có Chromium; khoá — mọi nhánh tự chuyển hướng theo thiết bị phải hỏi dangSua(); phiếu có mục "link về muộn" / "sự kiện tới muộn" thì mỗi mục một ca thử riêng.
(Chi tiết đầy đủ — K3/K4/K5/K1/bảo mật/K10/đơn giản — agent đã nộp qua SubagentHandback; các điểm đơn giản: `useLayoutEffect` và `return null` trùng nhau; có thể dùng chung hàm sao chép với BangCaiApp.jsx; `laKhungIphone` export riêng chỉ để thử — để nguyên, không phải lỗi.)
```
**Xử lý:** lỗi 1–3 đã sửa ở commit `3ef0148` (xem `bang_chung_do.txt` [5]); NGHI NGỜ 1 → Phát hiện 1; 2 → Phát hiện 4; 3 → Phát hiện 3; 5 → Phát hiện 5; 4 không tránh được (như CAI-1). Hai lớp `useLayoutEffect` + `return null` giữ nguyên: một cái chặn nháy khung hình, một cái là đường dự phòng, cùng điều kiện `trongApp` — không thêm dòng.

## Bài học
Sự cố gom được: (a) agent soát bắt 3 lỗi (trên); (b) agent soát kế hoạch bắt 4 điều (trước khi viết code); (c) người gác chặn: `B-DICHCHU` (đích ghi dùng biến `$S`), `B-CD-VITRI` / `B-PHANTICH` (nối `cp && cd && node`, `; wc`), `GIT-KEO` (`git fetch origin main`), `B-BIMAT-CHU` (script có `process.env` chưa commit — commit rồi mới chạy được), `GIT-ADD` (`git add` thư mục), `SED-I`, `B-CHUONGTRINH` (`pkill`, `pgrep`); (d) lỡ chạy `--day-du` hai lần (thừa); (e) phải hỏi / dừng lần đầu (CAI-1 chưa vào).
- **KHOÁ (đã làm, trong Phạm vi):** ca tĩnh "không tệp nào trong src/ ghi MA_TU_LINK / maCho / maSan ra localStorage / sessionStorage / cookie" + "đích /tai dựng bằng boMaKhoiDiaChi" (`thu_KHTAI1.js`, đỏ trước: đột biến `VS-LUU-MA-CHO-VAO-LOCALSTORAGE-O-APP`, `VS-GIU-MA-TREN-DIA-CHI` vẫn 29/29 xanh ở bản bài thử trước vòng 1; xanh/đỏ nay đúng); ca "Chế độ sửa không bị đá ra khỏi /tai" (đỏ khi bỏ `!dangSua()`).
- **NGUYÊN TẮC (đề xuất, `KHUON_LOI.md` ngoài Phạm vi — chat soát duyệt, mục K9 hoặc kế tiếp):** *Nhánh tự chuyển hướng theo thiết bị phải hỏi `dangSua()`.* Đã gây: KH-TAI-1 vòng 1 — PWA / App iPhone vào /admin bị đá khỏi `/tai`; `CaiApp.jsx` và `chamVao` của KH-CAI-1 đã chừa nhưng trang mới quên. Dấu hiệu: `thay(` / `location.replace` / `location.href =` chạy trong effect theo `loai` / UA. Chặn: ca Chromium "trong PWA + Chế độ sửa" cho mỗi trang có nhánh tự chuyển. (Có thể làm thành phép kiểm tĩnh: tệp có `thay(` trong `useLayoutEffect` / `useEffect` phải chứa `dangSua`.)
- **NGUYÊN TẮC (đề xuất):** *Ca then chốt về bảo mật (`?ma=` / lưu mã) phải chặn được ở chế độ CI không có Chromium.* Đã gây: bản bài thử trước vòng 1 chỉ bắt hai đột biến bảo mật khi có Chromium. Chặn: mỗi đột biến trong `dot_bien_tay.js` thuộc nhóm bảo mật phải nằm ở nhóm DS (bắt cả khi `KHONG_TRINH_DUYET=1`).
- **BỎ:** lỡ chạy `--day-du` hai lần, lỗi cú pháp lệnh bị người gác chặn (chỉ xảy ra một lần mỗi loại, người gác đã chỉ rõ cách sửa).
- **Dọn:** không có lời dặn nào trong `KHUON_LOI.md` / `CLAUDE.md` đã có phép kiểm làm thay để đề xuất xoá. `KHUON_LOI.md` hiện < 120 dòng (không sửa).
- Phiếu có mục "link về muộn" / "sự kiện tới muộn" thì mỗi mục một ca riêng — đã làm cho KH-TAI-1; đề xuất ghi vào mẫu phiếu giao diện.

## Cổng
- `node kiem_tra_truoc_khi_giao.js --day-du` (sau sửa vòng 1, HEAD `ce0e715`): **87 đạt · 0 hỏng** — gồm `vite build` thành công, `dist/index.html` trỏ tới file có thật, K2d bản dựng chỉ gọi `/api/kh` và `/api/nd`. `npm test` (KHONG_TRINH_DUYET=1) trước đó: 84 đạt · 0 hỏng, không bài cũ nào đỏ.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 6be6dcf^ HEAD viec/KH-TAI-1` (cây sạch, HEAD `573f631`, cách GitHub chạy — CLAUDE.md §9): **✓ CỔNG CHẠY ĐẠT**. Một dòng cảnh báo (không đỏ): `CẢNH BÁO A16: cong_cu/thu_KHCAI1.js chạy trên gốc in 45 ca ≠ 51 ca ở head` — bài của KH-CAI-1 do chat gộp `main`, không phải bài của việc này.
- Lần chạy cổng đầu (CÓ Chromium, không đặt `KHONG_TRINH_DUYET`) đỏ 6 lý do, đều KHÔNG phải lỗi code: (1) hai dòng `[A13]` `npm test` / `--day-du` — lệnh bị cắt ở giới hạn 900 s của `cong.js:295` giữa chừng (đầu ra dừng ở `thu_KHUI3c` / `thu_KHUI5b`, mọi bài đã in đều xanh; riêng `--day-du` chạy tay xong 87 đạt · 0 hỏng); (2) ba dòng `[A16]` thiếu `SỐ CA` của `thu_KHADMIN2` / `thu_KHCAI1` / `thu_KHCHUMA1` (bài do gộp `main` đưa vào phạm vi so sánh) → đã thêm ở `573f631`; (3) `[A16]` `SỐ CA thu_KHTAI1.js: 31 ≠ 78` vì máy có Chromium đếm 78 — đúng như CLAUDE.md §9, N ghi số đếm với `KHONG_TRINH_DUYET=1` (số GitHub đếm). Máy có trình duyệt vẫn chạy phần Chromium thật: `thu_KHTAI1.js` 78 đạt · 0 hỏng.

## Phát hiện bổ sung (gate)
9. `cong.js` đặt trần 900 s cho mỗi lệnh `lenh_bai_thu` / `lenh_kiem_day_du` (dòng 295): trên máy có Chromium bộ `npm test` + `--day-du` hiện dài hơn trần → cổng `chay` chạy tay ở máy này phải đặt `KHONG_TRINH_DUYET=1`. Ngoài Phạm vi (`tu_chay/` đóng băng tới khai trương) — chat soát xem có cần nâng trần hay ghi vào hướng dẫn máy.

HEAD ĐÃ KIỂM: 573f631
