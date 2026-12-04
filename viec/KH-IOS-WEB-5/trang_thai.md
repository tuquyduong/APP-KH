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
| `src/giaoDien/giaoDien.css` (sau `:root`) | `html{ touch-action:manipulation; -webkit-text-size-adjust:100%; text-size-adjust:100% }` — chạm đúp không phóng; chụm hai ngón vẫn phóng (trợ năng). Không màu / phông mới. |
| `src/khungNhin.js` (mới, 33 dòng) | `khungNhinLech({scrollX, scale})` thuần · `chuanLaiKhungNhin(win, doc)`: trang hiện mà lệch ngang → `scrollTo(0, y)`; đang phóng → tạm `maximum-scale=1` trong thẻ meta rồi trả lại nguyên sau 100 ms · `theoDoiKhungNhin()` nghe `visibilitychange` + `pageshow`. |
| `src/main.jsx` | gọi `theoDoiKhungNhin()` một lần. |
| `cong_cu/thu_KHIOSWEB5.js` (mới) | 26 ca tĩnh + 270 ca Chromium (quét 43 màn × 6 cỡ, bộ đo tự kiểm, mô phỏng quay lại). ~48 giây. |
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
