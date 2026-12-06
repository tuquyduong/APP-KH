# KH-ND-2 — kế hoạch

Phiếu KHÔNG chờ duyệt (chat App KH duyệt thay). Câu hỏi nhỏ → phương án đơn giản an toàn, ghi `## Phát hiện` trong `trang_thai.md`.

## Phần 1 — đọc thông tin món của POS (A1, A2, A5)
- A. Một tệp mới `src/monPos.js` (hàm thuần, bài thử nạp thẳng): `chuMon`, `nhuCauMon` (mã POS → tên nhóm App, mã lạ bỏ), `theChatMon`
  (mã chung → khoá App bh…db — bảng đổi ĐẶT Ở ĐÂY, một chỗ; `theChat.js` nạp JSON nên Node không nạp thẳng được), `chiTietMon`, `uuDaiNhieuNhat`.
  `nhuCau.js` thêm `ma` POS cho 6 nhóm. `menuLoc.js` bỏ `noiDungMon`; `locTheoNhuCau(ds, ten)` / `nhuCauCoMon(dsNhuCau, ds)` đọc `nhuCauMon`.
  Xoá `src/noiDung/mon.js`; `MonO`, `Menu`, `TrangChu`, `TrangMon` thôi import. ~90 dòng.
- B. Nhét đọc trường POS vào `menuLoc.js` (không tệp mới): ít hơn ~10 dòng nhưng `menuLoc.js` đã 114 dòng nhiều việc (tìm, nhóm, topping) — tách theo việc → chọn A
  (phiếu đã cho `src/monPos.js` trong Phạm vi).
- A5: `canTuPos.js` dòng `menu_sp` ĐÃ `co: true` đủ 6 trường (v4 + `anh` v21) — không sửa, bài thử khoá lại.

## Phần 2 — video YouTube (A4)
- A. `src/youTube.js` (bóc mã 11 ký tự từ watch?v= · youtu.be/ · shorts/; ảnh bìa; link nhúng nocookie) + `src/components/VideoYT.jsx`
  (khung 16:9: ảnh bìa + nút ▶ → bấm mới gắn iframe). Dùng chung Trang món + bảng video hướng dẫn. ~60 dòng.
- B. Mở lớp phủ toàn màn như demo (`.vp`): thêm quản lý lớp phủ, nút đóng, Back → dài hơn, phiếu chốt khung 16:9 tại chỗ → chọn A.

## Phần 3 — /admin (A3)
- Danh mục: `mon.chiTiet` (Trang món, danhsach `{ ma_mon, gioi_thieu, youtube }`, KHÔNG `khoaCauTruc` — `hopLe` bắt mọi dòng khớp macDinh khi có
  khoaCauTruc, macDinh rỗng thì không thêm được dòng nào; phiếu ghi "khoaCauTruc cho máy" → ghi Phát hiện), `mon.thongTin` (🔒 POS › Món), `mon.hop`;
  `guide.t`, `guide.s`, `guide.ds` `{ ten, thoi_luong, youtube }`, `guide.dong`, `guide.tieuDe`, `hien.home.guide`; `home.banChay` (thay `home.feat.mon`),
  `home.seg.ban`, `home.seg.uu`, `home.rk`, `home.deal.*`. Nhóm `man` đã có ('Trang món', 'Trang chủ') → `manNhom.js` không đổi.
- Bảng sửa danh sách tự sinh (CheDoSuaBang) đã có "Thêm dòng" → ô chữ + `goiY` ghi cách điền mã món (không gợi ý danh sách món — khuôn chưa có).

## Phần 4 — Trang chủ (A6)
- Thẻ `guide-card` (đầu Trang chủ, như demo) → `BangNoi` liệt kê video (`gd-row`) → bấm → `VideoYT` phát. × ẩn: khoá máy `kh_an_huong_dan` (không phải dữ liệu khách).
- "Bán chạy nhất | Ưu đãi nhiều nhất" (`hseg`, `rk`, `deal-list`) thay "Món nổi bật"; khối bật / tắt bằng `hien.home.feat` (khoá SECS của demo cho khối này,
  demo dòng 5493) — KHÔNG thêm `hien.home.banChay` (hai công tắc cho một khối) → Phát hiện.
- CSS chép từ demo vào `src/giaoDien/video.css` (guide-card, gd-*, hseg, rk, deal-list, dr*, benefit-chip.tc) + khung 16:9.

## Ca thử ↔ nghiệm thu (bài `cong_cu/thu_KHND2.js`)
| Nghiệm thu | Ca |
|---|---|
| A1 | P1: monPos đủ / thiếu / null / mã lạ; nguồn không còn import `noiDung/mon.js`, tệp đã xoá · P2 Chromium: Trang món hiện ảnh, mô tả, công dụng, thành phần, chip nhu cầu, "Hợp:"; món thiếu → không mục nào, không chữ mẫu |
| A2 | P1: locTheoNhuCau / nhuCauCoMon theo `nhu_cau[]`; món không mã không vào · P2: Trang chủ ô nhu cầu chỉ nhóm có món; Menu lọc đúng |
| A3 | P1: danh mục có 3 mục, kiemDanhMuc sạch, datBanNoiDung → ndDs thấy · P2: bản nội dung trên máy (kh_nd_ban) → khách thấy giới thiệu + video + Bán chạy |
| A4 | P1: maYouTube 3 dạng + sai dạng / tên miền giả; link nhúng nocookie đủ tham số · P2: ảnh bìa; chưa bấm 0 lời gọi youtube*.com; bấm → iframe nocookie; link sai không vẽ; 360/390/430 không tràn |
| A5 | P1: canTuPos menu_sp đủ 6 trường, co true |
| A6 | P2: chụp 360/390/430 Trang món + Trang chủ; so demo ở nháp + `doi_chieu_demo.md` |
Đột biến (`dot_bien_tay.js`, ≥ 8): youtube.com thay nocookie · autoplay ngay (iframe khi mở) · bỏ playsinline · link sai vẫn vẽ · chữ mẫu khi POS thiếu ·
còn đọc mon.js · bịa giá ưu đãi · Bán chạy bỏ qua danh sách admin.
Đường song song: MonO (Menu, Trang chủ, Ưu đãi?) đều qua `nhuCauMon`; ảnh `AnhMon` (bỏ nhánh mon.js). Luồng hợp lệ không chặn: menu POS cũ (không trường v4) vẫn chạy.
Bài cũ phải đổi: `thu_KHUI2` (D2 đọc mon.js), `thu_KHADMIN1` (F2 dùng `home.feat.mon`) → `## Bài thử cũ sửa`.

## Soát kế hoạch (agent phụ chỉ đọc) — đã nhận
- Phạm vi: đủ; `video.css` nạp từ component (như `Menu.jsx` nạp `vi_tien.css`), KHÔNG qua `main.jsx`. Bỏ `khoaCauTruc` / `hien.home.banChay` → `## Phát hiện`.
- Ca thiếu: luồng /admin bảng sửa → Lưu → Cập nhật toàn bộ đã có bài thử chung (thu_KHADMIN1); bài này kiểm hopLe dòng mới + bản đã cập nhật → khách thấy.
  Thẻ hướng dẫn (ẩn khi không link, × nhớ) + sắp Ưu đãi: đã có ca (huong-dan, khong-link, Ưu đãi).
- Đường song song: `MonO` còn ở `TracNghiemKetQua.jsx` (đi cùng nhuCauMon, không sửa tệp đó); `AnhMon` ở KeHoach / TienIch / GioHang (chỉ bỏ nhánh mon.js — đường POS giữ).
  Ghép món ↔ thể chất của trắc nghiệm (`TU_KHOA_MON`, theo tên) là nguồn thứ hai, khác `the_chat[]` POS → `## Phát hiện` (ngoài phiếu).
- Bài cũ vỡ: thu_KHUI2 (D2), thu_KHADMIN1 (F2 + D4 `home.feat.mon`), thu_KHND3b (E1 chip từ mon.js), thu_KHNAP2 (A3 ô nhu cầu từ mon.js) → `## Bài thử cũ sửa`.
