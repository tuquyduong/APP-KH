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
