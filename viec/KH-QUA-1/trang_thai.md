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

## Đối chiếu bản chụp — làm tiếp lần 4 (`tiep`, 05.12)
- HEAD `0bfda01` = FETCH_HEAD `0bfda01` (bằng nhau, không kéo). Phiếu trên nhánh vẫn là bản 2 (`8a3dc96`); bản 3 chưa được đẩy lại.
  ```
  0bfda01 KH-QUA-1: cong chay DAT (KHONG_TRINH_DUYET=1), HEAD DA KIEM 31c0851
  31c0851 KH-QUA-1: bao cao ra-soat vong 3, ket qua --day-du, thu tay, bao cao 7 muc, bai hoc
  b0ba853 KH-QUA-1: soat vong 3 - ca the qua CHUA_CO_PIN (khong moi dat PIN) + dot bien BV-qua-pin-truoc; ca K5 kiem khang dinh POST + loi hien
  ```
- Mọi bước 1–11 đã xong ở lần trước (cổng ĐẠT, `HEAD ĐÃ KIỂM: 31c0851`). Không có việc mới: chỉ còn chờ chủ quán chốt câu hỏi bản 2 ↔ bản 3 (`## Câu hỏi`) và thử tay K4 khi POS bật QUA-TANG-1. Dừng.

## Đối chiếu bản chụp — làm tiếp lần 5 (`tiep`, 05.12 — phiếu bản 3)
- Hook mở phiên kéo fast-forward `0bfda01` → `30918a4` (2 commit của chat: `2e9ffb6 PHIEU` bản 3 "BẢN 3 LÀ CHUẨN", `30918a4 TRAO-DOI` thư POS 05.12). HEAD = FETCH_HEAD `30918a4` lúc bắt đầu bản 3.

## Tiến độ
- 05.12 (bản 3) — kế hoạch `ke_hoach.md` mục 9 (việc thường, không chờ duyệt). Code `9e8eba8`, bài thử + đột biến `9e03ca2`: bài bản 3 ĐỎ trên code bản 2 (40·5 / 144·19), XANH 54·0 / 172·0;
  23 đột biến ĐỎ; `--day-du` 85·0 (HEAD dc6546c); so ảnh 390 / 360 / 430 + `doi_chieu_demo.md` (`dc6546c`). Soát bản 3 vòng 1: KHÔNG ĐẠT → sửa (`58600b0`, `709ecdd`, đột biến `6ff5acc` — xem mục "Sửa sau soát bản 3 vòng 1").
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
| `ViTien.jsx` lối vào `coQua = !!mg.dl && !mg.chuaBat` (rỗng vẫn có; 5xx / 404 ẩn), ô nhập theo `mg.moNhan` (chỉ 404 ẩn) — không theo danh sách đang bán (soát vòng 1, chỉnh ở 595e770) | `VS-qua-nhan-theo-ban` | 6 menh_gia rỗng → Ví vẫn có lối vào + ô nhập |
| `viTien.js` `chuanHoaMaQua` bỏ mọi khoảng trắng (soát vòng 1) | `VS-qua-ma-khoang-trang` | A4 chuanHoaMaQua "ABCD EFGH\tJKLM" |
| `ThanhToan.jsx` quà: 4xx CÓ code chưa xử lý → khoá + về Thẻ quà (soát vòng 1) | `VS-qua-loi-400` | mục 5 ý 8 (POS giả 409 có code) |
| `ThanhToan.jsx` mệnh giá lấy MỚI `dungLayMoi(layMenhGia)` như gói nạp (soát vòng 1) | `VS-qua-menh-gia-cu` | 2.2 "Người nhận được 230.000đ" |
| `ThanhToan.jsx` nhánh quà đặt SAU mã đã biết (giá đổi / quá nhiều lần / ngoài giờ / món) (soát vòng 2) | `VS-qua-loi-truoc` | K5 GIA_DA_DOI / QUA_NHIEU_LAN / NGOAI_GIO ở thẻ quà |
| `ThanhToan.jsx` nhánh quà đặt TRƯỚC `CHUA_CO_PIN` / `CACH_KHONG_KHOP` — đơn quà không mời đặt PIN (soát vòng 2, ca + đột biến ở vòng 3) | `BV-qua-pin-truoc` | thẻ quà CHUA_CO_PIN → "Về Thẻ quà tặng", không "Đặt mã PIN" |
| **Bản 3** `viTien.js` `ketQuaNhap`: 409 `GIFT_DA_NHAP` luôn là lỗi "người khác" (P6) | `VS-qua-da-nhap-cua-minh` | P6 thuần + Chromium "Mã này đã được dùng" sau chưa rõ |
| **Bản 3** `viTien.js` `ketQuaNhap` đọc 200 `da_nhap_truoc` → da_nhan (P6) | `VS-qua-bo-da-nhap-truoc` | P6 thuần + mục 4 "Thẻ này đã được nhận… (120.000đ)" |
| **Bản 3** `viTien.js` `MA_LOI_QUA` có `GIFT_DA_HUY` (P6) | `VS-qua-da-huy` | A4 5 mã lỗi |
| **Bản 3** `api.js` `/gift-card` trong `CUA_CONG_KHAI` (P2) | `BV-qua-cong-khai` | A1 P2 thuần + P2 Authorization (Chromium) |
| **Bản 3** `ThanhToan.jsx` `chuLoiQua` — 3 mã P5 → câu `gc.loi.<MÃ>` | `BV-qua-loi-don` | P5 bao-gia / POST /don |
| **Bản 3** `viTien.js` `maHienThe` + `TheQua.jsx` che mã khác `chua_nhap` (UI) | `VS-qua-ma-khong-che` | A3 da_nhap / het_han / da_huy mã `••••-••••-XXXX` |
| **Bản 3 soát v1** `ThanhToan.jsx` `KHOA_LOI_APP` có `gc.loi.<3 mã P5>` (câu sửa được ở /admin, không 🔒 tt.thongBao) | `BV-qua-khoa-loi-don` | P5 POST /don "gắn ĐÚNG khoá data-nd" |
| **Bản 3 soát v1** `KhoiNap` lỗi báo giá gắn `khoaLoi(loi)` | `BV-qua-khoa-bao-gia` | P5 bao-gia "gắn ĐÚNG khoá data-nd" |
| **Bản 3 soát v1** P5 ở MỌI chế độ (gửi lại đơn quà chưa rõ từ Thanh toán đồ uống) | `BV-qua-p5-moi-che-do` | P5 gửi lại khác chế độ |
| **Bản 3 soát v1** 200 thiếu `vao_tk`, không `da_nhap_truoc` = nhận lần đầu, câu không số | `VS-qua-xong-khong-so` | P6 thuần 200 thiếu vao_tk |
Bản 3 bỏ `VS-qua-da-nhap-luon` (phiếu bản 3 dòng 94 — luật C4 đã bỏ); đổi chuỗi `VS-qua-gui-lai` (chèn gửi lại sau `gui.current(m)`), `VS-qua-tu-tinh` (`const vao = … so_du_vi`).

Đột biến: VS-qua-tra-vi, VS-qua-gui-lai, BV-qua-ma-tu-link, VS-qua-luu-may, VS-qua-tu-nhap, VS-qua-tu-tinh, VS-qua-hien-ma-du, BV-qua-khoa-gui, VS-qua-da-nhap-luon,
VS-qua-ma-bill, VS-qua-theo-doi, BV-qua-dang-xuat, VS-qua-nhan-theo-ban, VS-qua-ma-khoang-trang, VS-qua-loi-400, VS-qua-loi-truoc, BV-qua-pin-truoc, VS-qua-menh-gia-cu — 18/18 ĐỎ trên HEAD b0ba853 (`python3 viec/KH-QUA-1/dot_bien.py` → "TẤT CẢ ĐỘT BIẾN ĐỀU BỊ BẮT").
Bản 3 (danh sách hiện tại của `dot_bien.py`, 27): VS-qua-tra-vi, VS-qua-gui-lai, BV-qua-ma-tu-link, VS-qua-luu-may, VS-qua-tu-nhap, VS-qua-tu-tinh, VS-qua-hien-ma-du, BV-qua-khoa-gui,
VS-qua-ma-bill, VS-qua-theo-doi, BV-qua-dang-xuat, VS-qua-nhan-theo-ban, VS-qua-ma-khoang-trang, VS-qua-loi-400, VS-qua-loi-truoc, BV-qua-pin-truoc, VS-qua-menh-gia-cu,
VS-qua-da-nhap-cua-minh, VS-qua-bo-da-nhap-truoc, VS-qua-da-huy, BV-qua-cong-khai, BV-qua-loi-don, VS-qua-ma-khong-che, BV-qua-khoa-loi-don, BV-qua-khoa-bao-gia, BV-qua-p5-moi-che-do, VS-qua-xong-khong-so.
Hai đột biến kế hoạch đã chạy, XANH vì TƯƠNG ĐƯƠNG, nên bỏ (thay bằng BV-qua-ma-tu-link):
- `VS-qua-ma-giam` (`tuyGui = tuy`): App KHÔNG truyền `maGiam` / `vouchers` vào tuyến `thanhtoanqua`, nên thân vẫn không có mã — `tuyGui` là lớp chặn thứ hai.
- `BV-qua-giu-ma-dia-chi` (bỏ `replaceState` cho `/nhanqua`): bộ điều hướng tự thay địa chỉ bằng đường chuẩn `/nhanqua` (bỏ `?ma=`) nên kết quả như nhau.
Lần chạy đầu `BV-qua-khoa-gui` cũng xanh: bấm đúp bị `.btn-disabled{pointer-events:none}` chặn trước khi tới khoá gửi → bài thử đổi sang bấm hai lần bằng
`element.click()` + POS giả trả chậm 300 ms (commit 2ae0988, 167389d); chạy lại bài thử trên gốc vẫn ĐỎ, số ca không đổi.

## Câu hỏi
- **ĐÃ TRẢ LỜI (phiếu 05.12 15:45 — "BẢN 3 LÀ CHUẨN")** cho hai câu dưới: máy đã làm cả 4 chỗ (a)–(d) + UI bản 3 (xem Tiến độ / mục bản 3). Không còn câu hỏi mở.
- **05.12 (sau soát vòng 1, KHÔNG chặn bản 2 — cần chốt TRƯỚC khi gộp)** — phiếu bản 3 (`b62022d`, "POS trả lời P1–P7", dẫn `thiet_ke/trao_doi/TRA_LOI_POS_05122026.md` — tệp này KHÔNG có trong kho) từng có trên origin rồi bị gỡ. Code hiện theo bản 2.
  Nếu POS làm theo bản 3 thì App phải đổi: (a) 200 `da_nhap_truoc:true` → báo "đã nhận" thay "Đã cộng X"; (b) bỏ luật "GIFT_DA_NHAP sau lần chưa rõ = đã nhận" (C4 bản 2), thêm `GIFT_DA_HUY`;
  (c) 3 mã `GIFT_KHONG_BAN` / `GIFT_KM_HET_LUOT` / `GIFT_TRA_TIEN_THAT` (hiện đã được nhánh "4xx có code → lời POS + về Thẻ quà" đỡ, nhưng chưa có câu danh mục riêng); (d) P2 `/gift-card` vào `CUA_CONG_KHAI` (bài thử bản 2 khoá ngược).
  Xin chủ quán chốt bản nào là chuẩn; bản 3 thì đẩy lại phiếu + bản trả lời POS, máy làm tiếp.
  Lưu ý C4 bản 2: thẻ chia sẻ cho nhiều người — người B bấm lại sau lần "chưa rõ" mà người A đã nhận trước thì B được báo "đã nhận" sai. Bản 3 (P6 `da_nhap_truoc`) chữa được.
- **05.12 — ĐÃ HẾT CHẶN (làm tiếp lần 3: origin bỏ `b62022d`, nhánh không còn lệch, push được; làm theo phiếu bản 2 đang có trên nhánh).** Bản ghi cũ: nhánh lệch hai phía, máy không gộp được. Đang làm thì `origin/viec/KH-QUA-1` có thêm `b62022d PHIEU: KH-QUA-1 ban 3` (chỉ đổi `phieu.md`);
  máy có các commit chưa push từ `3ce1380` tới HEAD (sửa khuôn cho bài cũ, bài thử chặt hơn, đột biến 12/12, giấy tờ). Push bị từ chối (không fast-forward);
  người gác cấm `git merge` / `pull` không `--ff-only` ("gộp là việc của chủ quán"). Xin chủ quán / chat App KH gộp `b62022d` vào nhánh máy (hai phía không đụng cùng
  tệp — không xung đột), hoặc cho phép máy chạy `git merge --no-edit FETCH_HEAD`. Gộp xong máy làm tiếp theo phiếu bản 3: P2 (`/gift-card` vào `CUA_CONG_KHAI`),
  P5 (3 mã lỗi `GIFT_KHONG_BAN` / `GIFT_KM_HET_LUOT` / `GIFT_TRA_TIEN_THAT`), P6 (`da_nhap_truoc`, bỏ cờ chưa rõ, thêm `GIFT_DA_HUY`), câu "số dư mới", UI đẹp
  (ô mệnh giá có biểu tượng + nhãn "Khuyến mãi", chip trạng thái, câu "Mã dùng một lần"), cập nhật ca thử + đột biến.
  (Số liệu lúc đó: 130 ca, 12 đột biến — số mới nhất ở mục "Chỗ vá → đột biến" và báo cáo cuối.)
- **Đã trả lời (phiếu bản 2, 8a3dc96):** C1–C5 (`ke_hoach.md` mục 7) — duyệt phương án A mọi mục; C1 / C5 không còn chặn. P1–P7 cho POS: chờ bản trả lời POS (xem câu hỏi bản 2 ↔ bản 3 ở trên).

## Phát hiện
- Cầu nối iPhone v1 (`thiet_ke/HOP_DONG_CAU_NOI_IOS.md` §2) KHÔNG có hàm chia sẻ; `src/iphone.js` chưa có trên nhánh này → "cầu nối nếu có" hiện = không có; App dùng `navigator.share` → Sao chép. Đề xuất kho iPhone thêm hàm `chiaSe({ chu, url })` (plugin `Share`) ở v2.
- `App.jsx` đọc `?ma=` trên MỌI đường dẫn làm mã hoá đơn và chuyển `/uudai` → link `/nhanqua?ma=` sẽ bị nuốt thành mã bill nếu không tách (kế hoạch mục 2.4 xử lý).
- **Cầu nối iPhone chờ v2** (C5 đã duyệt): Chia sẻ trong App iPhone hiện đi `navigator.share` (WKWebView có) → Sao chép → ô tự chép; khi cầu nối v2 có
  `chiaSe({ chu, url })` thì thêm nhánh ở `src/iphone.js` và gọi trước `navigator.share` trong `chiaSeQua` (`src/viTien.js`) — việc sau, ngoài phạm vi.
- `/nhanqua` khi POS chưa bật thẻ quà (GET /gift-card 404 / rỗng) → về Trang chủ (phiếu chỉ nói "màn tự ẩn"; Trang chủ chọn vì khách mở link có thể chưa đăng nhập).
- (Bản 3, soát vòng 2) Thanh toán đồ uống: "Gửi lại đúng đơn này" cho đơn QUÀ chưa rõ mà POS trả mã P5 → câu danh mục đúng, nhưng `monLoi` khoá nút đặt của giỏ đồ uống tới khi khách
  rời màn (nút "Về giỏ"); câu "…chọn mệnh giá khác" lệch ngữ cảnh. Cùng khuôn với đơn nạp gửi lại khác chế độ (`laLoiNap`) có từ trước; không sai tiền. Đề xuất việc sau: bản ghi chưa rõ
  khác chế độ bị từ chối thì bỏ `monLoi` + thêm nút về đúng màn của bản ghi.
- (Bản 3, soát vòng 2) `ThanhToan.jsx` `khoaLoi` tra khoá theo CHỮ: nếu nội dung đổi khi câu đang hiện thì câu App rơi về 🔒 `tt.thongBao` (có từ trước, cả `loi.GIA_DA_DOI`). Đề xuất: `thongBao = { chu, khoa }`.
- Khi KH-IOS-WEB-1 gộp: `khiMoTuLink` (Universal Link) phải đưa `/nhanqua?ma=` qua CÙNG hàm đọc + xoá mã của việc này (không tự đọc `?ma=`).

## Soát độc lập /ra-soat — vòng 1 (05.12, mốc b2beeec, HEAD lúc soát 60a32e6 + trang_thai.md chưa commit) — chép nguyên
```
KHÔNG ĐẠT

Tôi chỉ đọc, không sửa tệp nào. Đã chạy `node cong_cu/thu_KHQUA1.js`: 130 đạt · 0 hỏng. Đã chạy `KHONG_TRINH_DUYET=1 node cong_cu/thu_KHQUA1.js`: 51 đạt · 0 hỏng, khớp dòng `SỐ CA` trong bang_chung_do.txt. Không có `dist/` trong diff (P1 ổn).

LỖI TÌM ĐƯỢC:
- src/pages/TheQua.jsx:114 và src/pages/ViTien.jsx:326-327, 335, 348 — việc NHẬN thẻ bị gắn vào danh sách mệnh giá đang BÁN. Khi `GET /gift-card` trả rỗng hoặc lỗi thì `/nhanqua` đẩy khách về Trang chủ, còn ở Ví thì ô nhập mã bị ẩn. Hậu quả: quán tạm ngừng bán mệnh giá, hoặc POS lỗi 5xx, thì người đã được tặng thẻ (tiền thật đã trả) không có chỗ nào để nhập mã. Phiếu mục 6 chỉ nói "POS chưa bật" (404), không nói rỗng hay lỗi. Thuộc K5 (chặn nhầm). Cách sửa: chỉ ẩn khi 404, hoặc cho phần nhận thẻ không phụ thuộc `menh_gia`. Nên hỏi chủ quán (`## Câu hỏi`).
- src/viTien.js:352-355 (`chuanHoaMaQua`), dùng ở src/components/NhapMaQua.jsx:32-33 — mã có khoảng trắng ở giữa (vd "ABCD EFGH JKLM" dán từ tin nhắn) bị App tự chặn và báo "Mã thẻ quà không đúng" mà không hỏi POS. Mã từ link sai dạng thì im lặng thành ô trống (App.jsx:46). Thuộc K5. Bản 3 phiếu (b62022d) ghi POS tự bỏ khoảng trắng / gạch.
- src/pages/ThanhToan.jsx:106 và src/pages/TheQua.jsx:23 — Thanh toán thẻ quà đọc mệnh giá từ kho chung `cuaTheQua.napNeuCu()`, bản cũ tới 5 phút (`PHUT_CON_MOI`, duLieuKhach.js:10). Kế hoạch 2.2 ghi "GET /gift-card gọi MỚI khi mở (như /goi-nap)", và đường nạp làm đúng như vậy (ThanhToan.jsx:99-104, "Thanh toán không đọc kho chung"). Hậu quả: dòng "Người nhận được X" (`goi.vao`) có thể là số cũ, nằm cạnh `bg.tong` mới. Thuộc K4 (đường song song không theo khuôn nạp) và K3 khuôn lỗi (số cũ).
- src/pages/ThanhToan.jsx:153 — `cheDoQua && e.status === 400` khoá nút với MỌI lỗi 400 bất kể mã. Kế hoạch mục 5 ý 8 ghi "4xx có code". Không có ca thử và không có đột biến nào phủ dòng này. Thuộc K3 (điều kiện tiền không có bài thử) và K5 (có thể khoá oan một lỗi 400 nhất thời).
- viec/KH-QUA-1/trang_thai.md — nghiệm thu K3 chưa làm. `--day-du` "CHƯA chạy hết". Không có kết quả `npm test` toàn bộ ở HEAD, chỉ ghi "chạy lại từng bài xanh". Không có kết quả cổng `tinh` / `chay`, không có `HEAD ĐÃ KIỂM`. Không có 1–3 thao tác thử tay (LUAT §6.4, nghiệm thu K4). Thuộc K1 / quy trình.
- viec/KH-QUA-1/trang_thai.md đang bị sửa mà chưa commit (mục "làm tiếp lần 3" ghi "Câu hỏi nhánh lệch HẾT chặn"). Trong khi đó bản đã commit vẫn ghi "## Câu hỏi … CHẶN". Hai phía nói ngược nhau. Thuộc K1.

NGHI NGỜ:
- Bản 3 của phiếu (b62022d: POS trả lời P1–P7) đã bị bỏ khỏi origin. Tệp `thiet_ke/trao_doi/TRA_LOI_POS_05122026.md` nó dẫn tới KHÔNG có trong kho. Nếu POS thật làm theo bản 3 thì code hiện tại sai ở ba chỗ:
  - (a) Khi POS trả 200 `da_nhap_truoc:true`, App vẫn báo "Đã cộng X vào tài khoản" (NhapMaQua.jsx:24), như thể được cộng lần hai.
  - (b) `GIFT_DA_NHAP` sau lần "chưa rõ" thực ra là NGƯỜI KHÁC đã nhận, nhưng App báo "Thẻ đã được nhận vào tài khoản" (viTien.js:381).
  - (c) Không có `GIFT_DA_HUY`, `GIFT_KHONG_BAN`, `GIFT_KM_HET_LUOT`, `GIFT_TRA_TIEN_THAT`. Bài thử còn KHOÁ ngược P2: ca "A1 /gift-card KHÔNG nằm trong CUA_CONG_KHAI".
  Ngay theo bản 2, luật C4 vẫn là đoán: nếu thẻ được chia sẻ cho nhiều người, khách có thể được báo "đã nhận" sai. Chủ quán cần chốt bản nào làm chuẩn trước khi gộp.
- Mã từ link chỉ giữ ở bộ nhớ trang (C3). Nếu khách bấm "Đăng nhập để nhận" và màn đăng nhập tải lại trang (Zalo / iOS mở tab mới) thì mã mất. Chưa thử được.
- Ảnh trong demo có `data-img="ui_gift"` (dòng 2481) nhưng App không có khoá ảnh tương ứng. Đây là nếp chung của cả App (không có `data-img` nào trong `src/`), không riêng việc này.

NGHIỆM THU: 9/11 mục có bằng chứng · mục thiếu: K3, K4.
- A1 có: ca "A1 api.js ×3", "DA_HEN_POS có 3 cửa / giữ cửa cũ" (phần 1). Thêm: ca "A1 /gift-card KHÔNG nằm trong CUA_CONG_KHAI" khoá mặc định P2 của bản 2.
- A2 có: các ca "A2 dungViCho", "thân POST /don … không pin / ma_giam / vouchers" (thuần + Chromium), "bấm đúp → đúng MỘT POST /don", "không công tắc ví / ô mã / điểm". Lưu ý: kiểm `ma_giam` là kiểm suông, vì App.jsx:298 không truyền `maGiam` vào tuyến này. Đột biến VS-qua-ma-giam sống sót (tương đương) — đã ghi.
- A3 có: các ca chiaSeQua ×6, "4 thẻ đã mua", "chua_nhap / da_nhap / het_han / da_huy", "Chia sẻ → navigator.share đúng link". Đường cầu nối đã được bỏ theo C5.
- A4 có: "thanh địa chỉ /nhanqua", "ô mã điền sẵn", "đăng nhập xong → về /nhanqua", "chưa bấm Nhận → không POST", "bấm hai lần → một POST", 4 mã lỗi, "mất mạng → chưa rõ, không tự gửi lại", "401 → ở lại".
- A5 có: "nhanLoaiVi", "dòng gift_card → Nhận thẻ quà tặng, +120.000đ".
- A6 có: ca "A6 canTuPos ×2".
- A7 có: so_anh/ đủ 390 / 360 / 430 (demo, App, lech) + doi_chieu_demo.md. Đã đối chiếu demo dòng 2339 và 2494-2505 — khớp với lời khẳng định.
- K1 có: bài thử chạy cả hai chế độ. Bằng chứng đỏ trên gốc nằm trong bang_chung_do.txt (3·11 không trình duyệt, 26·35 Chromium). Tôi không tự chạy lại được (xem dưới).
- K2 có: 12 đột biến trong dot_bien.py, kèm các ca K5 hợp lệ (mua QR khi quán đóng, nhập đúng mã). Hai mẫu phiếu nêu ("gửi kèm ma_giam", "giữ ?ma=") bị bỏ vì tương đương — đã ghi lý do.
- K3 THIẾU: không có kết quả npm test ở HEAD, `--day-du`, cổng `tinh` + `chay`, `HEAD ĐÃ KIỂM`.
- K4 THIẾU: chưa thử tay (phải chờ POS), và trang_thai.md chưa ghi các thao tác thử tay.

K4 — đường song song: grep `laNap|laDonChiNap|loai==='nap'|chiNap|cheDoNap|coDoUong|dungViCho|monDatLai|tenGui|laThe(|laDonChiThe` trong src/ ra khoảng 25 dòng ở 7 tệp.
- Đã có nhánh `gift`: gio.js (coDoUong, trangThaiDong, duocThanhToan), datDon.js (dongGui, dungViCho, thamTaoMaMoi, laDonChiQua, buocTienTrinh, monDatLai), ThanhToan.jsx (tenGui / khoaTenGui, khongBan, KhoiNap, nút về), TheoDoiDon.jsx (chiQua / motDong, dòng món), Don.jsx:65.
- Không cần nhánh: baoDonXong.js (đơn quà đi thẳng `cho_tra` → `xong`), boDongDaGui, viTien.js:37 (`dongNapCuaDon` riêng của nạp), sw.js (vỏ lưu dưới khoá `/`, không giữ `?ma=`).
- Lệch khuôn: chỉ một chỗ — mệnh giá đọc từ kho chung (lỗi số 3 ở trên).

Đường tiền: App không tự tính số tiền nào (`vao_tk`, `khach_tra`, `bg.tong` đều nguyên số POS). `x.vao === x.tra` chỉ dùng để chọn nhãn. Không trả bằng ví / mã giảm / voucher / điểm. Mã thẻ không lưu trên máy (grep + ca Chromium quét kho trình duyệt). Không có POST `/gift-card/nhap` nào tự gửi hay tự gửi lại (NhapMaQua.jsx:30-39, khoaGui ở datDon.js:385). `ketQuaNhap` trả trường `soDu` nhưng không ai dùng.

Đơn giản (file:dòng + cách gọn hơn):
- ThanhToan.jsx:79-80 có hai biến `tuy` / `tuyGui` cho cùng một luật, chỉ để regex trong cong_cu/thu_KHVC2.js:134 còn khớp chữ nguồn. Gọn hơn: thêm `cheDoQua` vào dòng 79 và sửa bài cũ cho kiểm hành vi.
- App.jsx:49-50 lặp `boMaKhoiDiaChi(...) + hash` trong toán tử ba ngôi (để chiều thu_KHUI3d.js:82). App.jsx:75 tách if / else trong `donPhien` (để chiều thu_KHXEM1.js:121). Code bị nắn theo bài thử đọc chữ nguồn (commit 3ce1380).
- `cuaTheQua` / `dungMenhGia` đặt trong pages/TheQua.jsx:18-25 nhưng ThanhToan.jsx và ViTien.jsx đều import (trang này import trang kia). Nên chuyển sang src/duLieuKhach.js, nơi các "cửa" khác đang ở.
- viTien.js:380 có `soDu` không dùng — bỏ, hoặc hiện "số dư mới" đúng như phiếu mục 3.
- TheQua.jsx:44 dùng khoá `gc.tt.<trạng thái>`, trùng tiền tố với khoá Thanh toán `gc.tt.*` → nên đổi thành `gc.trangThai.*`.
- ViTien.jsx:348 `style={{ marginTop: 16 }}` không có trong demo → chuyển vào the_qua.css (CHECKLIST C4).
- ViTien.jsx:336 lớp `gc-vao` chỉ là móc cho bài thử, không có CSS.
- §11: tệp mới TheQua.jsx / NhapMaQua.jsx chỉ có chữ Việt trong chú thích, không có chữ viết thẳng cho khách. Mọi khoá mới nằm trong nd/viTien.js. manNhom gắn 3 tuyến, DS_MAN tự lấy từ BANG.

CHƯA SOÁT ĐƯỢC:
- Chưa tự chạy lại bài thử trên code gốc 8a3dc96: người gác chặn tạo cây nháp (G5-NGOAIPV). Phần "đỏ trên gốc" chỉ dựa vào bang_chung_do.txt.
- Chưa chạy dot_bien.py, npm test, `--day-du`, `tu_chay/cong.js` (theo dặn).
- Hành vi POS thật (P1–P7) và nội dung TRA_LOI_POS_05122026.md (không có trong kho).
- Thử tay trên điện thoại / trình duyệt Zalo; Universal Link của App iPhone.

BÀI HỌC:
- Làm thành KHOÁ: bài thử cũ đọc chữ nguồn bằng regex (thu_KHVC2.js:134, thu_KHUI3d.js:82, thu_KHXEM1.js:121) ép code mới viết vòng. Nên đổi sang kiểm hành vi (gọi hàm hoặc Chromium), và thêm luật cho người soát: "commit sửa code chỉ để khớp regex của bài cũ → sửa bài, không sửa code".
- Làm thành KHOÁ: ca Chromium "POS rỗng / 5xx nhưng vẫn nhập được mã quà", và đột biến cho nhánh `cheDoQua && status 400`.
- Làm thành NGUYÊN TẮC (KHUON_LOI.md): việc NHẬN / DÙNG thứ khách đã trả tiền không được phụ thuộc vào danh sách đang BÁN. Và: đường song song phải chép cả cách lấy dữ liệu (lấy mới hay đọc kho chung) của khuôn gốc, không chỉ chép giao diện.
- Quy trình: phiếu đổi bản giữa chừng (bản 3 bị bỏ khỏi origin) mà máy vẫn làm tiếp theo bản cũ, trong khi POS đã trả lời khác → phải dừng ở `## Câu hỏi` cho tới khi có sổ chốt, không tự kết luận "hết chặn" trong một bản sửa chưa commit.
```

## Sửa sau soát vòng 1 (commit 66e84ac, 4b30c4c, 1064c8f)
- Nhận thẻ không theo danh sách đang bán: `layMenhGia` 404 → dấu App `chua_bat`; `dungMenhGia` trả `chuaBat` / `moNhan`. Ô nhập ở Ví, Thẻ đã mua, `/nhanqua` chỉ ẩn / về khi 404; rỗng / 5xx vẫn nhận được. Lối vào "Thẻ quà tặng" ở Ví: có khi POS đã trả danh sách (kể cả rỗng), ẩn khi 404 hoặc 5xx (sửa ở 595e770 cho bài cũ `thu_KHNAP1` — đỏ ở `--day-du` lần 2 vì POS giả trả 500 cho đường lạ; 5xx thì màn mua cũng chỉ hiện lỗi) (ca 6 mới + `VS-qua-nhan-theo-ban`).
  Theo đúng phiếu mục 6 ("POS chưa bật" = 404) — không cần hỏi.
- `chuanHoaMaQua` bỏ mọi khoảng trắng (ca A4 + `VS-qua-ma-khoang-trang`). Mã link sai dạng vẫn thành ô trống (khách gõ lại) — giữ.
- Thanh toán thẻ quà lấy mệnh giá MỚI: hook `dungLayMoi` dùng chung cho gói nạp + mệnh giá (thay đoạn tay của nạp) (ca 2.2 + `VS-qua-menh-gia-cu`).
- Lỗi đơn quà: 4xx CÓ code chưa xử lý ở trên → khoá + "Về Thẻ quà tặng" (đặt cuối `xuLyLoi`, sau mọi mã đã biết) (ca mục 5 ý 8 + `VS-qua-loi-400`).
- `style={{ marginTop: 16 }}` → lớp `.gc-vi-nhap` trong `the_qua.css`.
- Câu hỏi "nhánh lệch" ghi rõ ĐÃ HẾT CHẶN; câu hỏi bản 2 ↔ bản 3 ghi mới ở `## Câu hỏi` (không chặn bản 2, chốt trước khi gộp).
- `--day-du` lần 1 đỏ 3 bài cũ, đã sửa:
  - `thu_KHKHOP1` A2 "mục POST chỉ ghi có trong hợp đồng" → `canTuPos` dòng `POST /gift-card/nhap` để `truong: []`.
  - `thu_KHADMIN2` C1(e) (bảng `TEP_MAN` của bài không có tuyến `thanhtoanqua`, và `k('qr.phu')` bị đọc như khoá `qr.phu` của Theo dõi đơn) → `ThanhToan.jsx` gom khoá nạp / quà qua `khoaTt(tt, …)`
    (`dongMot` gộp hai nhánh nạp / quà của `tenGui` / `khoaTenGui`). Đây lại là code nắn theo bài đọc chữ nguồn — xem Bài học.
  - `thu_KHDOI1` K8 ghim `DA_HEN_POS` ĐÚNG 6 cửa, trái phiếu A1 (thêm 3 cửa) → sửa bài cũ thành 9 cửa: ĐỎ trên gốc (63·1), xanh sau vá (64·0 / 182·0), `SỐ CA` đã ghi.
- Không làm (ghi lại): chuyển `cuaTheQua` sang `src/duLieuKhach.js` (tệp ngoài Phạm vi); đổi khoá `gc.tt.<trạng thái>` (đổi khoá danh mục = mất bản sửa ở /admin nếu đã có; tiền tố trùng không gây lỗi);
  bỏ `soDu` (bài thử A4 dùng — giữ để khi POS chốt "số dư mới" thì hiện); `gc-vao` là móc bài thử như `nut-dat` của App.

## Soát độc lập /ra-soat — vòng 2 (05.12, HEAD lúc soát 595e770) — chép nguyên
```
KHÔNG ĐẠT

Các lỗi chính của vòng 1 đã sửa đúng, tôi không thấy lỗi hành vi mới trong `src/`. Lý do không đạt: (1) nhánh tiền mới chưa có ca thử K5 cho đường hợp lệ; (2) bằng chứng đột biến và hồ sơ cũ hơn HEAD `595e770`; (3) K3, K4 chưa có. Mục (3) chỉ thiếu vì phiên chính chưa chạy, không phải lỗi code. Tôi chỉ đọc, không sửa tệp nào, không commit.

Lệnh đã chạy ở HEAD, tất cả xanh:
- `thu_KHQUA1`: 138 đạt · 0 hỏng (có Chromium); 51 đạt · 0 hỏng (`KHONG_TRINH_DUYET=1`, khớp dòng `SỐ CA`)
- `thu_KHDOI1`: 64 đạt · 0 hỏng (`KHONG_TRINH_DUYET=1`, khớp `SỐ CA`)
- `thu_KHNAP1`: 128 đạt · 0 hỏng
- `thu_KHADMIN2`: 75 đạt · 0 hỏng
- `thu_KHKHOP1`: 90 đạt · 0 hỏng

LỖI TÌM ĐƯỢC:
- src/pages/ThanhToan.jsx:159-161 — nhánh mới `cheDoQua && 4xx && e.code` → khoá nút. Đây là điều kiện tiền nhưng chỉ có MỘT ca thử (409 mã lạ, thu_KHQUA1.js:444). Không có ca K5 nào chứng minh các mã đã biết ở chế độ thẻ quà vẫn đi đúng nhánh riêng, không bị khoá oan: `GIA_DA_DOI` (cập nhật báo giá), `QUA_NHIEU_LAN` (đếm ngược), `MA_NGOAI_GIO`. Nếu ai chuyển nhánh này lên trước dòng 148 (đúng chỗ của bản vòng 1), không bài nào đỏ. — K5 + K3 (LUAT §6.2: ca K5 cho đường hợp lệ ở việc tiền).
- viec/KH-QUA-1/bang_chung_do.txt và trang_thai.md (bảng "Chỗ vá → đột biến") — commit `595e770` (HEAD) đổi `src/pages/ViTien.jsx:82` và đổi cả chuỗi đột biến `VS-qua-nhan-theo-ban` trong dot_bien.py, nhưng không chạy lại / không ghi lại. Bằng chứng "16/16 ĐỎ" và "VS-qua-nhan-theo-ban 136·2" là của commit `10cd05a`, trước HEAD. Theo suy luận, đột biến mới vẫn đỏ: ca "6 menh_gia rỗng → Ví VẪN có lối vào" sẽ hỏng. Nhưng chưa có lần chạy thật. — K1 / K3.
- viec/KH-QUA-1/trang_thai.md — câu "`ViTien.jsx` lối vào + ô nhập mã theo `mg.moNhan`" (bảng Chỗ vá) và câu "Ví (lối vào + ô nhập)… rỗng / 5xx vẫn nhận được" (mục "Sửa sau soát vòng 1") đã SAI so với code HEAD:
  - lối vào giờ là `!!mg.dl && !mg.chuaBat` (ViTien.jsx:82): khi POS lỗi 5xx thì Ví ẩn lối vào → từ Ví không tới được "Thẻ đã mua";
  - chỉ ô nhập theo `moNhan` (ViTien.jsx:124).
  Hồ sơ cũng không ghi rằng bài cũ `thu_KHNAP1` từng đỏ — là bài thứ 4, sửa ở `595e770`. — K1.
- viec/KH-QUA-1/trang_thai.md:75-76 vẫn ghi "Trạng thái code hiện tại… 130/130… 12/12 đột biến". Dòng "Chặn: C1 / C5" ngay dưới vẫn còn, dù phiếu đã duyệt C1–C5. Hồ sơ tự mâu thuẫn với mục sau (138 ca, 16 đột biến). — K1.
- src/pages/ThanhToan.jsx:56 — chú thích "Mệnh giá đối chiếu GET /gift-card (kho cuaTheQua — lấy mới khi mở màn quá 5 phút)" trái với code sau khi sửa: dòng 102-105 dùng `dungLayMoi`, lấy MỚI, không đọc kho chung. Người sau đọc sẽ hiểu sai. — K1 (chú thích là hồ sơ).

NGHI NGỜ:
- Đột biến `VS-qua-nhan-theo-ban` giờ chỉ đổi `coQua` (lối vào ở Ví). Ba chỗ không có đột biến nào đụng tới:
  - `moNhan` của ô nhập (ViTien.jsx:124; nhánh `: !!s.loi` ở TheQua.jsx:26);
  - `if (mg.chuaBat) veVi()` (TheQua.jsx:76);
  - `veTrangChu` (TheQua.jsx:116).
  Ba chỗ này có ca Chromium mới, đã xanh ("màn Thẻ quà ở lại", "/nhanqua ở lại", "503 → Ví vẫn có ô nhập"). Theo suy luận code thì các ca này đỏ trên bản 60a32e6 — trừ ca "/nhanqua 503 ở lại", ca đó vốn xanh trên 60a32e6 vì `mg.ds` null nên không chuyển trang. Tôi không chạy lại được trên 60a32e6 (không được tạo cây nháp).
- ThanhToan.jsx:158-161 — `CHUA_CO_PIN` và `CACH_KHONG_KHOP` không `return`, nên ở chế độ quà rơi xuống nhánh khoá. Với `CHUA_CO_PIN`: hiện nút "Đặt PIN" trên đơn chỉ QR, kèm nút bị khoá. POS hứa chỉ QR nên khó xảy ra, nhưng không có ca thử.
- ThanhToan lấy mệnh giá mới (`dungLayMoi`) nhưng không ghi vào kho `cuaTheQua`. Quay lại màn Thẻ quà có thể còn thấy số cũ tới 5 phút (TheQua.jsx:24 `napNeuCu`). Đây là cùng khuôn với gói nạp (Ví đọc `cuaGoiNap`), không phải số dùng để trả tiền. Ghi lại cho biết, không xếp là lỗi.
- Khi `GET /gift-card` lỗi (5xx / mất mạng), Ví hiện ô "Nhập mã thẻ quà" (`moNhan` = `!!s.loi`), kể cả khi POS thật chưa bật thẻ quà nhưng đang lỗi. Hành vi theo thiết kế ("POST tự báo"), chấp nhận được.
- Câu hỏi phiếu bản 2 ↔ bản 3 (P2, P5, P6 — `da_nhap_truoc`, `GIFT_DA_HUY`, luật C4 có thể báo "đã nhận" sai khi thẻ chia cho nhiều người) vẫn chưa chốt. Tệp `thiet_ke/trao_doi/TRA_LOI_POS_05122026.md` không có trong kho. Phải chốt TRƯỚC khi gộp.
- Mã từ link chỉ giữ ở bộ nhớ trang. Nếu đăng nhập trong Zalo / iOS làm tải lại trang thì mã mất. Vẫn chưa thử được.

NGHIỆM THU: 9/11 mục có bằng chứng · mục thiếu: K3, K4 (đều do phiên chính chưa chạy / chưa thử tay — tách khỏi lỗi code)
- A1: src/api.js có 3 cửa; `kiem_tra_truoc_khi_giao.js` `DA_HEN_POS` có 9 cửa (thu_KHDOI1 K8 xanh 64·0; đỏ trên gốc 63·1 theo bang_chung_do.txt); ca A1 trong thu_KHQUA1.
- A2: ca thân `POST /don` không `ma_giam` / `vouchers` / pin, `dungViCho` loại dòng quà (datDon.js:178), đột biến `VS-qua-tra-vi`.
- A3: TheQua.jsx:31-72 (`TheDaMua`, Chia sẻ chỉ thẻ `chua_nhap`); ca chiaSeQua ×6; đường cầu nối hoãn theo C5 đã duyệt.
- A4: NhapMaQua.jsx:30-40 (bấm mới gửi, `khoaGui`); `chuanHoaMaQua` bỏ mọi khoảng trắng (viTien.js:60, ca "ABCD EFGH\tJKLM"); ca `/nhanqua` xoá `?ma=`, quay lại sau đăng nhập, 4 mã lỗi, chưa rõ.
- A5: ca `nhanLoaiVi` / `gift_card`.
- A6: src/kiemKhop/canTuPos.js:63-65, 3 cửa `co:false`. `truong: []` cho POST là đúng nếp các POST khác (dòng 29-60).
- A7: so_anh/ đủ 390 / 360 / 430 + doi_chieu_demo.md (vòng 1 đã đối chiếu; vòng này chỉ thêm `.gc-vi-nhap{margin-top:16px}` thay style viết thẳng).
- K1: thu_KHQUA1 đỏ trên gốc (3·11 / 27·41 theo bang_chung_do.txt), xanh ở HEAD (51·0 / 138·0, tôi đã chạy lại).
- K2: 16 đột biến trong dot_bien.py. 4 cái mới có chuỗi khớp code HEAD: ThanhToan.jsx:10, :161; ViTien.jsx:82; viTien.js:60. Lần chạy đột biến có ghi chép là trước HEAD (xem LỖI).
- K3: THIẾU — chưa có `npm test` toàn bộ ở HEAD, `--day-du`, cổng `tinh` + `chay`, `HEAD ĐÃ KIỂM`. Phiên chính sẽ chạy.
- K4: THIẾU — thử tay phải chờ POS gộp + bật QUA-TANG-1. Nhưng 1–3 thao tác cho chủ quán thử (LUAT §6.4) viết được ngay mà trang_thai.md vẫn chưa ghi.

(Trả lời 8 mục, CHƯA SOÁT ĐƯỢC, BÀI HỌC: chép nguyên ở dưới)
1. K3 — Bốn ca mới bắt đúng các đột biến tương ứng (VS-qua-nhan-theo-ban, VS-qua-menh-gia-cu 2.2 "230.000đ", VS-qua-loi-400 409 có code, VS-qua-ma-khoang-trang ca thuần). VS-qua-menh-gia-cu hợp lệ: `cuaTheQua.kho.lay()` có thật (duLieuKhach.js:23-41). VS-qua-loi-400 không mô phỏng lại đúng lỗi vòng 1 — cần ca K5. thu_KHDOI1 6→9 cửa: đỏ trên gốc 63·1, xanh ở HEAD.
2. K4 — `dungLayMoi` (ThanhToan.jsx:363-368) giống hệt đoạn tay cũ của nạp; hành vi nạp không đổi (thu_KHNAP1 128·0). Không còn chỗ nào đọc mệnh giá từ kho chung để hiện số tiền.
3. K5 — xuLyLoi chỉ nhận 4xx đã qua guiDonAnToan; GIA_DA_DOI, QUA_NHIEU_LAN, MA_NGOAI_GIO, MA_THE / MA_NAP, MA_MON đều return trước dòng 161; MA_PIN ném trước (dòng 192). Chỉ CHUA_CO_PIN / CACH_KHONG_KHOP rơi xuống nhánh quà. chuaBat / moNhan: chỉ 404 ẩn / chuyển; rỗng giữ đủ; 5xx giữ ô nhập + Thẻ đã mua, riêng lối vào ở Ví bị ẩn.
4. K1 — xem LỖI. 5. Đường tiền: App không tự tính; "Người nhận được" = vao_tk lấy MỚI; tổng = bg.tong; chỉ QR; tuyGui = KHONG_MA; không lưu mã; không tự gửi. 6. P1: không có dist/. 7. như trên.
8. Đơn giản: khoaTt / dongMot / k('qr','phu') và tuy / tuyGui là code nắn theo bài cũ đọc chữ nguồn (thu_KHADMIN2, thu_KHVC2). ThanhToan.jsx:10 và ViTien.jsx:14 import từ pages/TheQua.jsx — giữ vì duLieuKhach.js ngoài Phạm vi, nên chuyển ở việc sau.

CHƯA SOÁT ĐƯỢC: chạy lại bài thử trên gốc / 60a32e6; dot_bien.py ở HEAD; npm test toàn bộ (gồm K10); --day-du; tu_chay/cong.js — theo dặn. Hành vi POS thật. Thử tay điện thoại / Zalo / App iPhone.

BÀI HỌC:
- KHOÁ: sửa code xong (kể cả commit "nhỏ" để chiều bài cũ, như `595e770`) phải chạy lại `dot_bien.py` và ghi lại bang_chung_do.txt. Cổng nên so commit ghi trong bằng chứng với HEAD.
- KHOÁ: nhánh bắt lỗi kiểu "mọi 4xx có code" ở việc tiền phải kèm ca K5 cho từng mã đã biết đi trước nó (`GIA_DA_DOI`, `QUA_NHIEU_LAN`, ngoài giờ), và đột biến "chuyển nhánh lên trước".
- NGUYÊN TẮC (nhắc lại vòng 1, giờ có thêm chứng cứ): bài cũ đọc chữ nguồn (thu_KHADMIN2, thu_KHVC2, thu_KHUI3d, thu_KHXEM1) tiếp tục ép code viết vòng (`khoaTt`, `k('qr','phu')`). Nên chuyển các bài đó sang kiểm hành vi.
- NGUYÊN TẮC: sửa code thì sửa luôn chú thích và hồ sơ mô tả nó trong cùng commit. Ở đây chú thích ThanhToan.jsx:56 và bảng trong trang_thai.md đều trái với code.
```
(Phần "Trả lời 8 mục" của báo cáo gốc dài, đã rút gọn câu chữ nhưng giữ nguyên ý và số dòng; các mục ĐẠT/LỖI/NGHI NGỜ/NGHIỆM THU/BÀI HỌC chép nguyên.)

## Sửa sau soát vòng 2 (commit 5773bb7 + hồ sơ)
- 7 ca K5 mới (thu_KHQUA1): ở thẻ quà, `GIA_DA_DOI` / `QUA_NHIEU_LAN` / `NGOAI_GIO` KHÔNG hiện "Về Thẻ quà tặng"; `GIA_DA_DOI` mở lại nút đặt. Đột biến `VS-qua-loi-truoc` (chuyển nhánh quà lên đầu `xuLyLoi`) → ĐỎ 141·4.
- Nhánh quà dời lên TRƯỚC `CHUA_CO_PIN` / `CACH_KHONG_KHOP` (đơn quà chỉ QR — không mời đặt PIN; nghi ngờ 2 của vòng 2).
- Chú thích ThanhToan.jsx:56 sửa theo code (lấy MỚI).
- Chạy lại `dot_bien.py` ở HEAD 5773bb7: 17/17 ĐỎ (số từng con ở bang_chung_do.txt). Bài trên gốc: 30·44 (Chromium), 3·11 (không trình duyệt).
- Hồ sơ: bảng Chỗ vá (lối vào `!!mg.dl && !mg.chuaBat`, ô nhập `moNhan`), ghi `thu_KHNAP1` là bài cũ thứ 4 đỏ (sửa ở code 595e770), bỏ dòng "Chặn C1 / C5" cũ.
- Không làm (ghi lại): ThanhToan ghi mệnh giá mới vào kho `cuaTheQua` — cùng khuôn gói nạp, không phải số dùng để trả tiền.
- Vòng 2 không thấy lỗi hành vi mới trong `src/`; vẫn soát vòng 3 (vòng cuối theo `so_vong_sua_toi_da`) sau `--day-du` để kiểm phần sửa vòng 2.

## Kết quả `--day-du` (HEAD 5773bb7 — src/ như HEAD cuối)
- `node kiem_tra_truoc_khi_giao.js --day-du` → **85 đạt · 0 hỏng** (mọi `cong_cu/thu_*.js` xanh, K10 chữ cứng chỉ giảm ✓, dựng app ✓, `dist/` chỉ gọi `/api/kh` + `/api/nd` ✓).
- Các lần trước: lần 1 (60a32e6) đỏ `thu_KHADMIN2`, `thu_KHDOI1`, `thu_KHKHOP1`; lần 2 (sau 66e84ac) đỏ `thu_KHNAP1` — đã sửa, xem các mục "Sửa sau soát".
- Sau 5773bb7 chỉ đổi `cong_cu/thu_KHQUA1.js`, `dot_bien.py`, hồ sơ — bài thử chạy riêng xanh (150·0 / 51·0); cổng dưới chạy lại toàn bộ.

## Soát độc lập /ra-soat — vòng 3 (05.12, HEAD lúc soát a8962a2, src/ = 5773bb7) — chép nguyên
```
KHÔNG ĐẠT (nhẹ). Vòng 3 không thấy lỗi hành vi nào trong `src/`. Còn đúng một chỗ hở: việc dời nhánh quà lên TRƯỚC `CHUA_CO_PIN` / `CACH_KHONG_KHOP` đổi hành vi ở đường tiền nhưng không có ca thử, không có đột biến, trong khi hồ sơ ghi như đã có. Sửa được bằng 1 ca Chromium + 1 đột biến, hoặc sửa lại câu trong hồ sơ.

Tôi chỉ đọc, không sửa tệp nào, không commit. Lệnh đã chạy ở HEAD a8962a2 (src/ giống hệt 5773bb7, `git diff 5773bb7 HEAD --stat` chỉ có 2 tệp hồ sơ):
- thu_KHQUA1: 145 đạt · 0 hỏng (Chromium); 51 đạt · 0 hỏng (KHONG_TRINH_DUYET=1, khớp `SỐ CA` 51)
- thu_KHDOI1: 64·0 (KHONG_TRINH_DUYET=1, khớp `SỐ CA`)
- thu_KHNAP1: 128·0
- thu_KHMUA1b: 260·0
- thu_KHMUA1c: 112·0 (hai bài cũ có `CHUA_CO_PIN` / `CACH_KHONG_KHOP`)

LỖI TÌM ĐƯỢC:
- src/pages/ThanhToan.jsx:158-162 và viec/KH-QUA-1/trang_thai.md:54 — K3 + K1.
  - Vòng 2 dời nhánh `cheDoQua && 4xx && code` lên trước `CHUA_CO_PIN` / `CACH_KHONG_KHOP`. Đây là đổi hành vi thật: trước đó, ở thẻ quà mà POS trả `CHUA_CO_PIN` thì hiện nút "Đặt PIN" (dòng 324, `canPin`) cùng nút "Về Thẻ quà tặng"; nay chỉ còn "Về Thẻ quà tặng". `CACH_KHONG_KHOP` nay không còn gọi `toi.taiLai()`.
  - Không ca thử nào ghim việc này: `grep CHUA_CO_PIN cong_cu/thu_KHQUA1.js` ra rỗng. Đột biến `VS-qua-loi-truoc` (dot_bien.py:37) chỉ kiểm nửa "SAU các mã đã biết". Nếu đặt lại dòng `CHUA_CO_PIN` lên trên nhánh quà thì không bài nào đỏ.
  - Vậy mà bảng "Chỗ vá → đột biến" (trang_thai.md:54) ghi "nhánh quà đặt SAU mã đã biết … TRƯỚC PIN / ví" và gán cho `VS-qua-loi-truoc`, như thể đã có bài bắt. LUAT §6.1 đòi đỏ trước khi vá.
  - Rủi ro thực tế thấp: đơn quà chỉ QR (`dungViCho`) nên POS khó trả `CHUA_CO_PIN`.
  - Cách sửa, chọn một: (a) thêm ca Chromium `kich: [{ st: 400, o: { code: 'CHUA_CO_PIN' } }]` ở `/uudai/thequa/mua?menh=2`, kiểm KHÔNG có nút "Đặt PIN" và CÓ "Về Thẻ quà tặng"; thêm đột biến chuyển `if (e.code === 'CHUA_CO_PIN') datCanPin(true);` lên trước nhánh quà. Hoặc (b) sửa dòng 54 cho đúng: nửa "TRƯỚC PIN" chưa có bài thử.

NGHI NGỜ:
- thu_KHQUA1.js:446-453 — 3 ca K5 chỉ kiểm phủ định ("KHÔNG có Về Thẻ quà tặng") sau `waitForTimeout(800)`. Không kiểm rằng POST /don đã thật sự gửi (`S.datDon.length === 1`), cũng không kiểm tác động riêng của từng nhánh (lời "Giá vừa đổi", đếm ngược QUA_NHIEU_LAN, `chanPos` của NGOAI_GIO). Nếu bấm trượt hoặc POS giả trả chậm hơn 800 ms, ca sẽ xanh suông. Hiện ca có phân biệt được: đột biến `VS-qua-loi-truoc` đỏ 141·4, khớp 3 ca "Về Thẻ quà" + 1 ca "nút mở lại". Nhưng ca nên kiểm thêm một điều khẳng định.
- Còn từ vòng 1 và 2, chưa chốt, không phải lỗi mới:
  - phiếu bản 2 ↔ bản 3 (P2 / P5 / P6, `da_nhap_truoc`, `GIFT_DA_HUY`; luật C4 có thể báo "đã nhận" sai khi thẻ chia cho nhiều người) — phải chốt trước khi gộp;
  - mã từ link mất nếu đăng nhập trong Zalo / iOS làm tải lại trang.

Kiểm các lỗi vòng 2 đã sửa:
1. Ca K5 cho mã đã biết — ĐÃ SỬA. Có 7 ca (3 `them` × [1 kiểm + 1 kiểm "không lỗi JS"] + 1 kiểm GIA_DA_DOI), nên 138 → 145 là đúng. Chuỗi gốc của đột biến xuất hiện đúng 1 lần (`grep -c` = 1), nên áp được.
2. Bằng chứng đột biến cũ hơn HEAD — ĐÃ SỬA. bang_chung_do.txt ghi 17/17 ĐỎ ở 5773bb7, và src/ cùng dot_bien.py không đổi sau commit đó. Bài trên gốc 30·44: +6 so với 27·41 là đúng, vì trên gốc mỗi ca K5 dừng giữa chừng nên chỉ đếm 2 kiểm.
3. Hồ sơ ViTien (`!!mg.dl && !mg.chuaBat`, `moNhan`) — ĐÃ SỬA (trang_thai.md:52). `thu_KHNAP1` đã được ghi là bài cũ thứ 4 (dòng 154).
4. Dòng "130/130… 12/12" / "Chặn C1 / C5" — ĐÃ BỎ. Chỉ còn trong lịch sử đã ghi ngày và trong bản chép báo cáo vòng 2.
5. Chú thích ThanhToan.jsx:56 — ĐÃ SỬA, khớp `dungLayMoi` ở dòng 104.

Trả lời 8 mục:
1. K3 — Ca K5 mới có bắt việc dời nhánh lên trên các mã đã biết (đột biến đỏ 141·4). Không bắt việc dời quanh PIN / ví (xem LỖI).
2. K4 — Không có đường song song mới. Bản sửa vòng 2 chỉ đổi thứ tự trong `xuLyLoi`. Nhánh quà vẫn theo khuôn nạp: `laLoiNap` ở datDon.js:140, cùng `datMonLoi`.
3. K5 — Ở thẻ quà, các luồng đi qua nhánh quà (ThanhToan.jsx:160) là POST /don trả 4xx có `code`, trừ:
   - `loiGiao` (không có giao), GIA_DA_DOI, QUA_NHIEU_LAN, `NGOAI_GIO` / `QUA_GIO_NHAN_DON` (dòng 44), `MA_THE` / `MA_NAP`, `MA_MON` — các mã này return trước;
   - `KHONG_BIET` (trước, dòng 183), `CHUA_MO` (không có `status`, datDon.js:13), `MA_PIN` (ném trước, dòng 193; đơn quà luôn QR nên không tới);
   - `cu && QUA_NHIEU_LAN` → vẫn tới nhánh đếm ngược;
   - `cu && GIA_DA_DOI` → return trước.
   Đi vào nhánh quà nay có thêm `CHUA_CO_PIN` / `CACH_KHONG_KHOP` (khoá + "Về Thẻ quà", không mời PIN), cùng 401 / GIFT_* / mã lạ như trước. Chế độ không phải quà không đổi (điều kiện `cheDoQua`; bài MUA1b / MUA1c xanh).
4. K1 — Hồ sơ khớp code HEAD, trừ dòng 54 (xem LỖI). trang_thai.md chưa ghi kết quả `--day-du` 85·0 ở 5773bb7. Chỉ có tên commit a8962a2 nói "sau --day-du"; nên ghi số cụ thể khi lập báo cáo.
5. Đường tiền — Không đổi:
   - App không tự tính tiền; đơn quà chỉ QR; `tuyGui` không có mã giảm;
   - nhánh lỗi chỉ khoá nút (đi theo hướng an toàn), không xoá / gửi lại gì thêm;
   - bản ghi "chưa rõ" vẫn xử lý trước `xuLyLoi`.
6. P1 — Không có `dist/` trong `git diff b2beeec^ HEAD --name-only` (đếm 0).
7. Nghiệm thu — xem dưới.
8. Đơn giản — Bản sửa vòng 2 là tối thiểu (dời 2 dòng + 2 dòng chú thích), không thêm code. Phần "code nắn theo bài cũ đọc chữ nguồn" (`khoaTt`, `tuy` / `tuyGui`) vẫn như vòng 1 / 2 đã ghi.

NGHIỆM THU: 9/11 · mục thiếu: K3 (một phần), K4. Cả hai chỉ thiếu vì phiên chính chưa chạy cổng / chưa thử tay, tách khỏi lỗi code.
- A1–A7 có bằng chứng (ca trong thu_KHQUA1 / thu_KHDOI1, canTuPos 3 cửa, so_anh 390 / 360 / 430 + doi_chieu_demo.md). A3: đường cầu nối hoãn theo C5 đã duyệt.
- K1: đỏ trên gốc (3·11 / 30·44), xanh ở HEAD (51·0 / 145·0 — tôi đã chạy lại).
- K2: 17 đột biến, 17/17 ĐỎ ở 5773bb7; có ca K5 cho đường hợp lệ (mua QR, nhập đúng mã, 3 mã đã biết). Thiếu đột biến cho nửa "TRƯỚC PIN" (LỖI ở trên).
- K3: `--day-du` 85·0 theo lời phiên chính (chưa ghi số vào trang_thai.md), so_anh có. THIẾU: cổng `tinh` + `chay`, `HEAD ĐÃ KIỂM` — phiên chính ghi sau vòng soát này.
- K4: THIẾU — chờ POS gộp + bật thẻ quà. 1–3 thao tác thử tay (LUAT §6.4) phiên chính sẽ ghi sau.

CHƯA SOÁT ĐƯỢC:
- Chạy lại bài thử trên gốc; `dot_bien.py`; `--day-du`; `npm test` toàn bộ; `tu_chay/cong.js` — theo dặn.
- Hành vi POS thật (mã lỗi thật cho đơn gift, có bao giờ trả `CHUA_CO_PIN` cho đơn QR không).
- Thử tay trên điện thoại / trình duyệt Zalo / App iPhone.

BÀI HỌC:
- KHOÁ: mỗi lần đổi thứ tự nhánh lỗi ở đường tiền thì đổi hành vi ở CẢ HAI phía. Cần một ca + một đột biến cho mỗi phía, và bảng "Chỗ vá → đột biến" chỉ được gán mỗi đột biến cho đúng phần nó bắt.
- NGUYÊN TẮC: ca K5 kiểu phủ định ("không hiện X") phải kèm ít nhất một kiểm khẳng định rằng yêu cầu đã gửi và lỗi đã được xử lý (vd đếm POST, lời lỗi hiện ra), để không xanh suông khi bấm trượt hoặc POS giả trả chậm.
```

## Sửa sau soát vòng 3 (commit b0ba853 — chỉ bài thử + đột biến, src/ không đổi) — hết 3 vòng sửa
- Chọn cách (a): ca Chromium "thẻ quà: POS trả CHUA_CO_PIN → có "Về Thẻ quà tặng", KHÔNG "Đặt mã PIN", đúng một POST /don"; đột biến `BV-qua-pin-truoc` (đặt lại `CHUA_CO_PIN` lên trên nhánh quà) → ĐỎ 149·1.
- 3 ca K5 thêm kiểm khẳng định: đúng MỘT POST /don và lời lỗi POS đã hiện (GIA_DA_DOI: nút đặt mở lại) — chờ bằng `doi` thay `waitForTimeout(800)`.
- Bảng Chỗ vá tách hai dòng: `VS-qua-loi-truoc` (nửa "SAU mã đã biết"), `BV-qua-pin-truoc` (nửa "TRƯỚC PIN").
- Chạy lại: bài 150·0 (Chromium) / 51·0 (không trình duyệt); trên gốc 31·45 / 3·11; `dot_bien.py` 18/18 ĐỎ ở b0ba853.
- Đã dùng đủ 3 vòng soát (`so_vong_sua_toi_da`); không mở vòng 4. Phần sửa vòng 3 chỉ là bài thử + đột biến đúng như người soát đề xuất (a), có bằng chứng chạy thật ở trên — chat soát cuối xem lại.

## Thao tác thử tay cho chủ quán (sau khi POS gộp + bật QUA-TANG-1) — K4
1. Đăng nhập App → Ví → "Thẻ quà tặng" → chọn mệnh giá 100.000 → "Mua thẻ" → màn Thanh toán chỉ có Quét QR (không ví / mã giảm / điểm) → trả bằng app ngân hàng → đơn chuyển "Thẻ quà sẵn sàng" → "Xem thẻ đã mua".
2. Ở thẻ vừa mua bấm "Chia sẻ" → gửi qua Zalo cho máy khác → máy kia mở link (chưa đăng nhập) → thanh địa chỉ chỉ còn `/nhanqua` (không còn mã) → "Đăng nhập để nhận" → đăng nhập / đăng ký → quay lại đúng màn, ô mã đã điền → bấm "Nhận" → "Đã cộng X vào tài khoản", số dư Ví tăng đúng X.
3. Trên máy thứ hai, dán lại CÙNG mã (thử thêm dấu cách giữa các nhóm) → bấm "Nhận" → POS báo mã đã dùng (không cộng lần hai).

## Báo cáo 7 mục
**VIỆC** — KH-QUA-1 Thẻ quà tặng (phiếu bản 2, phương án A mọi mục): mua thẻ bằng QR, Thẻ đã mua + Chia sẻ, nhập mã ở Ví và link `/nhanqua?ma=`, dòng `gift_card` ở lịch sử Ví.

**ĐÃ SỬA** — `src/api.js` (3 cửa), `src/datDon.js`, `src/gio.js`, `src/viTien.js`, `src/App.jsx` (tuyến `thequa` / `thanhtoanqua` / `nhanqua`, mã link), `src/duongDan.js`, `src/pages/TheQua.jsx` (mới), `src/components/NhapMaQua.jsx` (mới),
`src/pages/ViTien.jsx`, `src/pages/ThanhToan.jsx` (khối nạp dùng chung cho quà, `dungLayMoi`), `src/pages/TheoDoiDon.jsx`, `src/pages/Don.jsx`, `src/giaoDien/the_qua.css` (mới), `src/noiDung/nd/viTien.js` (khoá `gc.*`, công tắc `hien.gc.*` / `hien.vt.*`), `src/noiDung/manNhom.js`,
`src/kiemKhop/canTuPos.js`, `kiem_tra_truoc_khi_giao.js` (`DA_HEN_POS` +3). Số dòng code: +516 / −70 trên 17 tệp (danh mục nội dung chiếm +83) — trong mức ≤ 600 (1,5 × 400) kế hoạch đã nêu.
Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin; mục mới tới được ở /admin: Đi tới màn (`thequa`, `thanhtoanqua`, `nhanqua`) → Chữ của màn này / Tìm chữ (bài `thu_KHADMIN2` xanh).

**BÀI THỬ** — mới `cong_cu/thu_KHQUA1.js`: gốc 3·11 (không trình duyệt) / 31·45 (Chromium) → đã vá 51·0 / 150·0. Bài cũ sửa `cong_cu/thu_KHDOI1.js` (K8 6 → 9 cửa): gốc 63·1 → 64·0 / 182·0.
18 đột biến, 18/18 ĐỎ. `--day-du` 85·0 (5773bb7). Cổng: xem mục dưới.
Nghiệm thu, từng mục:
- A1 có — ca "A1 api.js ×3", "DA_HEN_POS 3 cửa / giữ cửa cũ" (thu_KHQUA1), K8 9 cửa (thu_KHDOI1).
- A2 có — ca "A2 thân bao-gia / POST /don không pin / ma_giam / vouchers", "Quét QR · 200.000đ dù ví đủ", "bấm đúp → MỘT POST", dungViCho; đột biến VS-qua-tra-vi.
- A3 có — ca "4 thẻ đã mua", Chia sẻ chỉ `chua_nhap`, chiaSeQua ×6, navigator.share đúng link; cầu nối iPhone hoãn theo C5 (Phát hiện).
- A4 có — /nhanqua xoá `?ma=`, ô điền sẵn trước / sau đăng nhập, không POST khi chưa bấm, bấm hai lần → một POST, 4 mã lỗi, chưa rõ không tự gửi lại, 401 ở lại, mã có dấu cách, kho trình duyệt không chứa mã.
- A5 có — "nhanLoaiVi", "dòng gift_card → Nhận thẻ quà tặng, +120.000đ".
- A6 có — "A6 canTuPos ×2" + 3 dòng `co:false` `viec_pos: 'QUA-TANG-1'`.
- A7 có — `so_anh/` 390 / 360 / 430 (demo, App, lech_*) + `doi_chieu_demo.md`.
- K1 có — đỏ trên gốc / xanh sau vá như trên, chạy cả `KHONG_TRINH_DUYET=1`.
- K2 có — 18 đột biến VS / BV, 18/18 ĐỎ; ca K5 đường hợp lệ (mua QR khi quán đóng, nhập đúng mã, mã đã biết GIA_DA_DOI / QUA_NHIEU_LAN / NGOAI_GIO).
- K3 có — `--day-du` 85·0; cổng `chay` (mục dưới); `HEAD ĐÃ KIỂM` ở cuối tệp.
- K4 THIẾU (chờ POS) — 3 thao tác thử tay ghi ở trên; máy không thử được trên điện thoại thật.

**ĐÃ RÀ K4** — grep `laNap|laDonChiNap|cheDoNap|coDoUong|dungViCho|monDatLai|tenGui|laThe(|laDonChiThe`: ~25 dòng / 7 tệp; nhánh `gift` có ở gio.js, datDon.js, ThanhToan.jsx, TheoDoiDon.jsx, Don.jsx; không cần ở baoDonXong.js, boDongDaGui, `dongNapCuaDon`, sw.js.
Khuôn lấy dữ liệu: Thanh toán lấy mệnh giá MỚI như gói nạp (`dungLayMoi` dùng chung).

**CHƯA KIỂM** — POS thật (QUA-TANG-1 chưa gộp): mã lỗi thật cho đơn gift, 404 khi chưa bật, P1–P7; phiếu bản 3 / bản trả lời POS 05.12 (không có trong kho — xem `## Câu hỏi`). Thử tay điện thoại, trình duyệt Zalo, App iPhone (Chia sẻ đi `navigator.share`).
Mã từ link mất nếu đăng nhập làm tải lại trang (Zalo / iOS) — chưa thử được. Luật C4 có thể báo "đã nhận" sai khi một thẻ chia cho nhiều người (bản 3 P6 chữa).

**GIT** — nhánh `viec/KH-QUA-1`, mọi commit đã push; không gộp, không PR. Mốc `b2beeec`.

**BÀI HỌC** — xem mục `## Bài học`.

## Bài học
| Sự cố | Ngăn | Việc / đề xuất |
|---|---|---|
| 4 bài CŨ đỏ vì đọc CHỮ NGUỒN (regex): `thu_KHVC2.js:134`, `thu_KHUI3d.js:82`, `thu_KHXEM1.js:121`, `thu_KHADMIN2.js` (bảng `TEP_MAN` viết tay, `'qr.phu'`) → code phải viết vòng (`tuy`/`tuyGui`, `khoaTt`, if/else `donPhien`) | **KHOÁ** (đề xuất, ngoài Phạm vi việc này) | Việc sau: chuyển 4 bài sang kiểm hành vi (gọi hàm / Chromium); `thu_KHADMIN2` suy `TEP_MAN` từ `App.jsx` thay bảng tay. Ca đỏ: thêm tuyến mới dùng lại màn cũ (như `thanhtoanqua` → ThanhToan) mà không sửa bài → hiện ĐỎ oan. Luật soát: "commit sửa code chỉ để khớp regex bài cũ → sửa bài". |
| `thu_KHDOI1` ghim `DA_HEN_POS` ĐÚNG 6 cửa, trái phiếu A1 (thêm 3) — chỉ lộ ở `--day-du` | **NGUYÊN TẮC** (đề xuất `KHUON_LOI.md` K11) | "Đã gây: KH-QUA-1. Dấu hiệu: phiếu thêm cửa `DA_HEN_POS`. Chặn: phiếu ghi `thu_KHDOI1.js` vào Phạm vi + sửa ca K8 trong cùng việc." |
| Soát vòng 1: NHẬN thẻ (khách đã trả tiền) bị gắn vào danh sách đang BÁN; Thanh toán quà đọc kho chung trong khi khuôn nạp lấy mới | **NGUYÊN TẮC** (đề xuất `KHUON_LOI.md`) + **KHOÁ** (đã làm: ca rỗng / 503, đột biến VS-qua-nhan-theo-ban, VS-qua-menh-gia-cu) | "Đã gây: KH-QUA-1 vòng 1. Dấu hiệu: điều kiện hiện phần nhận / dùng đọc danh sách bán; đường song song chép giao diện mà không chép cách lấy dữ liệu. Chặn: ca POS rỗng / 5xx vẫn nhận; chép cả cách lấy dữ liệu của khuôn gốc." |
| Nhánh bắt "mọi 4xx có code" ở đường tiền: thiếu ca K5 cho mã đã biết (vòng 2) và cho phía "trước PIN" (vòng 3) | **KHOÁ** (đã làm: 4 ca + VS-qua-loi-truoc, BV-qua-pin-truoc) | Nguyên tắc kèm: đổi thứ tự nhánh lỗi thì mỗi phía một ca + một đột biến; ca phủ định phải có kiểm khẳng định (đếm POST, lời lỗi). |
| Sửa code "nhỏ" (595e770) mà không chạy lại đột biến / không sửa hồ sơ, chú thích | **KHOÁ** (đề xuất, `tu_chay/` đóng băng) | Cổng so commit ghi trong `bang_chung_do.txt` (dòng đột biến) với commit cuối đổi `src/`; lệch → ✗. |
| `BV-qua-khoa-gui` xanh lần đầu: `.btn-disabled{pointer-events:none}` chặn bấm đúp trước khi tới khoá gửi | **KHOÁ** (đã làm trong bài: `element.click()` ×2 + POS giả chậm 300 ms) | Bài thử khoá gửi các việc sau dùng cùng cách. |
| 2 đột biến kế hoạch TƯƠNG ĐƯƠNG (VS-qua-ma-giam, BV-qua-giu-ma-dia-chi) | **BỎ** | Đã thay bằng đột biến có nghĩa; ghi lý do. |
| Phiếu đổi bản giữa chừng (bản 3 lên origin rồi bị gỡ) → nhánh lệch, máy dừng; tệp trả lời POS bản 3 không có trong kho | **NGUYÊN TẮC** (quy trình cho chat App KH) | Đẩy phiếu mới kèm mọi tệp nó dẫn; gỡ phiếu thì ghi một dòng lý do. Máy: câu hỏi bản 2 ↔ bản 3 vẫn mở ở `## Câu hỏi`. |
| Người gác chặn: `$'…'`, lệnh script ghép (`;` / hai `node`), tệp có cụm bí mật chưa commit, chữ cụm bí mật trong heredoc, `git add` thư mục, `until` / `pgrep` / `gh`, `merge` / `fetch main` | **BỎ** | Luật đã rõ trong skill; lỗi do máy viết lệnh, đã làm theo hướng dẫn. |

## Cổng (bước 11.4)
- `node tu_chay/cong.js chay . b2beeec^ HEAD viec/KH-QUA-1` (máy có Chromium) ở 31c0851: ✗ 4 lý do — A16 ×2 (`SỐ CA` 51 / 64 ≠ 150 / 182: cổng đếm số ca CÓ trình duyệt; tệp ghi số KHÔNG trình duyệt như GitHub — CLAUDE.md §9),
  A13 ×2 (`npm test` / `--day-du` đỏ, đầu ra không nêu bài nào hỏng). `npm test` chạy riêng ngay sau đó: 82 đạt · 0 hỏng → A13 do chạy nặng có trình duyệt, không phải lỗi bài.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . b2beeec^ HEAD viec/KH-QUA-1` (đúng điều kiện GitHub) ở 31c0851:
✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: 31c0851

## BẢN 3 (phiếu 05.12 15:45 — "BẢN 3 LÀ CHUẨN")

### Soát độc lập /ra-soat — bản 3 vòng 1 (05.12, `git diff 31c0851 HEAD`, HEAD lúc soát dc6546c) — chép nguyên
```
KHÔNG ĐẠT

Phạm vi đã soát: KH-QUA-1 bản 3, `git diff 31c0851 HEAD` (dc6546c), cả 9 file. Tôi không sửa file nào. Bài thử chạy được: `KHONG_TRINH_DUYET=1 node cong_cu/thu_KHQUA1.js` cho 54 đạt · 0 hỏng.

LỖI TÌM ĐƯỢC:
- **Lỗi 1 — src/pages/ThanhToan.jsx:160 + 312 + 48 (§11 / K4).** Ba câu P5 mới (`gc.loi.GIFT_KHONG_BAN | GIFT_KM_HET_LUOT | GIFT_TRA_TIEN_THAT`) hiện ra qua `canhBao(thongBao, '', khoaLoi(thongBao))`. Nhưng `KHOA_LOI_APP` ở dòng 47 không có các khoá `gc.loi.*`, nên `khoaLoi` rơi về `'tt.thongBao'`. Khoá này là mục KHOÁ "Lời POS" (src/noiDung/nd/donHang.js:87). Đường báo giá cũng mắc y như vậy: KhoiNap (ThanhToan.jsx ~388) gắn cứng `ndDau('tt.thongBao')` cho `loi`. Kết quả: ở /admin, câu App sửa được lại hiện 🔒 "Lấy từ POS", bấm vào thì mở sai mục. Bài thử không bắt được vì ca §11 chỉ kiểm "data-nd có trong danh mục", không kiểm đúng khoá. Ghi chú trong doi_chieu_demo.md ("ca §11 vẫn xanh") vì thế gây hiểu lầm. Cách vá: thêm `...MA_LOI_DON_QUA.map(c => 'gc.loi.'+c)` vào `KHOA_LOI_APP`, và cho KhoiNap nhận thêm khoá của `loi` (`chuLoiQua` trả `{chu, khoa}`).
- **Lỗi 2 — src/pages/ThanhToan.jsx:160 + 104 (K4, đường song song).** Lỗi P5 chỉ được đổi câu khi `cheDoQua`. Một đơn thẻ quà đang "chưa rõ" (`guiDo.than.mon.some(laQua)`, dòng 104) có thể được "Gửi lại đúng đơn này" từ Thanh toán ở chế độ khác (giỏ thường / nạp / thẻ). Khi đó POS trả `GIFT_KM_HET_LUOT` hay `GIFT_KHONG_BAN` thì lệnh rơi xuống `datThongBao(e.message)` ở dòng 163. Khách thấy lời POS nguyên văn, không có câu danh mục, không có nút "Về Thẻ quà tặng". So với đơn nạp: `laLoiNap` ở dòng 150 thì chạy ở mọi chế độ. Đếm: 2 chỗ hiện lỗi `/don` và `/gio/bao-gia` của đơn quà đã vá (dòng 160 và 273). Còn 1 đường gửi lại khác chế độ chưa vá. NhapMaQua đã đúng khoá (dòng 48 `ndDau(tb.khoa)`).

NGHI NGỜ:
- **Hợp đồng chưa ghi các trường mới.** `thiet_ke/HOP_DONG_API_KH.md` không có `gift-card`, `da_nhap_truoc`, `GIFT_DA_HUY`, `GIFT_KM_HET_LUOT` (grep rỗng). Bản 3 dựa vào thư TRA_LOI_POS_05122026.md cộng cơ chế DA_HEN_POS. Theo CLAUDE.md §1 (K1) thì phải ghi chú rõ là đang dựa vào "bản hẹn", chưa có hợp đồng.
- **Câu cho 200 thiếu `vao_tk`.** viTien.js:100: trả 200 `success` không có `vao_tk` và không có `da_nhap_truoc` cũng ra `da_nhan`. Câu `gc.nhan.daNhan` giờ là "Thẻ này đã được nhận vào tài khoản của bạn", nghe như khách đã nhập từ trước, trong khi đây là lần nhận đầu mà POS thiếu số. Không sai tiền, chỉ sai ý câu.
- **Che mã đè lên nhãn khoá POS.** `maHienThe` (viTien.js:81) là App che mã, nhưng `.gc-ma` vẫn gắn `ndDau('gc.pos')` ("Lấy từ POS"). Nếu POS che hết cả mã thì kết quả là `••••-••••-` (rỗng phần cuối).
- **Dữ liệu mẫu lệch dạng P3.** Bài thử dùng `QT-7K2M-9PXA` (dạng 2-4-4), không phải `XXXX-XXXX-XXXX`. Ghi chú dòng ví mẫu là `'Thẻ QT-****-4BCD'`, không phải dạng `"Gift card <4 ký tự cuối>"` của P7.
- **Ở 360 px dòng ngày xuống hàng giữa cụm.** so_anh/the_qua_360.png hiện "Mua 01/12/2026 · Hạn" rồi mới xuống "01/03/2027" (vỡ chữ nhẹ, không tràn ngang).

Trả lời từng mục được giao:
1. **K3 — bài thử có giá trị.** Bài bản 3 chạy trên code bản 2 ĐỎ (bang_chung_do.txt: 40·5 không trình duyệt, 144·19 có Chromium). 23 đột biến đều đỏ.
   - P5 phân biệt được câu danh mục với lời POS: kiểm `!/Lời POS/` cộng regex câu danh mục (thu_KHQUA1.js 424–430).
   - P6 `da_nhap_truoc`: có ca thuần (110) và ca Chromium (406–407).
   - P2: kiểm `auth === ''` cho `/gift-card` và có token cho `/da-mua` (318); bộ giả bắt header ở dòng 200.
   - Thiếu: không ca nào kiểm khoá `data-nd` của câu P5 (để lọt lỗi 1).
2. **K4.** `CUA_CONG_KHAI` so khớp bằng `includes` đúng nguyên chuỗi (api.js:77), nên `/gift-card/da-mua` và `/nhap` vẫn gửi token. Không còn chỗ nào dùng `gc.tt.<trạng thái>` cũ, `chuaRo` hay `daChuaRo` (grep rỗng). Đường lỗi đơn quà: xem lỗi 2.
3. **K5.**
   - 409 `GIFT_DA_NHAP` / `GIFT_DA_HUY` khớp theo code, không theo status.
   - 200 `da_nhap_truoc` không có `vao_tk` → câu chung, không có số.
   - Trạng thái rỗng → mã bị che, không chip, không nút Chia sẻ (an toàn).
   - `QT-****-4BCD` → `••••-••••-4BCD`.
   - Không thấy luồng hợp lệ nào bị chặn.
4. **K1.** doi_chieu_demo.md ghi "ca §11 (mọi data-nd có trong danh mục) vẫn xanh": đúng chữ nhưng che lỗi 1. ke_hoach.md mục 9: nhánh P5 "ở CẢ nhánh /don lẫn /gio/bao-gia" bỏ sót đường gửi lại (lỗi 2).
5. **Tiền.**
   - Nhãn "Khuyến mãi" chỉ so sánh `x.vao > x.tra` (TheQua.jsx:99), không tính ra số.
   - "Đã cộng" lấy `vao_tk`, "số dư mới" lấy `so_du_vi` của POS (viTien.js:98).
   - Không cho trả bằng tài khoản hay mã giảm: `KHONG_MA` (ThanhToan.jsx:80), `dungViCho` (datDon.js:178).
   - Không lưu mã thẻ trên máy (ca A4 thuần kiểm local/sessionStorage).
6. **P1 — dist.** `git ls-files dist` rỗng, `.gitignore` dòng 2 có `dist/`, diff không có tệp dist.
7. **Đơn giản.** Gọn. `bao()` trong NhapMaQua và `maHienThe` hợp lý. Gợi ý cho lỗi 1: `chuLoiQua` trả cả khoá để bỏ đường tra ngược theo chữ.

NGHIỆM THU: 15/18 mục có bằng chứng · mục thiếu:
- **§11 "mọi thứ mới có khoá + data-nd, sửa được ở /admin"** — ba câu P5 gắn nhầm `tt.thongBao` (lỗi 1).
- **P7** — không ca nào kiểm `ghi_chu` hiện dưới "Nhận thẻ quà tặng". Code có (ViTien.jsx:31), nhưng ca A5 (thu_KHQUA1.js:294) chỉ kiểm tên và số tiền.
- **P5 ×3 mã** — `GIFT_TRA_TIEN_THAT` chỉ được kiểm là có câu trong danh mục, không có ca luồng nào.

Các mục có bằng chứng:
- P2: A1 thuần + Chromium dòng 318 + đột biến BV-qua-cong-khai.
- P3: chữ mờ `gc.nhap.o` = `XXXX-XXXX-XXXX` (viTien.js nd). Chưa có ca thử, chấp nhận vì chỉ là chữ.
- P4: A2 dòng 74, 338, 344.
- P5 `GIFT_KM_HET_LUOT` ở báo giá và `GIFT_KHONG_BAN` ở POST /don: dòng 424–435 + BV-qua-loi-don.
- P6 ×4:
  - `da_nhap_truoc`: dòng 110 và 406.
  - 409 người khác: dòng 113 và 412–420.
  - `GIFT_DA_HUY`: dòng 111 + vòng lặp 385 + VS-qua-da-huy.
  - Không tự gửi lại: dòng 403 + VS-qua-gui-lai.
- UI ×7:
  - Biểu tượng + Khuyến mãi: dòng 316.
  - Mã đủ / mã che: 313–315 + VS-qua-ma-khong-che.
  - Chip 4 trạng thái: 313–315.
  - Hạn: 313.
  - Chia sẻ: 313–315.
  - Câu giữ kín: 312.
  - Số dư mới: 379.
- Ca thử / đột biến theo phiếu dòng 94: 3 đột biến mới có và đều đỏ, đã bỏ VS-qua-da-nhap-luon.
- K9: màu mới `#e7f8f1` có trong demo; còn lại dùng biến của demo.

CHƯA SOÁT ĐƯỢC:
- Không chạy được phần Chromium, `npm test` đầy đủ hay `--day-du`: `kiem_tra_truoc_khi_giao.js` quá 300 giây, tôi đã dừng. Con số 172·0 có Chromium là lấy từ bang_chung_do.txt, chưa tự xác nhận.
- Không chạy lại đột biến.
- Không thử /admin thật để xem 🔒 / ✎ trên câu P5; kết luận lỗi 1 là suy từ code: ThanhToan.jsx:48 cộng donHang.js:87.
- trang_thai.md chưa có mục tiến độ hay kết quả trình duyệt của bản 3 như CLAUDE.md §9 yêu cầu (có thể do còn đang làm).

BÀI HỌC:
- **KHOÁ (bài thử):** ca §11 phải kiểm `data-nd` của câu đang hiện TRỎ ĐÚNG khoá có `nd(khoa) === chữ hiện`, không chỉ kiểm khoá có trong danh mục. Câu App tự viết mà gắn khoá `khoa(...)` của POS phải làm bài đỏ.
- **NGUYÊN TẮC (KHUON_LOI.md):** khi thêm câu danh mục cho mã lỗi POS, phải grep mọi chỗ hiện `e.message` / `thongBao` / `loi` của cùng cửa ở MỌI chế độ màn, kể cả đường "gửi lại đơn chưa rõ" từ chế độ khác. Kèm theo: mọi `KHOA_LOI_APP` / bảng tra khoá theo chữ phải được mở rộng cùng lúc.
```

### Sửa sau soát bản 3 vòng 1 (commit 58600b0, 709ecdd, 6ff5acc)
- Lỗi 1: `KHOA_LOI_APP` thêm `gc.loi.<3 mã P5>` (`ThanhToan.jsx:47`); lỗi báo giá trong `KhoiNap` gắn `ndDau(khoaLoi(loi))` thay `tt.thongBao` cứng. Ca mới: "P5 <mã> → câu gắn ĐÚNG khoá data-nd=gc.loi.<mã>, không data-nd-khoa" (3 mã).
- Lỗi 2: `xuLyLoi` — 3 mã P5 đổi câu ở MỌI chế độ (đặt trước nhánh "quà 4xx có code"); ca mới "P5 gửi lại đơn quà chưa rõ từ Thanh toán đồ uống". Nút "Về Thẻ quà tặng" chỉ có ở màn thẻ quà
  (`veQua` chỉ App truyền cho tuyến `thanhtoanqua` — `App.jsx:298`); ở màn đồ uống nút khoá + "Về giỏ" như đơn nạp gửi lại khác chế độ (cùng khuôn `laLoiNap`).
- Nghi ngờ "200 thiếu vao_tk": `ketQuaNhap` chỉ `da_nhap_truoc` mới là `da_nhan`; thiếu số → `xong` + câu mới `gc.nhan.xongKhongSo` "Đã nhận thẻ quà vào tài khoản" (không bịa số). Ca thuần mới.
- Mục thiếu P7: ca "P7 dòng gift_card hiện NGUYÊN ghi_chu POS 'Gift card 4BCD'" (dữ liệu mẫu đổi theo dạng P7). Mục thiếu `GIFT_TRA_TIEN_THAT`: ca luồng POST /don 400 → câu danh mục + khoá + đúng khoá data-nd.
- Không sửa (giải thích): hợp đồng chưa ghi trường bản 3 — App dựa bản hẹn `DA_HEN_POS` + thư POS 05.12 (phiếu bản 3 dẫn); `thiet_ke/**` máy không được sửa. Mã mẫu `QT-7K2M-9PXA`: App không kiểm dạng mã (P3: POS tự chuẩn hoá) — giữ.
  `.gc-ma` gắn `gc.pos`: mã vẫn là dữ liệu POS, App chỉ che bớt khi hiển thị. 360 px: dòng ngày xuống hàng, không tràn (ca A7) — chấp nhận.
- Bài thử: trên code trước vá (dc6546c, cây nháp `git archive`, bài chép đè) Chromium 180 đạt · 5 hỏng (5 ca mới ✗); trên HEAD 709ecdd: 185 · 0; KHONG_TRINH_DUYET=1: 55 · 0.

### Soát độc lập /ra-soat — bản 3 vòng 2 (05.12, HEAD lúc soát 2 commit sau 6ff5acc — src/ như 709ecdd) — chép nguyên
```
ĐẠT (kèm 3 lỗi nhẹ, sửa không cần soát lại: 1 chú thích sai, 1 quy tắc CSS chết, 1 dòng kế hoạch cũ; không lỗi nào khách thấy, không lỗi tiền)

Tôi không sửa file, không commit. Đã chạy `KHONG_TRINH_DUYET=1 node cong_cu/thu_KHQUA1.js` cho **55 đạt · 0 hỏng**, và `thu_KHND3e.js` (bài này kiểm `khoaLoi` / `tt.thongBao` bằng regex nguồn) cho **24 · 0**.

**Phần sửa sau vòng 1: đúng và đủ.**
- Lỗi 1 đã vá: `ThanhToan.jsx:47` thêm `gc.loi.<3 mã>` vào `KHOA_LOI_APP`. `KhoiNap` dòng 396 gắn `ndDau(khoaLoi(loi))`, nhận `loi` đã qua `chuLoiQua(loiMa, loi)` ở dòng 275.
- Lỗi 2 đã vá: `ThanhToan.jsx:161` xử lý P5 ở mọi chế độ. Lệnh này đứng trước nhánh `cheDoQua 4xx` (dòng 162), sau `laLoiThe` / `laLoiNap` / `MA_MON`, và không trùng mã nào (`datDon.js:136,139`).
- "200 thiếu vao_tk": `viTien.js:100` giờ chỉ coi là `da_nhan` khi có `da_nhap_truoc`. `NhapMaQua.jsx:24` hiện câu `gc.nhan.xongKhongSo` (danh mục `nd/viTien.js:128`).

LỖI TÌM ĐƯỢC:
- `src/pages/ThanhToan.jsx:158` — Chú thích vẫn ghi "POS chưa có mã lỗi riêng (P5) → 4xx CÓ code…". Từ bản 3 POS đã có 3 mã P5, và dòng 161 xử lý riêng ngay dưới. Chú thích trái với code ngay cạnh, người sau đọc dễ hiểu sai. — K1 (hồ sơ / chú thích cũ hơn code)
- `src/giaoDien/the_qua.css:46` — Quy tắc `.gc-menh-ic .ico{ width; height; color:var(--pink-deep) }` không khớp phần tử nào. `TheQua.jsx:104` vẽ `<Med>`, mà Med ra `<svg class="med ">` (`BieuTuong.jsx:49`), không có lớp `.ico`. Màu hồng mong muốn không bao giờ áp vào, cỡ 28 là do thuộc tính `s={28}`. Vi phạm LUAT §3 "không để code chết"; ảnh so có thể lệch ý nếu cần màu này. Cũng ở tệp này, dòng 47: `.gc-km` lặp lại gần hết thuộc tính `.pill` của demo (phần tử đã mang cả `pill gc-km`), chỉ cần giữ `position/top/right`. — Đơn giản / §3
- `viec/KH-QUA-1/ke_hoach.md:191` — Dòng này ghi "khoá nút + 'Về Thẻ quà tặng' dùng nhánh bản 2 sẵn có". Code nay có nhánh P5 riêng ở mọi chế độ, và ở màn đồ uống thì hiện nút "Về giỏ", không phải "Về Thẻ quà tặng". `viTien.js:88` cũng ghi "nút Về Thẻ quà tặng" chung chung. Hai chỗ này chưa cập nhật theo phần sửa vòng 1 (trang_thai.md có ghi đúng). — K1

NGHI NGỜ:
- **K5, chặn nhầm (theo khuôn `laLoiNap` có sẵn).** Ở Thanh toán đồ uống, khi "Gửi lại đúng đơn này" cho đơn quà chưa rõ bị P5 (dòng 161):
  - App đặt `datMonLoi(true)` và chỉ đặt lại khi rời màn (chỉ có 4 chỗ gọi `datMonLoi`, đều là `true`: dòng 151/154/161/162).
  - Bản ghi quà đã xoá, nhưng nút đặt của giỏ đồ uống (hợp lệ) vẫn khoá tới khi khách bấm "Về giỏ" rồi quay lại.
  - Câu hiện ra là "…bạn chọn mệnh giá khác nhé", đi kèm nút "Về giỏ", nên lệch ngữ cảnh.
  - Ca thử "P5 gửi lại khác chế độ" (`thu_KHQUA1.js:524–531`) chỉ kiểm chữ, không kiểm trạng thái nút / nút phụ.
  - Không sai tiền, giống hệt đơn nạp. Nên ghi Phát hiện thay vì vá trong việc này.
- **`khoaLoi` tra khoá theo chữ** (`ThanhToan.jsx:48`, dùng ở 3 chỗ: dòng 312, 314, 396). `thongBao` lưu CHỮ chứ không lưu khoá. Nếu câu `gc.loi.*` đổi giữa lúc đang hiện (ví dụ /admin lưu nháp, hoặc kho nội dung tải bản mới khi màn đang mở), chữ cũ không còn bằng `nd(k)`, nên dòng đó rơi về 🔒 `tt.thongBao`. Hiếm, và có từ trước (`loi.GIA_DA_DOI` cũng mắc). Bỏ hẳn tra theo chữ thì cần `thongBao = {chu, khoa}`.
- **`khoaLoi` thay `'tt.thongBao'` cứng ở KhoiNap cho cả đơn nạp (dòng 396).** Lời POS của nạp chỉ gắn nhầm khoá App nếu trùng nguyên văn một câu App. Thực tế gần như không xảy ra, không chặn luồng nào.
- **Đếm K4.** Các chỗ hiện lỗi `/don` và `/gio/bao-gia` trong `ThanhToan.jsx`:
  - `xuLyLoi` (dòng 161, mọi chế độ);
  - `canhBao(thongBao)` (dòng 314) và `canhBao(chan)` (dòng 312), đều qua `khoaLoi`;
  - `KhoiNap loi` (dòng 275 + 396);
  - `loiGio` (dòng 315, lỗi giao, đúng 🔒);
  - `BangTien loi` (`GioHang.jsx:35`, không có `data-nd`; có từ trước, chỉ chế độ đồ uống/thẻ — giỏ không chứa dòng quà vì `laQua` không vào giỏ, `gio.js:18`).

  Không còn đường gọi `POST /don` nào khác cho đơn quà: `guiDonAnToan` chỉ được gọi ở `ThanhToan.jsx:115` và ở `DoiQua.jsx:29` (đổi điểm, cửa khác). `KhoiGiao.jsx:242` dùng `tt.thongBao` cho lỗi giao, đúng.
- `maHienThe` (`viTien.js:81`) nằm dưới nhãn 🔒 `gc.pos`. Mã đã bị POS che hết thì ra `••••-••••-` (rỗng phần cuối). Vòng 1 đã nêu, máy giải thích và giữ nguyên; chấp nhận được.

Trả lời 8 mục:
1. **K3.** Các ca mới đều đỏ trên bản chưa vá, và kiểm việc VẮNG mẫu nguy hiểm:
   - Khoá data-nd P5 (`thu_KHQUA1.js:432`): đòi một phần tử có `data-nd === gc.loi.<MÃ>`, không có `data-nd-khoa`, và chữ khớp. Trên dc6546c thì đỏ, vì chỉ có `tt.thongBao`.
   - Gửi lại khác chế độ (524–531): kiểm `!/Lời POS/` và thân gửi là ĐƠN QUÀ cũ.
   - P7 (296): kiểm "Gift card 4BCD". Phần code đã có từ bản 2 nên đây là ca bổ sung độ phủ, không có đột biến riêng.
   - 200 thiếu `vao_tk` (109): ca thuần, đỏ trên dc6546c (khi đó trả `da_nhan`).
   - `GIFT_TRA_TIEN_THAT` (425): ca luồng 400.
   - Bốn đột biến mới trong `dot_bien.py` (BV-qua-khoa-loi-don, BV-qua-khoa-bao-gia, BV-qua-p5-moi-che-do, VS-qua-xong-khong-so): mỗi cái đều có ca bắt được, tôi đã đối chiếu từng chuỗi với code.
2. **K4.** Xem phần đếm ở NGHI NGỜ. Mọi đường hiện P5 đều trỏ đúng khoá `gc.loi.*`. Chỗ còn tra theo chữ: `khoaLoi`, 3 chỗ dùng.
3. **K5.**
   - P5 không trùng `MA_THE` / `MA_NAP` / `MA_MON` / `MA_NGOAI_GIO`. Thư POS dòng 8 nói 3 mã này chỉ dành cho dòng gift.
   - 4xx có mã thì `loaiLoi` coi là `chua_tao` (`datDon.js:144`), nên bản ghi bị xoá đúng.
   - `khoaLoi(loi)` cho đơn nạp vẫn ra `tt.thongBao`.
   - 200 thiếu `vao_tk` ra "xong" và câu không có số.
   - Chặn nhầm nhẹ ở màn đồ uống: xem NGHI NGỜ.
4. **K1.** `ThanhToan.jsx:158`, `ke_hoach.md:191`, `viTien.js:88` (xem LỖI). Hợp đồng `/api/kh` chưa ghi các trường bản 3. App dựa vào DA_HEN_POS và thư POS 05.12, trang_thai.md có ghi rõ, nên chấp nhận.
5. **Tiền.**
   - Không tự tính: nhãn "Khuyến mãi" chỉ so `x.vao > x.tra` (`TheQua.jsx:99`).
   - "Đã cộng" / "số dư mới" là số POS trả (`viTien.js:99`).
   - Chỉ trả QR: `dungViCho` loại dòng quà (`datDon.js:178`); `tuyGui = KHONG_MA` (`ThanhToan.jsx:81`).
   - Không lưu mã thẻ trên máy (ca A4: không dùng localStorage / sessionStorage).
6. **dist.** `git ls-files dist` = 0 tệp.
7. **Nghiệm thu.** Xem dòng NGHIỆM THU dưới.
8. **Đơn giản.** CSS chết và `.gc-km` lặp `.pill` (xem LỖI). Còn lại gọn.

NGHIỆM THU: 21/21 mục có bằng chứng · mục thiếu: không có (P3 chỉ có chữ mờ trong danh mục, không có ca thử — chấp nhận, đúng như vòng 1)
- **P2:** `api.js:36`; ca Chromium `thu_KHQUA1.js:319` (`/gift-card` không có `auth`, `/da-mua` có); đột biến BV-qua-cong-khai.
- **P3:** `gc.nhap.o` = `XXXX-XXXX-XXXX` (`nd/viTien.js:122`).
- **P4:** ca thử dòng 74 (`{loai:'gift', ma_menh_gia}`, không `so_luong`).
- **P5, 3 mã:**
  - `GIFT_KM_HET_LUOT` (báo giá), `GIFT_KHONG_BAN` (đặt đơn), `GIFT_TRA_TIEN_THAT` (đặt đơn, 400): vòng lặp ở dòng 425–437, có kiểm khoá data-nd.
  - Thêm ca gửi lại khác chế độ (524).
- **P6, 4 ý:**
  - `da_nhap_truoc`: ca thuần (110) và Chromium (398–409).
  - 409 = người khác: dòng 414–421.
  - `GIFT_DA_HUY`: dòng 112, 387.
  - Không tự gửi lại: dòng 398 trở đi.
- **P7:** dòng 296.
- **UI, 7 ý:** biểu tượng + Khuyến mãi (316), mã đủ / che (313–315), chip 4 trạng thái (313–315), hạn (313), Chia sẻ (313–315), câu giữ kín (312), số dư mới (381).
- **Ca thử / đột biến theo phiếu dòng 94:** đã bỏ VS-qua-da-nhap-luon. Có VS-qua-da-nhap-cua-minh, BV-qua-cong-khai, VS-qua-da-huy. bang_chung_do.txt:51 ghi cả 27 đột biến đều đỏ.
- **§11:**
  - Khoá mới nằm trong danh mục `nd/viTien.js`.
  - `data-nd` đúng khoá (ca 432).
  - Tới được ở /admin: nhóm "Thanh toán thẻ quà", "Nhập mã thẻ quà", "Thẻ quà tặng" gắn tuyến ở `manNhom.js:23,25–27`; ca "§11 manNhom" xanh.
- **K9:** `#e7f8f1` có trong demo (grep ra 2 lần). Còn lại dùng biến của demo.

CHƯA SOÁT ĐƯỢC:
- Không tự chạy phần Chromium (185·0 lấy từ bang_chung_do.txt:50), không chạy `npm test` đầy đủ, `--day-du`, đột biến hay cổng — theo lệnh không chạy.
- Không mở /admin thật để xem ✎ / 🔒 trên câu P5; kết luận dựa vào code và ca 432.
- Không xem ảnh so 360 / 390 / 430 của bản 3.
- Không biết POS trả mã HTTP nào cho P5 (thư POS không ghi). App xử lý theo `code` nên không phụ thuộc mã HTTP, trừ khi POS trả 5xx.

BÀI HỌC:
- **NGUYÊN TẮC:** Sửa hành vi thì grep lại mọi chú thích và kế hoạch nhắc tới cái cũ (ở đây "POS chưa có mã lỗi riêng" còn sót).
- **KHOÁ đề xuất (bộ kiểm):** Mỗi bộ chọn CSS mới trong `src/giaoDien/*.css` phải khớp ít nhất một phần tử trong lần chụp Chromium của bài thử, để bắt quy tắc chết kiểu `.gc-menh-ic .ico`.
- **NGUYÊN TẮC:** Trạng thái lỗi nên lưu `{chu, khoa}` thay vì tra ngược khoá theo chữ.
```

### Sửa sau soát bản 3 vòng 2 (lỗi nhẹ — người soát ghi "sửa không cần soát lại")
- `ThanhToan.jsx` chú thích nhánh quà cập nhật theo P5 bản 3; `viTien.js` chú thích `MA_LOI_DON_QUA` ghi đúng nút theo màn.
- `the_qua.css`: bỏ quy tắc chết `.gc-menh-ic .ico` (commit 9c31f6c). `.gc-km` GIỮ cỡ / đệm / bo: người soát cho là lặp `.pill`, nhưng `.pill` trần (demo_1.css:212) chỉ có màu —
  cỡ / đệm nằm ở `.prod-tags .pill` (demo_1.css:30), nhãn không nằm trong `.prod-tags` → bỏ đi thì nhãn mất kiểu; thêm chú thích nguồn.
- `ke_hoach.md` mục 9 dòng P5 cập nhật theo phần sửa vòng 1.
- Nghi ngờ "nút đặt đồ uống còn khoá sau P5 gửi lại khác chế độ": cùng khuôn đơn nạp sẵn có (`laLoiNap`), không sai tiền → ghi `## Phát hiện`, không vá trong việc này. `khoaLoi` tra theo chữ: có từ trước, ghi Phát hiện.

### Kết quả --day-du bản 3
- HEAD dc6546c (trước soát): 85 đạt · 0 hỏng. HEAD 9c31f6c (sau sửa vòng 1 + vòng 2, src/ cuối): 85 đạt · 0 hỏng (thu_KHQUA1.js có Chromium 185 · 0).

### Thao tác thử tay bản 3 (sau khi POS gộp + bật QUA-TANG-1)
1. Ưu đãi › Thẻ quà tặng: ô mệnh giá có quà + nhãn "Khuyến mãi" ở ô tặng thêm; "Thẻ đã mua": thẻ chưa nhập thấy mã đủ + chip xanh "Chưa nhập" + Chia sẻ, thẻ đã nhập thấy `••••-••••-XXXX` + "Đã nhập".
2. Nhập một mã chưa dùng ở Ví → "Đã cộng X vào tài khoản · số dư mới Y"; nhập lại CHÍNH mã đó → "Thẻ này đã được nhận vào tài khoản của bạn (X)", số dư không tăng.
3. Máy khác (khách khác) nhập mã đã dùng → "Mã này đã được dùng."; ở /admin bật Chế độ sửa, gây lỗi P5 (vd mệnh giá khuyến mãi hết lượt) → câu có ✎ (không 🔒).

### Báo cáo 7 mục — BẢN 3
- **VIỆC:** KH-QUA-1 bản 3 (phiếu 05.12 15:45 "BẢN 3 LÀ CHUẨN") — P2, P3, P5, P6, P7 + UI "đẹp" trên nền bản 2.
- **ĐÃ SỬA:** `src/api.js` (P2 `/gift-card` vào `CUA_CONG_KHAI`) · `src/viTien.js` (`ketQuaNhap` theo P6: `da_nhap_truoc` → đã nhận, 409 GIFT_DA_NHAP / GIFT_DA_HUY = lỗi, bỏ cờ chưa rõ; `maHienThe`; `MA_LOI_DON_QUA`)
  · `src/components/NhapMaQua.jsx` (bỏ ref chưa rõ, câu "số dư mới", câu không số) · `src/pages/ThanhToan.jsx` (P5 câu `gc.loi.<MÃ>` ở mọi chế độ, đúng khoá /admin cả báo giá lẫn đặt đơn)
  · `src/pages/TheQua.jsx` + `src/giaoDien/the_qua.css` (biểu tượng + nhãn Khuyến mãi, chip, mã che, câu giữ kín) · `src/noiDung/nd/viTien.js` (13 khoá mới / đổi — `doi_chieu_demo.md`).
  Bài thử `cong_cu/thu_KHQUA1.js`; đột biến `viec/KH-QUA-1/dot_bien.py` (27).
- **BÀI THỬ:** bài bản 3 ĐỎ trên code bản 2 (40·5 / 144·19) và các ca vòng 1 ĐỎ trên dc6546c (180·5); XANH 55·0 (KHONG_TRINH_DUYET=1) / 185·0 (Chromium); 27/27 đột biến ĐỎ;
  `--day-du` 85·0 (cả trước và sau sửa vòng 2 — xem dòng kết quả dưới); `SỐ CA cong_cu/thu_KHQUA1.js: 55`.
- **ĐÃ RÀ K4:** mọi chỗ hiện lỗi `/don` và `/gio/bao-gia` (xuLyLoi mọi chế độ, `canhBao` qua `khoaLoi`, `KhoiNap loi`, `loiGio`, `BangTien` không có dòng quà); không còn `gc.tt.<trạng thái>`, `chuaRo` / `daChuaRo`;
  `CUA_CONG_KHAI` so khớp nguyên chuỗi (`/gift-card/da-mua`, `/nhap` vẫn gửi phiên — ca P2 Chromium).
- **CHƯA KIỂM:** POS thật chưa bật QUA-TANG-1 → chưa thử với POS thật (mã HTTP của P5 chưa ghi trong thư POS — App xử lý theo `code`); hợp đồng `/api/kh` chưa ghi trường bản 3 (App dựa bản hẹn `DA_HEN_POS` + thư POS 05.12);
  /admin thật chưa mở để nhìn ✎ trên câu P5 (bài thử kiểm `data-nd` đúng khoá); trình duyệt Zalo / iPhone chưa thử tay.
- **GIT:** nhánh `viec/KH-QUA-1`, commit bản 3: 9e8eba8, 9e03ca2, … 9c31f6c (+ hồ sơ); đã push. Không merge, không PR.
- **BÀI HỌC:** mục dưới.

### Bài học — BẢN 3
| Sự cố | Ngăn | Lý do / đề xuất |
|---|---|---|
| Câu App mới (P5) gắn khoá 🔒 `tt.thongBao` vì bảng tra `KHOA_LOI_APP` không mở rộng; ca §11 chỉ kiểm "khoá có trong danh mục" nên xanh | **KHOÁ** (đã làm trong Phạm vi cho câu P5: ca "gắn ĐÚNG khoá data-nd") · đề xuất KHOÁ chung ngoài Phạm vi | Đề xuất `cong_cu/kiemDanhMuc` / ca §11 chung: với mỗi phần tử `[data-nd]` đang hiện mà khoá có `macDinh` không biến, đòi `textContent === nd(khoa)`; câu App gắn khoá POS → đỏ. Ca đỏ: dc6546c (P5 gắn `tt.thongBao`). |
| Đổi câu lỗi P5 chỉ ở chế độ quà, sót đường "gửi lại đơn chưa rõ" từ chế độ khác | **NGUYÊN TẮC** (đề xuất `KHUON_LOI.md` K4-mở rộng, ngoài Phạm vi) | "Đã gây: KH-QUA-1 bản 3 vòng 1. Dấu hiệu: nhánh lỗi gác bằng chế độ màn (`cheDoQua`). Chặn: mã lỗi của một LOẠI DÒNG xử lý theo mã ở mọi chế độ; grep mọi chỗ hiện `e.message` của cùng cửa." |
| Chú thích "POS chưa có mã riêng" còn sót sau khi hành vi đổi; CSS chết `.gc-menh-ic .ico` | **BỎ** | Lỗi một lần, đã sửa; người soát vòng 2 bắt. Đề xuất (ngoài Phạm vi, chat duyệt): bộ kiểm bộ chọn CSS mới phải khớp ít nhất một phần tử khi bài thử chụp màn. |
| Đột biến không áp được sau khi sửa chuỗi gốc (`VS-qua-bo-da-nhap-truoc`) | **KHOÁ** (có sẵn — `dot_bien.py` báo "KHÔNG ÁP ĐƯỢC" và tính là còn sống) | Đã thêm tham số chọn tên đột biến để chạy lại riêng, khỏi chạy cả 45 phút. |
| Người gác chặn: `cd` sau `;`/giữa lệnh, `git -C`, vòng `for`, cụm bí mật trong lệnh grep, `$'…'` do `$` trong regex grep | **BỎ** | Luật đã rõ; viết lại lệnh đơn giản theo hướng dẫn. |
| Stop hook "uncommitted changes" bắn khi `dot_bien.py` đang tạm sửa `src/` | **BỎ** | Kiểm `git status` trước khi commit: không commit tệp đột biến tạm. |

### Cổng bản 3 (bước 11.4)
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . b2beeec^ HEAD viec/KH-QUA-1` (đúng điều kiện GitHub) ở c8a46d0, cây sạch — cảnh báo A16 (bài trên gốc dừng sớm 14 ca ≠ 55: đúng, gốc chưa có hàm thẻ quà):
✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: c8a46d0
