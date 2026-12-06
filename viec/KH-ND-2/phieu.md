# KH-ND-2 — Thông tin món đầy đủ trên App (đọc từ POS) + phần giới thiệu / video YouTube nhập ở /admin + Video hướng dẫn dùng App (gộp KH-VIDEO-1)

<!-- Chat App KH soạn 05.12.2026 14:00. **Opus** (đụng Menu, Trang món, Trang chủ, danh mục nội dung — nhiều màn), KHÔNG chờ duyệt kế hoạch (chủ quán 05.12 13:22: "cái gì cần duyệt thì duyệt luôn" — chat App KH duyệt thay; câu hỏi nhỏ → máy chọn phương án đơn giản an toàn, ghi `## Phát hiện`, KHÔNG dừng). Hạn gộp T3 08.
     GỘP KH-VIDEO-1 vào việc này (cùng sửa Trang món — tránh hai máy đụng nhau).
     Nguồn: hợp đồng `thiet_ke/HOP_DONG_API_KH.md` v4 "KH-SP-1" + v21 "ANH-MON-1" (`GET /menu` mỗi món: `nhu_cau[]`, `the_chat[]` (MÃ chung), `mo_ta`, `cong_dung`, `thanh_phan`, `anh`); quyết định `thiet_ke/QUYET_DINH_APPKH.md` 04.12 17:12 (thông tin món chi tiết nhập ở /admin) + 04.12 18:35 (video = NHÚNG YouTube) + 31.10 (mã chung nhu cầu / thể chất).
     Demo `thiet_ke/app_kh_demo.html`: Trang món, khối "Bán chạy nhất | Ưu đãi nhiều nhất" (~dòng 1780, 5368), thẻ "Xem cách dùng app" `guide-card` (~dòng 1589, 1905, 4580: `content.videos` = mã YouTube).
     Đọc CLAUDE.md §4, §5, §11; `src/noiDung/mon.js` (bản TẠM 10 món — BỎ), `src/menuLoc.js`, `src/components/MonO.jsx`, `src/pages/Menu.jsx`, `TrangMon.jsx`, `TrangChu.jsx`, `src/noiDung/nhuCau.js`, `theChat.js`, `src/noiDung/nd/menu.js`, `trangChu.js`. -->

## Quyết định
1. **Thông tin ngắn của món = POS** (nhóm A, CLAUDE.md §11): `nhu_cau[]`, `the_chat[]`, `mo_ta`, `cong_dung`, `thanh_phan`, `anh` đọc từ `GET /menu`. Thiếu / `null` / `[]` → ẨN mục đó (không chữ mẫu). Mã lạ → bỏ qua (không báo lỗi). Đổi mã thể chất chung ↔ khoá App (`bh…db`) ở MỘT chỗ. Ở /admin: 🔒 "Lấy từ POS — sửa ở POS › Món".
2. **Bỏ `src/noiDung/mon.js`** (bản tạm) — mọi chỗ dùng (`MonO.jsx`, `menuLoc.js`, `Menu.jsx`, `TrangChu.jsx`, `TrangMon.jsx`, `nd/menu.js`) đọc dữ liệu POS. Lọc theo nhu cầu ở Menu / Trang chủ dùng `nhu_cau[]` của POS.
3. **Phần chi tiết thêm — nhập ở /admin (nhóm D):** một mục danh sách `mon.chiTiet` (loại `danhsach`, mỗi phần tử `{ ma_mon, gioi_thieu, youtube }`, `khoaCauTruc` cho máy) — `gioi_thieu` = đoạn giới thiệu dài (câu chuyện / cách dùng) hiện dưới thông tin POS ở Trang món; `youtube` = link YouTube. Không có phần tử cho món → không vẽ gì thêm. Chủ quán chọn món bằng mã POS (bảng /admin gợi ý danh sách món đang có nếu khuôn danh mục cho phép; không thì ô chữ + ghi rõ cách điền).
4. **Video YouTube (KH-VIDEO-1):** nhận link `youtube.com/watch?v=`, `youtu.be/`, `youtube.com/shorts/` → lấy mã 11 ký tự (sai dạng → không vẽ). Vẽ ảnh bìa trước (`https://i.ytimg.com/vi/<id>/hqdefault.jpg`, `object-fit`), khách BẤM mới nạp iframe `https://www.youtube-nocookie.com/embed/<id>?playsinline=1&rel=0&modestbranding=1&autoplay=1` (`allow="autoplay; encrypted-media; picture-in-picture"`, `allowfullscreen`, `loading="lazy"`, tỉ lệ 16:9, không tràn ở 360 px). KHÔNG tự phát khi mở màn, không tải gì của YouTube trước khi khách bấm.
5. **Video hướng dẫn dùng App** ở Trang chủ (thẻ `guide-card` của demo): danh sách `guide.ds` ở /admin (mỗi phần tử: tên, thời lượng chữ, link YouTube) + chữ `guide.t`, `guide.s`; không có link nào → ẩn thẻ. Nút × ẩn thẻ (nhớ trên máy, khoá máy không phải dữ liệu khách — như `tqd_cai_an`). Bấm → bảng danh sách video, bấm một video → phát như mục 4.
6. **Bán chạy nhất | Ưu đãi nhiều nhất** (demo ~5368): "Bán chạy" = danh sách mã món chủ quán chọn ở /admin (`home.banChay`, danh sách mã); "Ưu đãi nhiều nhất" = App sắp theo chênh lệch giá thường − giá hạng thấp nhất của POS (`gia`, `gia_hang[]`) — chỉ sắp, không bịa số; thiếu giá hạng → không có trong danh sách. Khối có `hien.home.banChay`.
7. Mọi chữ / ảnh / danh sách mới khai danh mục + gắn `src/noiDung/manNhom.js` (mon, menu, trangchu). Trong App iPhone, link ra ngoài YouTube (bấm logo) — nếu `src/iphone.js` có `moNgoai` thì dùng; không thì để iframe tự xử lý (ghi `## Phát hiện`).

## Nghiệm thu
- A1 Trang món hiện đủ thông tin POS (ảnh, mô tả, công dụng, thành phần, chip nhu cầu, hợp thể chất) — mục nào POS thiếu thì ẩn; không còn đọc `mon.js`.
- A2 Menu / Trang chủ lọc nhu cầu theo `nhu_cau[]` POS; món không có mã nào không xuất hiện trong bộ lọc đó.
- A3 `/admin`: mục `mon.chiTiet`, `guide.ds`, `home.banChay` sửa được, Lưu nháp → Cập nhật toàn bộ → khách thấy.
- A4 Video: ảnh bìa; bấm mới nạp iframe nocookie; link sai không vẽ; 360/390/430 không tràn; không có lời gọi tới youtube trước khi bấm (bài thử bắt mạng).
- A5 `src/kiemKhop/canTuPos.js`: trường `/menu` của v4 + `anh` v21 `co: true`.
- A6 Ảnh demo ↔ App (Trang món, Trang chủ có thẻ hướng dẫn + Bán chạy | Ưu đãi) 390 / 360 / 430 + `doi_chieu_demo.md`.

## Kiểm
- K1 Bài mới `cong_cu/thu_KHND2.js` (cả `KHONG_TRINH_DUYET=1`): đọc trường POS (đủ / thiếu / mã lạ), bóc mã YouTube (các dạng link, sai dạng), sắp "Ưu đãi nhiều nhất"; Chromium: Trang món, bấm video nạp iframe nocookie, chưa bấm không gọi mạng ngoài. Đỏ trên gốc.
- K2 `dot_bien_tay.js` ≥ 8 (dùng `youtube.com` thay nocookie · tự phát · nạp iframe trước khi bấm · hiện chữ mẫu khi POS thiếu · còn đọc `mon.js` · link sai vẫn vẽ · tự bịa giá ưu đãi · bỏ `playsinline`), mỗi cái ĐỎ, đối chứng XANH.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay`; bài cũ đổi theo → ghi `## Bài thử cũ sửa` trong `trang_thai.md` (chat duyệt khi soát); `HEAD ĐÃ KIỂM`.
- K4 Thử tay: /admin → thêm giới thiệu + link YouTube cho một món → Cập nhật toàn bộ → mở Trang món trên điện thoại, bấm video.

## Phạm vi
- viec/KH-ND-2/**
- src/noiDung/mon.js
- src/noiDung/nhuCau.js
- src/noiDung/theChat.js
- src/menuLoc.js
- src/youTube.js
- src/monPos.js
- src/components/*.jsx
- src/pages/Menu.jsx
- src/pages/TrangMon.jsx
- src/pages/TrangChu.jsx
- src/noiDung/nd/*.js
- src/noiDung/manNhom.js
- src/kiemKhop/canTuPos.js
- src/giaoDien/*.css
- cong_cu/thu_KHND2.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Bài thử cũ sửa
- cong_cu/thu_KHND3b.js — món mẫu thêm nhu_cau[] POS (bỏ noiDung/mon.js, KH-ND-2 QĐ 2); không đổi ca
- cong_cu/thu_KHNAP2.js — món mẫu thêm nhu_cau[] POS (bỏ noiDung/mon.js, KH-ND-2 QĐ 2); không đổi ca
- cong_cu/thu_KHND3a.js — món mẫu thêm nhu_cau[] POS (bỏ noiDung/mon.js, KH-ND-2 QĐ 2); không đổi ca

## Ngân sách
~450 dòng + ~400 dòng thử. **Phương án đơn giản nhất đã xét:** dữ liệu POS sẵn có + ba mục danh sách ở /admin; một hàm bóc mã YouTube; một khối video dùng chung (Trang món + thẻ hướng dẫn).

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG thêm cửa POS, không sửa `src/api.js`, `index.html`, `public/**`, `thiet_ke/**`, `tu_chay/**`, `kiem_tra_truoc_khi_giao.js`; không tải video lên máy chủ; không sửa kho POS / iPhone.
- Chỉ push `git push -u origin viec/KH-ND-2`. Không đụng `main`, không merge, không tạo PR.

## Trả lời Câu hỏi (chat App KH, 06.12.2026 11:40 — chủ quán giao chat duyệt thay)
- Câu 1: đã chép `## Bài thử cũ sửa` ở trên.
- Câu 2: video Trang món làm NHƯ DEMO (nút "▶ Xem giới thiệu" trên ảnh → lớp phủ toàn màn `.vp.yt`) — CLAUDE.md §5 không cho khác demo ngoài 5 lý do.
  KHÔNG làm ở việc này: chat gộp KH-ND-2 như hiện tại (khung 16:9 tại chỗ) và mở việc riêng KH-ND-2b.
- Câu 3: chat đã soát vòng sửa 3 (`thu_KHADMIN1` ca /admin ô giới thiệu nhiều dòng + đột biến): ĐẠT.
- Phát hiện "khoá `hien.home.feat` thay `hien.home.banChay`": chat xác nhận (một công tắc cho một khối, theo demo).

