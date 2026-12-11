# KH-THONG-BAO — Hai công tắc thông báo + hộp tin 🔔 Trang chủ (bước 1–2 của POS THONG-BAO-KM-1, hợp đồng TẠM)
<!-- Chat App KH giao máy 11.12.2026 chiều (dựng sẵn trên nhánh, gộp sau khi POS gộp THONG-BAO-KM-1 bước 1–2 = hợp đồng chốt v49).
     Việc thường [Th] (không tiền) — làm thẳng, không chờ duyệt kế hoạch. Quyết định: QUYET_DINH_APPKH 08.12 18:25–19:02 (hai công tắc như Shopee, hộp tin,
     chạm tin mở đúng việc) — thay "MỘT công tắc" 08.12 16:46; 11.12 09:00 KH-MAY-CHUNG (máy dùng chung) giữ nguyên cho cả hai loại tin. -->

## Mục tiêu
Khách chọn riêng "Đơn hàng" và "Ưu đãi & tin mới" ở Tài khoản; quán gửi tin ưu đãi chỉ tới máy đã đồng ý (Apple 4.5.4). Hộp tin 🔔 ở Trang chủ cho mọi khách
(chưa đăng nhập: tin chung) — xem lại tin 30 ngày, chạm tin mở đúng việc; chạm tin đẩy (Web Push / APNs) cũng mở đúng việc. Bước 3–4 (mã săn sale `GET /ma-san-sale`,
Giờ vàng tự gửi) CHƯA có hợp đồng → KHÔNG làm.
Hợp đồng TẠM: "Ghi chú v48 — tin ưu đãi & tin quán, hộp tin, hai công tắc" trên nhánh POS `viec/THONG-BAO-KM-1` (d0ecf865, số chốt v49) — chép ở
`thiet_ke/trao_doi/THONG_BAO_POS_GUI_APPKH_11122026.md`. Ba cửa mới chưa có ở bản chép hợp đồng của App (v47) → ghi vào `DA_HEN_POS` của `kiem_tra_truoc_khi_giao.js`
(K8; chat gỡ khi chép hợp đồng chốt).

## Nghiệm thu
- A1 Tài khoản có hai dòng công tắc "Đơn hàng" / "Ưu đãi & tin mới" (chỉ khi quán bật ở POS). Bật / tắt dòng nào → `POST /thiet-bi { …, cho_phep: { don_hang, uu_dai }, nen_tang }`
  (`nen_tang` ios / android / web) — dòng kia giữ nguyên lựa chọn. `uu_dai: true` CHỈ sau khi khách tự bật dòng "Ưu đãi & tin mới" (câu dưới dòng có "ưu đãi, món mới")
  hoặc tích ô "khuyến mãi và quà tặng" ở hộp xin quyền App iPhone — không bao giờ tự bật.
- A2 Máy cũ (bản lưu `kh_thong_bao` chỉ có `bat`) → `don_hang` = `bat`, `uu_dai` false. Mọi luật KH-MAY-CHUNG giữ cho CẢ HAI loại tin: chuyển máy / chưa đồng ý Chính sách
  → cả hai false (máy giữ lựa chọn); "Để sau" gỡ máy; Bật / Tắt chờ lời gửi lại.
- A3 Trang chủ có chuông 🔔 (nút `.icon-btn` của demo) + số chưa đọc (≤ "9+"); chạm → `/thongbao`: tin 30 ngày, mới trước, tin hết hạn mờ, chấm "chưa đọc".
  Chưa đăng nhập: `GET /thong-bao/chung` (không token); đã đăng nhập: `GET /thong-bao`. 404 (quán tắt) → ẩn chuông, `/thongbao` về Trang chủ.
- A4 "Đã đọc" lưu TRÊN MÁY (khoá mới trong danh sách xoá của `src/luuMay.js`). Chạm tin → mở theo `mo` (`trang_chu` · `menu` · `vi` · `uu_dai` · `gio_vang` ·
  `mon:<mã>` · `ct:<mã>` · `don:<ma_don>`; `mo` lạ / mã sai dạng → Trang chủ) + `POST /thong-bao/:id/cham { nen_tang, tu: "hop" }` không token, mỗi máy một lần / tin; tin `d…` không gọi.
- A5 Chạm tin đẩy có `mo` → mở đúng chỗ + `/cham` với `tu: "day"`: web (sw.js) và App iPhone (hàm 10 của cầu nối — KHÔNG thêm hàm mới). Tin cũ `don_san_sang` vẫn mở đơn.
- A6 Mọi chữ mới có khoá danh mục + `data-nd`, sửa được ở /admin; mục mới tới được ở /admin: Đi tới màn → Chữ của màn này / Tìm chữ (manNhom).
- K5: một công tắc "Đơn hàng" chạy như KH-TB-WEB / KH-TB-IOS (thẻ mời ở Theo dõi đơn, Mở Cài đặt, đường APNs); bài KHTBWEB, KHTBIOS, KHMAYCHUNG, KHUI4, KHADMIN2 xanh.

## Phạm vi
- viec/KH-THONG-BAO/**
- src/**
- public/sw.js
- index.html
- cong_cu/thu_KHTHONGBAO.js
- cong_cu/thu_KHTBWEB.js
- cong_cu/thu_KHTBIOS.js
- cong_cu/thu_KHMAYCHUNG.js
- cong_cu/thu_KHADMIN2.js
- cong_cu/thu_KHUI4.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt
- kiem_tra_truoc_khi_giao.js
- viec/KH-THU-TONG-1/pos_gia.js
- thiet_ke/trao_doi/THONG_BAO_POS_GUI_APPKH_11122026.md
- thiet_ke/HOP_DONG_CAU_NOI_IOS.md
- CLAUDE.md

## Quyết định chủ quán trong việc (chat App KH chép, 11.12.2026)
- 15:53 — tên công tắc tin đơn ở Tài khoản: **"Thông báo đơn hàng"** (mặc định danh mục `tb.tk.ten`; khác dòng "Đơn hàng" = lịch sử đơn). Công tắc kia giữ "Ưu đãi & tin mới".
- `kh_tin_da_doc` giữ như CLAUDE.md §8 hiện nay (Đăng xuất / khách khác → xoá) — KHÔNG thêm ngoại lệ.
## Soát độc lập vòng 1 (KHÔNG ĐẠT → sửa trong việc này)
- Bảo mật: chỗ nhớ hộp tin gắn với phiên (token), quên ở mọi đường thoát phiên (Đăng xuất · "Để sau" · hết phiên 401); ca A → "Để sau" → B đăng nhập không thấy tin A.
- `mo` lạ → Trang chủ ở cả web (sw.js + App) và App iPhone: vẫn xoá `?mo=&tin=` khỏi thanh địa chỉ + `/cham`. Mã trong `mo` ≤ 64 (= MA_MO_TOI_DA của POS).
- Nhẹ: dò chỗ mở bằng hasOwnProperty; lớp `co-chuong` chỉ khi chuông hiện; ảnh hộp tin + Tài khoản ở 360 / 430.
- 11.12 (sau 15:53) — câu dưới công tắc "Ưu đãi & tin mới" (`tb.tk.uu.loiIch`): **"Bật để không bỏ lỡ khuyến mãi và quà tặng bất ngờ từ quán"** — bỏ con số tin / ngày
  (POS cho chỉnh 1–5); ô ở hộp xin quyền iPhone (`ip.hop.uu`) cũng không nêu số. Nhóm /admin đổi tên "Thông báo đơn sẵn sàng" → "Thông báo đơn hàng".
## Soát độc lập vòng 2 (KHÔNG ĐẠT → sửa trong việc này)
- Phiên hộp tin so bằng token thô → tự gia hạn / đổi mật khẩu (luuToken, cùng khách) làm mất chuông / /thongbao trống. Sửa: khoá phiên theo đã đăng nhập + `docDoiPhien()` của api.js
  (tăng ở xoaToken / datTokenTam, không tăng khi gia hạn); "Để sau" → khách B vẫn là phiên khác (B9).
## Hợp đồng chính thức (11.12 tối)
- POS gộp THONG-BAO-KM-1 = **v49**; App main chép v49–v52 (KH-HD-52, e4e3c47). Việc này đối chiếu theo `thiet_ke/HOP_DONG_API_KH.md` "Ghi chú v49" (nguyên văn trùng bản TẠM) —
  bỏ bản TẠM ở `thiet_ke/trao_doi/`, `DA_HEN_POS` rỗng, `canTuPos` co:true.

## Bài thử cũ sửa
- cong_cu/thu_KHKHOP1.js — B3 danh sách cửa /kiemkhop gọi khi chưa đăng nhập thêm `/thong-bao/chung` (cửa v49 không token, canTuPos co:true); trên gốc chưa gọi nên bài vẫn xanh
