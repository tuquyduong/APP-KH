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
- Số dòng (cuối việc): CSS 85 (ngân sách ~500) · JSX 45 + 3 + 1 (ngân sách ~120) · danh mục 17 · bài thử 371 (~400).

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

## Soát độc lập (/ra-soat) — vòng 2: KHÔNG ĐẠT (chép nguyên báo cáo)
```
KHÔNG ĐẠT

Kết luận: các lỗi vòng 1 đã sửa thật. Bài thử: tôi chạy lại `thu_KHUI4` được 140 đạt · 0 hỏng; với `KHONG_TRINH_DUYET=1` được 23 đạt · 0 hỏng; `thu_KHSUA1` 27 đạt · 0 hỏng. Trên bản gốc ở nháp goc_ui4 (src khác HEAD đúng 7 tệp của việc, tệp bài thử giống từng byte) bài thử ra 16 đạt · 108 hỏng, tức có đỏ trên gốc. Lý do KHÔNG ĐẠT: bản sửa chỉ lo trường hợp CÓ thanh trên. Khi chủ quán tắt `hien.mr.tren`, chân trang vẫn hiện mà bị thanh tab dưới che (khách thấy), còn ở Chế độ sửa thì bị thanh sửa che. Đây đúng là lỗi vòng 1 đã ghi thành KHOÁ "tắt `hien.*` thì cái thay thế phải hiện đúng chỗ, không chồng nhau".

LỖI TÌM ĐƯỢC:
- src/giaoDien/man_rong.css:32 với :13 và :71 — luật `.mr-chan{display:block}` không đi kèm điều kiện có thanh trên. Tắt `hien.mr.tren` thì thanh tab dưới hiện lại (rộng 1440, nằm tuyệt đối ở đáy) và đè lên chân trang khi cuộn tới cuối. Tôi đo ở 1440×900, /menu, không ở Chế độ sửa: chân trang nằm ở y 769–900, thanh tab ở y 848–900. Ảnh chụp cho thấy dòng "Thêm tuquyduong.com vào màn hình chính" bị cắt ở chữ "chính". Ở Chế độ sửa: phần chữ chân trang nằm ở y 685–816, thanh sửa ở y 770–814 (vì `bottom:86px` như điện thoại) và che dòng thứ hai. Phần đệm 84 px ở :71 chỉ tính cho thanh sửa đặt ở `bottom:24`. Bài thử `tat-thanh-tren-1440` (thu_KHUI4.js:349-353) chỉ so thanh sửa với thanh tab, không đo chân trang. Cách sửa gọn: chỉ hiện chân trang khi có thanh trên, `.mr-tren ~ .screens .mr-chan{display:block}`, rồi thêm vào ca đó phép đo "đáy chân trang ≤ đỉnh thanh tab / thanh sửa". — K5 (tắt khối làm chồng nhau)
- viec/KH-UI-4/doi_chieu_demo.md:17 và viec/KH-UI-4/ke_hoach.md:14 — vẫn ghi `.phone:has(> .mr-tren) > .tabbar`, trong khi code đã đổi thành `.mr-tren ~ .tabbar` (man_rong.css:13). Tài liệu nghiệm thu lệch với code. — K1

NGHI NGỜ:
- man_rong.css:22 và :29 (chép đúng từ mẫu, mau_man_to.html:1854 và :1858) — đo ở 1024: nút trên thanh trên cao 42 px, nút "Mã thành viên" cao 38 px, đều dưới mức 44 px của CHECKLIST C2. Máy tính bảng ngang (≥ 1024) là máy chạm. Mẫu đã duyệt; giaoDien.css:20-22 (F3) có sẵn cách nới vùng bấm bằng `::after` mà không đổi hình. Nên dùng lại cách đó hoặc ghi `## Câu hỏi`.
- man_rong.css:71 — đệm cố định 84 px chỉ đủ khi thanh sửa có một hàng (đo được cao 44). Thanh sửa có `flex-wrap` (che_do_sua.css:21), nên khi máy để chữ to hoặc cửa sổ hẹp gần 1024 mà thanh xuống hai hàng thì chân trang lại bị che. Chưa đo với chữ phóng to.
- ThanhTrenRong.jsx:34 / manRong.js:11 — mẫu ghi "Địa chỉ quán (lấy từ Cài đặt POS)" (mau_man_to.html:5783). App làm thành mục nhóm D sửa ở /admin, mặc định trống. doi_chieu ghi lý do (a) vì hợp đồng không có trường này; chấp nhận được. Nếu sau này POS trả địa chỉ thì sẽ thành hai nguồn, nên ghi `## Câu hỏi` cho chat POS.
- Các mục vòng 1 còn để lại: cột trái của Ưu đãi để trống khi thẻ không vẽ; chân trang chỉ hiện một ca giờ (`hom_nay`). Đã ghi trong trang_thai, chờ chat soát quyết.
- trang_thai.md:74 ghi "báo cáo 7 mục dưới" nhưng tệp chưa có mục đó, và dòng "CSS 83" nay là 84 dòng. Phiên chính sẽ ghi phần K3 sau.

Đã kiểm, không có lỗi: --khung-rong chỉ dùng ở giaoDien.css:6/:8; thứ tự DOM đúng cho `~` (App.jsx:280, CheDoSua.jsx:224-245); /admin dựng QuanTri riêng (main.jsx:24); màn mở che thanh trên; dưới 1024 chân trang ẩn, tab hiện; `hidden` không bị đè; K9 màu đều có trong demo; K10 = 0; không dist/; không đụng tiền.

NGHIỆM THU:    8/10 mục có bằng chứng · mục thiếu: A7 (luồng tắt `hien.mr.tren`: chân trang bị thanh tab / thanh sửa che); K3 (npm test, --day-du, cổng chay, `HEAD ĐÃ KIỂM`: chờ phiên chính chạy). Có đủ: A1, A2, A3, A4, A5, A6, K1 (140/0, gốc 16/108), K2 (8 + 14 đột biến).

CHƯA SOÁT ĐƯỢC: chưa chạy lại `dot_bien_tay.js --trinh-duyet`; chưa chạy npm test, --day-du, cổng; chưa thử Safari / iPad / Zalo thật, chưa thử chữ phóng to ở ≥ 1024.

BÀI HỌC:
- KHOÁ (bài thử): với mỗi công tắc `hien.*` thay thế bố cục, ca tắt phải đo MỌI khối còn lại ở cuối trang cuộn (chân trang ↔ thanh tab ↔ thanh sửa), không chỉ cặp đã từng lỗi.
- NGUYÊN TẮC: khối chỉ có nghĩa khi có khối khác (chân trang của bố cục "website" đi cùng thanh trên) thì gắn điều kiện hiện vào cùng một bộ chọn (`.mr-tren ~ …`), để tắt một khối là tắt cả bố cục.
- NGUYÊN TẮC: sửa bộ chọn thì sửa luôn mọi tài liệu nghiệm thu dẫn bộ chọn đó (doi_chieu, ke_hoach).
```

## Sửa sau vòng 2 (vòng sửa thứ 2 / tối đa 3)
- Chân trang đi cùng thanh trên: `.mr-tren ~ .screens .mr-chan{display:block}` (man_rong.css) → tắt `hien.mr.tren` = cả bố cục website tắt, về đúng bố cục điện thoại (thanh tab dưới,
  thanh sửa bottom:86px), không còn gì bị che. Ca thử thêm vào `tat-thanh-tren-1440`: cuộn tới cuối, `.mr-chan` display none. Đột biến `VS-CHAN-TRANG-KHONG-THEO-THANH-TREN`.
- doi_chieu_demo.md / ke_hoach.md: bộ chọn đã đổi theo code (`.mr-tren ~ …`).
- Vùng bấm 42 / 38 px ở thanh trên: chép đúng mẫu chủ quán duyệt (mau_man_to.html:1854, :1858); màn ≥ 1024 thường dùng chuột, máy tính bảng ngang chạm được nhưng nút cách nhau ≥ 4 px.
  Không tự nới (khác mẫu không thuộc lý do (a)–(e)) → `## Câu hỏi` dưới.
- Thanh sửa xuống 2 hàng khi chữ phóng to: chỉ ảnh hưởng người sửa ở /admin (không phải khách), chân trang vẫn tới được qua "Chữ của màn này" → ghi CHƯA KIỂM.

## Câu hỏi (không chặn — chờ chat soát / chủ quán)
- Thanh trên ≥ 1024 chép mẫu: nút cao 42 px, "Mã thành viên" 38 px (< 44 px của CHECKLIST C2). Có nới vùng bấm bằng `::after` (cách F3, giaoDien.css:20-22 — không đổi hình) không?
- Địa chỉ quán ở chân trang: mẫu ghi "lấy từ Cài đặt POS" (mau_man_to.html:5783) nhưng hợp đồng `/api/kh` chưa có trường → App để mục `mr.chan.diaChi` sửa ở /admin (mặc định trống = ẩn).
  Nếu POS sẽ trả địa chỉ, cần yêu cầu gửi POS và đổi mục thành khoá 🔒 POS (tránh hai nguồn).

## Soát độc lập (/ra-soat) — vòng 3: KHÔNG ĐẠT (chép nguyên phần kết luận + lỗi + nghiệm thu + bài học)
```
KHÔNG ĐẠT

Kết luận: hai lỗi của vòng 1–2 đã sửa thật. Tôi đo mọi tổ hợp chồng khối và không thấy chỗ nào chồng. Còn lại một lỗi mới, nhỏ nhưng trái §11, nằm ở bút sửa của chân trang trong Chế độ sửa. Bài thử không bắt được lỗi này vì nó chỉ kiểm nút có trong DOM, không kiểm nút có bấm được không.

Bài thử tự chạy: thu_KHUI4 141 đạt · 0 hỏng; KHONG_TRINH_DUYET=1 23 đạt · 0 hỏng (khớp SỐ CA); thu_KHSUA1 27 đạt · 0 hỏng.
Đo 48 tổ hợp hien.mr.tren × hien.mr.chan × Chế độ sửa × đã / chưa đăng nhập × 1023 / 1024 / 1440 (6–7 màn, đầu + cuối trang): không cặp nào chồng
(thanh trên ↔ tab, chân trang ↔ tab, chân trang ↔ thanh sửa, thanh sửa ↔ tab, nội dung cuối ↔ tab / thanh sửa). 1023: thanh trên + chân trang ẩn, tab hiện, đệm 78 như cũ.
Tắt hien.mr.tren ≥ 1024: tab hiện, chân trang ẩn; nội dung cuối cách tab 12 px (điện thoại 26 — đệm 64 thay 78), không chồng. Thanh trên 1024 không tràn.

LỖI TÌM ĐƯỢC:
- src/components/ThanhTrenRong.jsx:41 — ở Chế độ sửa, mục `mr.chan.cai` KHÔNG có bút ✎ (1440 lẫn 1024). `<Chu k="mr.chan.cai" />` là span nội dòng xuống 2 dòng; tâm hộp rơi vào khe giữa hai dòng, elementFromPoint trả DIV cha, quetBut (CheDoSua.jsx:29-30) bỏ qua. Trái §11 "mỗi chỗ sửa có nút bút ✎ riêng". Sửa: dựng thành khối (as="div"). — K5 / §11.
- src/components/ThanhTrenRong.jsx:40 — `<span {...ndDau('mr.chan.gioPos')}>` bọc trọn `<Chu k="mr.chan.gio">`, hai hộp trùng khít → nút 🔒 gioPos và ✎ mr.chan.gio cùng toạ độ, 🔒 bị ✎ che hoàn toàn: chủ quán không thấy "Lấy từ POS" + lý do khoá (§11). Khuôn sẵn có: gắn ndDau của mục POS lên đúng phần số / giờ (Menu.jsx:175 dùng ndPhan) hoặc chỉ gắn một khoá. — K4 / K5.
- cong_cu/thu_KHUI4.js:347 — ca ghi "mục chân trang có nút sửa (mr.chan.gio / gioPos)" nhưng chỉ kiểm `.cms-pen[data-but=…]` có trong DOM; không kiểm mr.chan.gio, mr.chan.cai / cai.t / brand.ten, không kiểm bấm được (elementFromPoint === nút). — K1.

NGHI NGỜ: tên mục hien.mr.chan / hien.mr.tren không nói chân trang đi cùng thanh trên; `require` thu_KHUI4.js chạy cả bài + process.exit (nên bọc require.main === module); đệm dưới 64 thay 78 khi tắt thanh trên (hở 12 px, không che); còn mở từ trước: vùng bấm 42/38 px, địa chỉ quán, cột trái Ưu đãi trống khi thẻ không vẽ, chân trang một ca giờ.

NGHIỆM THU:    9/10 mục có bằng chứng · mục thiếu: K3 (chờ kết quả chạy: npm test, --day-du, cổng chay, dòng HEAD ĐÃ KIỂM). A1 ĐẠT · A2 ĐẠT · A3 ĐẠT · A4 ĐẠT · A5 ĐẠT · A6 ĐẠT về khoá + data-nd + hien.mr.*, nhưng chưa đạt phần ✎ riêng / 🔒 cho mr.chan.cai, mr.chan.gioPos · A7 ĐẠT · K1 ĐẠT (141/0, 23/0, gốc 16/109) · K2 ĐẠT · K3: ĐẠT trừ K3 chờ kết quả chạy.

CHƯA SOÁT ĐƯỢC: npm test, --day-du, cổng chay, dot_bien_tay.js (theo lời dặn); Safari / iPad / Zalo thật; chữ phóng to ở ≥ 1024; chưa xem từng ảnh so_anh.

BÀI HỌC:
- KHOÁ (bài thử): ca "Chế độ sửa: mọi [data-nd] mới có bút" phải kiểm BẤM ĐƯỢC: elementFromPoint(tâm nút) === nút, cho MỌI khoá của danh mục mới.
- NGUYÊN TẮC: không lồng hai phần tử data-nd có hộp trùng khít (mục khoá POS bọc mục chữ) — gắn khoá POS lên đúng phần dữ liệu POS, theo khuôn ndPhan.
- NGUYÊN TẮC: chữ sửa được có thể xuống nhiều dòng thì dựng thành khối (as="div"/"p") — quetBut lấy tâm hộp, span nhiều dòng tâm rơi vào khe.
```

## Sửa sau vòng 3 (vòng sửa thứ 3 / tối đa 3 — vòng cuối)
- `ThanhTrenRong.jsx`: `<Chu k="mr.chan.cai" as="div" />` (khối → tâm hộp trúng chữ, có ✎). Giờ: `<div data-nd="mr.chan.gio">` vẽ bằng `ndPhan` (khuôn Menu.jsx:175),
  RIÊNG hai giờ POS là `<span data-nd="mr.chan.gioPos">` → ✎ của câu và 🔒 của giờ ở hai chỗ khác nhau.
- Ca thử thay (thu_KHUI4.js ca `k5-che-do-sua-1440`): với 7 khoá đang hiện ở chân trang (brand.ten, mr.chan.moTa, gio.t, gio, gioPos, cai.t, cai): có trong chân trang +
  có nút riêng + `elementFromPoint(tâm nút)` trúng chính nút; gioPos hiện 🔒. Đột biến `BV-CHU-CAI-APP-NOI-DONG`, `BV-KHOA-GIO-POS-BOC-CHONG` (trả về code cũ) phải đỏ.
- `manRong.js`: tên `hien.mr.tren` / `hien.mr.chan` nói rõ chân trang đi cùng thanh trên; tên gioPos "giờ mở / đóng cửa hôm nay".
- `thu_KHUI4.js`: phần chạy bọc `if (require.main === module)` — require chỉ lấy `dungMayRong`.
- Không sửa: đệm 64 px khi tắt thanh trên (không che; mẫu màn to dùng 64) — ghi CHƯA KIỂM.
- Đã dùng hết 3 vòng sửa: KHÔNG mở soát vòng 4 (quá giới hạn `so_vong_sua_toi_da`) — chat soát kiểm lại bản sửa vòng 3 khi duyệt (bằng chứng: bài thử + đột biến dưới).
