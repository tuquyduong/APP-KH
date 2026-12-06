# KH-TB-WEB — trạng thái

## Bước 1 — đối chiếu bản chụp (07.12.2026)
- Nhánh: `viec/KH-TB-WEB` (máy chạy nền trong thư mục riêng `/home/claude/may/KH-TB-WEB/app-kh`, clone mới).
- `git status --short`: sạch. `git fetch origin viec/KH-TB-WEB` → HEAD `3a8b1c3`, FETCH_HEAD `3a8b1c3` (bằng nhau → tiếp, không kéo).
- `git log --oneline -3`:
  - `3a8b1c3 KH-TB-WEB: chat App KH ghep main moi (sau KH-IOS-WEB-2, KH-NHU-CAU-2) truoc khi may chay`
  - `ac6cc29 gop-17: KH-IOS-WEB-2 ban 2 (dong y chinh sach that v39, xoa TK tam dong), duyet Q2, so quyet dinh, TIEN-DO`
  - `b4c0f0b Merge remote-tracking branch 'origin/viec/KH-IOS-WEB-2' into gop-17`
- Có commit `PHIEU: KH-TB-WEB` (`bf1281e`) và `PHIEU: KH-TB-WEB bo sung` (`6a1ea0b`). Mốc cho cổng / diff soát: `origin/main` (chat dặn — nhánh đã ghép main).
- 07.12 ~02:20 máy chủ phiên khởi động lại giữa lúc chạy `--day-du` lần 1 (đã qua tới `thu_KHUI5e.js`, chỉ `thu_KHMK1.js` hỏng 1 ca — chạy riêng lại thì xanh, máy bận vì đang chụp so ảnh song song). Chat dặn: push ngay (`120c6a0`), chạy lại bộ kiểm.

## Bước 2–3 — đọc + kế hoạch
- Đọc: phiếu (cả mục bổ sung 06.12 22:16), `CLAUDE.md`, `LUAT_XAY_APP.md`, `KHUON_LOI.md`, `CHECKLIST_CODE.md`, hợp đồng v38 (`thiet_ke/HOP_DONG_API_KH.md` dòng 65–67 + "Ghi chú v38", khối máy đọc dòng 659–661),
  `src/api.js`, `public/sw.js`, `src/dangKySW.js`, `src/App.jsx` (`dangXuat`, `deSauDongY`, `donPhien`), `src/pages/TaiKhoan.jsx`, `src/pages/TheoDoiDon.jsx`, `src/duongDan.js` (tuyến `theodoi` `/don/:ma` dòng 23),
  `src/iphone.js` (`trongAppIphone`), `src/luuMay.js`, demo PATCH28 (thông báo: dòng 1449–1461 CSS, 2241, 2510–2516, 4081–4137).
- Kế hoạch: `ke_hoach.md`. Máy nền KHÔNG có công cụ khởi chạy agent phụ → tự soát 4 câu (ghi ở cuối `ke_hoach.md`).

## Bước 4–6 — bài thử, sửa, kiểm
- Bài mới `cong_cu/thu_KHTBWEB.js`: trên gốc `3a8b1c3` → **2 đạt · 53 hỏng** (`bang_chung_do.txt`). Sau vá: KHONG_TRINH_DUYET=1 → 54 đạt · 0 hỏng.
- Bài cũ sửa: `cong_cu/thu_KHTOPPING1.js` — chỉ đổi `SW_BAM` (`3a71e43447837300` → `66a82c64847ff7a5`) vì `public/sw.js` đổi có chủ ý (phiếu Quyết định 4 dặn). Trên gốc với băm mới: 40 đạt · 1 hỏng (C6); sau vá 41 · 0.
- Đột biến tay `dot_bien_tay.js` (việc chỉ đổi `src/` + `public/sw.js`, không có server/ client/src/ → không `dot_bien.py`, như KH-GOOGLE-1):

| Chỗ vá | Đột biến (bị bắt) |
|---|---|
| Không tự hỏi quyền lúc mở (`guiLaiKhiMo`) | `VS-TU-HOI-QUYEN-KHI-MO` |
| DELETE máy khi Đăng xuất (`huyKhiDangXuat`, `App.jsx` dangXuat) | `BV-KHONG-DELETE-KHI-DANG-XUAT` |
| Khung App iPhone: 0 lời gọi /thiet-bi | `VS-GOI-THIET-BI-TRONG-IPHONE` |
| sw.js chạm tin → `/don/<ma_don>` | `VS-NOTIFICATIONCLICK-SAI-DUONG` |
| 404 → ẩn, không báo lỗi | `VS-404-HIEN-LOI` |
| Thẻ mời chỉ khi chưa bật (A8) | `VS-THE-MOI-KHI-DA-BAT` |
| Hỏi quyền chỉ khi bấm (A8) | `VS-HOI-QUYEN-NGAY-KHI-THE-HIEN` (trình duyệt) |
| Thân POST đủ `subscription.keys` | `VS-THIEU-KEYS-SUBSCRIPTION` |
| Khách khác trên cùng máy → không tự bật | `VS-KHACH-KHAC-TU-BAT` |
| "Để sau" nhớ lần / lúc; tối đa 3 lần | `BV-DE-SAU-KHONG-NHO`, `VS-KHONG-GIOI-HAN-3-LAN`, `VS-THE-MOI-KHONG-AN-SAU-DE-SAU` (trình duyệt) |
| requestPermission là lời gọi ĐẦU (còn trong cú chạm) | `VS-HOI-QUYEN-SAU-AWAIT` |
| sw.js JSON hỏng không ném | `BV-JSON-HONG-NEM-LOI` |
| Không mời ở đơn giao | `VS-MOI-CA-DON-GIAO` |
| Công tắc tắt được / ẩn khi quán tắt | `BV-CONG-TAC-KHONG-TAT`, `VS-CONG-TAC-HIEN-KHI-QUAN-TAT` (trình duyệt) |

  Chạy không trình duyệt: ĐỐI CHỨNG XANH (54 · 0) + 13/13 BẮT ĐƯỢC.
  Chạy kèm `--trinh-duyet`: ĐỐI CHỨNG XANH (135 · 0) + 17/17 BẮT ĐƯỢC ("TẤT CẢ ĐỘT BIẾN BỊ BẮT").
- So ảnh demo ↔ App: `doi_chieu_demo.md` + `so_anh/` (cặp ảnh + ảnh tô chỗ lệch 360 / 390 / 430, ảnh toàn màn).

## Câu hỏi (giấy tờ — KHÔNG chặn việc; máy đã làm tiếp, chat duyệt khi gộp)
- **Q1 (Phạm vi, A6 của cổng):** `src/pages/TheoDoiDon.jsx` có trong mục bổ sung "Phạm vi thêm" của phiếu nhưng chưa nằm trong danh sách `## Phạm vi` → cổng `tinh` báo
  `✗ [A6] file src/pages/TheoDoiDon.jsx không có trong Phạm vi của phiếu`. Xin chat thêm dòng `- src/pages/TheoDoiDon.jsx` vào `## Phạm vi` (máy không sửa phiếu).
- **Q2 (Bài thử cũ sửa):** `cong_cu/thu_KHTOPPING1.js` — đổi `SW_BAM` theo `public/sw.js` mới (phiếu Quyết định 4 dặn). Bài ĐỎ trên gốc với băm mới (40 · 1, ca C6) nên không phải
  "cũ sửa mà xanh trên gốc"; vẫn xin ghi vào `## Bài thử cũ sửa` của phiếu cho đủ giấy tờ.
- **Q3 (khác demo):** dòng Tài khoản dùng công tắc thay `›` + màn riêng; thẻ mời có thêm "Để sau" và hai nút dưới câu; KHÔNG dựng bảng xin phép `softAsk` (bấm "Bật thông báo" hỏi quyền
  ngay — bớt một chạm). Đều theo phiếu (Quyết định 3 + bổ sung 06.12), không thuộc (a)–(e) của CLAUDE.md §5 → xin chat / chủ quán duyệt. Chi tiết: `doi_chieu_demo.md`.
- **Q4 (badge):** phiếu ghi `showNotification(…, { icon, badge, … })`. Android tô badge thành MỘT màu theo độ trong suốt → biểu tượng App hiện có (ảnh đặc, không nền trong)
  sẽ thành ô vuông trắng. Máy BỎ `badge` (Chrome tự dùng biểu tượng mặc định). Cần ảnh badge đơn sắc nền trong (vd 96×96) thì chủ quán / chat thêm vào `public/anh/` rồi gắn một dòng.

## Phát hiện (ngoài phạm vi — không sửa)
- **KH-IOS-WEB-3 (chuyển dữ liệu bằng tệp, chưa gộp):** khoá mới `kh_thong_bao` nằm trong `KHOA_DU_LIEU` của `src/luuMay.js` nhưng gắn với MÁY (id máy POS cấp). Khi làm tệp xuất / nhập
  phải BỎ khoá này — nhập sang máy khác thì Đăng xuất ở máy mới sẽ DELETE nhầm máy cũ.
- **`src/api.js` `goiThat`:** 401 xoá token đang có (`xoaToken()`) dù lời gọi mang token CŨ. Nếu khách Đăng xuất rồi đăng nhập lại cực nhanh trong lúc DELETE /thiet-bi (mang token cũ,
  đã hết hạn) trả 401 → token MỚI bị xoá. Hiếm (DELETE lúc Đăng xuất thường mang token còn hạn → 200). Gốc ở đường chung của mọi cửa (đổi gia hạn token cũng dính) — đề xuất việc sau:
  chỉ xoá khi `token === docToken()`.
- Đơn QUẦY (POS không gửi tin) nếu mở bằng Theo dõi đơn ở trạng thái `da_tra` / `dang_lam` vẫn có thể thấy thẻ mời: `docDon` (`src/datDon.js`, ngoài phạm vi) chưa đọc `kenh`.
  Lịch sử đơn chỉ mở Theo dõi khi `moTheoDoi(tien_trinh)`; đơn quầy hiếm ở hai trạng thái đó. Muốn chặn hẳn: `docDon` đọc `kenh` + điều kiện `kenh === 'app'`.

## Soát độc lập
Máy nền KHÔNG có công cụ khởi chạy agent phụ (`/ra-soat` bước 2) → **chưa có soát độc lập**; chat App KH soát khi gộp. Máy tự rà theo 8 khuôn:
1. K3: bài mới đỏ trên gốc (2 · 53); ca kiểm sự VẮNG mặt mẫu nguy hiểm (0 lần hỏi quyền, 0 lời gọi trong khung iPhone, không thẻ ở đơn giao / đã bật) + 17 đột biến đều bị bắt.
2. K4: chỗ thoát phiên — `dangXuat` (gỡ máy), `xoaXongTK` (qua `dangXuat`), `deSauDongY` + 401 `donPhien` (GIỮ máy — như dữ liệu trên máy §8; ca K5 tĩnh canh `deSauDongY`).
   `requestPermission` chỉ ở `src/thongBaoDay.js` (ca A6 quét toàn `src/`). Màn đơn: chỉ `TheoDoiDon.jsx` (Chi tiết đơn `don` là đơn đã xong — không mời).
3. K5: quyền granted sẵn → bật được không subscribe lại; quán đổi khoá → gỡ cũ đăng ký lại; lỗi 500 → báo, bấm lại được; tắt rồi bật lại; Chế độ sửa /admin → không làm gì (POST bị chặn 423 vốn có).
4. K1: mọi khẳng định trong báo cáo dẫn tệp / ca thử.
5. Đường tiền: không đụng.
6. dist/: không commit; `--day-du` dựng thử.
7. Nghiệm thu: đếm ở báo cáo 7 mục (A1–A8 đủ).
8. Đơn giản: một tệp luật (`thongBaoDay.js`), một tệp giao diện, ba dòng api, hai bộ nghe sw.js (+ một message). Vượt ngân sách (~380 dòng app so với ~200): danh mục 27 dòng + huy hiệu demo 18 dòng
   + phần phiếu bổ sung (thẻ mời, đếm "Để sau") + xử lý khách khác trên cùng máy / quán đổi khoá / 404–400 không hỏi lại.

## Kiểm (lần 2, sau khởi động lại)
- `NODE_PATH=$(npm root -g) node kiem_tra_truoc_khi_giao.js --day-du` ở HEAD `120c6a0`: **112 đạt · 0 hỏng** (K1, K9, K10 xanh; vite build + dist + K2d xanh).
  `thu_KHTBWEB.js` 135 · 0 (Chromium), `thu_KHTOPPING1.js` 158 · 0, `thu_KHMK1.js` 208 · 0 (lần 1 hỏng 1 ca lúc máy bận chụp so ảnh song song — lần này xanh).
- Phần trình duyệt của `thu_KHTBWEB.js` chạy thật ở máy: 135 đạt · 0 hỏng (A1–A8 trong Chromium, 360 / 390 / 430).
