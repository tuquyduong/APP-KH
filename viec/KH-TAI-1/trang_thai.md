# KH-TAI-1 — trạng thái

## Đối chiếu bản chụp (bước 1, 05.12.2026)
- Nhánh đang đứng: `viec/KH-TAI-1` (đúng).
- Cây sạch (không file đã theo dõi sửa dở).
- `git fetch origin viec/KH-TAI-1`: HEAD = `6be6dcf`, FETCH_HEAD = `6be6dcf` (bằng nhau, không cần kéo).
- Ba dòng `git log --oneline -3`:
  ```
  6be6dcf PHIEU: KH-TAI-1
  0e9ca21 TIEN-DO: quyet dinh 05.12 (bo canh bao trac nghiem, qua khong bat PIN, khong cam chum phong, QR thong minh) + mo KH-TAI-1 (Sonnet); phieu ban 2/3 TN-1, VI-2, QUA-1, GT-1; so v89
  1d7f211 TIEN-DO: mo lo 2 theo ban hen POS 04.12 - KH-GIAO-2, KH-VI-2b, KH-GT-1, KH-GOOGLE-1 (Sonnet), KH-QUA-1 (Opus, cho duyet ke hoach); chep thu POS vao thiet_ke/trao_doi; so v88
  ```
- Có commit `PHIEU: KH-TAI-1` (`6be6dcf`).

## Đã đọc
`viec/KH-TAI-1/phieu.md`, `CLAUDE.md`, `KHUON_LOI.md`, `LUAT_XAY_APP.md`, `TIEN_DO_APPKH.json` (mục KH-TAI-1, KH-CAI-1), `src/maBill.js`, `src/App.jsx` (dòng 6, 66–76, 99, 176–197, 294, 301).

## Câu hỏi
**1. KH-CAI-1 chưa vào nhánh này — phiếu bảo dùng lại hàm của nó, không viết lại. Làm thế nào?**

Bằng chứng (lệnh chạy được ở gốc kho, đều ra rỗng):
```bash
grep -rnE "beforeinstallprompt|trongAppIphone|appStore|caiApp|display-mode" src public index.html cong_cu
ls src/caiApp.js src/iphone.js        # đều không có
```
- `TIEN_DO_APPKH.json` ghi KH-CAI-1 `"trang_thai": "dang_mo"` (han 2026-12-06); KH-TAI-1 `phu_thuoc: ["KH-CAI-1", "KH-AASA-1"]`.
- Phiếu mục Quyết định 3, 4 cần 3 thứ mà code hiện có không có: (a) hàm hiện hộp cài Android (KH-CAI-1), (b) khoá `cai.appStore` ở /admin (KH-CAI-1), (c) `trongAppIphone()` (`src/iphone.js` — "nếu có"); và nhận biết "PWA đã cài" (mục 2).
- Phiếu dặn: "nếu CAI-1 chưa có trên nhánh thì máy dùng lại đúng hàm cài của CAI-1 sau khi gộp, không viết lại" và "chat gộp main vào nhánh khi CAI-1 vào". Hook của người gác cũng chặn `git fetch origin main` / merge từ máy, nên máy không tự gộp được.
- Chưa có tên hàm / khoá nào của CAI-1 để gọi, và phiếu cấm viết lại chúng; đoán tên rồi tự viết sẽ trùng / lệch với bản CAI-1 sau này.

Máy DỪNG ở bước 1–2, chưa viết bài thử, chưa sửa code. Đề nghị (chủ quán chọn):
- (A) Chờ KH-CAI-1 + KH-AASA-1 vào `main`, chat App KH gộp `main` vào `viec/KH-TAI-1`, rồi chạy lại `/lam-viec KH-TAI-1 tiep` — máy sẽ gọi đúng hàm / khoá của CAI-1. **(khuyến nghị — đúng phiếu, ít dòng nhất, không trùng code)**
- (B) Cho máy làm TRƯỚC phần không phụ thuộc CAI-1 (`src/pages/TaiApp.jsx`, đường `/tai` trong `src/duongDan.js`, hàm thuần chọn nhánh thiết bị, đọc `?ma=` qua `docMaTuDiaChi`/`boMaKhoiDiaChi` sẵn có, khoá `hien.tai.*` + `manNhom.js`), để chỗ gọi hộp cài / `cai.appStore` / `trongAppIphone` là tham số truyền vào, nối khi CAI-1 vào. Rủi ro: hợp nhất hai nhánh sau này có thể xung đột ở `App.jsx`, `duongDan.js`, `manNhom.js`; nhánh Android / iPhone chưa chạy thật được để so ảnh A4.

**Chưa kiểm / chưa làm:** toàn bộ phiếu (bài thử `thu_KHTAI1.js`, đột biến, giao diện, so ảnh, A1–A5).

## Phát hiện
- Chưa có.
