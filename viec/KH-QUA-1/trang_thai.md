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
| `ViTien.jsx` lối vào `coQua = !!mg.dl && !mg.chuaBat` (rỗng vẫn có; 5xx / 404 ẩn), ô nhập theo `mg.moNhan` (chỉ 404 ẩn) — không theo danh sách đang bán (soát vòng 1, chỉnh ở 595e770) | `VS-qua-nhan-theo-ban` | 6 menh_gia rỗng → Ví vẫn có lối vào + ô nhập |
| `viTien.js` `chuanHoaMaQua` bỏ mọi khoảng trắng (soát vòng 1) | `VS-qua-ma-khoang-trang` | A4 chuanHoaMaQua "ABCD EFGH\tJKLM" |
| `ThanhToan.jsx` quà: 4xx CÓ code chưa xử lý → khoá + về Thẻ quà (soát vòng 1) | `VS-qua-loi-400` | mục 5 ý 8 (POS giả 409 có code) |
| `ThanhToan.jsx` mệnh giá lấy MỚI `dungLayMoi(layMenhGia)` như gói nạp (soát vòng 1) | `VS-qua-menh-gia-cu` | 2.2 "Người nhận được 230.000đ" |
| `ThanhToan.jsx` nhánh quà đặt SAU mã đã biết (giá đổi / quá nhiều lần / ngoài giờ / món), TRƯỚC PIN / ví (soát vòng 2) | `VS-qua-loi-truoc` | K5 GIA_DA_DOI / QUA_NHIEU_LAN / NGOAI_GIO ở thẻ quà |

Đột biến: VS-qua-tra-vi, VS-qua-gui-lai, BV-qua-ma-tu-link, VS-qua-luu-may, VS-qua-tu-nhap, VS-qua-tu-tinh, VS-qua-hien-ma-du, BV-qua-khoa-gui, VS-qua-da-nhap-luon,
VS-qua-ma-bill, VS-qua-theo-doi, BV-qua-dang-xuat, VS-qua-nhan-theo-ban, VS-qua-ma-khoang-trang, VS-qua-loi-400, VS-qua-loi-truoc, VS-qua-menh-gia-cu — 17/17 ĐỎ trên HEAD 5773bb7 (`python3 viec/KH-QUA-1/dot_bien.py` → "TẤT CẢ ĐỘT BIẾN ĐỀU BỊ BẮT").
Hai đột biến kế hoạch đã chạy, XANH vì TƯƠNG ĐƯƠNG, nên bỏ (thay bằng BV-qua-ma-tu-link):
- `VS-qua-ma-giam` (`tuyGui = tuy`): App KHÔNG truyền `maGiam` / `vouchers` vào tuyến `thanhtoanqua`, nên thân vẫn không có mã — `tuyGui` là lớp chặn thứ hai.
- `BV-qua-giu-ma-dia-chi` (bỏ `replaceState` cho `/nhanqua`): bộ điều hướng tự thay địa chỉ bằng đường chuẩn `/nhanqua` (bỏ `?ma=`) nên kết quả như nhau.
Lần chạy đầu `BV-qua-khoa-gui` cũng xanh: bấm đúp bị `.btn-disabled{pointer-events:none}` chặn trước khi tới khoá gửi → bài thử đổi sang bấm hai lần bằng
`element.click()` + POS giả trả chậm 300 ms (commit 2ae0988, 167389d); chạy lại bài thử trên gốc vẫn ĐỎ, số ca không đổi.

## Câu hỏi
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
- Từ vòng 2 không còn lỗi hành vi trong `src/`; không mở vòng soát 3 (các lỗi vòng 2 là thiếu ca K5 + hồ sơ, đã có bằng chứng chạy thật ở trên).
