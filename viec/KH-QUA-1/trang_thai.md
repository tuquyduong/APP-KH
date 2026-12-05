# KH-QUA-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KH-QUA-1` · cây sạch · HEAD `b2beeec` = FETCH_HEAD `b2beeec` (bằng nhau, không kéo).
- `git log --oneline -3`:
  ```
  b2beeec PHIEU: KH-QUA-1
  1d7f211 TIEN-DO: mo lo 2 theo ban hen POS 04.12 - KH-GIAO-2, KH-VI-2b, KH-GT-1, KH-GOOGLE-1 (Sonnet), KH-QUA-1 (Opus, cho duyet ke hoach); chep thu POS vao thiet_ke/trao_doi; so v88
  893f502 TIEN-DO: KH-VIDEO-1 (cho, Sonnet) nhung YouTube - chu quan chot 04.12; KH-ND-2 nhap o /admin; KH-GOOGLE-1 het cho POS (v29); KH-DOI-2 phieu ban 2; so v87
  ```

## Đối chiếu bản chụp — làm tiếp (`tiep`, 05.12)
- HEAD `8a3dc96` = FETCH_HEAD `8a3dc96` (hook mở phiên đã kéo fc066e2 → 8a3dc96).
  ```
  8a3dc96 PHIEU: KH-QUA-1 ban 2 - duyet ke hoach (C1 them gio.js, TheoDoiDon.jsx, Don.jsx; C2-C5)
  fc066e2 KH-QUA-1: ke hoach (cho duyet) + trang thai, cau hoi C1-C5, P1-P7
  b2beeec PHIEU: KH-QUA-1
  ```

## Đối chiếu bản chụp — làm tiếp lần 3 (`tiep`, 05.12)
- HEAD `60a32e6`, FETCH_HEAD `9a146cc` (origin đã bỏ `b62022d` — FETCH_HEAD là tổ tiên của HEAD) → không kéo, push `9a146cc..60a32e6` được.
  ```
  60a32e6 KH-QUA-1: cau hoi - nhanh lech hai phia (phieu ban 3 tren origin), xin chu quan gop
  3c64789 KH-QUA-1: bang chung do + bang dot bien 12/12
  167389d KH-QUA-1: bai thu - bam hai lan lien bang element.click (kiem khoa gui, khong nho CSS)
  ```
- Câu hỏi "nhánh lệch" HẾT chặn. Phiếu trên nhánh là bản 2 (bản 3 chưa có trong lịch sử) → làm tiếp theo bản 2.

## Tiến độ
- 05.12 — Bước 2 (đọc) xong. Bước 3: `ke_hoach.md` viết xong, agent phụ soát: lần 1 CẦN SỬA 5 điểm, đã sửa cả 5 (`ke_hoach.md` mục 8). **DỪNG — chờ duyệt kế hoạch** (phiếu: việc tiền).
- 05.12 (làm tiếp, kế hoạch đã duyệt — phiếu bản 2, phương án A mọi mục) — Bước 4: `cong_cu/thu_KHQUA1.js` commit `c488959`, ĐỎ trên gốc (`bang_chung_do.txt`).
  Bước 5: code xong (commit cc767de → HEAD), bài thử XANH: 51/51 (KHONG_TRINH_DUYET=1), 130/130 có Chromium. So ảnh demo ↔ App: `so_anh/` (cặp `demo_*` / App, `lech_*` tô chỗ lệch,
  390 / 360 / 430) + `doi_chieu_demo.md`.

## Chỗ vá → đột biến (cổng A17 / A18)
| Chỗ vá | Đột biến | Bài thử bắt (ca) |
|---|---|---|
| `datDon.js` `dungViCho` loại dòng quà (chỉ QR) | `VS-qua-tra-vi` | 2.x dungViCho + "Quét QR · 200.000đ" dù ví đủ |
| `NhapMaQua.jsx` chưa rõ → KHÔNG tự gửi lại | `VS-qua-gui-lai` | mục 4 "vẫn 1 yêu cầu sau 2,5 giây" |
| `App.jsx` mã của `/nhanqua` vào `MA_QUA_TU_LINK` | `BV-qua-ma-tu-link` | A4 ô mã điền sẵn (trước / sau đăng nhập) |
| `NhapMaQua.jsx` mã chỉ ở state (không kho trình duyệt) | `VS-qua-luu-may` | A4 nguồn không localStorage / sessionStorage |
| `NhapMaQua.jsx` chỉ gửi khi khách BẤM | `VS-qua-tu-nhap` | A4 "chưa bấm Nhận → không POST" |
| `viTien.js` `ketQuaNhap` "Đã cộng" = `vao_tk` POS | `VS-qua-tu-tinh` | A4 ketQuaNhap thành công |
| `TheQua.jsx` chỉ thẻ `chua_nhap` có nút Chia sẻ | `VS-qua-hien-ma-du` | A3 da_nhap / het_han / da_huy không Chia sẻ |
| `NhapMaQua.jsx` `khoaGui(nhapTheQua)` | `BV-qua-khoa-gui` | A4 "bấm hai lần liền → đúng MỘT POST" |
| `viTien.js` GIFT_DA_NHAP = "đã nhận" CHỈ sau lần chưa rõ | `VS-qua-da-nhap-luon` | A4 mục 4 |
| `App.jsx` `LA_NHAN_QUA` tách link quà khỏi mã hoá đơn | `VS-qua-ma-bill` | A4 "không chuyển sang Ưu đãi" |
| `TheoDoiDon.jsx` `chiQua` (2 bước, không pha chế) | `VS-qua-theo-doi` | 2.7 |
| `App.jsx` Đăng xuất xoá mã quà (`datMaQua('')`) | `BV-qua-dang-xuat` | 2.19 |

Đột biến: VS-qua-tra-vi, VS-qua-gui-lai, BV-qua-ma-tu-link, VS-qua-luu-may, VS-qua-tu-nhap, VS-qua-tu-tinh, VS-qua-hien-ma-du, BV-qua-khoa-gui, VS-qua-da-nhap-luon,
VS-qua-ma-bill, VS-qua-theo-doi, BV-qua-dang-xuat — 12/12 ĐỎ (`python3 viec/KH-QUA-1/dot_bien.py` → "TẤT CẢ ĐỘT BIẾN ĐỀU BỊ BẮT").
Hai đột biến kế hoạch đã chạy, XANH vì TƯƠNG ĐƯƠNG, nên bỏ (thay bằng BV-qua-ma-tu-link):
- `VS-qua-ma-giam` (`tuyGui = tuy`): App KHÔNG truyền `maGiam` / `vouchers` vào tuyến `thanhtoanqua`, nên thân vẫn không có mã — `tuyGui` là lớp chặn thứ hai.
- `BV-qua-giu-ma-dia-chi` (bỏ `replaceState` cho `/nhanqua`): bộ điều hướng tự thay địa chỉ bằng đường chuẩn `/nhanqua` (bỏ `?ma=`) nên kết quả như nhau.
Lần chạy đầu `BV-qua-khoa-gui` cũng xanh: bấm đúp bị `.btn-disabled{pointer-events:none}` chặn trước khi tới khoá gửi → bài thử đổi sang bấm hai lần bằng
`element.click()` + POS giả trả chậm 300 ms (commit 2ae0988, 167389d); chạy lại bài thử trên gốc vẫn ĐỎ, số ca không đổi.

## Câu hỏi
- **05.12 (mới, CHẶN) — nhánh lệch hai phía, máy không gộp được.** Đang làm thì `origin/viec/KH-QUA-1` có thêm `b62022d PHIEU: KH-QUA-1 ban 3` (chỉ đổi `phieu.md`);
  máy có các commit chưa push từ `3ce1380` tới HEAD (sửa khuôn cho bài cũ, bài thử chặt hơn, đột biến 12/12, giấy tờ). Push bị từ chối (không fast-forward);
  người gác cấm `git merge` / `pull` không `--ff-only` ("gộp là việc của chủ quán"). Xin chủ quán / chat App KH gộp `b62022d` vào nhánh máy (hai phía không đụng cùng
  tệp — không xung đột), hoặc cho phép máy chạy `git merge --no-edit FETCH_HEAD`. Gộp xong máy làm tiếp theo phiếu bản 3: P2 (`/gift-card` vào `CUA_CONG_KHAI`),
  P5 (3 mã lỗi `GIFT_KHONG_BAN` / `GIFT_KM_HET_LUOT` / `GIFT_TRA_TIEN_THAT`), P6 (`da_nhap_truoc`, bỏ cờ chưa rõ, thêm `GIFT_DA_HUY`), câu "số dư mới", UI đẹp
  (ô mệnh giá có biểu tượng + nhãn "Khuyến mãi", chip trạng thái, câu "Mã dùng một lần"), cập nhật ca thử + đột biến.
- Trạng thái code hiện tại (bản 2): `thu_KHQUA1.js` 130/130 (Chromium), 51/51 (không trình duyệt); 12/12 đột biến bị bắt; `npm test` lần trước 3 bài cũ đỏ
  (KHXEM1, KHVC2, KHUI3d — khuôn chữ trong App.jsx / ThanhToan.jsx) đã sửa code cho khớp, chạy lại từng bài xanh; `--day-du` CHƯA chạy hết (dừng vì phiếu đổi).
Gom đủ ở `ke_hoach.md` mục 7 (C1–C5 cho chat App KH / chủ quán, P1–P7 cho POS). Chặn:
- **C1** — Phạm vi thiếu `src/gio.js`, `src/pages/TheoDoiDon.jsx`, `src/pages/Don.jsx`.
- **C5** — A3 đòi đường cầu nối iPhone, nhưng cầu nối v1 chưa có hàm chia sẻ.
Các câu khác có mặc định an toàn ghi kèm.

## Phát hiện
- Cầu nối iPhone v1 (`thiet_ke/HOP_DONG_CAU_NOI_IOS.md` §2) KHÔNG có hàm chia sẻ; `src/iphone.js` chưa có trên nhánh này → "cầu nối nếu có" hiện = không có; App dùng `navigator.share` → Sao chép. Đề xuất kho iPhone thêm hàm `chiaSe({ chu, url })` (plugin `Share`) ở v2.
- `App.jsx` đọc `?ma=` trên MỌI đường dẫn làm mã hoá đơn và chuyển `/uudai` → link `/nhanqua?ma=` sẽ bị nuốt thành mã bill nếu không tách (kế hoạch mục 2.4 xử lý).
- **Cầu nối iPhone chờ v2** (C5 đã duyệt): Chia sẻ trong App iPhone hiện đi `navigator.share` (WKWebView có) → Sao chép → ô tự chép; khi cầu nối v2 có
  `chiaSe({ chu, url })` thì thêm nhánh ở `src/iphone.js` và gọi trước `navigator.share` trong `chiaSeQua` (`src/viTien.js`) — việc sau, ngoài phạm vi.
- `/nhanqua` khi POS chưa bật thẻ quà (GET /gift-card 404 / rỗng) → về Trang chủ (phiếu chỉ nói "màn tự ẩn"; Trang chủ chọn vì khách mở link có thể chưa đăng nhập).
- Khi KH-IOS-WEB-1 gộp: `khiMoTuLink` (Universal Link) phải đưa `/nhanqua?ma=` qua CÙNG hàm đọc + xoá mã của việc này (không tự đọc `?ma=`).
