# KH-PHIEN-TAB — Hai tab cùng trình duyệt: tab A Đăng xuất / đổi khách thì tab B không còn là khách cũ
<!-- Việc BẢO MẬT [BM]. Chủ quán ĐÃ DUYỆT kế hoạch 21:40 11.12.2026 ("Làm ngay"). Máy làm việc dựng trên nhánh `viec/KH-PHIEN-TAB` (gốc main 4355809). -->
## Lỗi
Mở App ở 2 tab cùng trình duyệt; tab A Đăng xuất (hoặc khách khác đăng nhập ở tab A) → tab B vẫn là khách cũ: `docToken` (src/api.js) rơi về token còn giữ trong bộ nhớ
trang khi localStorage đã bị tab khác xoá; POS không thu hồi token khi đăng xuất → tab B gọi POS bằng token khách cũ, hiện dữ liệu khách cũ tới khi tải lại.

## Kế hoạch đã duyệt
- Token nằm ở MỘT nguồn: localStorage. Chặn đường rơi về token trong bộ nhớ khi kho đã bị tab khác xoá / đổi; cửa sổ riêng tư (kho không ghi được — không có tab nào
  chia sẻ kho) vẫn dùng được như cũ (token trong bộ nhớ trang). Token tạm của KH-MK-1 (`datTokenTam`) giữ nguyên cách cũ.
- App.jsx nghe sự kiện `storage` MỘT chỗ: token bị xoá → tab này thoát phiên như khách vãng lai (giống hết phiên: KHÔNG xoá thêm dữ liệu máy — tab kia đã xoá theo §8;
  không hiện dữ liệu riêng của khách cũ; ở nguyên màn công khai, màn cần đăng nhập → Trang chủ). Token đổi sang khách KHÁC (so dấu vết `kh_chu`) → nạp lại trang như khách
  mới (không còn state khách cũ). Token đổi mà CÙNG khách (tự gia hạn) → không làm gì.
- KHÔNG đụng src/hopTin.js (nghe storage riêng của hộp tin ở nhánh KH-SUA-NHO-4). Không đổi POS. Không chữ mới cho khách.

## Phạm vi
src/api.js
src/App.jsx
src/phienTab.js
src/luuMay.js
cong_cu/thu_KHPHIENTAB.js
cong_cu/thu_KHSUANHO4.js
viec/KH-PHIEN-TAB/**

## Bài thử cũ sửa
- cong_cu/thu_KHSUANHO4.js — ca C3 (hộp tin hai tab, phần Chromium) theo luật mới: tab khác đổi sang khách KHÁC → tab B TẢI LẠI thành khách mới (chuông của khách B, không còn số khách A). Phần không trình duyệt không đổi nên xanh trên gốc; bản sửa ĐỎ trên gốc trong Chromium (bằng chứng ở bang_chung_do.txt)

## Nghiệm thu
- A1 tab A Đăng xuất → tab B không gọi POS bằng token khách cũ (POS giả ghi Authorization), không hiện tên / số / giỏ khách cũ; B ở trang cần đăng nhập → Trang chủ;
  B ở trang công khai → ở nguyên, như khách vãng lai.
- A2 khách 2 đăng nhập ở tab A → tab B thành khách 2 (nạp lại), không còn khách cũ; ghi thẳng token + dấu vết khách khác → B ở Ví nạp lại về Trang chủ.
- A3 (K5) tự gia hạn ở tab A (token mới, cùng khách) → B giữ nguyên, không thoát, không nạp lại, lượt POS sau mang token mới.
- A4 (K5) cửa sổ chặn ghi kho → đăng nhập vẫn dùng được (token trong bộ nhớ trang).
- A5 đột biến: bỏ nghe storage → bài đỏ; để lại đường rơi về token bộ nhớ → bài đỏ (+ các VS- khác trong dot_bien_tay.js).
- A6 bài ĐỎ trên gốc (main lúc rebase), xanh trên nhánh; `--day-du` + cổng ĐẠT.
- A7 (soát vòng 1) tab bị đóng băng / lấy lại từ bfcache lỡ sự kiện `storage` → khi hiện lại (`pageshow` persisted, `visibilitychange`) so lại kho bằng cùng đường xử lý;
  phiên chỉ ở bộ nhớ trang (kho chặn, token tạm) không bị so lại (K5).
- A8 (soát vòng 1) thu_KHSUANHO4 C3 sửa theo luật mới (B tải lại thành khách mới).
- Không có chữ mới cho khách (câu "Phiên đăng nhập đã hết…" dùng lại mục `app.hetPhien` có sẵn).
