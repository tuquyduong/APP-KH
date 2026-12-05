# KH-GT-1 — kế hoạch

Nguồn: `phieu.md`, bản hẹn POS `thiet_ke/trao_doi/TRA_LOI_POS_04122026.md` mục 1.3b, demo `app_kh_demo.html` (CSS dòng 342–354, 927–930, 1175–1180; HTML 1958–1962, 2687–2723).
Đã đọc code thật: `src/pages/DangNhap.jsx`, `src/luongDangNhap.js`, `src/api.js:114` (`xacMinh` đã trải `them`), `src/App.jsx` (`docVaXoaMaTrenDiaChi`, dòng ~65), `src/duongDan.js`, `src/pages/TaiKhoan.jsx`, `src/pages/TrangChu.jsx`, `src/kiemKhop/canTuPos.js`, `src/noiDung/manNhom.js`, `src/noiDung/nd/index.js`, `cong_cu/thu_KHKHOP1.js` (luật `co:false`), `cong_cu/thu_KHMK1.js` + `thu_KHMUA1b.js` (POS giả + Chromium).

## Điều đã kiểm trên code
- `?ma=` hiện là MÃ HOÁ ĐƠN: `App.jsx` đọc ở mức module, xoá khỏi địa chỉ và đẩy sang `/uudai` trên MỌI đường dẫn → `/moi?ma=X` sẽ bị nuốt thành mã hoá đơn nếu không tách. Phải tách theo đường dẫn `/moi`.
- Ô Mã giới thiệu chỉ có ở bước `thongtin` (khách MỚI — POS trả `CAN_TEN`); bước `ma` gọi `xacMinh` không có `them` → khách cũ không bao giờ thấy ô và không gửi trường.
- `index.html` (CẤM sửa) chưa có `#i-invite`; `BieuTuong.jsx` có sẵn cơ chế `IcoVe`/`ICO_NHUNG` cho biểu tượng demo chưa có trong index → thêm `invite` ở đó.
- `NHOM_THEO_TRANG` + `DS_MAN` phải phủ mọi tuyến mới (bài `thu_KHADMIN2`).

## Phương án
### P1 — Gửi mã ở bước "Thông tin của bạn" (A1)
- **A (chọn):** `luongDangNhap.js` thêm hàm thuần `chuanHoaMaGioiThieu` (cắt, IN HOA, ≤16), `truongThem(xungHo, diaChi, maGt)` thêm `ma_gioi_thieu` CHỈ khi còn chữ; bộ nhớ phiên của mã (`datMaGioiThieu / docMaGioiThieu / xoaMaGioiThieu`, biến module, KHÔNG localStorage). `DangNhap.jsx`: state ô, một `pf-row` (copy khuôn ô địa chỉ), gọi xoá bộ nhớ khi xác minh xong. ~25 dòng.
- B: thêm tham số thứ năm cho `xacMinh` ở `api.js` → CẤM sửa `api.js`. Bỏ.
- Mã sai: App KHÔNG báo gì (không đọc đáp án nào về mã).

### P2 — Link `/moi?ma=` (A2)
- **A (chọn):** `duongDan.js` thêm MỘT dòng `{ trang: 'dangnhap', mau: '/moi', tab: null, tieuDe: 'tieuDe.dangnhap' }` sau dòng `/dangnhap` → `/moi` chuẩn hoá về `/dangnhap`, đã đăng nhập tự về Trang chủ qua `dichSauDangNhap` (không tuyến mới → không đụng `DS_MAN`, `thu_KHADMIN2`). `App.jsx` `docVaXoaMaTrenDiaChi`: GIỮ nguyên nhánh cũ (`'/uudai' + boMaKhoiDiaChi` — `thu_KHUI3d`/`thu_KHLINK1` kiểm chuỗi), thêm nhánh đường dẫn `/moi` TRƯỚC: mã vào bộ nhớ phiên, `replaceState` về `/moi`, trả `''` cho mã hoá đơn; khách đã đăng nhập thì xoá mã. Không dòng nào vừa `localStorage` vừa `ma` (`thu_KHUI2:141`). ~10 dòng.
- B: tuyến `moi` riêng + cờ + effect chuyển hướng → thêm ~10 dòng. Bỏ. (A cũng có `/moi` trong `DS_MAN` qua `duongDan.js`; `dsManDi` gộp trùng nên vô hại — `thu_KHADMIN2` xanh.)
- Diễn giải "mở thẳng Đăng ký": app KHÔNG có màn Đăng ký riêng — đăng ký = SĐT → mã → Thông tin của bạn (CLAUDE.md §5). Link mở màn Đăng nhập/Đăng ký; ô điền sẵn lúc tới bước Thông tin. Ghi vào `## Phát hiện` nếu chủ quán muốn khác.

### P3 — Màn "Mời bạn bè" + thẻ Trang chủ + dòng Tài khoản (A3)
- **A (chọn):** màn riêng `/taikhoan/moiban` đúng demo (`#referral`: back, hero, hộp mã, nút chia sẻ, hộp số) vì demo thẻ `ref-mini` dẫn tới MÀN, và CLAUDE.md §5 đòi mỗi màn có đường dẫn. Vì Phạm vi KHÔNG có `src/pages/*` mới, màn đặt ở `src/components/MoiBanBe.jsx` (xuất `ManMoiBan`, `TheMoiBan`; đọc `cuaToi`). `TaiKhoan.jsx` thêm một `DongMenu` (khối `hien.tk.moi`), `TrangChu.jsx` thêm thẻ cuối trang (khối `hien.home.ref`), `App.jsx` thêm dòng vẽ + `moMoiBan`. Thẻ Trang chủ khi chưa đăng nhập: ẨN — demo đặt `.ref-mini` sau `more-l` (HTML dòng 1958), KHÔNG trong khối tiện ích. Tất cả CHỈ khi `khach.gioi_thieu.bat === true` và `ma` là chữ; hàm thuần `docGioiThieu(khach)` ở `luongDangNhap.js` (số `da_moi`, `da_thuong_thang`, `tran_thang` chỉ hiện khi là SỐ). ~110 dòng.
- **Chia sẻ:** một nút. `navigator.share({text})` → lỗi / không có → `clipboard.writeText` → báo "Đã sao chép"; cả hai hỏng → báo "chưa sao chép được", KHÔNG báo đã lưu. Khách bấm huỷ hộp chia sẻ (`AbortError`) → im lặng. Câu: nd `gt.chiaSe` có `{ma}`, `{link}`; link `https://tuquyduong.com/moi?ma=<mã mã hoá>`.
- Demo có 3 nút (Zalo / SMS / Copy link, số mẫu 20.000đ) → thành MỘT nút "Chia sẻ" theo phiếu mục 2; hero KHÔNG số tiền (phiếu mục 4); hộp số: "Đã mời" + "Thưởng tháng này a / b" (bỏ "Đã đặt đơn đầu", "Đã nhận thưởng": POS không có trường). Lý do (b) + hợp đồng; ghi trong `doi_chieu_demo.md`.
- B: gộp tất cả vào `TaiKhoan.jsx` (không màn riêng) → thẻ Trang chủ không có chỗ dẫn tới, lệch demo. Bỏ.
- CSS: `src/giaoDien/gioi_thieu.css` chép NGUYÊN các luật `.ref-*` của demo; nhập ở `MoiBanBe.jsx`.

### P4 — Nội dung /admin (§11)
- Tệp mới `src/noiDung/nd/gioiThieu.js` (nhóm `Mời bạn bè`) + một dòng ở `nd/index.js`: chữ màn, nhãn ô (nhóm `Đăng nhập`), câu hero / thẻ, nút, câu chia sẻ, `hien.tk.moi`, `hien.home.ref`, `hien.dn.gt`; mục khoá `gt.ma`, `gt.so` (pos), `tieuDe.moibanbe` ở `khungChung.js`. `manNhom.js`: `moibanbe: ['Mời bạn bè']`, `taikhoan`/`trangchu`/`dangnhap` thêm nhóm. Mọi chữ qua `nd()` / `<Chu>`; `data-nd` gắn.

### P5 — Hợp đồng (A4)
- `canTuPos.js` hai mục `co:false, moi:true, viec_pos:'GIOI-THIEU-1', khi:'sau_kt'`: `GET /toi` → `khach.gioi_thieu`; `POST /dang-nhap/xac-minh` → `ma_gioi_thieu`.

## Ánh xạ nghiệm thu → ca thử (`cong_cu/thu_KHGT1.js`)
| Nghiệm thu | Ca |
|---|---|
| A1 | hàm thuần: `chuanHoaMaGioiThieu` (cắt, hoa, ≤16, rỗng), `truongThem` có / không mã; **trình duyệt:** thân `xac-minh` bước Thông tin có `ma_gioi_thieu` đúng / vắng khi ô trống; thân bước `ma` không có; khách cũ (không `CAN_TEN`) không thấy ô và thân không có trường; mã sai (POS bỏ qua) → không có lời báo nào |
| A2 | hàm thuần `/moi` tách mã; **trình duyệt:** mở `/moi?ma=ab12` → thanh địa chỉ không còn `?ma=`, màn Đăng nhập, ô điền `AB12` ở bước Thông tin, localStorage/sessionStorage KHÔNG chứa mã; đã đăng nhập mở `/moi?ma=…` → `/trangchu`, không thấy ô, không gọi xac-minh; link `/uudai?ma=HD1` vẫn là mã hoá đơn (hồi quy K5) |
| A3 | `docGioiThieu`: `bat` false / thiếu / mã rỗng → null; số không phải số → bỏ; **trình duyệt:** `bat:true` → dòng Tài khoản + thẻ Trang chủ + màn có mã, `da_moi`, thưởng; Chia sẻ: có `navigator.share` → gọi đúng câu + link; không có → clipboard + báo; cả hai hỏng → không báo "đã"; `bat:false` → ẩn cả hai; chưa đăng nhập → thẻ Trang chủ ẩn |
| A4 | đọc `canTuPos.js`: hai mục `co:false`; `thu_KHKHOP1` vẫn xanh (không trường nào có trong hợp đồng) |
| A5 | ảnh demo ↔ App 390 / 360 / 430 (màn + thẻ Trang chủ), không tràn ngang |
| §11 | `kiemDanhMuc`, mọi khoá dùng có trong danh mục, `data-nd`, `manNhom` phủ, K10 không tăng chữ cứng |
| K5 | đường hợp lệ không bị chặn: khách cũ đăng nhập mật khẩu / mã Zalo như trước; `?ma=` hoá đơn như trước |

Đột biến tay (`dot_bien_tay.js`, ≥ 5, mỗi cái ĐỎ): gửi mã rỗng · giữ `?ma=` trên địa chỉ · ghi mã vào localStorage · hiện mục khi `bat` false · báo lỗi khi mã sai · (thêm) bỏ cắt ≤16 · `/moi` vẫn bị coi là mã hoá đơn.

## Đường song song cần canh
- `?ma=` hoá đơn (`UuDai`, `maBill.js`) — không đổi hành vi ngoài `/moi`.
- `donPhien` / đăng xuất: mã chỉ ở bộ nhớ phiên → không cần dọn thêm; `luuMay.js` không thêm khoá.
- Chế độ sửa (`dangCheDoSua`): ĐÃ SỬA SAU SOÁT — `src/api.js:44` (`DUOC_GHI_KHI_SUA`) CHO PHÉP `dang-nhap/xac-minh`; `DangNhap.jsx` chỉ bỏ qua bước đặt mật khẩu thật. Tức là trong Chế độ sửa, ô Mã giới thiệu vẫn đi cùng yêu cầu đăng ký như mọi ô khác của bước Thông tin (hành vi cũ của cả bước, không phải của việc này) → ghi `## Phát hiện`, không đổi (`src/api.js` CẤM sửa).
- Hai chỗ bấm "Mời" (Trang chủ + Tài khoản) cùng đến MỘT màn.

## Ngân sách
Ước ~230 dòng code (luongDangNhap 35 · DangNhap 12 · App 14 · duongDan 4 · MoiBanBe 90 · Tài khoản 4 · Trang chủ 4 · nd 55 · manNhom 5 · canTuPos 2 · css 20) + ~260 dòng thử. Hơi trên ~200 vì màn có CSS demo và danh mục /admin (§11 bắt buộc).


## BẢN 2 (phiếu bản 2, chủ quán duyệt mẫu 05.12) — kế hoạch
Phiếu thêm: (a) làm đẹp ô Mã giới thiệu + câu nhỏ; (b) MÀN / BẢNG CHÀO MỪNG sau đăng ký (khách mới có gửi mã) + thẻ voucher vừa nhận từ `GET /voucher` (cửa ĐANG CÓ — `src/api.js:128 layVoucher`); (c) làm lại màn Giới thiệu bạn bè theo mẫu (mã TO, "Chia sẻ mã", ô giải thích, dòng "Đã mời · Tháng này đã nhận quà"); câu chia sẻ có `{tên}`.
Đã có màn chào mừng sau đăng ký chưa? `grep -rn "Chào mừng\|chào mừng" src` — không có màn nào cho luồng đăng ký (chỉ `NhanMa.jsx` cho mã hoá đơn) → thêm BƯỚC `chaomung` ngay trong `DangNhap.jsx` (không màn thứ hai, không tuyến mới).
Luồng hiện tại: thongtin → `xacMinh` → tao mật khẩu → `datMatKhau` (token MỚI) → `xong` → `khiXong` → App đặt `dangNhap` → effect rời `/dangnhap`. Đặt chào mừng SAU `datMatKhau`, TRƯỚC `khiXong`: token MỚI chỉ giữ trong bộ nhớ (`datTokenTam`, KHÔNG `luuToken` — lưu sớm mà App chưa đổi state thì để lại phiên nửa vời; sửa ở vòng soát 1), hiện bước `chaomung` NGAY, hỏi `layVoucher(false)` NỀN; bấm nút / "Để sau" → `xong(...)` (lưu + đăng nhập); rời bằng thanh tab / Back → cleanup của `DangNhap` lưu + đăng nhập (vòng soát 2); tải lại → chưa đăng nhập, khách vào lại bằng mật khẩu vừa tạo.
- **(b) A:** thêm bước `chaomung` vào DangNhap.jsx (+~35 dòng), thẻ voucher riêng `src/components/ChaoMung.jsx` (dùng lại class `.voucher` của demo trong `voucher.css`), hàm thuần `voucherMoiNhat` trong `luongDangNhap.js`, và `datDichSau / layDichSau` (biến module, đọc một lần — KHÔNG đổi chữ ký `khiXong(khach)` vì `thu_KHLUU1` B3 / `thu_KHNHANH1` B2 kiểm nguồn chữ ký đó) để "Xem Ví voucher" về `/uudai`. **B:** màn / tuyến `/chaomung` riêng → thêm tuyến, đụng `DS_MAN`, cần khách đã đăng nhập mới vào được → bỏ. Chọn A.
- **"Mới nhất"**: hợp đồng không nói thứ tự → ưu tiên dòng `nguon: "gioi_thieu"` (có trong hợp đồng, thiet_ke/HOP_DONG_API_KH.md), trong nhóm lấy dòng có `id` SỐ lớn nhất; không dòng nào có `id` số → dòng đầu mảng; không có dòng → chỉ lời chào + nút (không bịa). Ghi `## Câu hỏi` cho POS.
- Điều kiện hiện: khách MỚI (đi qua bước thongtin) VÀ thân `xac-minh` thật sự có `ma_gioi_thieu` (ô hiện và khách điền) VÀ `hien.dn.cm` bật. Khách không điền mã → như bản 1 (về Trang chủ). Lỗi `GET /voucher` → chỉ lời chào + nút (không hộp lỗi).
- **(a)** ô đã có (`pf-row`); đổi câu nhỏ theo mẫu ("Bạn bè gửi mã cho bạn? Nhập để nhận quà."), nhãn "Mã giới thiệu (nếu có)".
- **(c)** `MoiBanBe.jsx` viết lại phần thân (bỏ `.ref-hero`, `.ref-stats`; thêm `.ref-note` + dòng số); CSS ở `gioi_thieu.css` chỉ dùng biến / màu có trong demo (K9). `{tên}` lấy từ `khach.ten` (App truyền xuống); không có tên → câu không có tên (khoá riêng).
- Khoá mới (sửa được ở /admin): `dn.cm.t` · `dn.cm.cau` · `dn.cm.han` · `dn.cm.hanKhong` · `dn.cm.nut` · `dn.cm.sau` · `hien.dn.cm` · `gt.giaiThich` · `gt.chiaSeKhongTen`; đổi mặc định `dn.tt.gt`, `dn.tt.gtGhiChu`, `gt.ma.nhan`, `gt.chia`, `gt.daMoi`, `gt.thuong`, `gt.chiaSe`; bỏ `rf.h`, `rf.s` (không còn dòng hero trong mẫu). Mặc định KHÔNG số tiền.
- Ca thử (thêm vào `thu_KHGT1.js`, ánh xạ 1-1): B1 chào mừng hiện sau tạo mật khẩu (360/390/430, ảnh) · B2 thẻ voucher hiện mô tả + hạn từ POS, không số bịa · B3 không voucher → chỉ lời chào + nút · B4 `GET /voucher` lỗi → như B3, không hộp lỗi · B5 khách mới không điền mã → KHÔNG chào mừng · B6 "Xem Ví voucher" → `/uudai`, đã đăng nhập · B7 nhiều voucher → lấy `id` lớn nhất (thuần + trình duyệt) · B8 công tắc `hien.dn.cm` (nguồn) · C1 màn Giới thiệu theo mẫu: nhãn + mã to + "Chia sẻ mã" + ô giải thích + dòng số, thiếu số nào bỏ phần đó · C2 câu chia sẻ có tên / không tên · khoá + `data-nd`, §11.
- K5 canh: khách cũ / khách mới không mã / mật khẩu / Chế độ sửa (`dangCheDoSua`: bước tạo mật khẩu bị bỏ qua, không tới chào mừng) / rời bước chào mừng bằng thanh tab / Back (cleanup lưu token + `khiXong`, không xoá — ca B9) / tải lại (chưa đăng nhập, không token mồ côi — ca tai-lai) / voucher về chậm hoặc lỗi (không chặn nút, không hộp lỗi).
- Ca thêm sau soát: B7 nguồn · B1 token chỉ ở bộ nhớ + ví hỏi một lần không `?all=1` · B8 `hien.dn.cm` tắt · B9 chạm tab Menu / Tài khoản · B10 "Để sau" → Trang chủ.
