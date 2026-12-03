# KH-UI-4 — trạng thái

## Bước 1 — đối chiếu bản chụp (03.12.2026)
- Nhánh `viec/KH-UI-4`, cây sạch. `git fetch origin viec/KH-UI-4`: HEAD `c34d103` = FETCH_HEAD `c34d103` (bằng nhau, không kéo).
- `git log --oneline -3`:
```
c34d103 PHIEU: KH-UI-4
0393fdd TIEN-DO: mo lan A (chu quan 03.12 13:02, thu POS 03122026): KH-CAI-1 + KH-THU-2 + KH-CHU-MA-1 + KH-SUA-2 (Sonnet), KH-UI-4 (Opus); quyet dinh 03.12
c9bcaf1 TIEN-DO: mo KH-IOS-WEB-4 (Sonnet: chua vung tai tho phia tren trong App iPhone - bien CSS --an-tren, web khong doi; gop toi CN 06.12 cung WEB-1); quyet dinh 03.12
```

## Bước 3 — kế hoạch + soát kế hoạch
- `ke_hoach.md`. Agent phụ soát 4 câu → đã sửa theo: (1) dải báo đơn `.bao-don` (order:-1) nằm TRÊN thanh trên → `.mr-tren{order:-2}` + ca thử;
  (2) thanh Chế độ sửa `.cms-bar` treo cách đáy 86 px (thanh tab dưới đã ẩn) và giãn 1440 → hạ đáy 24 px, giữa, ≤ 760 + ca thử; (3) `/admin` chưa có ca → thêm ca
  `admin-1440`; (4) đổi cỡ 1023 ↔ 1024 → ca k5 đi 1440 → 390 → 1023 → 1024 → 1440. Bảng sửa `#sheetCms` theo luật chung ≤ 560 giữa màn (chủ ý, bảng nổi như mọi bảng).
  Agent gợi ý chân trang chỉ chữ tĩnh (bỏ giờ POS): GIỮ giờ POS vì mẫu có dòng giờ mở cửa và giờ là nhóm A (POS) — viết cứng thì sai khi quán đổi giờ (§11).

## Chạm file ngoài file mới (ngân sách phiếu)
- `src/App.jsx`: 3 dòng — 1 dòng nhập, `<ThanhTrenRong …/>` con đầu `.phone`, `<ChanTrangRong />` con cuối `.screens`.
- `src/main.jsx`: 1 dòng nhập `man_rong.css` (sau mọi CSS + App).
- `src/noiDung/nd/index.js`: 1 dòng nhập + `...MAN_RONG` cuối DANH_MUC.
- `src/components/ThanhTab.jsx`: `const CAC_TAB` → `export const CAC_TAB` (1 từ). NGOÀI chữ "chỉ thêm lớp mr-*" của ngân sách — lý do: thanh trên dùng CHUNG danh sách
  mục với thanh tab dưới (một nguồn, tiêu chí 4); chép mảng sang tệp mới là hai nguồn. Chat soát duyệt.
- `src/pages/*`, `src/components/*` khác: KHÔNG thêm lớp `mr-*` nào (bố cục chỉ bằng bộ chọn có sẵn `#home`, `.top-row`…).
- Số dòng: CSS 83 (ngân sách ~500) · JSX 45 + 3 + 1 (ngân sách ~120) · danh mục 17 · bài thử 354+ (~400).

## Nội dung sửa được (§11)
- Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin: nhóm `man: 'Màn rộng'` (`src/noiDung/nd/manRong.js`) — `hien.mr.tren`, `hien.mr.chan` (bật / tắt khối),
  `mr.chan.moTa`, `mr.chan.diaChi` (mặc định trống = ẩn), `mr.chan.gio.t`, `mr.chan.gio`, `mr.chan.cai.t`, `mr.chan.cai`; `mr.chan.gioPos` khoá 🔒 POS
  ("POS › Cài đặt › Giờ hoạt động"). Thanh trên dùng lại `tab.*`, `home.logo`, `mqr.tieuDe`, `brand.ten`, `tab.aria`. `kiemDanhMuc` sạch (bài thử).
- **Gắn manNhom khi gộp:** `src/noiDung/manNhom.js` chưa có ở nhánh này (chưa gộp `main`) → khi gộp, gắn nhóm `'Màn rộng'` vào tuyến `trangchu` (chân trang / thanh
  trên hiện ở mọi màn — chọn Trang chủ để "Chữ của màn này" tới được), bài `thu_KHADMIN2` sẽ đỏ nếu thiếu.

## Soát độc lập (/ra-soat) — vòng 1: KHÔNG ĐẠT (chép nguyên báo cáo)
```
KHÔNG ĐẠT

Kết luận: phần code chạy đúng. Bài thử tôi chạy lại được 137 đạt · 0 hỏng. Chạy cùng bài thử trên bản gốc ở nháp goc_ui4 (src giống c34d103, tệp bài thử giống từng byte) thì được 14 đạt · 108 hỏng, tức bài thử có đỏ trên gốc. KHÔNG ĐẠT vì hai lẽ: trang_thai.md chưa ghi đủ phần K3, và có 2 lỗi K5 nhỏ cùng 1 chỗ lách lệ canh chung.

LỖI TÌM ĐƯỢC:
- viec/KH-UI-4/trang_thai.md (cả tệp, 32 dòng) — thiếu phần K3 của phiếu. Chưa có dòng `HEAD ĐÃ KIỂM: <SHA>`, chưa ghi kết quả `npm test`, `--day-du` (ảnh dưới 1024 không đổi), cổng `tinh` + `chay`. Tệp chỉ có Bước 1, Bước 3, mục chạm file, mục nội dung. Phiếu A3 bảo ghi "khác biệt vào trang_thai.md", nhưng các khác biệt chỉ nằm ở doi_chieu_demo.md. — khuôn nghiệm thu / K3.
- src/giaoDien/man_rong.css:71 cùng ThanhTrenRong.jsx:35 — ở Chế độ sửa ≥ 1024, thanh sửa nằm sát đáy (bottom 24px) và che chân trang khi cuộn tới cuối. Lý do: `.cms-on .screen{padding-bottom:170px}` (che_do_sua.css:7) chỉ đệm cho `.screen`, còn chân trang nằm SAU `.screen`. Tôi đo ở 1440 rồi xem ảnh: cột "Giờ mở cửa / Hôm nay 08:00 – 22:00" và một phần dòng mô tả bị che. Hai mục `mr.chan.gio` và `mr.chan.gioPos` không có bút ✎, vì quetBut (CheDoSua.jsx:29-31) gặp `.cms-bar` ở tâm phần tử nên bỏ qua. Chủ quán vẫn sửa được qua "Chữ của màn này" (tôi đã đo: đủ 9 khoá `mr.*`). — K4/K5.
- src/giaoDien/man_rong.css:71 so với :13 — ô bật/tắt `hien.mr.tren` được quảng cáo là "tắt → dùng thanh tab dưới" (manRong.js:8). Khi tắt, thanh tab dưới hiện lại và rộng 1440 (đo: cao 53, đỉnh y=848). Luật `.phone .cms-bar{bottom:24px}` vẫn áp dụng không điều kiện, nên ở Chế độ sửa thanh sửa (y 832–876) chồng lên thanh tab. Bài thử không có ca tắt ô này. — K5.
- src/giaoDien/man_rong.css:8 (`body .phone`) và :71 (`.phone .cms-bar`) — commit 5f9b0fa thêm tiền tố chỉ để lách lệ canh chung "lớp gốc chỉ định nghĩa ở MỘT tệp" của thu_KHSUA1.js:20-41. Regex ở đó chỉ bắt bộ chọn `.x` đứng một mình. Đây vẫn là định nghĩa lại lớp gốc ở tệp thứ hai, chỉ tăng độ ưu tiên cho canh khỏi thấy. Hoặc xin miễn cho man_rong.css một cách rõ ràng, hoặc ghi `## Câu hỏi`. — K3 (canh bị lách bằng dấu hiệu).
- viec/KH-UI-4/doi_chieu_demo.md (mục "Dưới 1024 px") — "36 cặp, 34 giống hệt, 2 cặp lệch 11 điểm; gốc ↔ gốc chụp hai lần cũng lệch đúng 11 điểm" không dẫn được tệp/dòng nào. so_anh/duoi_1024/ chỉ có 7 cặp, không có ảnh gốc ↔ gốc. Công cụ sohep.js ở nháp (được phép), nhưng kết quả không lưu. Câu "(a) khối chưa có … (việc sau trong sổ)" cho video / tab Bán chạy / combo / mời bạn bè không nêu mã việc nào, trái §5(a) "ghi rõ việc nào" (sổ có KH-GT-1). — K1.

NGHI NGỜ:
- man_rong.css:13-14 dùng `:has()`. Trình duyệt chưa hỗ trợ (Firefox ESR 115, webview Android/Zalo cũ dưới 105) sẽ hiện cả thanh trên lẫn thanh tab dưới rộng 1440, kèm chồng thanh sửa như trên. Cách đơn giản hơn: thanh trên là anh em đứng trước `.tabbar` và `.cms-bar` (portal vào `.phone`), nên `.mr-tren ~ .tabbar{display:none}` và `.mr-tren ~ .cms-bar{…}` không cần `:has` và tự sửa luôn ca tắt `hien.mr.tren`.
- man_rong.css:59-64 — cột trái Ưu đãi / Tài khoản chỉ có thẻ. Khi thẻ không vẽ (đo: khách chưa đăng nhập + /hang lỗi 500 → TheHang trả null, UuDai.jsx:163-166) thì cột trái trống, `.top-row mot` đứng một mình bên phải (x=732). Tài khoản lúc TrangTai đang tải cũng vậy. Không vỡ, nhưng hở nửa trang.
- man_rong.css:12 — `.aurora-bg span{transform:scale(3.2)}` vô tác dụng, vì keyframes cloudA/cloudB (demo_1.css:113-118) đè `transform`. Chép y mẫu nên không phải lỗi mới, nhưng là luật chết.
- ThanhTrenRong.jsx:33 cùng manRong.js:13 — "Hôm nay {mo} – {dong}" lấy `hom_nay`. Hợp đồng (HOP_DONG_API_KH.md:391) nói `hom_nay` là "ca đang mở, không thì ca bắt đầu hôm nay", và chưa ghi rõ dạng `mo/dong`. Chỉ có bản trả lời POS 28.10 (TRA_LOI_POS_28102026.md:74) cho thấy dạng "HH:mm". Quán có 2 ca tách rời thì chân trang chỉ hiện một ca.
- ThanhTrenRong.jsx:16 dùng lại `home.logo` ("Logo nhỏ trên thẻ hội viên") cho logo thanh trên. Mẫu cũng lấy `.tqd-logo.tqd-mini` nên chấp nhận được, nhưng chủ quán đổi logo thẻ thì logo thanh trên đổi theo mà tên mục không nói.
- Ngoài phạm vi (có sẵn từ trước, CheDoSua.jsx:66, 233): thanh sửa hiện nguyên chữ "Bản {so} đang chạy" khi `soBan` chưa có (thấy trong ảnh đo của tôi). Nên ghi `## Phát hiện`.

NGHIỆM THU:    8/10 mục có bằng chứng · mục thiếu: K3 (trang_thai không có HEAD ĐÃ KIỂM, npm test, --day-du, cổng tinh + chay); A1 (phần "< 1024 không đổi điểm ảnh — so bằng --day-du": chưa ghi kết quả --day-du, chỉ có công cụ nháp, kết quả không lưu đủ). Có đủ: A2, A3 (khác biệt ghi ở doi_chieu chứ không ở trang_thai), A4, A5 (K9 tôi soát bằng grep), A6, A7, K1 (137/0, gốc 14/108), K2 (dot_bien_tay.js: 16 đột biến khác nhau, trên mức ≥ 4).

CHƯA SOÁT ĐƯỢC: `npm test`, `--day-du`, cổng `tu_chay/cong.js chay` (theo lời dặn không chạy). Tôi không chạy lại công cụ so điểm ảnh dưới 1024. Chưa thử trên Safari / iPad thật hay trình duyệt Zalo. Chưa xem từng ảnh A4 / 1024 trong so_anh.

BÀI HỌC:
- KHOÁ (bài thử): ca "tắt từng `hien.*` mới" — tắt khối thì cái nó thay thế (thanh tab, thanh sửa) phải hiện đúng chỗ, không chồng nhau.
- KHOÁ (bài thử): ca "Chế độ sửa: mọi `[data-nd]` mới đều có bút ✎", đo luôn ở cuối trang cuộn, cho mọi việc thêm chữ.
- KHOÁ (canh thu_KHSUA1): bắt cả bộ chọn `body .x` / `.cha .x` khi `.x` là lớp gốc. Nếu muốn miễn cho tệp màn rộng thì có danh sách miễn rõ ràng, không để lách bằng tiền tố.
- NGUYÊN TẮC (KHUON_LOI.md): "Canh đỏ → sửa nguyên nhân hoặc hỏi, không đổi cách viết để canh khỏi thấy."
- NGUYÊN TẮC: tránh `:has()` khi bộ chọn anh em (`~`) làm được; trang khách phải chạy cả trên trình duyệt cũ / Zalo.
- NGUYÊN TẮC: lời "nhiễu hoạt hình" hay "giống từng điểm ảnh" phải kèm tệp kết quả lưu trong viec/<MÃ>/.
```

## Sửa sau vòng 1
- Thanh sửa che chân trang → `.cms-on .mr-chan{padding-bottom:84px}`; ca thử mới "Chế độ sửa, cuộn tới cuối: chân trang nằm TRÊN thanh sửa; có nút mr.chan.gioPos / moTa"
  (thu_KHUI4.js ca `k5-che-do-sua-1440`); đột biến `BV-CHAN-TRANG-BI-THANH-SUA-CHE`.
- Tắt `hien.mr.tren` → thanh sửa chồng thanh tab: bỏ `:has()`, dùng bộ chọn anh em `.mr-tren ~ .tabbar` / `.mr-tren ~ .cms-bar` (thanh trên là con đầu của `.phone`,
  thanh tab + thanh sửa là anh em sau nó) → không có thanh trên thì cả hai về như điện thoại. Ca mới `tat-thanh-tren-1440`; đột biến `VS-THANH-SUA-KHONG-THEO-THANH-TREN`.
  Ca nguồn: man_rong.css không còn `:has(`.
- Lách canh chung: bỏ hẳn hai định nghĩa — `.phone{max-width:none}` thay bằng `:root{--khung-rong:none}` (biến giaoDien.css:6 sinh ra đúng cho việc này, giaoDien.css:8 đọc nó);
  `.cms-bar` → `.mr-tren ~ .cms-bar` (bộ chọn anh em có nghĩa thật: chỉ khi có thanh trên). `box-shadow:none` của `.phone` bỏ (bóng nằm ngoài màn khi khung phủ hết bề rộng).
- K1 dưới 1024: chạy lại công cụ so điểm ảnh trên code mới, lưu nguyên kết quả `so_anh/duoi_1024/ket_qua_so_diem_anh.txt`. Mã việc cho khối mẫu chưa có ghi trong doi_chieu_demo.md
  (video: sổ dòng 89; mời bạn: KH-GT-1; Bán chạy / combo: hợp đồng /api/kh chưa có).
- K3 / trang_thai: ghi đủ ở mục kết quả + báo cáo 7 mục dưới.
- Môi trường: kho mây là kho NÔNG → `thu_KHND3e` đỏ (không tìm được commit `PHIEU: KH-ND-3e`; datDon.js không đổi ở việc này). Đã `git fetch -q --unshallow origin viec/KH-UI-4`
  (chỉ thêm lịch sử) → `thu_KHND3e` 43 đạt · 0 hỏng.
- Không sửa (ghi lại): cột trái Ưu đãi / Tài khoản trống khi thẻ không vẽ (khách chưa đăng nhập + POS /hang lỗi; lúc tải) — không vỡ, chờ chat soát / mẫu quyết;
  chân trang chỉ hiện MỘT ca (`hom_nay`) — xem Phát hiện.
- `.aurora-bg span{transform:scale(3.2)}` (chép từ mẫu) là luật chết — keyframes cloudA/cloudB (demo_1.css:113-118) đè `transform` → đã xoá (ảnh không đổi).

## Phát hiện
- (ngoài phạm vi, có từ trước) `src/components/CheDoSua.jsx:233` — thanh sửa hiện "Bản {so} đang chạy" khi `soBan` chưa có (chưa tải xong); nên ẩn số tới khi có.
- `hom_nay` của `/gio-hoat-dong` chỉ là MỘT ca; quán chia 2 ca thì chân trang chỉ hiện ca đang / sắp mở (hợp đồng HOP_DONG_API_KH.md:391). Muốn hiện cả ngày cần `lich_tuan` — việc sau nếu chủ quán cần.
- Canh chung `thu_KHSUA1` chỉ bắt bộ chọn `.x` đứng một mình — đề xuất bắt cả `body .x` / `:root .x` (tiền tố không thêm nghĩa) để không ai lách được (KHOÁ ngoài phạm vi bài này).
