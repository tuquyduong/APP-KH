# KH-MENU-HL-2 — trạng thái
- Chủ quán 11.12 12:39 + 12:45. Chat App KH làm 12:50–14:00 trên nhánh `viec/KH-MENU-HL-2`.
- Kiểm (máy chat): không trình duyệt `--day-du` 135/0, build xanh. Chromium: KHMENUHL2 23/0 · KHMENUHL 44/0 · KHND2 151/0 · KHTN3 61/0 · KHHANG2 67/0 · KHNHUCAU2 109/0 ·
  KHTHEMON1 32/0 · KHSUATONG3 31/0 · KHADMIN1 179/0 · KHUI4 142/0.
- Thư POS `trao_doi/YEU_CAU_APPKH_GUI_POS_11122026b.md`: nhờ `ma` cố định cho `nhan[]` (ban_chay · moi · hot · dac_biet).
- Thử tay (tuquyduong.com, sau khi gộp):
  1. Trang chủ kéo xuống khối món nổi bật → thấy các tab (Ưu đãi nhiều nhất, Món mới…), món hiện dạng lưới 2 cột.
  2. Đăng nhập tài khoản có hạng → tab Ưu đãi chỉ tính giá hạng của mình (tối đa 5 món).
  3. Khi đã bật Kiểu Highlands: Menu › nút chọn nhóm → nhóm của quán ở trên, Bán chạy / Nhiều ưu đãi nhất / Món mới ở dưới.

## Soát độc lập vòng 1 (agent, 11.12) — KHÔNG ĐẠT → đã sửa
- K4 Bán chạy lệch nguồn: khối gợi ý ở màn kết quả trắc nghiệm (phanGoiYChung) vẫn theo /admin → nay qua `monNoiBat` (ca N4). Thư POS 11.12b + mô tả `home.banChay` nay đúng code.
- K5 hạng khách đã bị quán tắt khỏi /hang (thẻ còn hạn) → Ưu đãi lấy giá mọi hạng → nay chỉ giá hạng của khách như `bacThang` (ca U3 sửa).
- §5 so ảnh thiếu 360 / 430 + 5 tab → thêm phần trình duyệt khách đăng nhập hạng Bạc + POS có nhãn, ảnh `trangchu_5tab_360/390/430` (C1–C5).
- CSS 2 tab không chia đều như demo → `flex:1 1 0; min-width:max-content` (đủ chỗ chia đều, chật thì vuốt); tab đang chọn tự vào tầm nhìn.
- Nghi ngờ đã xử lý: nhãn #1 #2 chỉ khi Bán chạy do chủ quán xếp ở /admin; chú thích monPos không còn gọi `nhan` là hợp đồng; `soMonUuDai('1e1')` → 5; bỏ JSDoc trùng.
- Nghi ngờ để KH-NHAN-MON (khi POS chốt nhãn): nhãn "Mới" trên thẻ (MonO / TrangMon theo `moi`) phải đổi sang `nhan[]` — POS phiếu: "vẽ nhan[] thì thôi vẽ Mới từ moi".
- Nghi ngờ hỏi chủ quán (đã báo 13:xx): hạng chưa nhập giá hạng ở POS → tab / nhóm Ưu đãi trống, tự ẩn với khách hạng đó.

## Soát độc lập vòng 2 — KHÔNG ĐẠT (1 lỗi) → đã sửa
- Lỗi vòng 1 đã sửa 5/5; A1–A4 4/4.
- K4: luật CSS vuốt ngang áp cho MỌI `.hseg` → khối gợi ý 3 tab ở màn kết quả trắc nghiệm lệch demo, cắt chữ ở 360 / 390. → giới hạn vào `#home .hseg` (ca S4).
- Nghi ngờ đã xử lý: `hienTab` đo bằng getBoundingClientRect (không offsetLeft), chỉ cuộn khi tab bị khuất.
- Nghi ngờ báo chủ quán: ngày POS gộp nhãn mà chưa gắn món nào → tab Bán chạy / Món mới tạm trống (một nguồn theo nhãn).

## Soát độc lập vòng 3 — ĐẠT
- Lỗi vòng 2 đã hết (đo Chromium: khối gợi ý 3 tab ở #tcr giống demo ở 360 / 390; Trang chủ 5 tab vuốt được; 1024 / 1440 chia đều). Không lỗi mới.
- Nghi ngờ (có từ trước): tải lại khi tab đã nhớ là tab cuối, nếu tab thứ 5 tới sau lần vẽ đầu thì tab sáng nằm ngoài khung. → `hienTab` gọi trong useLayoutEffect theo [dangSeg, số tab].
  Ca C6 (Chromium) thêm làm hàng rào; máy chat KHÔNG tái hiện được lỗi gốc bằng POS giả (5 tab tới cùng lúc) — sửa theo phân tích của người soát.
- Cuối: Chromium thu_KHMENUHL2 47/0 · KHTN3 61/0; `--day-du` không trình duyệt 135/0; cổng: xem commit gộp.
- Cổng sau commit cuối: ✓ CỔNG CHẠY ĐẠT. Gộp main.
