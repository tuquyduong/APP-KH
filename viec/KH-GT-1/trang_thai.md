# KH-GT-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (05.12.2026)
- Nhánh: `viec/KH-GT-1`; cây sạch (không dòng sửa dở) → fetch được.
- Hai SHA: HEAD `6fcb5bb` · FETCH_HEAD `6fcb5bb` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - `6fcb5bb PHIEU: KH-GT-1`
  - `1d7f211 TIEN-DO: mo lo 2 theo ban hen POS 04.12 - KH-GIAO-2, KH-VI-2b, KH-GT-1, KH-GOOGLE-1 (Sonnet), KH-QUA-1 (Opus, cho duyet ke hoach); chep thu POS vao thiet_ke/trao_doi; so v88`
  - `893f502 TIEN-DO: KH-VIDEO-1 (cho, Sonnet) nhung YouTube - chu quan chot 04.12; KH-ND-2 nhap o /admin; KH-GOOGLE-1 het cho POS (v29); KH-DOI-2 phieu ban 2; so v87`
- Thấy commit `PHIEU: KH-GT-1`. ✓

## Ghi chú đầu việc
- Phiếu dặn "máy làm TRÊN main đã có WEB-2": nhánh này CHƯA có ô đồng ý chính sách (grep `chính sách` trong `src/` không ra) → chỉ THÊM ô Mã giới thiệu, không dời phần khác của `DangNhap.jsx`.
- Cầu nối iPhone (`src/iphone.js`) CHƯA có trên nhánh này → "Chia sẻ" = `navigator.share` rồi Sao chép; gom ở MỘT hàm để sau thay bằng cầu nối.
- Lệnh `git fetch origin main` bị người gác chặn (đúng luật: chỉ fetch nhánh việc) → không so với `main`.

## Câu hỏi (cho chủ quán — việc DỪNG ở đây, không tự quyết)
1. **Phiếu thiếu `## Bài thử cũ sửa` cho `cong_cu/thu_KHKHOP1.js` (cổng A11).** Bản hẹn POS (A4) đòi mục `ma_gioi_thieu` trên `POST /dang-nhap/xac-minh` với `co:false`. Hai luật cũ của `thu_KHKHOP1.js` mâu thuẫn với một mục như thế: dòng 52 đòi cửa ĐÃ có trong hợp đồng mà `co:false` thì phải có `moi:true` + `truong` khác rỗng; dòng 57 đòi POST/PUT có `truong` rỗng. Tôi chỉ nới dòng 57 (cho trường MỚI đang chờ POS: `co:false`, `moi:true`, có `viec_pos`). Bài đã nới XANH ngay trên code gốc (`bang_chung_do.txt`) → cổng A11 báo "vô giá trị"; còn nếu phiếu thêm `## Bài thử cũ sửa` thì bước (d) của cổng chạy bản MỐC của bài cũ trên code mới và bản đó đỏ đúng ở dòng 57 (người soát tái hiện: 52 đạt · 1 hỏng). Tức là với thiết kế A4 này cổng `chay` không thể xanh nếu chỉ có phiếu như hiện tại. Cần chủ quán/chat soát: (a) cho phép nới luật dòng 57 và chỉnh cổng (d) cho bài này, hoặc (b) đổi cách khai mục A4 trong `canTuPos.js`. Khi POS gộp `GIOI-THIEU-1` và đổi `co:true`, luật đã nới (đòi `co === false`) cũng phải xét lại.
2. **Đơn vị của `da_thuong_thang` / `tran_thang`** (bản hẹn 1.3b không nói): số voucher hay đồng? App đang hiện "2 / 5" không đơn vị, và ẩn hộp nếu không phải số. Cần POS trả lời trước khi thêm đơn vị.
3. **Mã giới thiệu mất khi tải lại trang** (mã chỉ ở bộ nhớ phiên theo đúng chữ phiếu "KHÔNG localStorage"): khách mở link ở trình duyệt Zalo, sang Zalo đọc mã, quay lại và trình duyệt nạp lại → ô điền sẵn mất, khách tự gõ. Có muốn dùng `sessionStorage` (mất khi đóng tab, không phải localStorage) không? Chưa làm — trái chữ phiếu.

## Phát hiện (ngoài phạm vi, không sửa)
- Màn "Giới thiệu bạn bè" nằm ở `src/components/MoiBanBe.jsx` vì Phạm vi phiếu không có `src/pages/*` mới. Dời sang `src/pages/` ở việc sau nếu chủ quán muốn đúng bảng bố trí §4.
- Không có màn "Đăng ký" riêng: link `/moi?ma=` mở màn Đăng nhập / đăng ký chung; ô Mã giới thiệu điền sẵn ở bước "Thông tin của bạn" (chỉ khách mới).
- Chế độ sửa (/admin): `src/api.js:44` (`DUOC_GHI_KHI_SUA`) cho phép `dang-nhap/xac-minh` nên trong Chế độ sửa nút Chia sẻ không bị khoá và bước Thông tin vẫn gửi đăng ký thật (hành vi cũ của cả bước; `api.js` CẤM sửa trong phiếu này).
- Trình duyệt Zalo thường không có cả `navigator.share` lẫn clipboard → khách chỉ thấy "Chưa sao chép được, bạn thử lại nhé"; chờ cầu nối iPhone / nút Zalo thật.
- Màn `moibanbe` không vẽ gì (trắng) trong lúc `/toi` chưa về hoặc lỗi; không có `TrangTai`. Ngắn, rồi tự về Tài khoản khi POS không bật. Để việc sau.
- `chuanHoaMaGioiThieu` không lọc ký tự (khác `docMaTuDiaChi` chỉ nhận [A-Z0-9]) vì định dạng mã của POS chưa rõ (mẫu `TQD-LINH88` có dấu gạch). Chờ POS chốt định dạng.
- Khi POS gộp `GIOI-THIEU-1` và đổi `co:true`, `src/kiemKhop/kiemKhop.js:36` gọi `kiemTruong` cho mục POST nhưng `cuaCanGoi` chỉ gọi GET → dễ báo "thiếu" oan; xem lại cùng câu hỏi 1.
- `bang_chung_do.txt`: đột biến `BV-KHONG-XOA-MA-SAU-DANG-KY` và `VS-GUI-NGAM-KHI-O-BI-AN` chỉ bị bắt bằng kiểm nguồn (marker), không bằng ca hành vi (ca hành vi cho `ndHien` cần cách gieo công tắc `hien.*` mà bài thử chung chưa có).

## Soát độc lập (`/ra-soat`) — vòng 1: KHÔNG ĐẠT → đã sửa → vòng 2 chạy lại ở dưới
Báo cáo của người soát (nguyên ý, rút gọn câu chữ; mọi chỗ dẫn file:dòng là của người soát):
- **LỖI 1** `thu_KHKHOP1.js:57` + `canTuPos.js:59` — không có đường nào cho cổng `chay` xanh (xem Câu hỏi 1). **Không sửa được ở máy này** (phải do chủ quán sửa phiếu) → ghi Câu hỏi.
- **LỖI 2** `trang_thai.md` thiếu kết quả `npm test` / `--day-du` / cổng / `HEAD ĐÃ KIỂM`; 6 ảnh thẻ Trang chủ chưa commit → **đã sửa** (ảnh commit `0de6aab`; các mục kết quả ở cuối file này).
- **LỖI 3** `thu_KHGT1.js:205, 230-231` + `App.jsx:204` — bộ nhớ phiên của mã không có ca hành vi (đột biến phụ bỏ `xoaMaGioiThieu()` ở App.jsx vẫn xanh) → **đã sửa**: thêm ca `dang-xuat-roi-dang-ky-390` (đăng nhập → mở `/moi?ma=` → đăng xuất → đăng ký người khác: ô PHẢI trống, thân không có `ma_gioi_thieu`) và đột biến `BV-KHONG-XOA-MA-KHI-DA-DANG-NHAP` (bị bắt: 118 đạt · 2 hỏng).
- **LỖI 4** `DangNhap.jsx:104 vs :207` — tắt `hien.dn.gt` chỉ giấu ô, vẫn gửi mã ngầm → **đã sửa**: `truongThem(xungHo, diaChi, ndHien('hien.dn.gt') ? maGt : '')`; ca kiểm nguồn + đột biến `VS-GUI-NGAM-KHI-O-BI-AN` (bị bắt).
- **LỖI 5** hai khẳng định không căn cứ trong `ke_hoach.md` ("Chế độ sửa… luồng cũ đã chặn" — sai, `api.js:44`; "không đụng DS_MAN") và một câu sai đường tới nhóm "Mời bạn bè" trong `doi_chieu_demo.md` → **đã sửa** cả ba.
- **Nit**: `.trim()` đứng trước `.slice` → **đã sửa** (trim sau cắt); regex `/moi` viết hai lần → **đã sửa** (`laDuongMoi` ở `luongDangNhap.js`, App.jsx gọi); Zalo không có share / clipboard, màn trắng khi `/toi` chậm, mã không lọc ký tự → ghi Phát hiện ở trên.
- NGHI NGỜ của người soát (đơn vị `da_thuong_thang`, mã mất khi tải lại, `kiemKhop` khi `co:true`, số pixel A5) → đã đưa vào Câu hỏi / Phát hiện; số pixel A5 do tôi tự đo, người soát không đo lại.
- Luồng K5 người soát kiểm, không hỏng: khách cũ (mật khẩu / Zalo) không gửi mã; khách mới không có mã; `/uudai?ma=` và `/?ma=` vẫn là mã hoá đơn; khách đã đăng nhập mở `/moi` về Trang chủ; máy nhớ số; `/admin` không đụng; BANG / DS_MAN / ThanhTab / sw.js / dangKySW đều đúng.
- Bảo mật / riêng tư: mã không vào localStorage / log; `?ma=` xoá bằng `replaceState` ngay từ lúc nạp module; Chia sẻ chỉ gửi câu có mã của chính khách + link; không số thô, không chữ "nợ"; tên trường đúng bản hẹn POS; P1: mọi tệp đổi nằm trong Phạm vi, không đụng `api.js` / `index.html` / `public/` / `thiet_ke/` / `tu_chay/` / `dist/`.
- Nghiệm thu người soát đếm: 9/10 mục có bằng chứng; thiếu: K3 (hồ sơ kết quả — nay đã bổ sung ở dưới).

## BÁO CÁO 7 MỤC

### 1. VIỆC
KH-GT-1 — Giới thiệu bạn bè: (a) ô "Mã giới thiệu" ở bước "Thông tin của bạn" (gửi `ma_gioi_thieu` trong `POST /dang-nhap/xac-minh`); (b) link `/moi?ma=<mã>`; (c) mục "Mời bạn bè" (màn + dòng Tài khoản + thẻ Trang chủ), chỉ hiện khi `khach.gioi_thieu.bat === true`, một nút Chia sẻ; (d) `canTuPos.js` hai mục `co:false`; (e) ảnh so demo 360/390/430 + `doi_chieu_demo.md`.

### 2. ĐÃ SỬA
- `src/luongDangNhap.js`: `truongThem(…, maGioiThieu)`, `chuanHoaMaGioiThieu`, `laDuongMoi`, `docMaLinkMoi`, bộ nhớ phiên `datMaGioiThieu / docMaGioiThieu / xoaMaGioiThieu` (biến module, không localStorage), `docGioiThieu`, `linkMoi`.
- `src/pages/DangNhap.jsx`: ô `#ma-gioi-thieu` ở bước `thongtin` (sau `ndHien('hien.dn.gt')`), gửi qua `truongThem`, xoá bộ nhớ phiên sau khi xác minh xong.
- `src/duongDan.js`: `/moi` → chuẩn hoá `/dangnhap`; `/taikhoan/moiban` (cần đăng nhập, cha `/taikhoan`).
- `src/App.jsx`: đọc `/moi?ma=` vào bộ nhớ phiên + xoá khỏi địa chỉ (không đi Ưu đãi như mã hoá đơn); khách đã đăng nhập mở `/moi` → bỏ mã, về Trang chủ; `gioiThieu` từ `/toi`; màn `moibanbe` về `/taikhoan` khi POS không bật.
- `src/components/MoiBanBe.jsx` (mới: màn + `TheMoiBan` + Chia sẻ `navigator.share` → clipboard), `BieuTuong.jsx` (biểu tượng `invite` chép từ demo), `src/giaoDien/gioi_thieu.css` (mới, chép luật demo `.ref-*`), `TaiKhoan.jsx` (dòng Mời bạn bè), `TrangChu.jsx` (thẻ cuối trang).
- `src/noiDung/nd/gioiThieu.js` (mới) + `nd/index.js` + `nd/khungChung.js` (`tieuDe.moibanbe`) + `manNhom.js` (`moibanbe: ['Mời bạn bè']`); khoá: `dn.tt.gt` · `dn.tt.gtGhiChu` · `hien.dn.gt` · `tk.moi` · `tk.moi.phu` · `hien.tk.moi` · `home.refb` · `home.refs` · `home.refn` · `hien.home.ref` · `gt.tieuDe` · `rf.h` · `rf.s` · `gt.ma.nhan` · `gt.chia` · `gt.chiaSe` · `gt.daMoi` · `gt.thuong` · `gt.daSaoChep` · `gt.khongSaoChep` · `tieuDe.moibanbe`; khoá 🔒 `gt.ma`, `gt.so`.
- `src/kiemKhop/canTuPos.js`: `toi_gioi_thieu` (`GET /toi` → `khach.gioi_thieu`) và `xac_minh_gioi_thieu` (`POST /dang-nhap/xac-minh` → `ma_gioi_thieu`), `co:false`, `moi:true`, `viec_pos:'GIOI-THIEU-1'`.
- Bài thử: `cong_cu/thu_KHGT1.js` (mới); sửa `thu_KHND3c.js:438` (nhãn thứ tư "Mã giới thiệu (không bắt buộc)") và `thu_KHKHOP1.js:57` (xem Câu hỏi 1); `cong_cu/no_chu_cung.txt` không đổi (K10 giữ 0 chữ cứng mới).

### 3. BÀI THỬ
- `thu_KHGT1.js` trên code GỐC `6fcb5bb`: không trình duyệt **2 đạt · 18 hỏng**; đủ trình duyệt (360/390/430) **54 đạt · 42 hỏng**. Sau vá: **20 đạt · 0 hỏng** (không trình duyệt) · **120 đạt · 0 hỏng** (đủ trình duyệt). `SỐ CA cong_cu/thu_KHGT1.js: 20` (đúng số GitHub đếm với `KHONG_TRINH_DUYET=1`).
- `thu_KHND3c.js`: đỏ 3 ca trên gốc (nhãn thứ tư chưa có); sau vá 43 đạt (không trình duyệt) · 80 đạt (đủ). `thu_KHKHOP1.js`: 53 đạt (không trình duyệt) · 90 đạt (đủ) — XANH trên gốc, xem Câu hỏi 1.
- Đột biến (`viec/KH-GT-1/dot_bien_tay.js`; việc chỉ đổi `src/` → không `dot_bien.py`): đối chứng xanh; **19 đột biến, TẤT CẢ BỊ BẮT**.

| Chỗ vá | Đột biến |
|---|---|
| `truongThem` chỉ thêm khoá khi mã không rỗng | `VS-GUI-MA-RONG` |
| `chuanHoaMaGioiThieu` cắt 16 | `VS-KHONG-CAT-16` |
| mã không vào localStorage | `VS-LUU-MA-VAO-LOCALSTORAGE` |
| `docGioiThieu` chỉ hiện khi `bat === true` | `VS-HIEN-MUC-KHI-BAT-FALSE`, `VS-HIEN-MUC-KHI-BAT-FALSE-O-APP` |
| mã sai KHÔNG có thông báo | `VS-BAO-LOI-KHI-MA-SAI` |
| mã rời bộ nhớ sau đăng ký | `BV-KHONG-XOA-MA-SAU-DANG-KY` |
| số không phải số thì ẩn | `VS-SO-KHONG-PHAI-SO-VAN-HIEN` |
| huỷ hộp chia sẻ không báo "đã sao chép" | `VS-HUY-CHIA-SE-VAN-SAO-CHEP`, `VS-BAO-DA-SAO-CHEP-KHI-HONG` |
| mã link chuẩn hoá in hoa | `VS-LINK-MOI-KHONG-CHUAN-HOA-HOA` |
| `?ma=` rời thanh địa chỉ | `VS-GIU-MA-TREN-DIA-CHI` |
| mã vào bộ nhớ phiên khi mở link | `BV-KHONG-GIU-MA-TRONG-BO-NHO` |
| `/moi` không bị coi là mã hoá đơn | `VS-LINK-MOI-LA-MA-HOA-DON` |
| bước Mã (chưa biết khách mới/cũ) không gửi mã | `VS-GUI-MA-O-BUOC-MA` |
| khách đã đăng nhập mở `/moi` → bỏ mã (vòng sửa 1) | `BV-KHONG-XOA-MA-KHI-DA-DANG-NHAP` |
| ô bị ẩn → không gửi ngầm (vòng sửa 1) | `VS-GUI-NGAM-KHI-O-BI-AN` |
| khách đã đăng nhập rời màn đăng nhập | `VS-KHACH-DA-DANG-NHAP-VAN-O-LAI-DANG-NHAP` |
| tắt `bat` thì mở thẳng màn → về Tài khoản | `VS-MO-THANG-KHI-TAT-VAN-VAO-MAN` |

### 4. ĐÃ RÀ K4
- `grep` mọi chỗ đọc `?ma=` (`docMaTuDiaChi`, `maCho`, `MA_TU_LINK`, `docVaXoaMaTrenDiaChi`): chỉ `App.jsx` đọc; `/moi` có nhánh riêng, mọi đường dẫn khác vẫn là mã hoá đơn (`thu_KHUI3d`, `thu_KHLINK1` xanh + ca `ma-hoa-don-390`).
- Mọi chỗ gọi `xacMinh` / `truongThem`: chỉ `DangNhap.jsx` (bước `thongtin` gửi mã, bước `ma` không gửi).
- Mọi bảng tuyến: `duongDan.js` (`BANG`), `DS_MAN` (`dsManDi` gộp trùng), `NHOM_THEO_TRANG` / `manNhom.js`, `ThanhTab` (tab `taikhoan`), `sw.js`, `dangKySW` — người soát kiểm, không cần thêm dòng.
- Bộ nhớ phiên: xoá ở 3 chỗ — xác minh xong (`DangNhap.jsx`), khách đã đăng nhập mở `/moi` (`App.jsx`), và hết khi tải lại trang; ca hành vi "đăng xuất rồi đăng ký" kiểm cả ba.

### 5. CHƯA KIỂM
- **K4 của phiếu (thử tay trên điện thoại sau khi POS gộp `GIOI-THIEU-1`)** — máy này không có POS thật nên chưa kiểm hành vi thật của `/toi.gioi_thieu` và `ma_gioi_thieu` ở POS.
- Trình duyệt Zalo / iOS thật (chỉ Chromium + Playwright).
- Cổng GitHub `chay` — xem Câu hỏi 1, không thể xanh nếu phiếu chưa có `## Bài thử cũ sửa` (và có thì cũng đỏ ở bước (d)).
- Không so được với `main` (`git fetch origin main` bị người gác chặn); phiếu dặn WEB-2 đã có mà nhánh này chưa có.
- 2 đột biến chỉ bị bắt bằng kiểm nguồn (xem Phát hiện).

Thao tác thử tay (1–3, sau khi POS bật `bat`): (1) mở `https://tuquyduong.com/moi?ma=<mã>` trong Zalo → đăng ký bằng SĐT mới → ô "Mã giới thiệu" đã điền; (2) đăng nhập → Tài khoản → "Mời bạn bè" → "Chia sẻ" → câu mời có mã và link; (3) Trang chủ kéo xuống cuối → thẻ "Mời bạn bè".

### 6. GIT
- Nhánh `viec/KH-GT-1`, mốc `6fcb5bb` (`PHIEU: KH-GT-1`); không `main`, không PR. Commit từng tệp, đã push tới vòng sửa 1.

### 7. BÀI HỌC
- **KHOÁ (đã làm trong Phạm vi):** ca hành vi cho bộ nhớ phiên (`dang-xuat-roi-dang-ky-390`) + đột biến `BV-KHONG-XOA-MA-KHI-DA-DANG-NHAP` — kiểm storage cho một biến module là ca vô nghĩa (người soát đã chứng minh đột biến sống); ca kiểm `?ma=` còn sót ở MỌI lần ghi `replaceState` / `pushState` (đột biến `VS-GIU-MA-TREN-DIA-CHI` ban đầu sống).
- **KHOÁ (đề xuất, ngoài Phạm vi — chat soát / phiếu `HOC-<n>`):** (a) cổng `tu_chay/cong.js` chạy bản MỐC của bài cũ trên code mới ngay ở bước `tinh` để thấy sớm xung đột kiểu `thu_KHKHOP1` dòng 52 ↔ 57; (b) phiếu có trường MỚI trên cửa POST/PUT đã có trong hợp đồng phải khai `## Bài thử cũ sửa` ngay lúc soạn phiếu.
- **NGUYÊN TẮC (đề xuất `KHUON_LOI.md`, K-mới):** "cùng một tham số địa chỉ, hai nghĩa" — `?ma=` vừa là mã hoá đơn vừa là mã giới thiệu; đường dẫn quyết nghĩa, không phải tên tham số; mọi chỗ đọc tham số phải đi qua MỘT hàm theo đường dẫn. Cùng nguyên tắc: mọi câu "luồng cũ đã chặn / không đụng" trong kế hoạch phải dẫn file:dòng (kế hoạch ghi sai về `api.js:44`); công tắc `hien.*` phải chặn cả dữ liệu đi ra, không chỉ giấu giao diện.
- **BỎ:** lệnh bị người gác chặn do chạy script chứa chữ TOKEN khi chưa commit — đã biết, chỉ cần commit trước.

## Kiểm cuối (05.12.2026, đứng ở `b17f03a`, cây sạch)
- `node kiem_tra_truoc_khi_giao.js --day-du` (chạy sau vòng sửa 1, trước khi ghi báo cáo): `85 đạt · 0 hỏng`, thoát 0 (dựng được, `dist/` đúng, bản dựng chỉ gọi `/api/kh` và `/api/nd`).
- `npm test` chạy riêng sau vòng sửa 1: không dòng `✗` nào, không bài nào hỏng.
- `node tu_chay/cong.js tinh . 6fcb5bb^ HEAD viec/KH-GT-1`: chỉ còn `✗ [A19]` (chờ dòng cuối `HEAD ĐÃ KIỂM`, ghi ngay dưới đây).
- `node tu_chay/cong.js chay . 6fcb5bb^ HEAD viec/KH-GT-1` — **CỔNG ĐỎ (CHẠY) — 5 lý do**, nguyên văn:
  - `✗ [A11] bài thử `cong_cu/thu_KHKHOP1.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá` → Câu hỏi 1 (chờ chủ quán thêm `## Bài thử cũ sửa`).
  - `✗ [A13] `npm test` đỏ:` và `✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:` → cổng chạy mỗi lệnh với giới hạn 900 000 ms (`tu_chay/cong.js:295`); ở máy này `npm test` (có phần trình duyệt) chạy ~20 phút nên quá giờ, KHÔNG phải bài hỏng — cả hai lệnh chạy trực tiếp đều xanh như trên. GitHub chạy không có trình duyệt nên nhanh hơn.
  - `✗ [A16] viec/KH-GT-1/bang_chung_do.txt ghi "SỐ CA cong_cu/thu_KHGT1.js: 20" ≠ 120 ca ở head` và `… "SỐ CA cong_cu/thu_KHND3c.js: 43" ≠ 80 ca ở head` → cổng ở máy này đếm cả phần trình duyệt (120 / 80); GitHub đếm với `KHONG_TRINH_DUYET=1` = 20 / 43 (CLAUDE.md §9). Giữ số 20 / 43; chủ quán KHÔNG sửa tay.
- Không sửa được ở máy này (phải chủ quán): A11 của `thu_KHKHOP1.js`. Các dòng A13 / A16 là hệ quả của máy có trình duyệt.

HEAD ĐÃ KIỂM: b17f03a

---

# BẢN 2 (phiếu bản 2 — commit `29f979b`, chủ quán duyệt mẫu 05.12.2026)

## Bước 1 — đối chiếu bản chụp (làm tiếp, 05.12.2026)
- Nhánh `viec/KH-GT-1`; cây sạch → fetch được. Hai SHA: HEAD `29f979b` · FETCH_HEAD `29f979b` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - `29f979b PHIEU: KH-GT-1 ban 2 - mau chu quan duyet 05.12 (3 man: o ma, chao mung + voucher, Gioi thieu ban be) UI dep`
  - `2419417 KH-GT-1: trang_thai: ket qua kiem cuoi + cong chay + HEAD DA KIEM`
  - `b17f03a KH-GT-1: trang_thai: cau hoi, phat hien, soat vong 1, bao cao 7 muc`
- Thấy commit `PHIEU: KH-GT-1` (và phiếu bản 2). ✓
- Vào lại lần nữa (`/lam-viec KH-GT-1 tiep`, sau khi bản 2 xong): nhánh `viec/KH-GT-1`, cây sạch; HEAD `d90242f` · FETCH_HEAD `d90242f` (bằng nhau); `git log --oneline -3`: `d90242f KH-GT-1 ban 2: trang_thai — kiem cuoi, cong chay, HEAD DA KIEM` · `62d8eae KH-GT-1 ban 2: trang_thai — buoc 1, cau hoi, phat hien, soat 2 vong, bao cao 7 muc` · `a684cb7 KH-GT-1 ban 2: bang chung do vong soat 2, 32 dot bien`. Phiếu không đổi từ `29f979b` (`git log -1 -- viec/KH-GT-1/phieu.md`) → không có việc mới; chờ chủ quán trả lời Câu hỏi 1–5.

## Câu hỏi bản 2 (cho chủ quán / chat App KH — không chặn việc, nhưng cần trả lời; Câu hỏi 1–3 ở trên vẫn mở)
4. **Trường dòng của `GET /voucher` ngoài hợp đồng.** `thiet_ke/HOP_DONG_API_KH.md` (dòng 247–248) chỉ ghi `mo_ta`, `nguon`, `kieu` cho `data[]`. Màn Chào mừng còn đọc `id`, `code`, `reward_name`, `expires_at` (chỉ có trong code cũ: `src/pages/UuDai.jsx:77`, `voucherGio.js`) và hợp đồng không nói THỨ TỰ của mảng hay "mới nhất" nghĩa là gì. Máy chọn: dòng có `nguon: "gioi_thieu"` → trong nhóm `id` SỐ lớn nhất → không có `id` số thì dòng đầu → không dòng nào thì chỉ lời chào + nút (`src/luongDangNhap.js:56-64`). Nhờ POS xác nhận (hoặc thêm trường `tao_luc` / ghi thứ tự vào hợp đồng); nếu POS ghi khác, đổi MỘT hàm `voucherMoiNhat`.
5. **Mẫu của chủ quán không có trong kho.** Phiếu dẫn `thiet_ke/trao_doi/TRA_LOI_POS_05122026.md` và artifact "Mẫu màn mới đợt B" — máy này không mở được cả hai (K1: không đoán). Ba màn dựng theo CHỮ trong phiếu + màu / bo góc / bóng của demo (K9 xanh). Bản 2 bỏ khối hero `.ref-hero` và chữ `rf.h` / `rf.s` của demo (màn Giới thiệu bản 1 so với demo) — việc đó KHÔNG nằm trong năm lý do (a)–(e) của CLAUDE.md §5: chat App KH cần xác nhận mẫu thay cho demo ở màn này và so ảnh lần cuối.

## Phát hiện bản 2 (ngoài phạm vi / để việc sau, không sửa)
- Bước Chào mừng nằm trong `DangNhap.jsx` (không màn thứ hai — App chưa có màn chào mừng cho luồng đăng ký; `NhanMa.jsx` là của mã hoá đơn).
- Chế độ sửa (/admin): bước Tạo mật khẩu bị bỏ qua (`DangNhap.jsx` `dangCheDoSua`) nên màn Chào mừng không tới được bằng luồng đăng nhập; các chữ `dn.cm.*` vẫn tới được ở nhóm "Đăng nhập" (`manNhom.js`).
- `dn.cm.han` ("Hạn … · nằm trong Ví voucher") có thể trùng HSD đã nằm sẵn trong `mo_ta` của POS (như mẫu ví dụ "· HSD 04/01/2027") — nội dung do POS quyết; nếu chủ quán thấy lặp, tắt / sửa chữ ở /admin.
- Hai cách gọi tên: màn Chào mừng dùng xưng hô + chữ CUỐI của tên ("anh Linh"); câu chia sẻ dùng tên ĐẦY ĐỦ của `khach.ten` ("{tên} mời bạn…") — đúng chữ phiếu, nhưng hai nơi khác nhau.
- `layVoucher` không bọc `ngam()` (`src/api.js:63-68`, `:128`; `api.js` cấm sửa) nên vòng xoay chờ toàn cục vẫn có thể hiện nếu POS trả chậm > 300 ms dù đã "hỏi nền"; không chặn bấm nút (đã có ca). Nếu `/voucher` trả 401 thì `api.js` vẫn gọi hết phiên → về Trang chủ (hiếm, token vừa cấp).
- Tải lại trang giữa màn Chào mừng = chưa đăng nhập (token chỉ ở bộ nhớ); khách vào lại bằng mật khẩu vừa tạo. Chủ ý — lưu sớm từng để lại phiên nửa vời (xem soát vòng 1).
- `ChaoMung.jsx` dùng `ndDau('ud.vc.moTa')` (mục khoá của POS) cả khi chữ hiện là `ud.voucher.tenChung` (sửa được) — nit §11, `GioHang.jsx:120` chọn khoá đúng từng nhánh; chưa sửa.
- Ảnh `gt-chao-mung_*` có ô logo vỡ (logo `public/` không được POS giả phục vụ trong môi trường chụp) — không phải lỗi App; chưa xác nhận trên máy thật.
- `datDichSau / layDichSau` là biến module chỉ để giữ chữ ký `khiXong(khach)` cho hai bài cũ kiểm NGUỒN (`thu_KHLUU1` B3, `thu_KHNHANH1` B2). Nếu chủ quán cho phép sửa hai bài cũ (kèm `## Bài thử cũ sửa` trong phiếu), thay bằng `khiXong(khach, dich)` gọn hơn.
- Ảnh cũ `cap_man_*` / `lech_*` / `demo_man_*` ở `so_anh/` là bản 1 (màn so với demo cũ có hero) — không còn đúng; ảnh bản 2 là `gt-dang-ky_*`, `gt-chao-mung_*`, `gt-man_*`, `gt-the-trangchu_*`.

## Soát độc lập bản 2 (`/ra-soat`)
**Vòng 1 — KHÔNG ĐẠT → đã sửa** (người soát độc lập; rút gọn):
- Token mới lưu vào máy SỚM (trước khi App đổi trạng thái) → Back / tải lại để lại phiên nửa vời → đã sửa: chỉ `datTokenTam` (bộ nhớ), lưu khi khách rời màn (`DangNhap.jsx` `vaoChaoMung`); thêm ca `chao-mung-tai-lai-390`, B1 "không khoá token ở màn Chào mừng" + đột biến `VS-LUU-TOKEN-SOM`.
- `voucherMoiNhat` chỉ xét `id` — lời mời có `nguon: "gioi_thieu"` trong hợp đồng → đã sửa: ưu tiên `nguon`; ca B7 (thuần + trình duyệt `chao-mung-nguon-390`) + đột biến `VS-CHON-VOUCHER-KHONG-XET-NGUON`.
- Màn Chào mừng chờ POS trả ví mới hiện, nút bị chặn khi chờ → đã sửa: hiện ngay, ví hỏi nền; ca B1 "ví hỏi đúng MỘT lần".
- Công tắc `hien.dn.cm` chỉ có kiểm nguồn → đã sửa: ca trình duyệt `chao-mung-tat-cong-tac-390` + đột biến `BV-CHAO-MUNG-BO-CONG-TAC` chuyển sang nhóm trình duyệt.
- Nhãn "Vào trang chủ" / chú thích sai thiết kế → đổi "Để sau", sửa chú thích.
**Vòng 2 — KHÔNG ĐẠT → đã sửa** (báo cáo người soát, nguyên ý):
- **LỖI 1** `DangNhap.jsx:93,112,134-140` — token mới chỉ lưu khi bấm hai nút; chạm thanh tab dưới / Back thì cleanup XOÁ token: khách vừa tạo xong tài khoản và mật khẩu chạm "Menu" hoặc "Tài khoản" thành khách vãng lai / bị đẩy về Đăng nhập (K5 chặn nhầm luồng hợp lệ). → **đã sửa** (`8bb94d3`): cleanup ở bước Chào mừng lưu token + gọi `khiXong` (đăng nhập) thay vì xoá; ca `chao-mung-roi-bang-tab-menu-390` / `-taikhoan-390` ĐỎ trước vá (185 đạt · 3 hỏng), xanh sau (191 đạt · 0 hỏng); đột biến `BV-ROI-MAN-CHAO-MUNG-MAT-PHIEN`, `VS-ROI-MAN-CHAO-MUNG-LUU-MA-KHONG-DANG-NHAP` (bị bắt).
- **LỖI 2** `trang_thai.md` chưa cập nhật bản 2; thiếu `## Câu hỏi` về trường `/voucher` → **đã sửa** (mục này + Câu hỏi 4–5).
- **LỖI 3** `ke_hoach.md` phần bản 2 còn thiết kế cũ (`khiXong(khach, dich)`, lưu token sớm, chỉ `id`) → **đã sửa** (`7fdf23b`).
- **LỖI 4** chưa có kết quả `npm test` / `--day-du` / cổng / `HEAD ĐÃ KIỂM` bản 2 → ghi ở "Kiểm cuối bản 2" bên dưới.
- Đột biến sống người soát nghĩ ra: `layVoucher(true)` (kéo cả voucher đã dùng) → **đã thêm** ca (POS giả ghi `?query`, ví phải hỏi không `?all=1`) + đột biến `VS-HOI-VI-LAY-CA-VOUCHER-DA-DUNG` (bị bắt bằng kiểm nguồn; ca hành vi chưa đo đỏ riêng); bấm "Để sau" không có ca → **đã thêm** `chao-mung-de-sau-390` (B10) + đột biến `VS-DE-SAU-VAO-VI`. **Chưa làm** (nit, ghi để việc sau): voucher trả CHẬM trong POS giả; `da_moi = 0` hiện "Đã mời: 0 người" / `tran = null` với `da_thuong` là số; nhánh voucher không có `expires_at` / chỉ có `reward_name`; tên một chữ vs nhiều chữ ở `goiTen`; đổi thứ tự `layDichSau() || …` chỉ bắt được ở phần trình duyệt.
- Người soát đã xác nhận: không lộ `code` voucher, không số tiền ở chữ mặc định mới, không chữ "nợ", mã giới thiệu chỉ ở bộ nhớ, K9 / K10 xanh, mọi tệp đổi (26) nằm trong Phạm vi, nhóm "Đăng nhập" / "Mời bạn bè" gắn ở `manNhom.js`. NGHIỆM THU người soát đếm: 10/12 có bằng chứng — hai mục thiếu (kết quả kiểm bản 2; `## Câu hỏi` trường voucher) nay đã ghi.
- Soát tối đa 3 vòng: đã dùng 2 vòng cho bản 2; sửa của vòng 2 là một chỗ nhỏ (một cleanup) có ca đỏ→xanh + đột biến, tôi tự kiểm lại các tình huống cleanup (StrictMode: lần chạy thử đầu `khachTam` rỗng → không làm gì; bấm nút: `daXong` đặt true trước `khiXong` nên không chạy đôi; `/dangnhap?tiep=` về `taikhoan` đúng ca B9). Chưa có vòng 3 độc lập.

## BÁO CÁO 7 MỤC — BẢN 2

### 1. VIỆC
KH-GT-1 bản 2: (a) ô Mã giới thiệu: nhãn "Mã giới thiệu (nếu có)" + câu nhỏ "Bạn bè gửi mã cho bạn? Nhập để nhận quà."; (b) bước CHÀO MỪNG sau đăng ký (khách mới đã điền mã): "Chào mừng {xưng hô} {tên}", thẻ voucher mới nhất từ `GET /voucher` (viền vàng chấm), hạn, câu hướng dẫn, nút "Xem Ví voucher" (+ "Để sau"); không voucher → chỉ lời chào + nút; (c) làm lại Tài khoản › Giới thiệu bạn bè: "Mã của bạn" + mã TO + "Chia sẻ mã" + ô giải thích (không số tiền) + "Đã mời: {n} người · Tháng này đã nhận quà: {k} / {N}"; câu chia sẻ có tên + link `/moi?ma=`; mọi chữ mới trong danh mục (§11).

### 2. ĐÃ SỬA
- `src/luongDangNhap.js`: `voucherMoiNhat` (ưu tiên `nguon: gioi_thieu`, rồi `id` số lớn nhất), `datDichSau / layDichSau` (biến module, đọc một lần).
- `src/pages/DangNhap.jsx`: bước `chaomung` (sau `datMatKhau`; token chỉ ở bộ nhớ; ví hỏi nền; nút → `/uudai`; "Để sau" → Trang chủ; rời bằng tab / Back → cleanup lưu + đăng nhập); `goiTen` dùng chung với lời chào; `ndHien('hien.dn.cm')` công tắc.
- `src/components/ChaoMung.jsx` (mới): thẻ voucher + hạn + câu; `src/components/MoiBanBe.jsx`: viết lại thân theo mẫu; `src/App.jsx`: truyền `ten`, đọc `layDichSau`; `src/giaoDien/gioi_thieu.css`: bỏ `.ref-hero` / `.ref-stats`, thêm `.ref-code-box`, `.ref-note`, `.ref-line`, `.chao-mung*` (màu `#FFF0F3`, `#D7B981` có trong demo — K9 xanh).
- `src/noiDung/nd/gioiThieu.js`: khoá mới `dn.cm.t` · `dn.cm.cau` · `dn.cm.han` · `dn.cm.hanKhong` · `dn.cm.nut` · `dn.cm.sau` · `hien.dn.cm` · `gt.giaiThich` · `gt.chiaSeKhongTen`; đổi mặc định `dn.tt.gt`, `dn.tt.gtGhiChu`, `gt.ma.nhan`, `gt.chia`, `gt.chiaSe`, `gt.daMoi`, `gt.thuong`; bỏ `rf.h`, `rf.s`. Mặc định không số tiền.
- Bài thử: `cong_cu/thu_KHGT1.js` (thêm ca bản 2), `thu_KHND3c.js` (nhãn "Mã giới thiệu (nếu có)"). KHÔNG sửa bài cũ nào khác (`thu_KHLUU1`, `thu_KHNHANH1` lúc đầu đỏ vì đổi chữ ký `khiXong` → trả chữ ký về, dùng `datDichSau` — hai bài cũ xanh nguyên văn).
- Ảnh 360 / 390 / 430 cho ba màn ở `viec/KH-GT-1/so_anh/` (`gt-dang-ky_*`, `gt-chao-mung_*`, `gt-man_*`, `gt-the-trangchu_*`); `doi_chieu_demo.md` (BẢN 2), `ke_hoach.md`, `bang_chung_do.txt` cập nhật.
- Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin: các khoá liệt kê trên; mục mới tới được ở /admin: Đi tới màn → nhóm "Đăng nhập" (chữ `dn.cm.*`, `dn.tt.*`) / "Mời bạn bè" (chữ `gt.*`); Tìm chữ tìm toàn danh mục (`thu_KHADMIN2` xanh).

### 3. BÀI THỬ
- `thu_KHGT1.js` trên gốc `2419417`: không trình duyệt **19 đạt · 5 hỏng**; đủ trình duyệt **135 đạt · 22 hỏng**. Sau vá: **24 đạt · 0 hỏng** (không trình duyệt, = `SỐ CA` 24) · **191 đạt · 0 hỏng** (đủ trình duyệt). Vòng soát 1: trên `3012c58` 174 đạt · 6 hỏng → sau vá 180 · 0; vòng soát 2: B9 đỏ 185 đạt · 3 hỏng → 191 · 0.
- `thu_KHND3c.js`: gốc 41 đạt · 2 hỏng → 43 đạt · 0 hỏng (không trình duyệt). `thu_KHKHOP1.js`: 53 đạt (xanh trên gốc — Câu hỏi 1). `thu_KHLUU1.js` 34 đạt · `thu_KHNHANH1.js` 231 đạt (xanh, không sửa).
- Đột biến (`viec/KH-GT-1/dot_bien_tay.js`, việc chỉ đổi `src/` nên không `dot_bien.py`): đối chứng xanh; **32 đột biến, TẤT CẢ BỊ BẮT** — tên: VS-GUI-MA-RONG · VS-KHONG-CAT-16 · VS-LUU-MA-VAO-LOCALSTORAGE · VS-HIEN-MUC-KHI-BAT-FALSE · VS-BAO-LOI-KHI-MA-SAI · BV-KHONG-XOA-MA-SAU-DANG-KY · VS-SO-KHONG-PHAI-SO-VAN-HIEN · VS-HUY-CHIA-SE-VAN-SAO-CHEP · VS-VOUCHER-CU-NHAT · VS-CHON-VOUCHER-KHONG-XET-NGUON · VS-HOI-VI-LAY-CA-VOUCHER-DA-DUNG · VS-LINK-MOI-KHONG-CHUAN-HOA-HOA · VS-GIU-MA-TREN-DIA-CHI · BV-KHONG-GIU-MA-TRONG-BO-NHO · VS-LINK-MOI-LA-MA-HOA-DON · VS-HIEN-MUC-KHI-BAT-FALSE-O-APP · VS-BAO-DA-SAO-CHEP-KHI-HONG · VS-GUI-MA-O-BUOC-MA · BV-KHONG-XOA-MA-KHI-DA-DANG-NHAP · VS-GUI-NGAM-KHI-O-BI-AN · BV-CHAO-MUNG-BO-CONG-TAC · VS-LUU-TOKEN-SOM · BV-ROI-MAN-CHAO-MUNG-MAT-PHIEN · VS-ROI-MAN-CHAO-MUNG-LUU-MA-KHONG-DANG-NHAP · VS-DE-SAU-VAO-VI · VS-CHAO-MUNG-KHI-KHONG-CO-MA · VS-VOUCHER-LOI-HIEN-LOI · VS-XEM-VI-VE-TRANG-CHU · VS-DEM-SO-BIA-0 · VS-CAU-CHIA-SE-LUON-CO-TEN · VS-KHACH-DA-DANG-NHAP-VAN-O-LAI-DANG-NHAP · VS-MO-THANG-KHI-TAT-VAN-VAO-MAN.

| Chỗ vá (bản 2) | Đột biến |
|---|---|
| `voucherMoiNhat`: `id` số lớn nhất / ưu tiên `nguon` | `VS-VOUCHER-CU-NHAT`, `VS-CHON-VOUCHER-KHONG-XET-NGUON` |
| chỉ hỏi ví còn dùng được (không `?all=1`) | `VS-HOI-VI-LAY-CA-VOUCHER-DA-DUNG` |
| chỉ chào mừng khi khách điền mã + `hien.dn.cm` bật | `VS-CHAO-MUNG-KHI-KHONG-CO-MA`, `BV-CHAO-MUNG-BO-CONG-TAC` |
| token chỉ ở bộ nhớ tới khi rời màn | `VS-LUU-TOKEN-SOM` |
| rời màn Chào mừng bằng tab / Back → lưu + đăng nhập | `BV-ROI-MAN-CHAO-MUNG-MAT-PHIEN`, `VS-ROI-MAN-CHAO-MUNG-LUU-MA-KHONG-DANG-NHAP` |
| "Xem Ví voucher" → Ví; "Để sau" → Trang chủ | `VS-XEM-VI-VE-TRANG-CHU`, `VS-DE-SAU-VAO-VI` |
| voucher lỗi → không hộp lỗi | `VS-VOUCHER-LOI-HIEN-LOI` |
| ô số trống thì ẩn (không "0") | `VS-DEM-SO-BIA-0` |
| câu chia sẻ có / không tên | `VS-CAU-CHIA-SE-LUON-CO-TEN` |

Nghiệm thu bản 2 — mỗi mục một dòng bằng chứng: (a) nhãn + câu nhỏ: `thu_KHGT1` ca A1 + `thu_KHND3c` + ảnh `gt-dang-ky_*` · (b) Chào mừng khách mới có mã: B1/B2 (360/390/430) + ảnh `gt-chao-mung_*` · thẻ voucher từ `GET /voucher`, không voucher chỉ có lời chào: B2, B3, B4, B7 · không màn thứ hai: Phát hiện + `grep` ở `ke_hoach.md` · nút "Xem Ví voucher": B6 · (c) mã TO + "Chia sẻ mã" + ô giải thích + dòng số + câu chia sẻ có tên: C1, C2 + ảnh `gt-man_*` · ảnh 3 cỡ × 3 màn: `so_anh/` · chữ trong danh mục + `data-nd`: ca danh mục + `thu_KHADMIN2` · chạy lại kiểm: "Kiểm cuối bản 2" bên dưới · cổng: bên dưới.

### 4. ĐÃ RÀ K4
- `grep` mọi chỗ lưu / đổi phiên: `luuToken` / `datTokenTam` / `khiXong` / `datDichSau` / `layDichSau` — `xong()` là cửa lưu phiên duy nhất, cộng cleanup của bước Chào mừng (vòng soát 2 xác nhận bằng grep); `dichSauPhien` đọc một lần, không sót sang lần sau.
- Mọi chỗ tên khoá `rf.h` / `rf.s` (bỏ): `grep` trong `src/` không còn chỗ dùng; bài thử mặc định kiểm.
- Mọi chỗ gọi `layVoucher(`: `src/duLieuKhach.js:50` (kho khách, `false`), `src/pages/UuDai.jsx:60` (ví đầy đủ, `true`), `src/pages/KiemKhop.jsx:11` (kiểm khớp, `false`), `src/pages/DangNhap.jsx:144` (mới, `false`). Bước Chào mừng gọi thẳng `layVoucher(false)` (không qua kho `cuaVoucher`): chưa kiểm vì sao kho không dùng được ở bước này — nếu muốn gom một cửa, xem lại ở việc sau.
- Bảng tuyến / `DS_MAN` / `manNhom.js`: không thêm tuyến (bước Chào mừng nằm trong `/dangnhap`); `thu_KHADMIN2` xanh.

### 5. CHƯA KIỂM
- Thử tay thật với POS đã gộp `GIOI-THIEU-1` (trường `ma_gioi_thieu`, voucher chào mừng thật, thứ tự / `id` của `/voucher` — Câu hỏi 4); trình duyệt Zalo / iOS thật (chỉ Chromium + Playwright).
- So mẫu của chủ quán: không mở được mẫu (Câu hỏi 5) — "giống mẫu" chỉ dựa vào chữ trong phiếu.
- Vòng soát 3 độc lập cho sửa nhỏ của vòng 2; ca "voucher trả chậm", `da_moi = 0`, voucher thiếu `expires_at` (Phát hiện).
- Cổng `tu_chay/cong.js chay` ở GitHub (đỏ A11 vì Câu hỏi 1; A13 / A16 do máy có trình duyệt, xem dưới).

Thao tác thử tay (1–3, sau khi POS bật `bat`): (1) mở `https://tuquyduong.com/moi?ma=<mã>` → đăng ký SĐT mới, điền mã → tạo mật khẩu → thấy "Chào mừng …" + thẻ voucher → bấm "Xem Ví voucher"; (2) Tài khoản → "Mời bạn bè" → mã to + "Chia sẻ mã" → câu mời có tên + mã + link; (3) ở màn Chào mừng chạm "Menu" ở thanh dưới → vẫn đăng nhập.

### 6. GIT
- Nhánh `viec/KH-GT-1`, mốc `6fcb5bb` (`PHIEU: KH-GT-1`), bản 2 từ `29f979b`; commit từng tệp; không `main`, không PR, không merge. Đã push sau mỗi chặng.

### 7. BÀI HỌC
- **KHOÁ (đã làm trong Phạm vi):** (a) ca hành vi "rời bước chen giữa bằng thanh tab / Back / tải lại" cho mọi bước đăng ký có trạng thái chỉ ở bộ nhớ (ca B9, `chao-mung-tai-lai-390`) + đột biến `BV-ROI-MAN-CHAO-MUNG-MAT-PHIEN`; (b) ca `nguon` cho `voucherMoiNhat` + `VS-CHON-VOUCHER-KHONG-XET-NGUON`; (c) công tắc `hien.*` kiểm bằng ca trình duyệt, không bằng regex nguồn; (d) POS giả ghi cả `?query` để phân biệt `/voucher` với `/voucher?all=1`.
- **NGUYÊN TẮC (đề xuất `KHUON_LOI.md`, ngoài Phạm vi):** (1) "không lưu phiên thật trước khi App đổi trạng thái" + "token chỉ ở bộ nhớ chỉ an toàn khi mọi đường rời màn đều lưu / đăng nhập thay vì xoá — thanh tab dưới là đường rời"; (2) "cuộc gọi mạng chen vào luồng đăng ký không được chặn nút"; (3) "trường dòng POS mới phải dẫn hợp đồng hoặc ghi `## Câu hỏi` ngay trong kế hoạch"; (4) "đừng đổi chữ ký hàm mà bài thử cũ kiểm bằng regex nguồn — dùng kênh khác (`datDichSau`)"; (5) mỗi sửa của vòng soát đi kèm một ca hành vi riêng; hồ sơ (`ke_hoach`, `trang_thai`) cập nhật cùng commit đổi thiết kế và lời "đã ghi Câu hỏi" kiểm được bằng `grep`.
- **BỎ:** lệnh bị người gác chặn vì tên đột biến / bài chứa chữ TOKEN (commit trước, chạy script không nêu tên đó trên dòng lệnh); đột biến `VS-VOUCHER-LOI-HIEN-LOI` neo cũ không còn khớp sau khi sửa mã — một lần, đã sửa neo.
- **Dọn:** không đề xuất xoá lời dặn nào trong `KHUON_LOI.md` (chưa có phép kiểm thay).

## Kiểm cuối bản 2 (05.12.2026, đứng ở `62d8eae`, cây sạch)
- `node kiem_tra_truoc_khi_giao.js --day-du` (trên mã đã vá, sau vòng soát 2): `85 đạt · 0 hỏng`, thoát 0, không dòng `✗` (`thu_KHGT1` 191 · `thu_KHLUU1` 34 · `thu_KHNHANH1` 231 · `thu_KHADMIN2` 75).
- `npm test` chạy riêng, cùng mã: `82 đạt · 0 hỏng`, thoát 0, không dòng `✗`.
- Đột biến: 32 / 32 bị bắt (xem BÀI THỬ).
- `node tu_chay/cong.js chay . 6fcb5bb^ HEAD viec/KH-GT-1` — **CỔNG ĐỎ (CHẠY) — 5 lý do**, nguyên văn:
  - `✗ [A11] bài thử `cong_cu/thu_KHKHOP1.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá` → Câu hỏi 1 (chờ chủ quán thêm `## Bài thử cũ sửa`; không đổi ở bản 2).
  - `✗ [A13] `npm test` đỏ:` và `✗ [A13] `node kiem_tra_truoc_khi_giao.js --day-du` đỏ:` → cổng chạy mỗi lệnh với giới hạn 900 000 ms (`tu_chay/cong.js:295`); ở máy này mỗi lệnh có phần trình duyệt chạy ~20 phút nên quá giờ, KHÔNG phải bài hỏng — chạy trực tiếp cả hai đều xanh như trên.
  - `✗ [A16] viec/KH-GT-1/bang_chung_do.txt ghi "SỐ CA cong_cu/thu_KHGT1.js: 24" ≠ 191 ca ở head` và `… "SỐ CA cong_cu/thu_KHND3c.js: 43" ≠ 80 ca ở head` → cổng ở máy này đếm cả phần trình duyệt (191 / 80); GitHub đếm với `KHONG_TRINH_DUYET=1` = 24 / 43 (CLAUDE.md §9; vừa chạy lại: `KHONG_TRINH_DUYET=1 node cong_cu/thu_KHGT1.js` = 24 đạt · 0 hỏng). Giữ số 24 / 43; chủ quán KHÔNG sửa tay.
- Không sửa được ở máy này: A11 của `thu_KHKHOP1.js` (Câu hỏi 1). A13 / A16 là hệ quả của máy có trình duyệt, y hệt bản 1.

HEAD ĐÃ KIỂM: 62d8eae
