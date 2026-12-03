# KH-CAI-1 — Đưa App ra màn hình chính: Android một nút là hiện hộp cài; iPhone mở thẳng App Store; trang /cai-app cho 2 mã QR ở quầy

<!-- Chat App KH soạn 03.12.2026 14:30. **Sonnet**, KHÔNG chờ duyệt kế hoạch. Chủ quán chốt 03.12 13:02 ("việc App KH làm được ngay → mở máy làm luôn") + nhắc riêng:
     "Android phải có NÚT bấm một lần là hiện hộp cài đặt của Android". Thư `claude/YEU_CAU_POS_GUI_APPKH_03122026.md`, kế hoạch chung `KE_HOACH_HOAN_THIEN_10122026.md` mục 8 (Q8).
     MẪU (bấm thử được) ở `viec/KH-CAI-1/mau.html` — giao diện làm ĐÚNG mẫu này (bố cục, chữ, thứ tự bước); màu / phông / bo góc / bóng lấy từ demo + CSS App (K9).
     Trả lời của chủ quán về mẫu (nếu đổi) chat ghi vào phiếu bằng commit "PHIEU: KH-CAI-1"; máy `git pull --no-rebase --ff-only` khi được báo.
     Video nổi có giọng đọc (sổ 28.11) KHÔNG làm ở việc này — chat đề xuất để đợt sau.
     **BẢN 2 (03.12 15:00) — chủ quán trả lời mẫu 14:51:** "đã có trên App Store rồi thì không cần hướng dẫn đưa vào màn hình nữa. Có 2 mã QR: 1 cho iPhone, 2 cho Android;
     khách iOS quét ra thẳng App trong App Store, Android ra màn có nút cài đặt" → A3 đổi, thêm A9 (trang `/cai-app`); mẫu `mau.html` bản 2 (cảnh 3 + cảnh 6).
     Song song: KH-ADMIN-2 (CheDoSua, manNhom), KH-IOS-WEB-1/-2/-3/-4 (App.jsx, TaiKhoan.jsx, iphone.js, CSS), KH-SUA-2, KH-UI-4, KH-THU-2, KH-CHU-MA-1 — chạm tệp chung
     CHỈ bằng MỘT dòng gắn (mục Phạm vi). Đọc CLAUDE.md §5, §8, §9, §11; `public/manifest.webmanifest`, `public/sw.js`, `src/dangKySW.js`, `src/main.jsx`, `src/pages/TrangChu.jsx`,
     `src/pages/TaiKhoan.jsx`. -->

## Mục tiêu
Khách mở App bằng trình duyệt điện thoại cài được App ra màn hình chính để quay lại nhanh. Android: bấm "Cài App" → hộp "Cài đặt" của Android hiện ngay (một lần bấm).
iPhone Safari: bảng 5 bước có hình (Apple không cho web tự hiện hộp cài); khi App đã lên App Store thì có nút "Tải trên App Store". Trong Zalo / Facebook (không cài được): chỉ cách
mở bằng trình duyệt. KHÔNG bao giờ bắt cài — không cài vẫn dùng đủ mọi việc.

## Nghiệm thu
- A1 `src/caiApp.js` (mới, không JSX): bắt `beforeinstallprompt` SỚM (gọi `batDauNghe()` ở `src/main.jsx` trước khi dựng React — sự kiện có thể tới trước khi màn vẽ), `preventDefault()`,
  giữ sự kiện; `appinstalled` → đánh dấu đã cài. Hàm thuần `loaiMay({ ua, coHop, daCai, chamDuoc })` trả MỘT trong:
  `'da-cai'` (display-mode standalone hoặc `navigator.standalone === true`) · `'android-hop'` (có sự kiện giữ) · `'android-khac'` (Android, chưa có sự kiện) · `'ios-safari'`
  (iPhone / iPad, UA có `Safari/`, không có `CriOS|FxiOS|EdgiOS`) · `'ios-khac'` (Chrome / Firefox / Edge trên iPhone) · `'trinh-duyet-nho'` (UA có `Zalo|FBAN|FBAV|FB_IAB|Instagram|
  Messenger|Line/|TikTok|musical_ly` — xét TRƯỚC các loại trên) · `'khong'` (máy tính, hay UA không rõ — gồm khung App iPhone: WKWebView không có `Safari/`).
  Hàm `moHopCai()` → `prompt()` sự kiện giữ, trả `'dong-y' | 'huy' | 'khong-co'`; một sự kiện chỉ dùng một lần (Android báo sự kiện mới khi được phép lại).
- A2 Trang chủ: dải mời (mẫu cảnh 1) dưới lời chào khi loại ∈ {android-hop, android-khac, ios-safari, ios-khac, trinh-duyet-nho} và chưa bấm × trong `SO_NGAY_AN` = 30 ngày
  (localStorage `tqd_cai_an` = mốc giờ; đọc / ghi bọc try/catch — lỗi thì coi như chưa ẩn; §8: chỉ lưu mốc giờ, không dữ liệu khách). Bấm "Cài App":
  android-hop → `moHopCai()` (hộp của Android); android-khac → bảng hướng dẫn Android ngắn (⋮ → "Cài đặt ứng dụng" / "Thêm vào màn hình chính"); ios-safari → bảng iPhone (A3);
  ios-khac / trinh-duyet-nho → bảng "Mở bằng trình duyệt" (A4). Bấm × → ẩn 30 ngày. Sau `appinstalled` → dải đổi "Đã cài ✓" ~3 giây rồi ẩn hẳn.
- A3 iPhone: mục danh mục `cai.appStore` (đường link App Store, mặc định RỖNG; giá trị không bắt đầu `https://apps.apple.com/` → coi như rỗng).
  **Có link** → bấm "Cài App" (dải, dòng Tài khoản, trang `/cai-app`) mở THẲNG App Store (`location.href = link`) — KHÔNG bảng hướng dẫn (chủ quán 14:51).
  **Chưa có link** (tới ngày App lên App Store) → bảng iPhone tạm (BangNoi có sẵn, trượt từ dưới — mẫu cảnh 3): 5 bước theo Safari iOS 26 (chủ quán thử thật 28.11): (1) bấm ≡ góc dưới phải
  (2) Chia sẻ (3) Xem thêm, kéo xuống (4) Thêm vào Màn hình chính (5) Thêm. Hình minh hoạ từng bước vẽ bằng HTML / CSS như mẫu (thanh Safari, dòng menu tô sáng) — KHÔNG ảnh chụp,
  KHÔNG thư viện. Nút "Đã hiểu" đóng bảng.
- A9 Trang MỚI `/cai-app` (mẫu cảnh 6) — đích của 2 mã QR in ở quầy: `https://tuquyduong.com/cai-app?may=iphone` và `…?may=android`. Không cần đăng nhập, có trong
  `DS_MAN` (`src/duongDan.js`, tiêu đề tab `tieuDe.caiapp`). Trang tự nhận máy bằng `loaiMay` (tham số `may` chỉ để thống kê / đọc, KHÔNG quyết định — quét nhầm mã vẫn đúng):
  ios-safari / ios-khac + có `cai.appStore` → `location.replace(link)` ngay; ios chưa có link → bảng iPhone tạm (A3) (ios-khac: bảng mở Safari); android-hop → logo + tên quán +
  nút lớn "Cài App" → `moHopCai()`; android-khac (Chrome CHƯA bắn sự kiện — Chrome đòi lần đầu khách đã chạm trang + xem ~30 giây) → nút vẫn hiện; bấm khi chưa có sự kiện →
  hiện 2 bước cài bằng menu ⋮ → "Cài đặt ứng dụng" (luôn được ngay) và VẪN chờ: sự kiện tới → nút dùng được, dòng phụ đổi "Bấm Cài App để cài"; trinh-duyet-nho → bảng A4;
  da-cai → "Đã cài App ✓ — mở từ biểu tượng trên màn hình chính"; khong (máy tính) → "Mở trang này trên điện thoại" + nút "Vào App". Luôn có nút "Vào App" (về `/`).
  Chữ trang ở danh mục nhóm `Cài App` (khoá `cai.trang.*`); khối `hien.cai.trang` KHÔNG có (trang luôn bật).
- A4 Bảng "Mở bằng trình duyệt" (mẫu cảnh 4): chip "Đang mở trong Zalo / Facebook…" (tên đoán từ UA; không đoán được → chữ chung), 3 bước, nút "Sao chép đường link"
  (`navigator.clipboard.writeText(location.origin + '/')`, lỗi → hiện đường link để khách tự chép) → "Đã sao chép ✓".
- A5 Tài khoản: dòng "Cài App ra màn hình chính" (mẫu cảnh 5, kiểu dòng có sẵn của Tài khoản, đặt trước "Mật khẩu & mã PIN") — loại `da-cai` → "Đã cài App ✓" (không bấm được);
  loại `khong` → ẩn dòng. Bấm → như nút ở Trang chủ (A2). Dòng KHÔNG phụ thuộc dải ẩn 30 ngày.
- A6 `public/manifest.webmanifest`: thêm `"id": "/"` (Chrome cần để nhận ra cùng một App), giữ mọi trường khác. Không đổi `sw.js` (đã đủ điều kiện cài: KH-PWA-1).
- A7 Mọi chữ / nút / đường link mới là mục danh mục nhóm mới `man: 'Cài App'` (`src/noiDung/nd/caiApp.js`, khoá `cai.*`), khối mới có `hien.cai.dai` (dải Trang chủ) và
  `hien.cai.taiKhoan` (dòng Tài khoản) để ẩn / hiện ở /admin; màn đọc qua `nd()` / `ndHien()` + `data-nd` (§11). Tệp mới K10 = 0 chữ viết thẳng.
  **Mục mới tới được ở /admin:** `src/noiDung/manNhom.js` CHƯA có ở main (KH-ADMIN-2 chưa gộp) → ghi vào `trang_thai.md` mục "Gắn manNhom khi gộp": nhóm `Cài App` thuộc tuyến
  `/` (trang chủ), `/taikhoan` và `/cai-app`; chat gắn lúc gộp.
- A8 K5 — luồng hợp lệ KHÔNG đổi: khung App iPhone (WKWebView), máy tính, App đã cài → không dải, không dòng (trừ "Đã cài App ✓" khi đã cài); không hộp nào tự bật lên khi khách
  chưa bấm; Trang chủ / Tài khoản khi ẩn khối giữ nguyên bố cục (ảnh bài cũ ở 390 không đổi khi loại = `khong`).

## Kiểm
- K1 Bài MỚI `cong_cu/thu_KHCAI1.js` (chạy được với `KHONG_TRINH_DUYET=1` phần thuần). Phần thuần: `loaiMay` với ≥ 14 UA thật (Chrome Android, Samsung Internet, Firefox Android,
  Safari iPhone iOS 17 / 26, Safari iPad, Chrome iOS, Zalo Android + iOS, Facebook FBAN / FBAV, Messenger, Instagram, TikTok, WKWebView khung App, Chrome máy tính, Safari Mac) + standalone;
  `cai.appStore` sai dạng → không nút; mốc ẩn 30 ngày (29 ngày 23 giờ còn ẩn, 30 ngày hiện lại; localStorage ném lỗi → hiện).
  Chromium 390×844: (a) tiêm sự kiện `beforeinstallprompt` giả (có `prompt()` đếm lượt, `userChoice`) TRƯỚC khi App dựng → dải hiện, bấm "Cài App" gọi `prompt()` đúng 1 lần;
  `appinstalled` → "Đã cài ✓" rồi ẩn; (b) UA iPhone Safari, `cai.appStore` rỗng → bảng 5 bước; đặt `cai.appStore` hợp lệ (nhập nháp /admin hoặc ghi đè danh mục như bài cũ) → bấm "Cài App" đi tới đúng link (chặn điều hướng, đọc URL), không bảng;
  (g) `/cai-app` với 6 loại máy: iPhone có link → chuyển ngay; Android có sự kiện → nút gọi `prompt()`; Android chưa có sự kiện → bấm hiện 2 bước menu, rồi bắn sự kiện → nút gọi `prompt()`; Zalo → bảng A4; máy tính → câu mở trên điện thoại; `?may=iphone` trên UA Android vẫn ra trang Android;
  (c) UA Zalo → bảng mở trình duyệt, nút sao chép; (d) × → ẩn, tải lại vẫn ẩn; (e) UA Chrome máy tính / WKWebView → không dải, không dòng; (f) `matchMedia('(display-mode: standalone)')`
  giả = true → dòng "Đã cài App ✓", không dải. Đỏ trên gốc.
- K2 Đột biến tay `viec/KH-CAI-1/dot_bien_tay.js` ≥ 5, mỗi cái ĐỎ: nghe `beforeinstallprompt` muộn (sau khi dựng) · bỏ `preventDefault` · xét Zalo SAU Safari · 30 → 3 ngày ·
  hiện dải khi `da-cai` · nhận link App Store không phải apps.apple.com · có link mà vẫn mở bảng 5 bước · `/cai-app` quyết theo `?may=` thay vì UA.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT; ảnh 360 / 390 / 430 của dải, 3 bảng, dòng Tài khoản (cả "Đã cài App ✓"), trang `/cai-app` (Android trước / sau 30 giây, máy tính) vào `viec/KH-CAI-1/so_anh/`, kèm ảnh so mẫu cảnh 1–6;
  `bang_chung_do.txt` (SỐ CA), `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>`.

## Phạm vi
- viec/KH-CAI-1/**
- src/caiApp.js
- src/components/DaiCaiApp.jsx
- src/components/BangCaiApp.jsx
- src/components/DongCaiApp.jsx
- src/pages/CaiApp.jsx
- src/duongDan.js
- src/App.jsx
- src/giaoDien/cai_app.css
- src/noiDung/nd/caiApp.js
- src/noiDung/nd/index.js
- src/main.jsx
- src/pages/TrangChu.jsx
- src/pages/TaiKhoan.jsx
- public/manifest.webmanifest
- cong_cu/thu_KHCAI1.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~250 dòng code + ~60 dòng CSS + ~300 dòng thử. `TrangChu.jsx`, `TaiKhoan.jsx`, `main.jsx`, `nd/index.js`, `App.jsx` (gắn trang `/cai-app`), `duongDan.js` (MỘT dòng tuyến): mỗi tệp CHỈ thêm dòng nhập + dòng gắn (tránh đụng việc song song).
**Phương án đơn giản nhất đã xét:** một mô-đun bắt sự kiện + 3 thành phần nhỏ dùng BangNoi có sẵn; không thư viện, không ảnh chụp. Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## KHÔNG làm
- Không video nổi / giọng đọc (đợt sau nếu chủ quán muốn). Không bắt cài, không hộp tự bật khi khách chưa bấm.
- Không đổi `public/sw.js`, `src/dangKySW.js`, cách cập nhật bản mới (KH-PWA-1/2). Không đụng `src/iphone.js` / `window.Capacitor` (chỗ duy nhất là KH-IOS-WEB-1 — chưa gộp).
- Không đổi bố cục Trang chủ / Tài khoản ngoài chỗ gắn. Không thêm màu / phông ngoài demo (K9).
- CSS mới: tệp riêng `cai_app.css`, nhập trong `main.jsx` (khung thử chung chỉ nạp CSS khai ở `main.jsx`); tiền tố lớp `cai-`.

## Cấm
- KHÔNG sửa (ngoài dòng gắn đã cho ở Ngân sách): `src/api.js`, `src/components/CheDoSua*.jsx`, `src/noiDung/quanTri.js`, `src/giaoDien/demo_*.css`, `src/giaoDien/giaoDien.css`, `index.html`, `thiet_ke/**`,
  `kiem_tra_truoc_khi_giao.js`, `CHECKLIST_CODE.md`, `tu_chay/**`.
- Chỉ push `git push -u origin viec/KH-CAI-1`. Không đụng `main`, không merge, không tạo PR.
