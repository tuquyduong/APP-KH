# KH-AND-2 — trạng thái
Ba phần đã có mã ở nhánh: (1) cầu nối, (2) nối vào Kế hoạch, chuông, quyền, đăng xuất, (3) dải ở màn Kế hoạch và chữ riêng cho App Android. Viết trước trong lúc máy thử Bước 5, CHƯA tính đạt Bước 6: chưa chạy với phần riêng thật, chủ quán chưa xem màn. KHÔNG tự gộp.
## Ảnh hưởng
ĐỔI (chỉ khi mở trong App Android bản mới, nối được với phần riêng): đặt nhắc vào máy; chuông tự ghi giao cho máy; bấm "Nhắc tôi" thì hỏi quyền; một dải ở Kế hoạch khi có việc khách phải làm; chữ ở "Chuông của bạn"; chạm lời nhắc mở đúng ngày.
PHẢI GIỮ NGUYÊN: web thường, App iPhone (`src/iphone.js`, hợp đồng iPhone không đụng), App Android bản cũ: không phần tử, chữ, khoá lưu nào mới (ca B6, B7, K1, O1). Uống thuốc, Chu kỳ không gửi sang máy (G1).
Khoá mới trên máy, không phải dữ liệu khách, sống qua Đăng xuất: `kh_may_nhac_android` (từng nối được + lệnh xoá còn dở), `kh_an_dai_dung_gio` (đã đóng dải giờ chính xác). Chat App KH xem có ghi vào CLAUDE.md §8 không.
Nội dung mới sửa được ở /admin: nhóm "App Android" (`src/noiDung/nd/android.js`), tới được từ Kế hoạch, Tài khoản, Chuông của bạn.
## Cách giữ an toàn
- Lệnh xoá ghi dấu trước, máy trả lời xong mới bỏ dấu; lần nối sau hay lần quay lại App thì làm nốt. Không có dấu thì xoá hết rồi đặt lại.
- Chỉ đặt nhắc khi App biết khách là ai (`choPhepDat`). Lần cũ trả lời muộn không đè được lần mới.
- Máy không chắc kêu đúng giờ thì App vẫn phát trong trang: thà kêu đôi còn hơn câm.
## Còn phải làm
- Chủ quán xem màn (trang bấm thử). - Chạy với phần riêng thật trên máy ảo (Bước 6 của AND-2). - `assetlinks.json` thêm `delegate_permission/common.use_as_origin`, CHỈ cho com.tuquyduong.app, báo Face ID, giữ mọi vân tay. - `--day-du`.
## Soát độc lập
Vòng 1 (529dcd34): CHƯA ĐẠT, 0 nặng, 3 vừa, 5 nhẹ; đã sửa hết: máy im rồi sống lại trên cùng cửa thì làm rơi lệnh xoá · hết phiên lúc hộp hỏi quyền đang mở thì nhắc quay lại máy · sửa Kế hoạch ở Chrome mà App đang mở không thấy. Vòng 2 (dff859d2): các lỗi cũ đã hết, còn 1 vừa (App đang ẩn thì xoá nốt mà không đặt lại nhắc), đã sửa đúng cách người soát đã thử, thêm ca U1, U2.
## Chưa kiểm
Trong App Android thật và trên điện thoại thật; mới thử với phần riêng giả. Máy tính bảng. Khách khác đăng nhập ở Chrome khi App đang mở: mới đọc mã.
