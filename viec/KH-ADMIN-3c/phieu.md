# KH-ADMIN-3c — nhấn giữ để sửa trên màn App · 👁 Như khách · thấy chỗ đang ẩn · nấc "Sắp ra mắt"
<!-- Việc thường [Th]. Phần 3/3 của KH-ADMIN-3, chủ quán DUYỆT bản dùng thử 25.12 17:31 "Đúng ý, làm như bản dùng thử" (artifact ff081092, tệp quantri.js). Chủ quán 29.12 18:53: việc đã duyệt thì chủ động gộp, làm được thì làm luôn. -->
## Mục tiêu
1. Bỏ bút ✎. Nhấn giữ khoảng 0,5 giây vào chữ / ảnh → mở bảng sửa đúng chỗ đó; chạm thường App chạy như khách. Chỗ khoá → báo lý do. Cuộn, kéo → không mở. Thả tay sau khi giữ không bấm nhầm nút bên dưới.
2. Thanh sửa gọn: ☰ (Về trang quản trị · Chữ của màn này · Đi tới màn · Thoát quản trị) · câu nhắc · 👁 Như khách · Đăng (n).
3. 👁 Như khách: thấy đúng bản khách đang thấy (không nháp, không viền, không chỗ ẩn). Bấm lại thì về như cũ.
4. Khối đang tắt: máy quản trị vẫn thấy, viền nâu + nhãn "Khách không thấy · Ẩn", chạm nhãn mở công tắc. Khách không đổi gì.
5. Nấc "Sắp ra mắt" cho ba ô ở Trang chủ: Kế hoạch và nhắc việc, Trắc nghiệm, Mời bạn bè (khách thấy mờ + nhãn, chưa bấm được). Mặc định vẫn Bật.
6. "Xong" ở bảng sửa tự lưu nháp nếu đã đổi (bản dùng thử: gõ tới đâu nháp tới đó); chạm ra ngoài bảng cũng vậy, chữ sai luật thì đóng, không lưu và nói rõ. Lịch sử có nút "Khôi phục bản này" ngay ở từng dòng.
## Phạm vi
src/components/CheDoSua.jsx
src/components/CheDoSuaBang.jsx
src/components/QuanTriNhanh.jsx
src/components/KhoiSap.jsx
src/components/OTracNghiem.jsx
src/pages/QuanTri.jsx
src/pages/TrangChu.jsx
src/noiDung/nd.js
src/noiDung/khoiAn.js
src/noiDung/quanTri.js
src/noiDung/nd/trangChu.js
src/noiDung/nd/gioiThieu.js
src/noiDung/nd/menu.js
src/noiDung/manNhom.js
src/pages/Menu.jsx
src/pages/UuDai.jsx
src/giaoDien/che_do_sua.css
src/giaoDien/man_rong.css
cong_cu/giu_de_sua.js
cong_cu/no_chu_cung.txt
cong_cu/thu_KHADMIN3C.js
cong_cu/thu_KHADMIN1.js
cong_cu/thu_KHADMIN2.js
cong_cu/thu_KHADMIN3B.js
cong_cu/thu_KHGVANHMON.js
cong_cu/thu_KHUUDAIGON.js
cong_cu/thu_KHTONG1.js
cong_cu/thu_KHUI4.js
cong_cu/thu_KHSUATONG3.js
cong_cu/thu_KHMENUHL.js
cong_cu/thu_KHTHOATQT.js
cong_cu/thu_KHHEN1.js
thiet_ke/QUYET_DINH_APPKH.md
viec/KH-ADMIN-3c/*
viec/KH-ADMIN-3c/so_anh/*
## Cấm
Nhóm `dip.*` / `hien.dip.*`; `api.js`, `khoNoiDung.js` (cửa kho, vé, chặn ghi); giá, tiền, đơn.
## Bài cũ đổi theo luật mới
- KHADMIN1, KHADMIN2, KHADMIN3B, KHGVANHMON, KHUUDAIGON, KHTONG1, KHUI4, KHSUATONG3, KHMENUHL, KHTHOATQT, KHHEN1 — bút ✎ thành nhấn giữ; các nút của thanh sửa chuyển vào ☰; "Cập nhật toàn bộ (n)" trên thanh thành "Đăng (n)".
## Nghiệm thu
- `thu_KHADMIN3C` đỏ trên gốc (cả phần không trình duyệt), xanh sau vá, Chromium 360 / 390 / 768 / 1280.
- Khách không đổi: không vé → không lớp, không thuộc tính mới; ba ô ở nấc Bật vẽ y như cũ.
- Mọi thứ mới khách thấy có khoá, sửa được ở /admin: `home.sapRaMat`; công tắc `hien.home.cal`, `hien.home.quiz`, `hien.home.ref` thêm nấc. Tới được: Trang chủ → Chữ của màn này / Tìm chữ.
- Các bài cũ nêu trên xanh; `--day-du`, hai cổng xanh; soát độc lập.
## Bài thử cũ sửa
- cong_cu/thu_KHADMIN1.js — phần trong trình duyệt đổi từ chạm bút ✎ sang nhấn giữ; ca "thiếu quyền thì nút Cập nhật toàn bộ mờ" chuyển sang nút trong bảng Đăng (nút trên thanh chỉ mở bảng xem lại); phần không trình duyệt giữ nguyên ca
- cong_cu/thu_KHADMIN2.js — phần trong trình duyệt đổi cách mở bảng sửa từ chạm bút ✎ sang nhấn giữ; phần không trình duyệt giữ nguyên ca
- cong_cu/thu_KHHEN1.js — phần trong trình duyệt đổi cách mở bảng sửa từ chạm bút ✎ sang nhấn giữ; phần không trình duyệt giữ nguyên ca
- cong_cu/thu_KHMENUHL.js — phần trong trình duyệt đổi cách mở bảng sửa từ chạm bút ✎ sang nhấn giữ; phần không trình duyệt giữ nguyên ca
- cong_cu/thu_KHSUATONG3.js — phần trong trình duyệt đổi cách mở bảng sửa từ chạm bút ✎ sang nhấn giữ; phần không trình duyệt giữ nguyên ca
- cong_cu/thu_KHTONG1.js — phần trong trình duyệt đổi cách mở bảng sửa từ chạm bút ✎ sang nhấn giữ; phần không trình duyệt giữ nguyên ca
- cong_cu/thu_KHUI4.js — phần trong trình duyệt đổi cách mở bảng sửa từ chạm bút ✎ sang nhấn giữ; phần không trình duyệt giữ nguyên ca
- cong_cu/thu_KHUUDAIGON.js — phần trong trình duyệt đổi cách mở bảng sửa từ chạm bút ✎ sang nhấn giữ; phần không trình duyệt giữ nguyên ca
## Câu hỏi
(không)
