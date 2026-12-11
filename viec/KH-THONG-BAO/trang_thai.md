# KH-THONG-BAO — trạng thái (máy làm việc của chat App KH, 11.12.2026 chiều)

## Kết quả
- Nhánh `viec/KH-THONG-BAO` từ main b5f3f22. Hợp đồng TẠM: "Ghi chú v48 — tin ưu đãi & tin quán, hộp tin, hai công tắc" (nhánh POS `viec/THONG-BAO-KM-1` d0ecf865 = thư
  `THONG_BAO_POS_GUI_APPKH_11122026.md` 11:45, chép ở `thiet_ke/trao_doi/`). Bước 3–4 (mã săn sale `GET /ma-san-sale`, Giờ vàng tự gửi) KHÔNG làm — chưa có hợp đồng.
- A1 hai công tắc ở Tài khoản → `POST /thiet-bi { …, cho_phep: { don_hang, uu_dai }, nen_tang }` (luôn đủ hai trường — thiếu `don_hang` POS hiểu là bật). `uu_dai: true` chỉ từ
  cú chạm dòng "Ưu đãi & tin mới" (câu "ưu đãi, món mới") hoặc ô tích ở hộp xin quyền App iPhone (không tích sẵn).
- A2 máy cũ `{ id, bat }` → `don_hang` = bat, `uu_dai` false. KH-MAY-CHUNG giữ cho cả hai loại (chuyển máy / chưa đồng ý → { false, false }, máy giữ lựa chọn; "Để sau" gỡ máy;
  Bật / Tắt chờ lời gửi lại); bật chỉ "Ưu đãi" cũng ghi cờ `kh_may_tung_bat`.
- A3–A4 chuông Trang chủ (số ≤ "9+", tin hết hạn không đếm) → `/thongbao`; chưa đăng nhập `/thong-bao/chung` không token; đã đăng nhập `/thong-bao`; 404 → ẩn chuông, `/thongbao` về
  Trang chủ; 30 ngày / mới trước / ≤ 50; tin hết hạn mờ; lọc 3 nhóm. "Đã đọc" = khoá `kh_tin_da_doc` (luuMay: KHOA_DU_LIEU + KHOA_VANG_LAI). Chạm tin → `/cham { nen_tang, tu: "hop" }`
  không token, lần đầu trên máy; tin `d…` không gọi. Mở theo `mo`: món chờ menu về; món không còn → Menu + "Món này tạm hết…"; Giờ vàng POS báo không chạy → Menu › Giờ vàng +
  "Giờ vàng hôm nay đã kết thúc"; `ct:` → Ưu đãi; `don:` → Theo dõi đơn; lạ → Trang chủ.
- A5 tin đẩy: sw.js đọc `{ loai: "khuyen_mai", id, nhom, mo }` → chạm mở `/trangchu?mo=&tin=`; App iPhone: `iphone.duongTuTin` (App web, hàm 10 không đổi) → cùng đường dẫn.
  App.jsx đọc `?mo=&tin=` một lần, xoá khỏi địa chỉ, mở theo `mo`, `/cham` tu "day".

## Kiểm (11.12)
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du` ở 4e61599: 136 đạt · 0 hỏng (EXIT 0).
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . b5f3f22 HEAD viec/KH-THONG-BAO` ở 4e61599: **✓ CỔNG CHẠY ĐẠT** (một cảnh báo A16: thu_KHTHONGBAO dừng sớm trên gốc — tệp src/moTin.js chưa có).
- Chromium (NODE_PATH=$(npm root -g)): thu_KHTHONGBAO 74 đạt · 0 hỏng · thu_KHTBWEB 135 · thu_KHTBIOS 49 · thu_KHMAYCHUNG 15 · thu_KHUI4 142 · thu_KHADMIN2 75 ·
  thu_KHSUATONG1 51 · thu_KHSUATONG3 31 · thu_KHTONG1 56 · thu_KHCHANTRANG2 19 · thu_KHTOPPING1 158 · thu_KHQUA1 185 · thu_KHDOI1 20 · thu_KHLINK1 97 · thu_KHIOSWEB1 165 ·
  thu_KHIOSWEB2 337 · thu_KHSUA1 27 · thu_KHKHOP1 90 — tất cả 0 hỏng.
- Bằng chứng đỏ / xanh: `bang_chung_do.txt`.

## Thử tay (chủ quán, điện thoại)
1. Chưa đăng nhập, mở tuquyduong.com → chuông ở góc phải Trang chủ có số → chạm → Hộp tin; chạm một tin ưu đãi → mở đúng chỗ; quay lại, tin đó hết chấm, số trên chuông giảm.
2. Đăng nhập → Tài khoản › Cài đặt: hai dòng "Đơn hàng" và "Ưu đãi & tin mới"; bật "Ưu đãi & tin mới" (máy hỏi quyền nếu chưa cho) → ở POS gửi thử một tin ưu đãi → tin tới máy.
3. Chạm tin ưu đãi ở màn khoá → App mở đúng chỗ (vd Menu › Giờ vàng); thanh địa chỉ không còn `?mo=`.

## Câu hỏi
- **Chủ quán:** Tài khoản có HAI dòng tên "Đơn hàng" (lịch sử đơn ở "Của tôi" + công tắc thông báo ở "Cài đặt"). Giữ đúng tên QĐ 08.12, hay đổi công tắc thành
  "Thông báo đơn hàng" (sửa được ở /admin › `tb.tk.ten`, không cần máy)?
- **Chủ quán:** "Đã đọc" (`kh_tin_da_doc`) nằm trong danh sách xoá của luuMay (CLAUDE.md §8) → Đăng xuất / khách khác đăng nhập thì xoá → lần sau chạm lại tin cũ, máy báo /cham
  thêm một lượt (thư App 08.12d từng hứa "giữ cả khi đăng xuất để không đếm lại" — cần ngoại lệ §8 thứ ba). Giữ như hiện tại (đếm hơi dư) hay cho thêm ngoại lệ?
- **Chủ quán / POS:** Chính sách bản 3 Điều 4 liệt kê thứ App lưu trên máy — chưa có "danh sách tin đã đọc" (chỉ mã tin, không nội dung). Có cần thêm một câu không?
- **POS:** hợp đồng ghi `id` tin là "chuỗi số" và tin đơn `"d<số>"`; App nhận cả số nguyên dương (đổi thành chuỗi). `mo` món: mã `/menu` "chữ thường có `_`" — App nhận
  `[A-Za-z0-9_-]{1,40}`. Khi chốt v49 có đổi gì thì báo.
- **Chat iPhone:** không cần hàm cầu nối mới — App web đọc `notification.data.{loai,id,nhom,mo}` (ngoài `aps`) qua hàm 10 sẵn có. Nhờ xác nhận khung chuyển NGUYÊN các trường riêng
  ngoài `aps` vào `notification.data` (Capacitor PushNotifications), và thử một tin `khuyen_mai` thật trên TestFlight (chạm từ màn khoá khi App tắt hẳn → mở đúng chỗ).

## Phát hiện
- `ct:<mã>` mở Ưu đãi nhưng CHƯA cuộn tới / làm nổi thẻ chương trình, chưa báo "Chương trình đã kết thúc" (thư 08.12e) — việc sau nếu chủ quán cần.
- Thẻ mời bật thông báo ở Theo dõi đơn chỉ cho "Đơn hàng" (như KH-TB-WEB); máy chỉ bật "Ưu đãi" (đã có quyền) thì thẻ mời không hiện nữa (đã chọn trên máy).
- Bước 3–4 (CHƯA làm): `ma:<MÃ>` hiện coi là `mo` lạ → Trang chủ; `GET /ma-san-sale` chưa gọi; Giờ vàng tự gửi chỉ cần POS (App đã mở `gio_vang`).

HEAD ĐÃ KIỂM: 4e61599
