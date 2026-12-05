# KH-IOS-WEB-5 — Rà soát hiển thị trong App iPhone: màn bị phóng to / lệch sang phải sau khi thoát App rồi mở lại + quét mọi chỗ tràn ngang, tai thỏ, chữ to

<!-- Chat App KH soạn 04.12.2026 17:30. **Opus** (đụng CSS / viewport dùng chung cho mọi màn), KHÔNG chờ duyệt kế hoạch (việc giao diện, không tiền). Hạn 07.12 sáng (trước dựng bản nộp Apple).
     Gốc việc: chủ quán chụp màn hình TestFlight 04.12 17:17 (IMG_7729): sau khi THOÁT App rồi bấm biểu tượng mở lại, màn Đăng nhập bị phóng ~1,2 lần, lệch: thẻ đăng nhập tràn mép phải,
     logo tràn lên dưới đồng hồ, thanh dưới cắt. Chủ quán: "lỗi này cũng đã xảy ra trước đây — cần rà soát các lỗi hiển thị một cách tỉ mỉ". Cùng buổi: dải "Hôm nay" bị tai thỏ che (đã có KH-IOS-WEB-4, chưa gộp).
     Đọc CLAUDE.md §4, §5 (mọi cỡ màn KHÔNG vỡ, chữ to theo cài đặt máy không tràn), §9, §11; `index.html` (viewport: `width=device-width, initial-scale=1.0, viewport-fit=cover`, KHÔNG có `maximum-scale` / `user-scalable`);
     `src/giaoDien/giaoDien.css:133` (ô nhập đã ép 16px — nên KHÔNG phải kiểu "iOS phóng to khi bấm ô nhập"); nhánh `viec/KH-IOS-WEB-4` (`--an-tren`, `.dai-qc`) — làm SAU khi WEB-4 vào main (chat gộp main vào nhánh). -->

## Vì sao
Máy chưa dựng lại được lỗi (cần WKWebView). Chưa biết chắc nguyên nhân; có ba nghi vấn, việc này dựng lại bằng được hoặc loại từng cái: (1) trang rộng hơn màn hình (một phần tử `width` / `min-width` / lớp phủ vượt mép) làm iOS thu / phóng khung nhìn; (2) khách vô tình chụm / chạm đúp phóng to, rồi trạng thái phóng giữ nguyên khi mở lại (App web chưa có `touch-action: manipulation`); (3) sau khi App ngủ nền, khung nhìn mở lại sai kích thước (xoay, thanh Safari). Không sửa mò: mỗi sửa phải có bài thử ĐỎ trước.

## Quyết định
1. Mục tiêu: ở 360 / 390 / 430 px (cả chữ to 130 %), KHÔNG màn nào có `document.documentElement.scrollWidth > innerWidth`. Không phần tử nào tràn mép phải trừ vùng cuộn ngang có chủ ý (`.filter-row`, `.ss-khung`, …).
2. Khoá việc khách vô tình phóng to ở App: `touch-action: manipulation` (chặn chạm đúp phóng) cho `html`; chụm tay ngoài ý muốn: ghi lựa chọn có/không `maximum-scale=1` vào `## Câu hỏi` kèm lý do (trợ năng) — KHÔNG tự đổi `index.html` nếu chưa được chủ quán duyệt.
3. Khi App quay lại từ nền (`visibilitychange` / `khiQuayLaiApp` nếu khung có): về `scroll 0,0` ngang + chuẩn lại khung nhìn nếu `window.scrollX !== 0` hoặc `visualViewport.scale !== 1` (hàm thuần, thử được; trên web thường không chạy gì).
4. Báo chat iPhone (qua chủ quán) cách dựng lại trên iPhone ảo / TestFlight: mở App → màn Đăng nhập → về màn hình chính → mở lại; và hỏi khung có đặt `scrollView.pinchGestureRecognizer` / `contentInsetAdjustmentBehavior` không (phần Swift là việc của kho iPhone, KHÔNG sửa ở đây).

## Nghiệm thu
- A1 Bảng rà soát `viec/KH-IOS-WEB-5/ra_soat.md`: với MỌI màn trong `src/duongDan.js` (kể cả Đăng nhập, Đăng ký 3 bước, Giỏ hàng, Thanh toán, Ví, Hồ sơ, Văn khấn, Kế hoạch, lớp phủ / bảng trượt) ở 360 / 390 / 430 × chữ 100 % / 130 % (WebKit nếu Playwright có, không thì Chromium — ghi rõ): `scrollWidth` vs `innerWidth`, danh sách phần tử có `getBoundingClientRect().right > innerWidth`, ảnh chụp. Mỗi chỗ tràn: sửa ở `src/giaoDien/` (không sửa tay từng màn nếu một luật chung đủ).
- A2 `html{ touch-action: manipulation }` (một chỗ, `src/giaoDien/`), kèm `-webkit-text-size-adjust: 100%` nếu chưa có; K9 không nổi màu / phông mới.
- A3 Hàm thuần `khungNhinLech({ scrollX, scale })` + chỗ gọi khi quay lại từ nền (nếu có hàm của khung thì dùng, không thì `visibilitychange`); chỉ chạy khi lệch; Playwright mô phỏng: đặt `scale`/`scrollX` giả → được chuẩn lại; bình thường → không làm gì.
- A4 Bản rà soát ghi các chỗ KHÔNG sửa được ở web (cần Swift) vào `## Phát hiện` / `YEU_CAU_APPKH_GUI_IOS_*.md` (chat soạn thư).
- A5 Mọi chữ mới (nếu có) khai ở `src/noiDung/nd/*` — hầu như không có; ghi rõ "không có chữ mới".

## Kiểm
- K1 Bài mới `cong_cu/thu_KHIOSWEB5.js` (cả `KHONG_TRINH_DUYET=1`): hàm `khungNhinLech` đủ ca; Chromium: quét tràn ngang trên mọi tuyến × 3 cỡ × chữ to — ĐỎ trên gốc nếu có chỗ tràn (ghi danh sách vào `bang_chung_do.txt`); sau sửa XANH.
- K2 Đột biến `dot_bien_tay.js` ≥ 4, mỗi cái ĐỎ, đối chứng XANH: bỏ `touch-action` · thêm `min-width:420px` vào một thẻ · đặt `width:110vw` ở lớp phủ · bỏ chuẩn lại khung nhìn.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay` ĐẠT; ảnh trước / sau các chỗ đã sửa vào `viec/KH-IOS-WEB-5/so_anh/`; `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>`.
- K4 Thử tay (chủ quán, 2 thao tác, sau khi chat iPhone dựng bản mới): mở TestFlight → Đăng nhập → vuốt về màn hình chính → mở lại 5 lần: màn không phóng, không lệch; thử chụm hai ngón: App không phóng to ngoài ý muốn.

## Phạm vi
- viec/KH-IOS-WEB-5/**
- src/giaoDien/*.css
- src/khungNhin.js
- src/App.jsx
- src/main.jsx
- src/noiDung/nd/index.js
- cong_cu/thu_KHIOSWEB5.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~80 dòng code + CSS sửa tới đâu thì tới + ~250 dòng thử. **Phương án đơn giản nhất đã xét:** một luật CSS chung + một hàm chuẩn lại khung nhìn; không sửa từng màn nếu không tràn thật. Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa `index.html`, `thiet_ke/**`, `CHECKLIST_CODE.md`, `kiem_tra_truoc_khi_giao.js`, `tu_chay/**`, `public/**`, `src/api.js`; không sửa kho iPhone / POS; không dịch chuyển bố cục ở màn hình ĐANG ĐÚNG (ảnh `--day-du` các màn không tràn KHÔNG được đổi, trừ phần tai thỏ của WEB-4 nếu đã vào main).
- Chỉ push `git push -u origin viec/KH-IOS-WEB-5`. Không đụng `main`, không merge, không tạo PR.
