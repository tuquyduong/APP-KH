# KH-TIENICH-BT — sáu tiện ích trong Lịch có ba nấc Bật · Sắp ra mắt · Ẩn ngay ở /admin
<!-- Việc thường [Th]. Chủ quán 27.12.2026 07:30: "bật tắt các chức năng nên có thêm phần tiện ích trong lịch kiểu xe cộ theo dõi các thứ có bật, ẩn, coming soon v.v ở trong phần đó luôn cho tiện". Làm trước KH-ADMIN-3c. -->
## Mục tiêu
1. Trang `/admin` có nhóm "Tiện ích trong Lịch": Theo mùa, Văn khấn, Ngày cần nhớ, Xe cộ, Uống thuốc, Chu kỳ; mỗi dòng ba nút Bật · Sắp ra mắt · Ẩn. Gạt = nháp, "Đăng cho khách" mới đổi App (như KH-ADMIN-3b).
2. Khách: Sắp ra mắt = ô mờ + nhãn, không bấm được; Ẩn = mất ô. Cả hai: mở thẳng đường dẫn thì về Kế hoạch, thôi hiện ở "Sắp tới", thôi nhắc (kể cả nhắc đã đặt trên iPhone). Dữ liệu khách trên máy không bị đụng.
3. Giữ luật cũ: Uống thuốc, Chu kỳ luôn ẩn trong App Android; Chu kỳ luôn ẩn với xưng hô anh / chú / bác / ông. Mặc định cả sáu vẫn Bật; giá trị bật / tắt đã lưu dùng tiếp, việc này không tự đổi nấc nào.
4. Hai tiện ích có lối sang nhau (Ngày cần nhớ ↔ Văn khấn): bên kia chưa mở thì thôi chỉ sang (soát v1).
5. Đang ở Chế độ sửa thì vẫn vào được tiện ích chưa mở, để soạn chữ trước khi mở (bỏ qua cả luật Android, xưng hô); khách không bao giờ có.
Việc sau (KH-ADMIN-3c): nấc "Sắp ra mắt" cho khối khác, chỗ đang ẩn vẫn thấy khi sửa.
## Phạm vi
src/tienIchNac.js
src/kehoach.js
src/App.jsx
src/noiDung/nd.js
src/noiDung/nd/tienIch.js
src/noiDung/quanTri.js
src/components/dungKeHoach.js
src/components/NguoiThan.jsx
src/components/VanKhanMan.jsx
src/components/CheDoSuaBang.jsx
src/components/QuanTriNhanh.jsx
src/pages/KeHoach.jsx
src/pages/TienIch.jsx
src/giaoDien/che_do_sua.css
src/giaoDien/ke_hoach.css
cong_cu/thu_KHTIENICHBT.js
cong_cu/thu_KHND3d.js
cong_cu/thu_KHUI5f.js
cong_cu/thu_KHIOSGHIAM.js
cong_cu/thu_KHIOSKEUDOI.js
viec/KH-TIENICH-BT/*
viec/KH-TIENICH-BT/so_anh/*
## Bài cũ đổi theo luật mới
- cong_cu/thu_KHND3d.js — B1: hàm quyết định đổi từ `ocHien` (hai trạng thái) sang `ocNac` (ba nấc), cùng các ca xưng hô / công tắc cũ
- cong_cu/thu_KHUI5f.js — F4: cả sáu ô có công tắc; khoá công tắc nay khai ở `src/tienIchNac.js`
- cong_cu/thu_KHIOSGHIAM.js — hiệu ứng đồng bộ nhắc iPhone theo thêm nấc sáu tiện ích (vẫn MỘT hiệu ứng)
- cong_cu/thu_KHIOSKEUDOI.js — như trên: hiệu ứng đồng bộ nhắc iPhone nay theo thêm nấc sáu tiện ích (vẫn MỘT hiệu ứng)
## Bài thử cũ sửa
(không)
## Nghiệm thu
- `thu_KHTIENICHBT` đỏ trên gốc, xanh sau vá (tĩnh + Chromium 320 → 1280). KHND3d, KHUI5b, KHUI5e, KHUI5f, KHADMIN1, KHADMIN3B, KHANDROID3 xanh. `--day-du`, hai cổng xanh.
- Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin: `hien.ocTheoMua`, `hien.ocVanKhan`, `hien.ocNgayNho`, `kh.sapRaMat` (nhóm "Kế hoạch › Tiện ích", đã gắn màn Kế hoạch và màn tiện ích). Mục mới tới được: Đi tới màn → Chữ của màn này / Tìm chữ.
- Không đụng nhóm `dip.*` của `quanTri.js`.
## Câu hỏi
(không)
## Phát hiện
- Chuông "nhắc" ở từng Ngày lễ (`doiNhacLe`, `leNhac`) chỉ được lưu và hiện là đang bật; `bangCoNhac` không đọc nó nên không có lời nhắc nào. Có từ trước, không sửa trong việc này.
