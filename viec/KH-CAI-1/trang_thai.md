# KH-CAI-1 — trạng thái

## Bản chụp lúc mở phiên (bước 1)
- Nhánh: `viec/KH-CAI-1` · HEAD `57bee30` · FETCH_HEAD `57bee30` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - `57bee30 PHIEU: KH-CAI-1`
  - `0393fdd TIEN-DO: mo lan A (chu quan 03.12 13:02, thu POS 03122026): KH-CAI-1 + KH-THU-2 + KH-CHU-MA-1 + KH-SUA-2 (Sonnet), KH-UI-4 (Opus); quyet dinh 03.12`
  - `c9bcaf1 TIEN-DO: mo KH-IOS-WEB-4 (Sonnet: chua vung tai tho phia tren trong App iPhone - bien CSS --an-tren, web khong doi; gop toi CN 06.12 cung WEB-1); quyet dinh 03.12`
- Có commit `PHIEU: KH-CAI-1` trong lịch sử: có (`57bee30`, đồng thời là mốc của cổng).

## Gắn manNhom khi gộp
`src/noiDung/manNhom.js` CHƯA có ở main (KH-ADMIN-2 chưa gộp). Khi gộp, chat gắn nhóm danh mục `Cài App` (khoá `cai.*`, `hien.cai.*`, `tieuDe.caiapp` ở `src/noiDung/nd/caiApp.js`) vào BA tuyến:
- `/` (Trang chủ) — dải mời: `hien.cai.dai`, `cai.dai.*`, và các bảng hướng dẫn (`cai.ios.*`, `cai.and.*`, `cai.nho.*`, `cai.appStore`) mở từ dải;
- `/taikhoan` (Tài khoản) — dòng: `hien.cai.taiKhoan`, `cai.tk.*`, cùng các bảng hướng dẫn mở từ dòng.
- `/cai-app` (trang quét mã QR) — `cai.trang.*` (+ `tieuDe.caiapp`), cùng các bảng hướng dẫn mở từ trang.
Mục "Tìm chữ" của /admin tìm toàn danh mục nên tới được cả khi chưa gắn tuyến.

## Câu hỏi

## Phát hiện
- (Ngoài phạm vi, không sửa) iPad dùng Chrome / Firefox / Edge ở chế độ "xem bản máy tính": UA giả Mac, không có `CriOS` → `loaiMay` coi là `ios-safari` (bảng 5 bước của Safari, hoặc đi thẳng App Store nếu có link). Không phân biệt được từ UA; chấp nhận.
- Android đã cài App nhưng mở lại bằng tab trình duyệt: Chrome không bắn `beforeinstallprompt` nữa → khách vẫn thấy dải `android-khac` (bấm ra bảng hướng dẫn); mở từ biểu tượng thì `da-cai`. Chấp nhận.
- Sự kiện `beforeinstallprompt` bắn TRƯỚC khi JS của trang chạy (rất hiếm) thì mất; `batDauNghe()` ở `main.jsx` chỉ bắt được từ lúc gói JS chạy. Muốn bắt sớm hơn phải thêm script nội tuyến ở `index.html` (Cấm sửa ở phiếu này).
- Trang `/cai-app` vẫn có thanh tab dưới (vỏ App chung, `App.jsx` chỉ cho gắn một dòng) — mẫu cảnh 6 vẽ không thanh tab. Nếu chủ quán muốn ẩn thanh tab riêng cho trang này: việc sau, sửa `App.jsx`.
- (Ngoài phạm vi — `src/noiDung/quanTri.js` Cấm sửa) `NUT_KHOA_KHI_SUA` chưa có nút mới của việc này. Đã làm trong phạm vi: ở Chế độ sửa, iPhone có link → KHÔNG rời /admin (hiện bảng 5 bước thay vì mở App Store — `chamVao` + `/cai-app`). Còn lại: trên Android, bấm "Cài App" trong Chế độ sửa vẫn bật hộp cài thật của Chrome (vô hại, không đổi dữ liệu). Đề xuất: chat soát thêm `cai.dai.nut` / `cai.trang.nut` vào `NUT_KHOA_KHI_SUA` khi gộp.
- Chữ mặc định bảng "Mở bằng trình duyệt" (`cai.nho.b1/b2`: "Bấm ⋯ góc trên bên phải → Mở bằng trình duyệt") là cách của Zalo; bảng dùng chung cho Chrome / Firefox / Edge trên iPhone (`ios-khac`) — các trình duyệt này không có menu đó (phiếu A2 chỉ định dùng chung). Bảng Android nói "⋮ góc trên bên phải" — Samsung Internet dùng ≡ ở đáy. Chữ sửa được ở /admin; chủ quán xem có muốn tách chữ riêng không.
- Messenger Android mang `FB_IAB` không có chữ "Messenger" → chip ghi "Facebook" (chỉ là nhãn). Chạm đôi nhanh "Cài App" trên Android có hộp: hộp bật 1 lần nhưng trang `/cai-app` hiện thêm 2 bước menu (chữ lệch, không hỏng). Sau khi Huỷ hộp Android, dòng phụ vẫn là chữ "Chrome chưa cho hộp cài…". `/cai-app` iPhone chưa có link: bảng mở lại mỗi lần vào trang (kể cả Back). iPhone khách MỚI (chưa có bản nội dung trên máy): chớp bảng 5 bước trước khi link về rồi mới chuyển. Chấp nhận, không sửa.
- Ký tự biểu tượng trong hình minh hoạ (≡ ↻ ☆ ⇪ ⧉ ⊞ ×) vẽ cứng trong `BangCaiApp.jsx` / `DaiCaiApp.jsx` — là hình, không phải chữ; K10 chỉ đếm chữ tiếng Việt có dấu nên không bắt. Ca (a) của phiếu K1 "tiêm sự kiện trước khi App dựng": bài thử bắn sự kiện bằng MutationObserver ngay sau lần vẽ đầu của React (trước mọi effect) — mô phỏng gần nhất có thể; `main.jsx` nghe từ trước `createRoot`.
- Ngân sách dòng: code ≈ 345 dòng (ước 250) ≈ 1,4 lần; bài thử ≈ 440 (ước 300); CSS 41 (ước 60) — đều dưới 1,5 lần. Trùng nhẹ: `CaiApp.bam` lặp phần "Android có hộp → rơi xuống hướng dẫn" của `chamVao`; `DongCaiApp` chép cấu trúc `DongMenu` (`DongMenu` không xuất ra, `TaiKhoan.jsx` chỉ được thêm dòng).
- Kho git của máy mây là bản nông: `thu_KHND3e.js` đỏ ở B1 (cần lịch sử `--grep=^KH-ND-3e:`) cho tới khi `git fetch --unshallow` — không liên quan việc này; sau khi unshallow xanh.
- Cổng `tu_chay/cong.js chay` chạy ở máy này KHÔNG đặt `KHONG_TRINH_DUYET=1` thì quá giờ (bài trình duyệt chậm) / lệch `SỐ CA` 113→120 so với 51 (CLAUDE.md §9). Chạy với `KHONG_TRINH_DUYET=1` (đúng điều kiện GitHub) → ĐẠT.
- (Không nhầm vào việc khác) Đổi model giữa phiên: không thấy thông báo đổi model; phiên chạy hết hạn mức hai lần và được người dùng nhắc tiếp — kết quả bài thử trước / sau không khác.
- Stop hook của môi trường chỉ đòi commit + push (đã làm, không đụng `git config` / `amend` / `rebase`).

## Gắn thêm: nhật ký soát độc lập (`/ra-soat`, 3 vòng sửa)
- Vòng 1 — KHÔNG ĐẠT: (1) `CaiApp.jsx` chốt `duongAppStore` chưa có ca riêng (K3); (2) `trang_thai.md` thiếu bằng chứng cuối; (3) thiếu ảnh /cai-app máy tính; (4) nút `.cai-nut` / `.cai-x` < 44 px; (5) `.cai-bang` cắt bóng; (6) biểu tượng bước 4 lệch mẫu; (7) `TaiKhoan.jsx` sửa nhầm khoảng trắng dòng cũ; (8) `Chrome` / `Safari` chữ cứng. → Đã sửa cả 8 (ca + đột biến BV-CAI-APP-BO-CHOT-LINK, BV-DAI-NUT-X-NHO-HON-44).
- Vòng 2 — KHÔNG ĐẠT: (1) khách iPhone MỚI: link tới sau lần vẽ đầu nhưng cờ `daMo` nuốt việc chuyển (K3 xanh giả + K5); (2) chữ nút "Đã hiểu" / "Sao chép" canh trái, mẫu canh giữa; (3) × canh trái. → Đã sửa (hai cờ riêng `daMo` / `daDi`; `text-align:center`); ca + đột biến VS-CAI-APP-CO-CHUNG-MOT-CO, BV-NUT-HIEU-CANH-TRAI.
- Vòng 3 — KHÔNG ĐẠT: ở Chế độ sửa (/admin, iPhone + link) `/cai-app` và `chamVao()` tự chuyển sang App Store. → Đã sửa (`!dangSua()` ở cả hai chỗ); ca "Chế độ sửa" + đột biến BV-CAI-APP-BO-KIEM-CHE-DO-SUA, BV-CHAM-VAO-BO-KIEM-CHE-DO-SUA. Báo cáo vòng 3 kết luận 12/12 nghiệm thu có bằng chứng; phần còn lại ghi ở Phát hiện. Hết 3 vòng sửa theo `so_vong_sua_toi_da` — mã cuối chưa được người soát thứ tư đọc lại (chỉ qua bài thử + 23 đột biến + `--day-du` + cổng).

## BÁO CÁO 7 MỤC
**1. VIỆC** — KH-CAI-1 "Đưa App ra màn hình chính" (phiếu bản 2, chủ quán đổi ý 14:51): Android một nút hiện hộp cài; iPhone có link App Store → mở thẳng App Store, chưa có link → bảng 5 bước (hình CSS); Zalo / Facebook → hướng dẫn mở bằng trình duyệt thật + nút sao chép link; dải mời ở Trang chủ (ẩn 30 ngày); dòng "Cài App" luôn có trong Tài khoản; trang `/cai-app` cho 2 mã QR; manifest `"id": "/"`. Không ép cài.

**2. ĐÃ SỬA** (so mốc `57bee30^`, 15 tệp mã + bài thử, ngoài `viec/KH-CAI-1/`):
`src/caiApp.js` (mới) · `src/components/{BangCaiApp,DaiCaiApp,DongCaiApp}.jsx` (mới) · `src/pages/CaiApp.jsx` (mới) · `src/giaoDien/cai_app.css` (mới) · `src/noiDung/nd/caiApp.js` (mới, danh mục `Cài App`) · gắn một dòng: `src/main.jsx` `src/pages/TrangChu.jsx` `src/pages/TaiKhoan.jsx` `src/App.jsx` `src/duongDan.js` `src/noiDung/nd/index.js` · `public/manifest.webmanifest` · `cong_cu/thu_KHCAI1.js` (mới).

**3. BÀI THỬ** — `cong_cu/thu_KHCAI1.js`: ĐỎ trên gốc (4 đạt · 34 hỏng thuần; 8 đạt · 49 hỏng đủ), XANH sau vá: **51 đạt · 0 hỏng** khi `KHONG_TRINH_DUYET=1` (đúng số `SỐ CA` trong `bang_chung_do.txt`), **120 đạt · 0 hỏng** đủ trình duyệt. `npm test` 80 đạt · 0 hỏng (trước vòng 3) · `--day-du` ở mã cuối 83 đạt · 0 hỏng · cổng `node tu_chay/cong.js chay . 57bee30^ HEAD viec/KH-CAI-1` (với `KHONG_TRINH_DUYET=1`): ✓ CỔNG CHẠY ĐẠT (kèm cảnh báo A16 "45 ca trên gốc ≠ 51": bài thử thêm ca sau khi ghi bằng chứng đỏ — chỉ là cảnh báo).
Bảng "chỗ vá → đột biến" (`viec/KH-CAI-1/dot_bien_tay.js`, 23/23 bị bắt):
| Chỗ vá | Đột biến |
|---|---|
| nghe sự kiện sớm (`main.jsx`) | VS-NGHE-MUON-SAU-KHI-DUNG · VS-NGHE-MUON-TRONG-TRINH-DUYET |
| `preventDefault` giữ sự kiện (`caiApp.js`) | BV-BO-PREVENT-DEFAULT |
| thứ tự Zalo trước Android | VS-ZALO-XET-SAU-ANDROID |
| ẩn 30 ngày, lưu mốc giờ | VS-30-THANH-3-NGAY · VS-GHI-AN-KHONG-LUU-MOC-GIO |
| link chỉ nhận `https://apps.apple.com/` | VS-NHAN-LINK-KHONG-PHAI-APPLE · BV-CAI-APP-BO-CHOT-LINK |
| manifest `id` | BV-BO-ID-MANIFEST |
| `/cai-app` quyết theo `loaiMay`, không theo `?may` | VS-CAI-APP-QUYET-THEO-MAY |
| sự kiện dùng một lần | VS-HOP-DUNG-HAI-LAN |
| dải ẩn khi đã cài; dòng Tài khoản không bấm khi đã cài; bảng không đóng theo dải; × ẩn dải | VS-HIEN-DAI-KHI-DA-CAI · BV-DONG-DA-CAI-BAM-DUOC · VS-BANG-DONG-THEO-DAI · BV-X-KHONG-AN-DAI |
| có link → đi thẳng, không bảng | VS-CO-LINK-VAN-MO-BANG-5-BUOC · VS-CAI-APP-IOS-CO-LINK-KHONG-CHUYEN |
| Android có hộp mở cả bảng khi hết sự kiện | VS-ANDROID-HOP-MO-CA-BANG |
| link tới muộn vẫn chuyển (hai cờ riêng) | VS-CAI-APP-CO-CHUNG-MOT-CO |
| Chế độ sửa không rời /admin | BV-CAI-APP-BO-KIEM-CHE-DO-SUA · BV-CHAM-VAO-BO-KIEM-CHE-DO-SUA |
| canh giữa chữ nút; nút ≥ 44 px | BV-NUT-HIEU-CANH-TRAI · BV-DAI-NUT-X-NHO-HON-44 |

Nghiệm thu (đếm từng mục, bằng chứng = ca trong `thu_KHCAI1.js` + ảnh `so_anh/`):
- A1 `loaiMay` ≥ 14 UA thật + bắt sự kiện sớm + `moHopCai` 3 kết quả — đủ · A2 dải ẩn 30 ngày (29 ngày 23 giờ ẩn / 30 ngày hiện), × , "Đã cài ✓", bảng không đóng theo — đủ · A3 link App Store (có link đi thẳng ở dải / Tài khoản / Chrome iPhone; sai dạng → bảng) — đủ · A4 bảng Zalo / Facebook (chip, 3 bước, sao chép, clipboard lỗi) — đủ · A5 dòng Tài khoản trước "Mật khẩu & mã PIN", "Đã cài App ✓", ẩn ở `khong` — đủ · A6 manifest `"id": "/"` — đủ · A7 danh mục `kiemDanhMuc`, khoá dùng ⇄ khai, `hien.cai.*`, K10 = 0, mục "Gắn manNhom khi gộp" — đủ · A8 K5: máy tính / khung App iPhone / đã cài → không dải, không hộp tự bật — đủ · A9 trang `/cai-app` (8 trạng thái, `?may` không quyết định, tiêu đề tab, `DS_MAN`) — đủ · K1 (a)–(g) có ca · K2 23 đột biến (≥ 5, đủ 8 loại phiếu liệt kê) · K3 ảnh 360 / 390 / 430 (`so_anh/`, kể cả /cai-app Android trước / sau và máy tính), `bang_chung_do.txt`, `doi_chieu_demo.md`, báo cáo này.

**4. ĐÃ RÀ K4** — dải ở Trang chủ đã / chưa đăng nhập (một chỗ `DauChung`, `TrangChu.jsx`); dòng Tài khoản (một chỗ); `/cai-app` (một trang); `dungCaiApp` 3 nơi dùng (state bảng riêng, không đụng nhau); `moHopCai` 2 chỗ gọi; `duongAppStore` 2 chỗ dùng (đều có ca); `tqd_cai_an` 1 chỗ đọc + 1 chỗ ghi; `location.href` / `replace(link)` chỉ nhận link đã qua `duongAppStore` và đều chặn ở Chế độ sửa. Luồng hợp lệ không bị chặn (K5): khách bấm × vẫn cài được ở Tài khoản; không cài vẫn dùng đủ App; iPad Safari (UA Mac + cảm ứng) vẫn nhận; Android đã cài mở từ biểu tượng → `da-cai`.

**5. CHƯA KIỂM** — máy thật: hộp cài Android của Chrome và thời điểm Chrome bắn `beforeinstallprompt` (~30 giây), mở `apps.apple.com` từ Safari / Chrome iPhone, hành vi trong Zalo / Facebook thật, WKWebView của App iPhone thật (`iphone.js` chưa gộp vào main), Chế độ sửa /admin thật (chỉ giả bằng vé trong sessionStorage), Samsung Internet. Mã cuối (sau vòng 3) chưa được người soát thứ tư đọc. Ảnh chụp thiếu `/anh/*` (công cụ chụp không phục vụ ảnh) nên biểu tượng App hiện khung vỡ — bản thật có `public/anh/bieu-tuong-192.png`. Hoàn thiện `npm test` đầy đủ chạy ở mã trước vòng 3; ở mã cuối chạy `--day-du` (cũng chạy toàn bộ `thu_*.js`) + cổng.
Thao tác chủ quán thử tay trên điện thoại (1–3 thao tác): (1) Android Chrome mở `tuquyduong.com` → bấm "Cài App" ở dải → hộp cài hiện, bấm Cài → biểu tượng ra màn hình chính; (2) iPhone Safari mở cùng trang → bấm "Cài App": chưa điền `cai.appStore` thì hiện bảng 5 bước, điền link App Store thì mở thẳng App Store; (3) mở link trong Zalo → bấm "Cài App" → bảng "Mở bằng trình duyệt" → "Sao chép đường link". Quét thử mã QR vào `tuquyduong.com/cai-app`.

**6. GIT** — nhánh `viec/KH-CAI-1`, mốc `PHIEU: KH-CAI-1` = `57bee30`; mỗi tệp một commit, không `amend` / `rebase` / `config`; push `git push -u origin viec/KH-CAI-1`. Chỉ sửa tệp trong Phạm vi (xem `git diff --name-only 57bee30^ HEAD`). Không tạo PR, không merge. `HEAD ĐÃ KIỂM` ghi ở dòng cuối.

**7. BÀI HỌC** — xem mục `## Bài học` bên dưới.

## Bài học
Sự cố gom được: (a) hai chỗ giao diện lệch mẫu soát bắt (nút < 44 px, canh lề chữ do `button{text-align:inherit}`, biểu tượng bước 4) — vòng 1–2; (b) hai lỗi logic soát bắt mà bài thử xanh giả: cờ `daMo` nuốt việc chuyển link khi link tới muộn (vòng 2), tự chuyển trang ở Chế độ sửa (vòng 3); (c) guard chặn lệnh: B-CD-VITRI, B-CHUONGTRINH, B-TENCHU, B-PHANTICH, B-BIMAT-CHU (đã đọc lý do, làm theo); (d) đột biến lệch chỗ vá hai lần sau khi sửa mã.
- **KHOÁ** (đã làm, trong Phạm vi): ca "link tới MUỘN", ca "Chế độ sửa không rời trang", ca canh giữa / 44 px, và 7 đột biến mới trong `dot_bien_tay.js` — mỗi cái có ca đỏ trước. Đề xuất ngoài Phạm vi: `kiem_tra_truoc_khi_giao.js` thêm phép kiểm "mọi `location.href/replace/assign(` trong `src/` nhận chuỗi từ `nd()` phải đi qua hàm chuẩn hoá" (grep; ca đỏ: `const link = nd('cai.appStore'); location.replace(link)`).
- **NGUYÊN TẮC** (đề xuất `KHUON_LOI.md` K4 mới — ngoài Phạm vi): "Việc có tự chuyển trang (`location.*` trong effect) hoặc bật hộp hệ thống phải kiểm bốn kiểu vào trang: khách mới (nội dung tới muộn), khách đã có bản cache, chủ quán ở Chế độ sửa (`dangSua()`), máy không hỗ trợ. Cờ chống lặp 'một lần' dùng chung cho hai việc sẽ nuốt việc thứ hai." Đã gây: KH-CAI-1 vòng 2–3. Dấu hiệu: ca thử chỉ gieo dữ liệu qua localStorage. Chặn: liệt kê bốn kiểu vào kế hoạch ca thử.
- **BỎ**: các lệnh bị guard chặn (chỉ do cách viết lệnh, đã đổi dạng); quá giờ cổng khi chạy trình duyệt ở máy này (chạy với `KHONG_TRINH_DUYET=1` như GitHub).
- Dọn: không có lời dặn trong `KHUON_LOI.md` / `CLAUDE.md` đã có phép kiểm làm thay. `KHUON_LOI.md` không đổi.

HEAD ĐÃ KIỂM: 4e581df
