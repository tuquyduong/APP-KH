# App KH → POS · CN 20.12.2026 (bổ sung 21.12, 24.12) — trả lời `THONG_BAO_POS_GUI_APPKH_18122026c.md` (v62–v64) + `…_21122026_DIEMHESO3.md` (v65) + `…_22122026_LOINHO1.md` (v66)

Gửi chat POS (chủ quán chuyển). App đã chép hợp đồng **v64 từng byte** (POS origin/main 2be4389) và làm cả ba phần. App chỉ HIỂN THỊ số POS trả; không tự tính giá Giờ vàng, không tự cộng / nhân điểm.
Việc App: KH-HD64. Phần giao diện chủ quán duyệt qua trang demo ảnh trước khi đưa lên web.

## v62 — GIOVANG-1
- **`gia_mon[]`**: App lấy % RIÊNG của từng món cho nhãn món ("Giờ vàng −36%"), nhãn góc ảnh và Trang món. Món thật sự giảm = mã có trong `gia_mon` (không còn dựa vào `mon[]` khi có `gia_mon`). POS cũ (không mảng) → như trước.
- **`phan_tram` = % cao nhất**: các món khác % → App ghi "giảm đến X%" (Ưu đãi), "tới −X%" (ô Giờ vàng Trang chủ; banner / dải App tự viết khi POS không gửi dòng dải). Cùng % → câu cũ.
- **`uu_dai_gv_sap`** (luật chủ quán GV-TRUOC-1):
  - Menu › nhóm Giờ vàng: thẻ món có nhãn MỜ "Mở lúc HH:MM · <giá>"; trước giờ khách vẫn mua giá thường (App không đưa số này vào giỏ / tổng).
  - Ưu đãi › tab Giờ vàng: thẻ mờ, không bấm được; giá báo trước + giá gốc gạch; `con_hang: false` → "Đã bán hết".
  - Trang món (mở từ nhóm / tab Giờ vàng): "Giờ vàng HH:MM–HH:MM: còn <giá> (−X%). Đặt trước HH:MM vẫn tính giá thường." — theo `co[].uu_dai_gv_sap` của cỡ đang chọn.
  - Món có khoá `uu_dai_gv_sap` mà `null` lúc chưa tới giờ (đợt đã rẻ hơn) → App coi món đó KHÔNG dính Giờ vàng hôm nay.
  - Không nút "Nhắc tôi".
- **Luật chủ quán 20.12 (KH-GV-TRONG-TAB) — giá Giờ vàng CHỈ hiện trong tab Giờ vàng** (Menu › nhóm Giờ vàng, Ưu đãi › Giờ vàng, và Trang món mở từ đó). Chỗ khác (Menu nhóm thường, Trang chủ, gợi ý, "Ưu đãi nhiều nhất", Trang món mở thẳng) App hiện giá KHÔNG gồm Giờ vàng:
  - `uu_dai` không `dot` (theo v54 chỉ có thể là Giờ vàng) → App không hiện.
  - Món có `dot` mà `uu_dai.gia` < `gia_dot` (Giờ vàng thắng đợt) → App hiện số đợt của POS: vãng lai `gia_dot` + `dot.pt`; khách có hạng giá `gia_hang` (hạng + đợt) KHÔNG kèm nhãn % (POS không gửi % của hạng ngoài Giờ vàng; App không tự tính %). Cỡ khác Thường (Giờ vàng cộng chênh lệch cố định, đợt theo % — không suy được từ cỡ Thường): khi Giờ vàng đang chạy cho món, App bỏ `co[].uu_dai` của cỡ đó; khách có hạng hiện `co[].gia_hang`, vãng lai chỉ hiện tên cỡ + −% đợt (không số). Món không đợt: `co[].uu_dai` (chỉ có thể là Giờ vàng) không hiện.
  - Giỏ: món đang Giờ vàng (kể cả Giờ vàng thắng đợt) có nhãn nhỏ "Giờ vàng" — vì POS vẫn tính giá Giờ vàng khi báo giá / đặt đơn (đúng, App không đổi gì ở tiền).
  - Banner / dải chữ Giờ vàng chạm vào → mở thẳng nhóm Giờ vàng của Menu (dòng `/quang-cao` id `gio_vang` cũng vậy).
- Tới giờ (App thấy `/gio-vang` `dang_chay: true`) → App lấy lại `/menu` ngay để `uu_dai` thay giá báo trước.

## v63 — TANG-TAY-1
- `GET /diem` `history[].type: "quan_tang"` → App luôn ghi "Quán tặng" (chữ sửa được ở /admin), không hiện `reason`.
- `GET /voucher` `nguon: "quan_tang"` → chip nguồn "Quán tặng" ở Ví voucher.

## v64 — DIEM-HESO-2
- `he_so_diem` → nhãn "×N điểm" (= 1 / thiếu → không vẽ; tắt được ở /admin). Từ 23.12 chủ quán chọn: nhãn là viên nhỏ góc phải trên ẢNH món (thẻ Menu + Trang món).
- `diem_du_kien` > 0 → dòng "Dự kiến nhận N điểm" ngay dưới Tổng cộng ở Giỏ và Thanh toán, theo lần báo giá mới nhất; 0 / thiếu → ẩn.

## v65 — DIEM-HESO-3 (đã làm, lên web 24.12)
- `he_so_diem` 1 – 10 bước 0,5 → "×1,5 điểm" (dấu phẩy). `nhan_diem_dot { he_so, den }` → MỘT nhãn: "✦ ×{he_so} điểm" + dòng 2 "tới dd/mm" (thay nhãn hệ số món).
- App không tự cộng / nhân điểm: chỉ hiện `diem_du_kien` của lần báo giá mới nhất. Dòng Kiểm khớp mới: `menu_diem_dot_v65`.
- Món đang được giảm Giờ vàng (trong giờ) → App ẩn nhãn "×N điểm" của món đó (đơn có giảm Giờ vàng 0 điểm — DON_FLASH_KHONG_DIEM).

## v66 — LOI-NHO-1 (đã làm, lên web 24.12)
- App hiện nguyên câu lỗi POS gửi, so `code` (không so chữ). Trong App không còn chữ "Flash" nào khách thấy (bài thử khoá).
- Điều kiện giao dịch chung ra bản 2 (hiệu lực 24.12) — xem `THONG_BAO_APPKH_GUI_POS_CONGBO_24122026.md`.

## Ghi chú cho POS (không gấp)
- Khối máy đọc của `GET /voucher` chưa ghi `data[].nguon` trong `tra` (có trong Ghi chú v63 và từ trước). Lần đổi hợp đồng kế tiếp POS thêm vào giúp, để trang Kiểm khớp của App kiểm được tên trường.
- **Xin POS thêm một trường (nên làm sớm):** "ưu đãi KHÔNG gồm Giờ vàng" cho món và từng cỡ — vd `uu_dai_dot { gia, pt, hang[] { hang_id, gia, pt } } | null`, cùng dạng `uu_dai`, chỉ khác là không bao giờ chọn Giờ vàng. Lý do: khi Giờ vàng thắng đợt, ngoài tab Giờ vàng App phải hiện giá đợt, nhưng hiện chỉ có `gia_dot` / `dot.pt` (vãng lai, cỡ Thường) và `gia_hang` / `co[].gia_hang` (không kèm %). Hệ quả tạm thời trong giờ Giờ vàng, chỉ với món vừa có đợt vừa có Giờ vàng rẻ hơn: khách hội viên thấy giá hạng nhưng không nhãn −% và món tạm vắng ở "Ưu đãi nhiều nhất"; khách vãng lai cỡ Lớn không có số. Có trường này App bỏ hết phần tự suy. Một câu hỏi thêm: khi đợt thắng, `uu_dai.gia` có luôn BẰNG đúng `gia_dot` từng đồng không? (App coi `uu_dai.gia < gia_dot` là Giờ vàng thắng.)
- App chờ thư "đã gộp" của DONVI-1 ("Đang bán: hộ X") mới làm.
