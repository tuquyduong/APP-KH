# KH-SUA-TONG-1 — kế hoạch (phiếu không đòi chờ duyệt: chat duyệt thay)

App CHỈ hiện số POS trả (LUAT_XAY_APP §2) — không phần nào dưới đây cộng / trừ ra số mới.

## T-01 dòng giảm ở Theo dõi đơn (nhánh tự vẽ khi `hoa_don[]` rỗng)
- A (chọn): `datDon.docDon` đọc thêm `giam` (v12: số → giữ, khác → null) + `kenh`; `TheoDoiDon.jsx` vẽ một dòng `summary-row discount` "Đã giảm −x" (mục `td.giam`)
  khi `don.giam > 0`, đứng sau phí giao, trước Tổng. ~4 dòng, 2 tệp. Có `hoa_don[]` → giữ `HoaDonKhach` (không đụng).
- B: dựng lại các dòng giảm từ `hoa_don[]`… — không có khi rỗng, loại.
- Rủi ro: POS có thể không tính `ma_ahamove` vào `giam` (v12 chỉ kể hạng / Flash / mã / voucher) → đơn giao có mã Ahamove sẽ lệch → ghi `## Phát hiện` cho POS, App không tự bù.

## T-02 hết phiên có lời báo
- A (chọn): tách đường 401 khỏi đăng xuất: `hetPhien = () => { datThongBao(nd('app.hetPhien')); donPhien(); }` gắn vào `datKhiHetPhien`; `donPhien` bỏ `thay(...)`
  (chỉ dọn), `dangXuat` tự `thay('/trangchu')`. Trang cần đăng nhập → effect sẵn có `canDangNhap` đưa tới `/dangnhap?tiep=<trang>`; trang ai cũng xem → ở lại.
  ~5 dòng App.jsx + 1 mục `khungChung.js`. Toast `Thongbao.jsx` (ngoài Phạm vi) không gắn `data-nd` — như `app.daThem` sẵn có; mục ở nhóm "Khung chung" tới được ở mọi màn.
- B: tham số cho `donPhien(hetHan)` — đổi chữ ký mà 6 bài cũ đọc bằng regex `const donPhien = () =>` → loại.

## T-03 món vừa hết ở Thanh toán
- A (chọn): `ThanhToan.jsx` tìm dòng giỏ đầu tiên có món (hoặc topping) `con_hang === false` bằng `trangThaiDong` sẵn có → `canhBao(nd('tt.hetMon', { mon }))`
  + nút "Về giỏ hàng" (`tt.veGio`, cùng nút của nhánh `monLoi`). Tính từ `ds` nên mở thẳng / tải lại / Back / menu làm mới đều đúng. Nút đặt vẫn khoá (`!coThe`). ~4 dòng.

## T-04 hỏi lại trước khi huỷ
- A (chọn): `HoiXoa.jsx` nhận thêm `khoa` (bộ khoá chữ riêng, mặc định giữ `hx.*`) → dùng ở TheoDoiDon ("Huỷ đơn") và ThanhToan ("Huỷ đơn đó").
  Nút gốc GIỮ chỗ, khung hỏi hiện NGAY DƯỚI (chạm đúp vào nút gốc không trúng nút "Huỷ"); ref chặn gọi `huyDon` hai lần. Nhóm danh mục mới "Hỏi huỷ đơn"
  (`hh.hoi`, `hh.khong`, `hh.co`, `hh.aria`) gắn cho tuyến `thanhtoan` + `theodoi` ở `manNhom.js`. ~14 dòng.
- B: hộp thoại riêng mới → trùng khuôn, loại.

## T-TB thẻ mời thông báo chỉ cho đơn App
- `TheoDoiDon.jsx`: thêm `(!don.kenh || don.kenh === 'app')` ở chỗ gọi `TheMoiThongBao`. 1 dòng (+ `kenh` ở docDon).

## LM menu tự làm mới
- A (chọn): `dungMenu(dangNhap, trang)` thêm `lamMoiNgam` (gọi `/menu` trong `ngam`, bỏ mốc 5 phút; đang gọi thì bỏ qua; về GIỐNG bản đang có (`menuGiong`, menuLuu.js)
  → trả nguyên trạng thái, không vẽ lại; lỗi → im, giữ bản cũ, không xoá bản lưu). Gọi khi: `visibilitychange` → visible; mỗi `GIAY_LAM_MOI_MENU` (60, menuLuu.js)
  khi đang ở Menu / Trang món / Giỏ và tab hiện; khi vào Thanh toán. ~25 dòng dungMenu.js + 3 dòng menuLuu.js + 1 dòng App.jsx.
- B: đặt đồng hồ trong App.jsx — App.jsx đã dài, chia quy tắc menu ra hai chỗ → loại.

## Ca thử ↔ nghiệm thu (bài mới `cong_cu/thu_KHSUATONG1.js`; phần thuần chạy ở cổng, phần Chromium 390×844 với `viec/KH-THU-TONG-1/pos_gia.js`)
| Nghiệm thu | Ca thuần | Ca Chromium |
|---|---|---|
| T-01 | docDon giữ `giam` số / null cho chữ, `kenh` | đơn QR chờ trả có voucher: dòng "Đã giảm −20.000đ", món + phí − giảm = Tổng; `giam` 0 → không dòng |
| T-02 | App.jsx: 401 gọi `hetPhien` (báo `app.hetPhien`, không `thay`), đăng xuất không báo | 401 ở Thanh toán → `/dangnhap?tiep=%2Fthanhtoan` + lời báo; 401 ở Menu → ở lại `/menu` + lời báo; đăng nhập lại → về `/thanhtoan`; Đăng xuất → `/trangchu`, không lời báo |
| T-03 | — | giỏ có Trà Lục Bảo, POS hết → mở `/thanhtoan`: "Trà Lục Bảo vừa hết…", nút Về giỏ hàng → `/giohang`; nút đặt khoá |
| T-04 | HoiXoa có bộ khoá riêng | "Huỷ đơn" → hỏi; "Không" → đơn còn, 0 POST huỷ; "Huỷ" bấm đúp → đúng 1 POST huỷ; "Huỷ đơn đó" ở Thanh toán cũng hỏi |
| T-TB | — | đơn quầy `kenh: quay` đang làm → không thẻ mời; đơn App → có |
| LM | `menuGiong`, `GIAY_LAM_MOI_MENU`, sw.js bỏ qua `/api` | POS đổi `con_hang` → ẩn / hiện tab → thẻ "Đã bán hết" không tải lại; đồng hồ giả 60 s ở Menu; POS 500 lúc làm mới → bản cũ, không lỗi; giỏ có nhãn hết + khoá Tiếp tục sau làm mới; dữ liệu giống → thẻ món không bị vẽ lại (cùng nút DOM) |
| K5 | — | bài cũ KHMUA1*, KHHUY1, KHGIAO*, KHTONG1, KHTBWEB xanh (đổi đúng ca bấm huỷ / 401) |
| Danh mục | kiemDanhMuc rỗng, khoá mới có trong danh mục + `data-nd`, nhóm "Hỏi huỷ đơn" có trong manNhom | — |

Đường song song cần canh: `deSauDongY` (thoát như hết phiên nhưng KHÔNG báo, vào Menu), `xoaXongTK` (qua `dangXuat`), 401 ở `/nhanqua` (ở lại — tuyến không cần đăng nhập),
"Tạo mã mới" (huỷ có chủ đích, không hỏi — ngoài phiếu), lần lấy menu đầu (`taiLai`) chạy song song với `lamMoiNgam`.

Soát kế hoạch bằng agent phụ: môi trường không khởi chạy được agent phụ → tự rà 4 câu: phạm vi (mọi tệp ở trên nằm trong `## Phạm vi`); ngắn hơn (dùng lại HoiXoa,
canDangNhap, trangThaiDong, tt.veGio, ngam); ca thiếu (bảng trên đủ 1-1); song song (liệt kê trên).
