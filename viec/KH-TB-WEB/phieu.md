# KH-TB-WEB — Thông báo "Đơn đã sẵn sàng" trên App web (Web Push: Android / máy tính / iPhone đã thêm App ra màn hình) + bật / tắt trong Tài khoản

<!-- Chat App KH soạn 06.12.2026 20:45. **Opus**, việc thường (không đụng tiền), KHÔNG chờ duyệt kế hoạch (chủ quán 05.12: chat duyệt thay).
     Nguồn: hợp đồng v38 (THONG-BAO-1) — `thiet_ke/HOP_DONG_API_KH.md` bảng cửa `/thiet-bi*` + "Ghi chú v38"; thư `TRA_LOI_POS_06122026e.md`; kế hoạch App iPhone
     (`claude/TRA_LOI_APPKH_IOS_01122026.md` mục 2: KH-TB-WEB = đăng ký máy nhận tin, công tắc từng loại tin, mở đúng màn khi chạm tin).
     Đọc CLAUDE.md §5, §7, §8, §11; `src/api.js` (chỗ DUY NHẤT gọi mạng), `public/sw.js` (KH-PWA-1, tự viết), `src/dangKySW.js`, `src/App.jsx` (`dangXuat`), `src/pages/TaiKhoan.jsx`,
     `src/duongDan.js` (tuyến `theodoi` `/don/:ma`), `src/iphone.js` + `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` (hàm 9–10 hẹn cầu nối v2 — KHÔNG gọi), `src/luuMay.js`. -->

## Quyết định (chat chốt 06.12)
1. **Chỉ Web Push trong việc này** (`loai: "webpush"`). App iPhone (APNs, hàm 9–10 cầu nối v2) để việc sau KH-TB-IOS khi kho iPhone có cầu nối v2 — trong khung App iPhone
   (`trongAppIphone()`) ẨN mục thông báo, không gọi `/thiet-bi`.
2. **Ba cửa ở `src/api.js`:** `layKhoaWeb()` (GET /thiet-bi/khoa-web), `dangKyThietBi(than)` (POST /thiet-bi), `xoaThietBi(id)` (DELETE /thiet-bi/:id). 404 `KHONG_TIM_THAY` hoặc
   `khoa_cong_khai: null` → coi là "quán chưa bật" → ẩn mục, không báo lỗi. 400 → ẩn, không thử lại trong phiên.
3. **Một tệp logic** (vd `src/thongBaoDay.js`): hỗ trợ khi có `serviceWorker` + `PushManager` + `Notification`; trạng thái `{ hoTro, quanBat, quyen, dangNhan }`.
   - **Không tự hỏi quyền lúc mở App.** Tài khoản có mục "Thông báo đơn sẵn sàng" (công tắc). Bật → `Notification.requestPermission()` (từ cú chạm) → `pushManager.subscribe({ userVisibleOnly: true,
     applicationServerKey: khoa })` → `POST /thiet-bi { loai: "webpush", subscription: sub.toJSON(), ten_may (≤ 40, vd "Chrome · Android"), cho_phep: { don_san_sang: true } }` → lưu `id`.
   - Tắt → `POST /thiet-bi` cùng subscription với `cho_phep: { don_san_sang: false }` (giữ máy, không nhận tin). Quyền bị từ chối → câu hướng dẫn mở cài đặt trình duyệt, công tắc tắt.
   - **Mỗi lần mở App khi đã đăng nhập** và đã có subscription (quyền "granted"): gửi lại `POST /thiet-bi` (theo hợp đồng) — không hỏi gì.
   - **Đăng xuất** → `DELETE /thiet-bi/:id` (lỗi mạng bỏ qua) + `sub.unsubscribe()`; xoá khoá máy của tính năng. Khách khác đăng nhập trên cùng máy → POS tự chuyển máy theo token (hợp đồng).
   - iPhone Safari CHƯA thêm App ra màn hình chính (không `PushManager`) → mục hiện một dòng "Thêm App ra màn hình chính để nhận thông báo" (chữ sửa được), không công tắc.
4. **`public/sw.js`:** nghe `push` → đọc JSON `{ tieu_de, noi_dung, loai, ma_don }` → `showNotification(tieu_de, { body: noi_dung, icon, badge, tag: ma_don, data: { ma_don } })`;
   JSON hỏng → tin mặc định không mã. `notificationclick` → đóng tin, mở / focus cửa sổ App ở `/don/<ma_don>` (tuyến `theodoi` của `duongDan.js`; không `ma_don` → `/trangchu`).
   Giữ nguyên các luật đệm hiện có (/api, /.well-known/… không đụng). Đổi `sw.js` → cập nhật `SW_BAM` trong `cong_cu/thu_KHTOPPING1.js` (ghi `## Bài thử cũ sửa`).
5. **Lưu trên máy:** `id` máy + trạng thái công tắc → khoá mới trong danh sách `src/luuMay.js` (xoá khi Đăng xuất / khách khác như §8). Không lưu endpoint / keys ngoài trình duyệt.
6. **/admin:** mọi chữ mới (tên mục, câu giải thích, câu bị từ chối, câu iPhone chưa thêm App, tiêu đề tin mặc định khi JSON hỏng) là mục danh mục, tới được ở /admin.
7. `canTuPos.js`: 3 mục THONG-BAO-1 co:true (v38) — mục POST / DELETE không khai trường (luật thu_KHKHOP1 A2); `/kiemkhop` gọi `GET /thiet-bi/khoa-web` (thêm vào GOI + CUA_GET của thu_KHKHOP1 nếu cần).

## Nghiệm thu
- A1 POS giả công tắc TẮT (404) → mục ẩn, không lỗi, không gọi thêm; `khoa_cong_khai: null` → ẩn.
- A2 Bật (Chromium, quyền giả "granted", PushManager thật hoặc giả) → đúng một `POST /thiet-bi` với `loai: webpush`, `subscription` đủ `endpoint` + `keys`, `cho_phep.don_san_sang: true`, `ten_may` ≤ 40.
- A3 Tắt → POST với `don_san_sang: false`. Mở lại App → POST lại một lần. Đăng xuất → DELETE đúng `id` + khoá máy bị xoá.
- A4 `sw.js`: sự kiện push giả → `showNotification` đúng tiêu đề / nội dung / `data.ma_don`; chạm → mở `/don/<ma_don>`; JSON hỏng → tin mặc định, không lỗi.
- A5 Trong khung App iPhone (giả `window.Capacitor`) → mục ẩn, 0 lần gọi `/thiet-bi`. Trình duyệt không PushManager → dòng hướng dẫn thêm ra màn hình chính.
- A6 Không tự hỏi quyền khi mở App (đếm `requestPermission` = 0 trước khi chạm công tắc).
- A7 Chữ mới có khoá + `data-nd`, tới được ở /admin.

## Kiểm
- K1 Bài mới `cong_cu/thu_KHTBWEB.js` (hàm thuần với navigator / PushManager / fetch giả + Chromium + chạy `sw.js` trong môi trường giả): đỏ trên gốc, xanh sau.
- K2 `dot_bien_tay.js` ≥ 5 (tự hỏi quyền lúc mở · không DELETE khi đăng xuất · gọi /thiet-bi trong khung iPhone · notificationclick mở sai đường · 404 hiện lỗi thay vì ẩn).
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay` (`KHONG_TRINH_DUYET=1`); `HEAD ĐÃ KIỂM`.
- K4 Thử tay (khi chủ quán đã dán khoá VAPID vào Render + bật công tắc ở POS): Android Chrome mở tuquyduong.com → Tài khoản → bật "Thông báo đơn sẵn sàng" → cho phép →
  đặt một đơn nhận tại quán → quầy bấm "Xong" → điện thoại hiện tin → chạm tin → mở đúng Theo dõi đơn.

## Phạm vi
- viec/KH-TB-WEB/**
- src/api.js
- src/thongBaoDay.js
- public/sw.js
- src/dangKySW.js
- src/App.jsx
- src/pages/TaiKhoan.jsx
- src/components/*.jsx
- src/luuMay.js
- src/noiDung/nd/*.js
- src/noiDung/manNhom.js
- src/kiemKhop/canTuPos.js
- src/pages/KiemKhop.jsx
- src/giaoDien/*.css
- cong_cu/thu_KHTBWEB.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Bài thử cũ sửa
(máy ghi khi sửa bài cũ)

## Ngân sách
~200 dòng app (`thongBaoDay.js` ~100, `sw.js` ~40, nối ~60) + ~300 dòng thử. **Phương án đơn giản nhất đã xét:** một tệp logic + ba hàm api + hai bộ nghe trong `sw.js`; không thư viện.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa `src/iphone.js` (không gọi hàm 9–10 cầu nối v2), `index.html`, `thiet_ke/**`, `tu_chay/**`, `kiem_tra_truoc_khi_giao.js`, `src/khungNhin.js`; không sửa kho POS / iPhone.
- Không gửi dữ liệu nào khác về POS ngoài thân `POST /thiet-bi` theo hợp đồng. Không hỏi quyền thông báo khi khách chưa chạm công tắc.
- Chỉ push `git push -u origin viec/KH-TB-WEB`. Không đụng `main`, không merge, không tạo PR.

## Bổ sung trước khi chạy (chủ quán 06.12 22:16) — mời bật thông báo KHÉO LÉO, đúng lúc khách thấy có lợi
Chủ quán: "phần bật thông báo nên lồng ghép khéo léo… để khách thấy bật lên có lợi". Giữ quyết định 3 (KHÔNG tự bật hộp hỏi của trình duyệt khi mở App). Thêm **thẻ mời nhỏ** (cùng khuôn thẻ / nút có sẵn
trong demo, không màu mới) xuất hiện ĐÚNG LÚC có lợi, bấm "Bật thông báo" mới hỏi quyền; "Để sau" thì ẩn:
1. **Ngay sau khi đặt đơn NHẬN TẠI QUÁN thành công** (màn Theo dõi đơn của đơn đó, đơn đang chờ làm): "Đồ uống làm xong, App báo ngay cho bạn — không phải đứng chờ ở quầy."
2. **Theo dõi đơn** đơn đang làm (khách mở lại): cùng thẻ, câu ngắn hơn.
3. **Tài khoản**: công tắc "Thông báo đơn sẵn sàng" như quyết định 3, kèm một dòng lợi ích.
- Chỉ hiện khi: hỗ trợ Web Push + quán bật (khoá có) + quyền chưa "granted" / chưa từ chối hẳn + chưa nhận tin. "Để sau" → không hiện lại 7 ngày; tối đa 3 lần rồi thôi (chỉ còn ở Tài khoản).
  Quyền bị từ chối → không mời nữa, Tài khoản hiện câu hướng dẫn mở lại trong cài đặt trình duyệt. Lưu đếm / ngày ở khoá máy trong `luuMay.js`.
- **KHÔNG hứa điều App web chưa làm được:** POS hiện chỉ gửi tin "đơn sẵn sàng"; nhắc lịch / Kế hoạch trên App web KHÔNG gửi được khi App đóng (chỉ App iPhone có nhắc trên máy) —
  không đưa nhắc lịch vào câu mời. Chữ câu mời là mục danh mục sửa được ở /admin để sau này thêm loại tin khác thì chủ quán sửa câu.
- Thêm nghiệm thu: A8 thẻ mời hiện sau đặt đơn nhận tại quán (không hiện với đơn giao / khi đã bật / khi trình duyệt không hỗ trợ / trong App iPhone); "Để sau" → 7 ngày không hiện; quá 3 lần → thôi;
  chưa bấm "Bật" thì `requestPermission` = 0 lần. Đột biến thêm: "thẻ mời hiện cả khi đã bật" · "hỏi quyền ngay khi thẻ hiện".
- Phạm vi thêm: `src/pages/TheoDoiDon.jsx`.
