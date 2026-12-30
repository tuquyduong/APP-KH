# KH-AND-2 — trạng thái
Ba phần đã có mã ở nhánh: (1) cầu nối, (2) nối vào Kế hoạch, chuông, quyền, đăng xuất, (3) dải ở màn Kế hoạch và chữ riêng cho App Android. Viết trước trong lúc máy thử Bước 5, CHƯA tính đạt Bước 6: nay đã chạy với phần riêng thật (Bước 6, 7 ĐẠT) và chủ quán đã xem trang bấm thử 30.12 (AD1 = B, đã sửa; AD2 App KH tạm lấy A). KHÔNG tự gộp.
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
- Chủ quán xem hai câu MỚI (dải "Xoá nốt", câu chỉ đường). - `assetlinks.json` thêm `delegate_permission/common.use_as_origin`, CHỈ cho com.tuquyduong.app, báo Face ID, giữ mọi vân tay.
## Soát độc lập
Vòng 1 (529dcd34): CHƯA ĐẠT, 0 nặng, 3 vừa, 5 nhẹ; đã sửa hết: máy im rồi sống lại trên cùng cửa thì làm rơi lệnh xoá · hết phiên lúc hộp hỏi quyền đang mở thì nhắc quay lại máy · sửa Kế hoạch ở Chrome mà App đang mở không thấy. Vòng 2 (dff859d2): các lỗi cũ đã hết, còn 1 vừa (App đang ẩn thì xoá nốt mà không đặt lại nhắc), đã sửa đúng cách người soát đã thử, thêm ca U1, U2.
Soát của App KH (2063e3b3, thư TRA_LOI mục 5): CHƯA ĐẠT, 0 nặng, 1 vừa, 3 nhẹ. Đã sửa đủ 7 mục, chờ App KH soát lại phần đổi.
- Vừa: đăng xuất lúc mất nối thì nhắc cũ còn trong máy mà không ai biết → dải "Xoá nốt" ở Tài khoản (sau đăng xuất) và Kế hoạch.
- Câu hỏi của App KH: danh sách RỖNG thì phần riêng KHÔNG BAO GIỜ trả `TU_CHOI` (`NhacViec.java`, `dongBo`: chỉ ném khi danh sách khác rỗng), nên dấu `xoa_het` luôn bỏ được.
## Kiểm lần cuối
HEAD ĐÃ KIỂM: 1d420808f52d73cb8f37c49864dcda95471dff82
Bản 1d420808: sửa theo soát của App KH. Chạy 30.12 khoảng 11:15: `KHONG_TRINH_DUYET=1 --day-du` 214 · 0, KHAND2B có trình duyệt 115 · 0. Phần riêng thật + bản này: đang chạy máy ở `viec/AND-2-8`.
Bản 207b23a7: ghép main `4daeb9a1` (KH-THU-VIEN-1), `src/` y như bản 7066eaa6. Chạy 30.12 khoảng 10:15: `KHONG_TRINH_DUYET=1 --day-du` 214 · 0.
Bản 9d39e0c2: ghép main `8cc30d5b` (App KH đã sửa ca đỏ theo ngày), `src/` y như bản 7066eaa6. Chạy 30.12 khoảng 10:05: `KHONG_TRINH_DUYET=1 --day-du` 213 · 0.
Bản 7066eaa6: AD1 = B, dải giờ chính xác ghi đúng câu chủ quán chốt (30.12 08:37), bỏ tên mục trong Cài đặt vì nút mở thẳng đúng công tắc của App (đo trên Android 15 ảo; Android 14, 16 đang thêm vào bài Bước 8), không mở được thì App hiện dải "Bật lại". Ca L4 khoá câu. Chạy 30.12 09:06: `KHONG_TRINH_DUYET=1 --day-du` 212 · 1 (đúng ca theo ngày ở dưới), KHAND2B có trình duyệt 87 · 0. Cổng chạy CHƯA chạy lại.
Bản f5b71f8f khác `b05983e3` chỉ ở hợp đồng cầu nối (hai chỗ, web không phải sửa gì). Chạy 30.12 sáng, `KHONG_TRINH_DUYET=1 --day-du`: 212 · 1, đỏ đúng ca theo ngày ghi ở dưới. Cổng chạy CHƯA chạy lại (cũng sẽ đỏ vì ca đó tới hết 02/01).
Bản b05983e3 khác `d3d8f95b` chỉ ở hợp đồng cầu nối (chép lại cho khớp kho Android). Chạy lại 30.12 00:17: bộ kiểm 209 · 1, `--day-du` 212 · 1, cổng chạy ĐỎ (A13) vì đúng MỘT ca: `thu_KHUI5a.js` "S1: màn mở ghi Đông Y Dưỡng Thể".
Ca đó đỏ y hệt trên main `4456662a`, không do nhánh này: từ 30/12 tới 02/01 màn mở mặc áo Hồ Gươm. Giả ngày máy 29/12 và 04/01 thì 356 · 0; 30/12 và 02/01 thì 355 · 1. App KH sửa bài thử ở main; nhánh này không đụng.
Trước đó: `d3d8f95b` đã ghép main `4456662a`, khác bản `97d1d01c` chỉ ở giấy tờ (hợp đồng cầu nối). Ở `97d1d01c`: `KHONG_TRINH_DUYET=1 --day-du` 213 đạt · 0 hỏng, KHAND2B có trình duyệt 86 · 0. Cổng chạy (`KHONG_TRINH_DUYET=1`) ĐẠT ở cả hai bản.
Lần chạy `--day-du` đầu tiên có một ca đỏ ở bài `thu_KHUI5b.js` (không in tên ca), chạy lại 39 lần không lặp lại: chưa rõ nguyên nhân.
Bài `thu_KHCT1.js` đỏ 5 ca khi có trình duyệt (K5, B2), đỏ y hệt trên main `4456662a`: không do nhánh này.
Phần riêng thật + web nhánh này trên máy ảo: BUOC_6 34 · 0 trên Chrome 124 và Chromium 162 (web `20344a20`, https://github.com/tuquyduong/APP-KH-ANDROID/actions/runs/52532863846); chạy lại cùng Bước 7.
Hợp đồng cầu nối mục 1 thêm ý "trang tải lại trong cùng một ô có thể không có cửa nữa"; web không phải sửa gì.
## Chưa kiểm
Trong App Android thật và trên điện thoại thật; mới thử với phần riêng giả. Máy tính bảng. Khách khác đăng nhập ở Chrome khi App đang mở: mới đọc mã.
