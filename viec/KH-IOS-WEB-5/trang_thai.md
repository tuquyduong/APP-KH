# KH-IOS-WEB-5 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/KH-IOS-WEB-5 · HEAD 1e9448b · FETCH_HEAD 1e9448b (bằng nhau, không kéo)
- git log --oneline -3:
  - 1e9448b PHIEU: KH-IOS-WEB-5
  - dcf75ea TIEN-DO: mo KH-IOS-WEB-5 (Opus) - ra soat hien thi App iPhone (man phong to / lech sau khi mo lai); so v86
  - d6b7c18 TIEN-DO: mo KH-DOI-2, KH-VI-2 (Opus), KH-TN-1, KH-NGHI-1, KH-HOSO-1 (Sonnet) - lo 1 theo trang duyet mot lan 03.12; so v85; quyet dinh 03-04.12 (chat tu gop, hop dong v32, cai App, ngay sinh)
- WebKit: không có ở máy (`/opt/pw-browsers` chỉ chromium) — mọi đo trong trình duyệt là Chromium.
- KH-IOS-WEB-4 (`--an-tren`, tai thỏ) CHƯA có ở nhánh này (grep `--an-tren` rỗng; người gác không cho fetch nhánh khác) → việc này không đụng tai thỏ.

## Đã làm
| Chỗ | Việc |
|---|---|
| `src/giaoDien/giaoDien.css` (sau `:root`) | `html{ touch-action:manipulation; -webkit-text-size-adjust:100% }` (vòng 2 bỏ bản không tiền tố) — chạm đúp không phóng; chụm hai ngón vẫn phóng (trợ năng). Không màu / phông mới. |
| `src/khungNhin.js` (mới, 38 dòng) | `khungNhinLech({scrollX, scale})` thuần · `chuanLaiKhungNhin(win, doc)`: trang hiện mà lệch ngang (window / `.phone` / `.screens`) → kéo về 0, giữ y; đang phóng → tạm `maximum-scale=1` trong thẻ meta rồi trả lại bản đã lọc sau 100 ms · `theoDoiKhungNhin()` nghe `visibilitychange` + `pageshow`. |
| `src/main.jsx` | gọi `theoDoiKhungNhin()` một lần. |
| `cong_cu/thu_KHIOSWEB5.js` (mới) | 31 ca tĩnh + 270 ca Chromium (quét 43 màn × 6 cỡ, bộ đo tự kiểm, mô phỏng quay lại). ~48 giây. |
| `viec/KH-IOS-WEB-5/ra_soat.md` | bảng rà soát A1 + kết luận 3 nghi vấn + phần cần Swift (A4). |

A5: **không có chữ mới** cho khách (khungNhin.js chỉ có chú thích; ca A5 trong bài).

## Câu hỏi
1. (Quyết định 2) **Có thêm `maximum-scale=1` vào `index.html` không?** Đề nghị: **KHÔNG** — chặn hẳn chụm phóng làm khách mắt kém không phóng chữ được (trợ năng; Apple cũng
   khuyên không chặn). Đã có `touch-action:manipulation` (chặn chạm đúp) + chuẩn lại khi mở App; nếu sau bản này vẫn còn phóng thì chặn ở khung Swift
   (`scrollView` không cho phóng) chỉ trong App iPhone, web vẫn phóng được. `index.html` không đổi.
2. `src/khungNhin.js` dùng cách "tạm" thêm `maximum-scale=1` vào thẻ meta LÚC CHẠY (~100 ms, rồi trả lại nguyên) để bỏ trạng thái phóng — đây là cách duy nhất trên web
   thực hiện Quyết định 3 "chuẩn lại khung nhìn nếu scale ≠ 1"; chỉ chạy khi đang phóng lúc quay lại App, không đổi `index.html`, khách vẫn chụm được sau đó.
   Chủ quán không muốn thì bỏ 3 dòng đó (chỉ còn cuộn ngang về 0) — ghi để chủ quán biết, không chặn việc.

## Phát hiện
- (Gửi chat iPhone qua chủ quán — A4, Quyết định 4) Phần cần Swift, xem `ra_soat.md` mục "Không sửa được ở web": hỏi khung có đặt `scrollView.pinchGestureRecognizer` /
  `minimumZoomScale = maximumZoomScale` / `contentInsetAdjustmentBehavior` không; nếu WKWebView không phát `visibilitychange` khi quay lại, khung chạy
  `window.dispatchEvent(new Event('pageshow'))` ở `sceneWillEnterForeground`. Cách dựng lại: TestFlight → Đăng nhập → về màn hình chính → mở lại ×5; chụm phóng → về nền → mở lại.
  Chat App KH soạn `thiet_ke/trao_doi/YEU_CAU_APPKH_GUI_IOS_*.md` (ngoài Phạm vi việc này).
- Bộ đột biến tay in dòng đối chứng bằng nhãn "✗ SÓT" rồi "(đối chứng XANH — đúng)" — nhãn dễ đọc nhầm; chỉ là chữ in, kết quả đúng.

## Soát độc lập — vòng 1 (agent /ra-soat, nguyên văn)
```
KHÔNG ĐẠT
LỖI TÌM ĐƯỢC:
- src/khungNhin.js:20-22 + 30-31 — Thẻ meta có thể kẹt vĩnh viễn ở maximum-scale=1: hàm gắn vào CẢ visibilitychange lẫn pageshow; hai lần gọi nối nhau trước khi
  iOS hạ scale → lần hai đọc goc = nội dung ĐÃ có maximum-scale=1, hẹn giờ thứ hai ghi đè lại bản đó (dựng lại bằng node: gọi 2 lần với scale 1.2 → cuối
  "…, maximum-scale=1"). Trái QĐ2 và Câu hỏi 2. Bài thử không có ca gọi hai lần. — K4/K5 + K3.
- src/khungNhin.js:16-17 — Chỉ chuẩn lại window.scrollX, không xét vùng cuộn thật (.screens{overflow-y:auto} → overflow-x auto): lệch ở .screens.scrollLeft không
  được phát hiện / kéo về. — K4.
- cong_cu/thu_KHIOSWEB5.js:169 + ra_soat.md:5 — "Chữ 130 %" gần như không đo gì: chỉ html{font-size:130%}, CSS có 4 chỗ rem / 553 chỗ font-size px → 129/258 ô là
  bản lặp của 100 %. — K3 + K1.
- trang_thai.md — thiếu phần K3 của phiếu (npm test, --day-du, cổng tinh + chay, HEAD ĐÃ KIỂM) và thao tác thử tay. — Nghiệm thu / K1.
- ke_hoach.md:15,21, ra_soat.md:61 — khẳng định "iOS bỏ phóng" khi tạm đặt maximum-scale=1 không có căn cứ (không có WebKit; ca Chromium chỉ kiểm thuộc tính meta;
  WKWebView tuỳ ignoresViewportScaleLimits). — K1.
NGHI NGỜ: trợ năng — khách cố ý chụm phóng rồi rời App lấy mã Zalo sẽ mất phóng mỗi lần quay lại (cả web thường khi đổi tab); QĐ2 / Cấm — đặt maximum-scale lúc chạy
  là đường vòng quanh "chờ chủ quán duyệt"; bộ đo A1 nhìn chung nghiêm túc (thẻ tự kiểm 6/6, đột biến bắt) nhưng nenTrangTri cũng miễn .cms-lop, chờ 350 ms, quét
  không bao giờ đỏ trên gốc; A3 tĩnh chỉ marker ở GitHub; không quét /admin; ke_hoach ghi 252 ca, ra_soat có dòng thừa "258 43".
K4: visibilitychange 8 chỗ khác — không xung đột; touch-action bang_ngay.css:4,41 giao với manipulation vẫn none / pan-y; meta viewport 1 chỗ; portal đều vào .phone.
  Chưa xử lý: cuộn ngang trong .screens, gọi đôi visibilitychange + pageshow.
K5: chạm đúp không chặn bấm; chụm vẫn được (trừ lỗi kẹt); cuộn dọc không đụng; mở / quay lại khi không lệch: không làm gì; /admin không ảnh hưởng.
Tiền: không đụng. dist/: không có (P1 đạt).
NGHIỆM THU: 6/9 · thiếu: A1 (chữ to thật, WebKit, /admin), A4 (chưa có thư YEU_CAU_APPKH_GUI_IOS_* — một phần), K3 (npm test / --day-du / cổng / HEAD ĐÃ KIỂM), K4 (thử tay).
CHƯA SOÁT ĐƯỢC: WebKit / WKWebView thật (meta có hạ scale không; có phát visibilitychange / pageshow không); nguyên nhân thật IMG_7729; npm test / --day-du / cổng.
BÀI HỌC: KHOÁ — hàm gắn nhiều sự kiện / "đổi tạm rồi trả lại" bằng hẹn giờ phải có ca gọi hai lần liên tiếp, kiểm trạng thái cuối = gốc. NGUYÊN TẮC — "đổi tạm rồi
  trả lại" chụp bản gốc MỘT lần ở mức mô-đun; giả "chữ to" bằng html{font-size} vô nghĩa khi CSS dùng px. KHOÁ — trang_thai.md phải có HEAD ĐÃ KIỂM + kết quả
  npm test / --day-du / cổng mới được báo xong.
```

## Vòng sửa 1 (theo soát vòng 1)
| Lỗi soát bắt | Đã sửa |
|---|---|
| Meta kẹt `maximum-scale=1` khi visibilitychange + pageshow nối nhau | `src/khungNhin.js`: nội dung meta GỐC chụp MỘT lần ở mức mô-đun (`metaGoc`, đã lọc maximum-scale); mọi hẹn giờ trả về đúng bản đó. Ca mới "gọi HAI lần liên tiếp → cuối = gốc" + Chromium phát cả `pageshow`. Đột biến `VS-DOC-LAI-GOC-MOI-LAN`. |
| Không xét lệch ngang trong `.screens` | `chuanLaiKhungNhin` xét + kéo `.screens.scrollLeft` về 0. Ca "`.screens` lệch 30px", "không lệch → không làm gì"; đột biến `BV-BO-KEO-SCREENS`, `VS-KHONG-XET-SCREENS`. |
| "Chữ 130 %" chỉ đổi rem (CSS gần như toàn px) | Bài nhân cỡ chữ TÍNH RA của mọi phần tử × 1,3 (ảnh kiểm: chữ to thật). Quét lại: vẫn 0 / 258 ô tràn. |
| "iOS bỏ phóng" không căn cứ | `ra_soat.md`, `ke_hoach.md` ghi rõ: CHƯA đo trên WebKit / WKWebView (`ignoresViewportScaleLimits`). |
| ke_hoach "252 ca", dòng thừa trong bảng | sửa 258; bảng `ra_soat.md` dựng lại từ lần quét cuối. |
| Thiếu kết quả npm test / --day-du / cổng / HEAD ĐÃ KIỂM / thử tay | ghi ở cuối file này sau lần kiểm cuối. |

### Câu hỏi 3 (thêm sau soát vòng 1 — thuộc mục ## Câu hỏi ở trên)
3. Trợ năng: khách CỐ Ý chụm phóng (mắt kém) rồi rời App (vd sang Zalo lấy mã) → quay lại thì App bỏ phóng (đúng chữ Quyết định 3 "scale ≠ 1 → chuẩn lại").
   Cũng xảy ra trên web thường khi đổi tab. Chủ quán muốn giữ (đề nghị: giữ — lỗi IMG_7729 nặng hơn, khách chụm lại được) hay chỉ chuẩn lại khi `scrollX ≠ 0`?
   Đổi thì chỉ bỏ 5 dòng thẻ meta trong `src/khungNhin.js`.

### Phát hiện thêm (thuộc mục ## Phát hiện ở trên)
- Chữ 130 %: bảng "So sánh nhanh" ở `/uudai/hang` ngắt dòng GIỮA số tiền ("100.00 / 0đ", "150.000 / đ") ở 360 px — không tràn, nhưng xấu. Ngoài mục tiêu
  việc này (Cấm dịch bố cục màn không tràn) → đề nghị việc sau: `white-space:nowrap` cho ô giá hoặc cỡ chữ co theo cột (the_hang.css).
- Không quét `/admin` (Chế độ sửa) — khu quản trị dùng trên máy tính, ngoài A1 "màn khách"; ghi để chat soát quyết.

## Thử tay (chủ quán, sau khi chat iPhone dựng bản mới — phiếu K4)
1. Mở App (TestFlight) → màn Đăng nhập → vuốt về màn hình chính → bấm biểu tượng mở lại; làm 5 lần: màn KHÔNG phóng, KHÔNG lệch phải.
2. Chạm đúp nhanh lên chữ ở Trang chủ: KHÔNG phóng. Chụm hai ngón: vẫn phóng được; về màn hình chính rồi mở lại: App về cỡ thường.

## Soát độc lập — vòng 2 (agent /ra-soat, tóm nguyên ý)
```
KHÔNG ĐẠT (hai lỗi nhỏ; code chính đúng). 5 lỗi vòng 1: ĐÃ SỬA (metaGoc + ca gọi hai lần + Chromium pageshow; .screens; PHONG_CHU; câu "iOS bỏ phóng"
  — còn sót ở tên ca thu:92; thử tay đã ghi, K3 chờ).
LỖI TÌM ĐƯỢC:
- src/khungNhin.js:19-23 + demo_1.css:5 — sót đường song song: .phone{overflow:hidden} vẫn cuộn được (lệnh JS, iOS tự cuộn tới ô nhập đang chạm — đúng màn
  Đăng nhập); chỉ xét window + .screens. — K4
- trang_thai.md / ke_hoach.md — số cũ: khungNhin.js "33 dòng" (thật 38), "26 ca tĩnh" (thật 29), "6 ca chuanLaiKhungNhin" (thật 10), "K2 4 đột biến" (thật 16). — K1
NGHI NGỜ: text-size-adjust:100% không prefix có thể tắt tự phóng chữ của Chrome Android (trái §5 "chữ to theo cài đặt máy"); phiếu chỉ đòi -webkit- → bỏ / hỏi.
  Ca A2 Chromium chỉ đọc computed touchAction, không chạm đúp thật. metaGoc mức mô-đun + lọc regex là hai cơ chế cho cùng một lỗi — chỉ lọc là đủ, đơn giản hơn.
  Hẹn 100 ms chưa đo trên WKWebView; IMG_7729 có dấu lệch DỌC; trình duyệt nhúng scale ≠ 1 có thể đổi meta mỗi lần quay lại. trang_thai có hai đề mục
  ## Câu hỏi / ## Phát hiện. Quét A1 không đỏ trên gốc (bù bằng thẻ tự kiểm + đột biến CSS).
NGHIỆM THU: 8/9 (+K3 chờ). CHƯA SOÁT ĐƯỢC: WebKit / WKWebView thật; phần Chromium + đột biến (không chạy theo lệnh); npm test / cổng; K9, K10.
BÀI HỌC: KHOÁ — xét "vùng cuộn" thì grep MỌI phần tử overflow ≠ visible trên đường nội dung → viewport, kể cả overflow:hidden. NGUYÊN TẮC — sau mỗi vòng sửa
  đếm lại mọi con số trong trang_thai / ke_hoach từ lần chạy cuối.
```
