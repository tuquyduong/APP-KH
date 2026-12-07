# KH-TB-WEB — kế hoạch

Việc thường (không đụng tiền), KHÔNG chờ duyệt kế hoạch (phiếu, chủ quán 05.12). Hợp đồng: `thiet_ke/HOP_DONG_API_KH.md` dòng 65–67 + "Ghi chú v38".

## Phần 1 — ba cửa ở `src/api.js`
- A (chọn): 3 dòng `layKhoaWeb` / `dangKyThietBi` / `xoaThietBi`, cả ba bọc `ngam` (thẻ phụ — khách không đợi, không vòng chờ). ~4 dòng.
- B: thêm cờ "bỏ qua 401" vào `goi` cho DELETE lúc đăng xuất — đổi đường chung của mọi cửa, rủi ro cao hơn lợi → bỏ (ghi Phát hiện).

## Phần 2 — logic một tệp `src/thongBaoDay.js` (không React, bài thử nạp thẳng trong node)
- `hoTroDay(w)` (serviceWorker + PushManager + Notification) · `quyenThongBao(w)` · `docLuu/ghiLuu` (khoá `kh_thong_bao` = `{ id, bat, lan, luc }`) ·
  `layKhoa()` (nhớ trong trang: 2xx / 404 / 400 → nhớ; mạng, 5xx, 401 → lần sau hỏi lại) · `tenMay(ua)` (≤ 40) · `khoaThanhMang(b64url)` ·
  `batNhan(khoa)` (requestPermission là lệnh ĐẦU, đồng bộ trong cú chạm → subscribe → POST `cho_phep true`) · `tatNhan()` (POST `cho_phep false`) ·
  `guiLaiKhiMo()` (đã đăng nhập + biết khách + quyền granted + có subscription → POST lại MỘT lần; máy không có bản ghi của khách đang đăng nhập
  — khách khác vừa đăng nhập, luuMay đã xoá — thì POST `don_san_sang: false`: POS chuyển máy sang khách mới nhưng KHÔNG tự bật tin cho người chưa chọn,
  khách cũ hết nhận tin trên máy này) · `huyKhiDangXuat()` (DELETE `id` — gọi TRƯỚC `xoaToken` để còn token, lỗi bỏ qua — + `unsubscribe`) ·
  `nenMoi(...)` (thẻ mời hiện không: hỗ trợ, quán bật, quyền 'default', chưa nhận, < 3 lần "Để sau", ≥ 7 ngày từ lần "Để sau" cuối — giờ POS `bayGio()`) ·
  `guiChuTin()` (đưa chữ tin mặc định — mục danh mục — cho sw.js).
- Trong khung App iPhone (`trongAppIphone()`): mọi hàm trả ngay, 0 lời gọi `/thiet-bi`.
- B: chia 2 tệp (logic + hook) → nhiều tệp hơn, không lợi gì; hook React đặt trong tệp giao diện.
- Ước lượng ~120 dòng (ngân sách ~100 — vượt vì phần "khách khác trên cùng máy" + đếm "Để sau", cả hai phiếu đòi).

## Phần 3 — giao diện `src/components/ThongBaoDon.jsx` (~70 dòng)
- `DongThongBao` (Tài khoản, nhóm "Cài đặt"): khuôn `.notif-row` + `.switch` của demo (màn "Thông báo & âm thanh", demo dòng 4120) — dòng lợi ích /
  câu quyền bị chặn (`.notif-row.dim`, demo dòng 1457) / dòng "Thêm App ra màn hình chính" (không PushManager, không công tắc).
- `TheMoiThongBao` (Theo dõi đơn, đơn nhận tại quán `da_tra` / `dang_lam`): khuôn `.nt-state` + chuông + `small` + `.hq-btns` (`.hq-b` "Bật thông báo",
  `.hq-b.ghost` "Để sau") — đúng khối "Thông báo đang tắt … Bật" của demo (dòng 4119). `da_tra` (vừa đặt, chờ làm) → câu dài; `dang_lam` (mở lại) → câu ngắn.
  Bật xong → `.nt-state.on` "Đã bật…".
- Chuông: chép `<symbol id="i-bell">` của demo vào `ICO_NHUNG` (`BieuTuong.jsx`) — index.html bị cấm sửa.
- CSS: `.notif-row.dim .switch` (demo 1457) + `.hq-b.ghost` (demo 914 — hiện chỉ có ở demo_tracnghiem.css) vào MỘT tệp mới `src/giaoDien/thong_bao.css`, nạp trong component.

## Phần 4 — `public/sw.js` (~30 dòng)
- `push`: đọc JSON `{ tieu_de, noi_dung, loai, ma_don }` → `showNotification(tieu_de, { body, icon, tag: ma_don, data: { ma_don } })`; hỏng / thiếu → tin mặc định
  (chữ trang gửi qua message `chuTin`, cất trong kho đệm `tqd-v2` ở khoá `/__tb_chu`; chưa có → chữ dự phòng trong sw.js) không `ma_don`.
- `notificationclick`: đóng tin → cửa sổ App đang mở (cùng miền) thì focus + `navigate('/don/<ma>')`, không có / navigate lỗi → `openWindow`. `ma_don` chỉ nhận
  `[A-Za-z0-9_-]{1,64}`, khác → `/trangchu`.
- Luật đệm cũ giữ nguyên; `SW_BAM` của `cong_cu/thu_KHTOPPING1.js` cập nhật.

## Phần 5 — nối dây
- `App.jsx`: `useEffect` `dangNhap && daBiet` → `guiLaiKhiMo()`; `dangXuat` gọi `huyKhiDangXuat()` đầu tiên.
- `TaiKhoan.jsx`: `<DongThongBao />` sau `<DongCaiApp />`. `TheoDoiDon.jsx`: `<TheMoiThongBao />` sau dòng `td.giuApp` (cùng điều kiện đơn nhận tại quán).
- `luuMay.js`: `KHOA_THONG_BAO = 'kh_thong_bao'` vào `KHOA_DU_LIEU` (xoá khi Đăng xuất / khách khác).
- Danh mục: tệp mới `src/noiDung/nd/thongBao.js` (nhóm "Thông báo đơn sẵn sàng") + `index.js`; `manNhom.js`: nhóm vào tuyến `taikhoan`, `theodoi`.
- `canTuPos.js`: 3 mục THONG-BAO-1 `co: true` (POST / DELETE `truong: []`); `KiemKhop.jsx`: `'GET /thiet-bi/khoa-web': layKhoaWeb`.

## Ca thử ↔ nghiệm thu (`cong_cu/thu_KHTBWEB.js`)
| Nghiệm thu | Ca |
|---|---|
| A1 | node: `layKhoa` 404 / `khoa_cong_khai: null` → '' và chỉ 1 lời gọi; 400 → '' không hỏi lại; 500 → hỏi lại lần sau. Chromium: POS 404 → Tài khoản không có dòng, không chữ lỗi, đúng 1 GET |
| A2 | Chromium (PushManager + quyền giả): bật → đúng 1 POST, `loai webpush`, `subscription.endpoint` + `keys.p256dh/auth`, `cho_phep.don_san_sang true`, `ten_may` ≤ 40; node: `tenMay` |
| A3 | tắt → POST `false`; tải lại → POST lại 1 lần; Đăng xuất → DELETE `/thiet-bi/<id>` + `kh_thong_bao` bị xoá + unsubscribe |
| A4 | vm: push đúng → showNotification tiêu đề / body / `data.ma_don` / `tag`; chạm → `openWindow('/don/TQD42')` hoặc navigate cửa sổ có sẵn; JSON hỏng → tin mặc định; `ma_don` lạ → `/trangchu` |
| A5 | Chromium `window.Capacitor` giả (ios) → không dòng, 0 lời gọi `/thiet-bi` (Tài khoản + Theo dõi đơn + mở App); không PushManager → dòng "Thêm App…" |
| A6 | đếm `requestPermission` = 0 sau khi mở Trang chủ / Tài khoản / Theo dõi đơn chưa chạm |
| A7 | node: danh mục `tb.*` đủ loại, `kiemDanhMuc` sạch, nhóm gắn ở `taikhoan` + `theodoi`; Chromium: phần tử có `data-nd` |
| A8 | Chromium: thẻ mời hiện ở đơn nhận tại quán đã trả; KHÔNG ở đơn giao / đã bật / không hỗ trợ / App iPhone; "Để sau" → ẩn + 7 ngày không hiện (đồng hồ giả) + quá 3 lần thôi; node: `nenMoi` bảng ca |
| K5 | đường hợp lệ không bị chặn: quyền granted sẵn + chưa nhận → công tắc bật được; tắt rồi bật lại được; đơn chờ trả (`cho_tra`) KHÔNG mời (khách đang trả tiền) |

Đường song song cần canh: `deSauDongY` (thoát phiên như hết phiên — KHÔNG DELETE), `xoaXongTK` (đi qua `dangXuat` — DELETE, lỗi bỏ qua), 401 giữa phiên (giữ máy),
Chế độ sửa /admin (POST bị chặn 423 → công tắc không làm gì, không hỏi quyền).

Soát kế hoạch bằng agent phụ: máy nền này KHÔNG có công cụ khởi chạy agent phụ → tự soát 4 câu: (1) phạm vi — mọi tệp trong `## Phạm vi`
(`src/giaoDien/thong_bao.css` khớp `src/giaoDien/*.css`; `src/components/BieuTuong.jsx` khớp `src/components/*.jsx`); (2) ngắn hơn — đã chọn A mọi phần;
(3) mọi nghiệm thu có ca (bảng trên); (4) đường song song — liệt kê trên.
