# KH-PHIEN-TAB — trạng thái
- Việc BẢO MẬT; chủ quán duyệt kế hoạch 21:40 11.12 ("Làm ngay"). Máy làm việc làm tối 11.12, nhánh `viec/KH-PHIEN-TAB` (gốc main 4355809). Chưa push.
- Đổi code:
  - `src/api.js` › `luuToken`: ghi kho được → `tokenBoNho = ''` (bộ nhớ trang chỉ giữ token khi kho KHÔNG ghi được, hoặc token tạm `datTokenTam`). `docToken` giữ nguyên
    (`kho || bộ nhớ`) → tab khác xoá / đổi token thì tab này đọc đúng kho, không rơi về token cũ. Export `KHOA_TOKEN`.
  - `src/phienTab.js` (mới, hàm thuần): `xetPhienTab({ dangNhap, token, chu, chuTab, doiChu })` → 'thoat' | 'napLai' | 'docLai' | ''; `docTokenKho` (đọc thẳng kho —
    token tạm trong bộ nhớ không tính).
  - `src/App.jsx`: MỘT bộ nghe `storage` (khoá `kh_token`, `kh_chu`, clear): 'thoat' → `hetPhien()` (như 401: báo "Phiên đăng nhập đã hết…" — mục có sẵn `app.hetPhien`,
    không xoá thêm dữ liệu máy) + đọc lại giỏ từ kho + trang cần đăng nhập → /trangchu; 'napLai' → nạp lại trang (trang cần đăng nhập → /trangchu); 'docLai' → đọc lại giỏ
    (sự kiện `kh_chu` tới sau: Chromium giao sự kiện từng khoá lần lượt, lúc sự kiện token tới giỏ trong kho có thể chưa bị tab kia xoá). `chuTab` (dấu vết khách tab đang
    hiện) lấy lúc vào phiên và sau khi /toi về.
  - `src/luuMay.js`: chỉ export `KHOA_CHU`.
  - KHÔNG đụng `src/hopTin.js`, POS, chữ cho khách.
- Kiểm (máy làm việc, từng bài một):
  - `thu_KHPHIENTAB` — KHONG_TRINH_DUYET=1 19/0 · Chromium 46/0. Gốc 4355809: 5/14 · Chromium 22/24 (xem bang_chung_do.txt).
  - Đột biến `dot_bien_tay.js --trinh-duyet`: 7/7 bị bắt — BV-BO-NGHE-STORAGE · BV-ROI-VE-TOKEN-BO-NHO · VS-NAP-LAI-KHI-CUNG-KHACH · VS-THOAT-KHONG-VE-TRANG-CHU ·
    BV-KHONG-DOC-LAI-GIO-KHI-TAB-KHAC-DON · VS-BO-QUA-SU-KIEN-KH-CHU · VS-KHO-CHAN-KHONG-GIU-BO-NHO.
  - Chromium bài liên quan: thu_KHLUU1 34/0 · thu_KHMAYCHUNG 15/0 · thu_KHDONGY2 98/0 · thu_KHMK1 208/0 (đăng nhập mật khẩu + token tạm).
    (thu_KHLUU1 B3 đọc nguồn khuôn `doiKhach(...); X; tnGoc.nap(); datDaBiet(true)` — dòng ghi `chuTab` đặt SAU `datDaBiet(true)` để giữ khuôn.)
  - `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du` → 144 đạt · 0 hỏng, dựng xanh.
  - Cổng: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 4355809 HEAD viec/KH-PHIEN-TAB` → ✓ CỔNG CHẠY ĐẠT (không cảnh báo; lần trước cảnh báo A16 vì bài in ít ca
    hơn trên gốc — đã sửa bài đếm đủ 19 ca cả khi thiếu phienTab.js).
- Thử tay (2 tab trên MÁY TÍNH hoặc điện thoại Chrome — App iPhone không có nhiều tab):
  1. Mở tuquyduong.com ở 2 tab, đã đăng nhập; tab 2 vào Tài khoản. Tab 1: Tài khoản › Đăng xuất → quay sang tab 2: đã về Trang chủ, không còn tên / giỏ khách cũ; bấm Tài khoản → màn Đăng nhập.
  2. Tab 1 đăng nhập số KHÁC → tab 2 tự tải lại và là khách mới (Tài khoản hiện tên khách mới).
  3. (không chặn oan) Đăng nhập lại, để 2 tab mở qua ngày hôm sau rồi mở lại tab 1 (tự gia hạn) → tab 2 vẫn đăng nhập, không bị đẩy ra.
- Chưa làm: soát độc lập `/ra-soat` (để chat App KH chạy).

## Phát hiện
- Hộp tin (`src/hopTin.js`) có bộ nghe storage riêng ở nhánh KH-SUA-NHO-4 (chưa gộp) — việc này KHÔNG đụng hopTin.js. Khi gộp hai nhánh: hộp tin đã theo phiên qua
  `phienHopTin(dangNhap)` (dangNhap của App về false lúc 'thoat'; 'napLai' tải lại trang) — nếu bộ nghe của KH-SUA-NHO-4 cũng xử lý đổi `kh_token` thì chat gộp xem có
  trùng việc (đề nghị: hộp tin chỉ nghe khoá của mình, để đổi phiên cho App.jsx).
- `src/pages/DangNhap.jsx` (có sẵn trên main): rời màn khi đang giữ token TẠM gọi `xoaToken()` — xoá cả `kh_token` trong kho; nếu lúc đó tab khác đã đăng nhập thì tab
  khác bị đăng xuất. Việc này giảm khả năng gặp (tab vãng lai nạp lại ngay khi tab khác đăng nhập) nhưng chưa sửa tận gốc; đề nghị việc sau: hàm bỏ riêng token tạm.
- Khi hai tab mở lần ĐẦU trên máy chưa có `kh_chu`, tab mở sau có thể nạp lại một lần (thấy dấu vết khách lần đầu) — vô hại, ghi để biết.
