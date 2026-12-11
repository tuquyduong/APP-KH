# KH-PHIEN-TAB — trạng thái
- Việc BẢO MẬT; chủ quán duyệt kế hoạch 21:40 11.12 ("Làm ngay"). Máy làm việc làm tối 11.12, nhánh `viec/KH-PHIEN-TAB`, rebase lên main 078727b (sau soát vòng 2). Chưa push.
- Đổi code:
  - `src/api.js` › `luuToken`: ghi kho được → `tokenBoNho = ''` (bộ nhớ trang chỉ giữ token khi kho KHÔNG ghi được, hoặc token tạm `datTokenTam`). `docToken` giữ nguyên
    (`kho || bộ nhớ`) → tab khác xoá / đổi token thì tab này đọc đúng kho, không rơi về token cũ. Export `KHOA_TOKEN`.
  - `src/phienTab.js` (mới, hàm thuần): `xetPhienTab({ dangNhap, token, chu, chuTab, doiChu })` → 'thoat' | 'napLai' | 'docLai' | ''; `phienChiBoNho(tokenDung, tokenKho)`;
    `docTokenKho` (đọc thẳng kho — token tạm trong bộ nhớ không tính).
  - `src/App.jsx`: MỘT đường xử lý `theoTabKhac`, gọi từ (1) sự kiện `storage` (khoá `kh_token`, `kh_chu`, clear) và (2) trang hiện lại — `pageshow` persisted /
    `visibilitychange` visible (soát vòng 1: tab đông / bfcache lỡ sự kiện storage). Phiên chỉ ở bộ nhớ trang (kho chặn, token tạm) → bỏ qua.
    'thoat' → `hetPhien()` (như 401: báo "Phiên đăng nhập đã hết…" — mục có sẵn `app.hetPhien`, không xoá thêm dữ liệu máy) + đọc lại giỏ + trang cần đăng nhập → /trangchu;
    'napLai' → nạp lại trang (trang cần đăng nhập → /trangchu); 'docLai' → đọc lại giỏ (chỉ ở sự kiện `kh_chu`: Chromium giao sự kiện từng khoá lần lượt, lúc sự kiện token
    tới giỏ trong kho có thể chưa bị tab kia xoá; hiện lại thì KHÔNG đọc lại giỏ để không xoá mã giảm / voucher đang chọn). `chuTab` lấy lúc vào phiên và sau khi /toi về.
  - `src/luuMay.js`: chỉ export `KHOA_CHU`. KHÔNG đụng `src/hopTin.js`, POS, chữ cho khách.
- Kiểm (máy làm việc, từng bài một; tải máy ~7):
  - `thu_KHPHIENTAB` — KHONG_TRINH_DUYET=1 21/0 · Chromium 55/0 (hai lần liền; CHI_CA=C6 ba lần 26/0). Gốc 078727b: 5/16 · Chromium 27/28.
  - `thu_KHSUANHO4` (C3 sửa) — KHONG_TRINH_DUYET=1 22/0 · Chromium 49/0. Gốc: Chromium 47/2 (C3 theo nghĩa mới).
  - Đột biến `dot_bien_tay.js --trinh-duyet`: 10/10 bị bắt — BV-BO-NGHE-STORAGE · BV-BO-SO-LAI-KHI-HIEN-LAI · BV-BO-NGHE-VISIBILITYCHANGE · VS-SO-LAI-CA-PHIEN-BO-NHO · BV-ROI-VE-TOKEN-BO-NHO ·
    VS-NAP-LAI-KHI-CUNG-KHACH · VS-THOAT-KHONG-VE-TRANG-CHU · BV-KHONG-DOC-LAI-GIO-KHI-TAB-KHAC-DON · VS-BO-QUA-SU-KIEN-KH-CHU · VS-KHO-CHAN-KHONG-GIU-BO-NHO.
  - Chromium bài liên quan (vòng 1): thu_KHLUU1 34/0 · thu_KHMK1 208/0 (hai lần trên nhánh). Trước rebase đầu: thu_KHMAYCHUNG 15/0 · thu_KHDONGY2 98/0.
    Vòng 2 chỉ đổi bài thử (src như vòng 1).
    (thu_KHLUU1 B3 đọc nguồn khuôn `doiKhach(...); X; tnGoc.nap(); datDaBiet(true)` — dòng ghi `chuTab` đặt SAU `datDaBiet(true)` để giữ khuôn.)
  - `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du` → 148 đạt · 0 hỏng, dựng xanh (gốc 078727b).
  - Cổng (gốc 078727b): `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 078727b HEAD viec/KH-PHIEN-TAB` → ✓ CỔNG CHẠY ĐẠT (miễn A11 cho thu_KHSUANHO4 theo
    ## Bài thử cũ sửa); `… cong.js tinh …` → ĐẠT sau khi Phạm vi ghi `viec/KH-PHIEN-TAB/**` (PHIEU a5e817e) và thêm dòng HEAD ĐÃ KIỂM.
- Thử tay (2 tab trên MÁY TÍNH hoặc điện thoại Chrome — App iPhone không có nhiều tab):
  1. Mở tuquyduong.com ở 2 tab, đã đăng nhập; tab 2 vào Tài khoản. Tab 1: Tài khoản › Đăng xuất → quay sang tab 2: đã về Trang chủ, không còn tên / giỏ khách cũ; bấm Tài khoản → màn Đăng nhập.
  2. Tab 1 đăng nhập số KHÁC → tab 2 tự tải lại và là khách mới (Tài khoản hiện tên khách mới).
  3. (không chặn oan) Đăng nhập lại, để 2 tab mở qua ngày hôm sau rồi mở lại tab 1 (tự gia hạn) → tab 2 vẫn đăng nhập, không bị đẩy ra.

## Soát độc lập vòng 1 (chat, 11.12 tối) — KHÔNG ĐẠT (6/7) → đã sửa
- thu_KHSUANHO4 C3 đỏ trong Chromium (bài giả định B không tải lại khi đổi khách) → sửa C3 theo luật mới; thêm vào Phạm vi + `## Bài thử cũ sửa` (commit PHIEU riêng).
- NGHI NGỜ tab đông / bfcache lỡ sự kiện storage → thêm so lại khi `pageshow` persisted / `visibilitychange`; ca C6a / C6b (đỏ trên gốc, đột biến BV-BO-SO-LAI-KHI-HIEN-LAI);
  K5: C3 / C4 hiện lại không thoát oan (đột biến VS-SO-LAI-CA-PHIEN-BO-NHO).
- thu_KHMK1 D1 đỏ một lần khi máy bận → chạy lại: nhánh 208/0 hai lần; MAIN f5970b0 (không có việc này) đỏ D1 một lần ("Chào bạn") → không do việc này (Phát hiện 3).

## Soát độc lập vòng 2 (chat, 11.12 khuya) — KHÔNG ĐẠT 8/9 (code đúng; hỏng bài thử + hồ sơ) → đã sửa (vòng sửa cuối)
- C6b không thử được `visibilitychange`: tab A còn mở nhận storage, tự nạp lại, /toi → doiKhach ghi kh_chu → sự kiện tới B → B nạp lại không cần visibilitychange
  (đột biến gỡ bộ nghe hiện lại vẫn để C6b xanh); còn chập chờn "Execution context was destroyed". → ĐÃ SỬA: đóng tab A trước khi B ghi kho thô (C6a cũng vậy);
  evaluate phát sự kiện có `.catch`; thêm đột biến BV-BO-NGHE-VISIBILITYCHANGE (chỉ gỡ visibilitychange, giữ pageshow) → C6b đỏ trong Chromium; C6 chạy ba lần 26/0.
- Hồ sơ ghi theo gốc 078727b (soát: cổng ĐẠT trên 078727b, `--day-du` 148/0, thu_KHPHIENTAB trên src 078727b 5/16); Chromium đỏ trên gốc + đột biến chạy lại.
- Nghi ngờ kho đầy → Phát hiện 6.

## Phát hiện
1. Hai bộ nghe `storage` cùng ở main (hộp tin `src/hopTin.js` từ KH-SUA-NHO-4 và App.jsx của việc này) — không đá nhau (soát mục 4 ĐẠT). Đề nghị việc sau: hộp tin chỉ nghe
   `kh_tin_da_doc`, để đổi phiên cho App.jsx.
2. `src/pages/DangNhap.jsx` (có sẵn trên main): rời màn khi đang giữ token TẠM gọi `xoaToken()` — xoá cả `kh_token` trong kho. Soát kết luận không phải hồi quy gặp được;
   giữ làm việc sau (hàm `boTokenTam` chỉ bỏ token tạm).
3. thu_KHMK1 D1 ("401 → màn đăng nhập Chào chị Linh") đua thời gian khi máy bận: đỏ cả trên main f5970b0 (không có việc này) — bài thử cần chờ chắc hơn (việc sau).
4. Tab B thoát vì tab A đăng xuất vẫn giữ `maCho` (mã hoá đơn từ link QR) / `maQua` (mã thẻ quà) trong bộ nhớ trang — giống 401 hết phiên (đăng nhập lại thì nhận tiếp).
   Ghi để chủ quán biết; đổi thì chủ quán chốt.
5. Khi hai tab mở lần ĐẦU trên máy chưa có `kh_chu`, tab mở sau có thể nạp lại một lần (thấy dấu vết khách lần đầu) — vô hại.
6. (soát vòng 2) Kho ĐẦY (đọc được nhưng setItem ném): token mới (đăng nhập / gia hạn) chỉ nằm trong bộ nhớ trang của tab đó → tab kia Đăng xuất (xoá token cũ trong kho) thì
   tab này bỏ qua (phienChiBoNho) và vẫn đăng nhập bằng token trong bộ nhớ. Hiếm (kho trình duyệt đầy); sửa cần phân biệt "kho chặn hẳn" với "kho đầy" và xoá token bộ nhớ khi
   có sự kiện storage của khoá token — không làm ở vòng cuối, đề nghị việc sau.

HEAD ĐÃ KIỂM: a5e817e

## Chat App KH kiểm vòng 3 (12.12 ~00:30) — ĐẠT
Vòng 3 chỉ sửa bài thử C6a/C6b + hồ sơ (src không đổi so với vòng 2: `git diff cf57300 7465bee -- src` rỗng — code đã được soát vòng 1 và 2 xác nhận đúng). Đột biến mới
BV-BO-NGHE-VISIBILITYCHANGE bị C6b bắt (Chromium 21·2); C6 ba lần 26/0. Cổng chạy + tĩnh ĐẠT trên 078727b. Gộp.
