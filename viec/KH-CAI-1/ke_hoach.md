# KH-CAI-1 — kế hoạch

**CẬP NHẬT BẢN 2 (phiếu `cd73c8d`, chủ quán 14:51):** (1) iPhone CÓ link App Store → bấm "Cài App" mở THẲNG App Store (`location.href`), KHÔNG bảng; bảng 5 bước chỉ còn khi chưa có link →
bỏ nút App Store + dòng "hoặc" trong bảng (khoá `cai.as.*`, `cai.ios.hoac` gỡ khỏi danh mục). (2) Trang MỚI `/cai-app` (A9): `src/pages/CaiApp.jsx`, một dòng `BANG` ở `duongDan.js` (`tv: { may }`, `tieuDe.caiapp`),
một dòng gắn ở `App.jsx`; trang quyết theo `loaiMay` (KHÔNG đọc `?may=`); ios+link → `location.replace`; ios chưa link / Zalo → bảng mở sẵn; Android có sự kiện → nút gọi `prompt()`; Android CHƯA có sự kiện →
bấm hiện 2 bước menu (dùng lại 2 bước đầu của bảng Android — một nguồn chữ) và VẪN chờ sự kiện; da-cai / khong theo phiếu; luôn có "Vào App". Ca thử thêm: `/cai-app` 8 trạng thái + dải / dòng Tài khoản đi thẳng link.
Số dòng thêm: `CaiApp.jsx` ~50, CSS ~10, danh mục ~10 mục, `duongDan.js` +1, `App.jsx` +2 — trong ngân sách 1,5 lần.

Phiếu KHÔNG chờ duyệt kế hoạch. Mẫu giao diện: `viec/KH-CAI-1/mau.html` (6 cảnh; cảnh 6 là trang `/cai-app`).

## Code thật đã đọc (K1)
- `src/main.jsx:20-24` — `batDauNoiDung()` gọi đồng bộ trước `createRoot(...).render(...)`; `dangKySW()` sau cùng → `batDauNghe()` đặt cạnh `batDauNoiDung()`.
- `src/pages/TrangChu.jsx:43-59` `DauChung` dựng `.topbar` (lời chào) rồi `.top-row` (thẻ + kế hoạch) — cả hai nhánh (đã / chưa đăng nhập) đều qua `DauChung` → MỘT dòng `<DaiCaiApp />` sau `</div>` của `.topbar` (dòng 54) phủ cả hai.
- `src/pages/TaiKhoan.jsx:61-63` nhóm "Cài đặt": `DongMenu` thông tin, rồi `hien.tk.mk` (Mật khẩu & PIN) → MỘT dòng `<DongCaiApp />` đặt TRƯỚC dòng `tk.mk` (đúng A5). Tài khoản chỉ vẽ khi đã đăng nhập (`App.jsx:296`).
- `src/components/BangNoi.jsx` — bảng trượt từ dưới có sẵn (Esc, kéo, chạm nền mờ), cổng vào `.phone`.
- `src/noiDung/nd.js:23-45` — loại mục: `chu` hợp lệ khi chuỗi (kể cả rỗng) → `cai.appStore` dùng `chu` mặc định `''`; mục khoá `{khoaBoi:'tutinh'}` cho tên Zalo đoán từ UA. `ndPhan()` trả mảng phần, chỗ điền nhận phần tử React → in đậm một phần câu mà không cần chữ cứng.
- `src/ngayManDau.js` — tiền lệ lưu mốc không-phải-dữ-liệu-khách ở localStorage (kho tiêm, bọc try/catch, KHÔNG nằm trong `luuMay.js` nên "Đăng xuất" không xoá) → `tqd_cai_an` theo đúng khuôn.
- `kiem_tra_truoc_khi_giao.js:178-249` K9: màu so theo GIÁ TRỊ với demo. `#111`, `#fff`, `#8E1B4C`, `#C8306C`, `#A98A96`, `#F6DDE5` có trong demo; `#FCE4EC`, `#f2f2f7`, `#e5e5ea`, `#555`, `#eee`, `#0b57d0` KHÔNG → CSS dùng biến demo (`--cream --line --muted --pink --pink-dark --pink-deep --white --ink`).
- `public/sw.js`, `src/dangKySW.js` không đụng (KHÔNG làm).

## Phương án
| Phần | A (chọn) | B | Chọn vì |
|---|---|---|---|
| Bắt sự kiện | một mô-đun `caiApp.js` giữ sự kiện ở biến mô-đun + `useSyncExternalStore` | đặt sự kiện vào React context | A: sự kiện tới TRƯỚC React (A1) → context không có chỗ nghe sớm; ít dòng hơn |
| Dải + dòng dùng chung hành vi | hook `dungCaiApp()` trong `BangCaiApp.jsx` (trả `loai`, `mo`, `bang`) | mỗi thành phần tự viết | A: một chỗ quyết "bấm thì làm gì" (loại → hộp Android / bảng) |
| Hình minh hoạ iPhone | HTML/CSS trong `BangCaiApp.jsx` + `cai_app.css` | ảnh chụp | A: phiếu cấm ảnh chụp |
| In đậm một phần câu | `ndPhan` + phần tử `<b>` làm chỗ điền | thêm loại mục "có markup" | A: không đụng `nd.js` (ngoài Phạm vi) |
| Lưu mốc ẩn | `localStorage` kho tiêm, khoá `tqd_cai_an` | `kh_*` trong `luuMay.js` | A: `luuMay.js` ngoài Phạm vi và xoá khi đăng xuất — không phải dữ liệu khách |

Tệp / dòng ước lượng: `caiApp.js` ~85 · `DaiCaiApp.jsx` ~35 · `BangCaiApp.jsx` ~110 · `DongCaiApp.jsx` ~25 · `cai_app.css` ~60 · `nd/caiApp.js` ~70 mục · gắn: `main.jsx` +3 dòng, `TrangChu.jsx` +2, `TaiKhoan.jsx` +2, `nd/index.js` +2 (nhập + trải mảng), `manifest` +1. Thử ~300.

## Quyết định nhỏ (ghi để chủ quán rà)
1. `loaiMay`: `'trinh-duyet-nho'` xét ĐẦU TIÊN (đúng chữ A1), rồi `da-cai`. `chamDuoc` = `navigator.maxTouchPoints > 1` — để iPadOS (UA giả Mac) vào `ios-safari`; Safari Mac không cảm ứng → `khong`.
2. Thêm MỘT quy tắc ngoài danh sách A1: UA Android có `; wv)` (WebView của app khác) → `khong` (WebView không bao giờ cài được, hiện hướng dẫn "⋮ → Cài đặt ứng dụng" là sai). Có ca thử.
3. (Bản 2) Không còn nút App Store trong bảng: có link thì đi thẳng; `cai.appStore` là mục chữ (giá trị chưa đúng dạng coi như rỗng).
4. `moHopCai()` trả `'khong-co'` (sự kiện đã dùng) → dải mở bảng hướng dẫn Android thay vì im lặng.
5. Ẩn 30 ngày đo bằng đồng hồ máy (epoch ms, không phải giờ VN): chỉ quyết hiện / ẩn một dải, không tiền / giờ mở cửa — cùng tiền lệ `ngayManDau.js`.

## Ca thử ↔ Nghiệm thu (bài `cong_cu/thu_KHCAI1.js`)
| Nghiệm thu | Ca |
|---|---|
| A1 | `loaiMay` ≥ 14 UA thật + standalone + `chamDuoc`; đọc nguồn: `batDauNghe` gọi trong `main.jsx` TRƯỚC `createRoot`; `preventDefault` có; `moHopCai` 3 kết quả + dùng một lần |
| A2 | mốc ẩn 29 ngày 23 giờ ẩn / 30 ngày hiện / kho ném lỗi → hiện; Chromium (a) (d) |
| A3 | `duongAppStore` đúng / sai dạng; Chromium: không link → bảng 5 bước; link hợp lệ → dải / dòng Tài khoản / Chrome iPhone đi thẳng link; link sai dạng → bảng |
| A9 | `docDuongDan('/cai-app?may=…')`, `DS_MAN`, tiêu đề tab; Chromium (g) 8 trạng thái; `?may=iphone` trên Android vẫn ra trang Android; đọc nguồn: không đọc `?may` |
| A4 | Chromium (c): chip, 3 bước, nút sao chép → "Đã sao chép ✓"; clipboard lỗi → hiện đường link |
| A5 | Chromium (f) dòng "Đã cài App ✓" không bấm được; (e) `khong` → ẩn dòng; dòng không phụ thuộc × |
| A6 | đọc manifest: có `"id": "/"`, mọi trường cũ còn |
| A7 | `kiemDanhMuc` rỗng; mọi khoá `cai.*` có trong màn (`data-nd`) ; `hien.cai.dai` / `hien.cai.taiKhoan` tắt → khối mất; tệp mới K10 = 0 |
| A8 (K5) | Chromium (e) khung App iPhone / máy tính / đã cài → không dải; không hộp tự bật (đếm `prompt()` = 0 trước khi bấm); ảnh 390 loại `khong` không đổi bố cục (bài cũ giữ xanh) |

Đường song song cần canh: dải ở Trang chủ ĐÃ và CHƯA đăng nhập (cùng `DauChung`); dòng ở Tài khoản; `appinstalled` khi bảng đang mở; sự kiện tới trước React. Luồng hợp lệ KHÔNG chặn: khách đã bấm × vẫn cài được ở Tài khoản; không cài vẫn dùng đủ.

## Đột biến tay (`dot_bien_tay.js`) — kế hoạch ban đầu 6, thực tế 19 (9 hàm thuần / đọc nguồn + 10 trình duyệt, tên đầy đủ ở `dot_bien_tay.js`)
Danh sách ban đầu: nghe muộn (đưa `addEventListener` vào effect) · bỏ `preventDefault` · xét Zalo sau Safari · 30 → 3 ngày · hiện dải khi `da-cai` · nhận link không phải `apps.apple.com` · có link mà vẫn mở bảng 5 bước · `/cai-app` quyết theo `?may=` thay vì UA.
