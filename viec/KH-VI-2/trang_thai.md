# KH-VI-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/KH-VI-2; cây sạch; HEAD aafdd49 = FETCH_HEAD aafdd49 (đã đủ commit origin, không kéo).
- git log --oneline -3:
  - aafdd49 PHIEU: KH-VI-2
  - d6b7c18 TIEN-DO: mo KH-DOI-2, KH-VI-2 (Opus), KH-TN-1, KH-NGHI-1, KH-HOSO-1 (Sonnet) - lo 1 theo trang duyet mot lan 03.12; so v85; quyet dinh 03-04.12 (chat tu gop, hop dong v32, cai App, ngay sinh)
  - 444650d HOP-DONG: chep hop dong POS v32 (v27-v32) + cau noi iOS khoa Always (ITMS-90683); bai thu_KHMUA3 D1 nhan ban moi nhat
- SHA lúc mở phiên: HEAD aafdd49 · FETCH_HEAD aafdd49.

## Cách hiểu phiếu (để chat soát duyệt — không chặn việc)
- A3 "không hiện lại sau tải lại / đăng nhập lại cùng khách" ↔ phiếu mục 5 + K2 ("cùng luật xoá khi Đăng xuất", đột biến "không xoá cờ khi Đăng xuất"):
  hiểu "đăng nhập lại" = sau HẾT PHIÊN (401) → cờ `kh_qua_bao` GIỮ (luuMay.doiKhach cùng khách không xoá). Bấm "Đăng xuất" → xoá cờ (§8) → cùng khách đăng nhập
  lại mà quà còn hạn thì được báo thêm MỘT lần. Ca: thu_KHVI2 A3 (P1: cùng khách giữ / khác khách xoá / Đăng xuất xoá).
- Cờ ghi NGAY khi bảng hiện (không chờ bấm đóng) → tải lại giữa chừng cũng không hiện lại. Kho bị chặn (cửa sổ riêng tư): không ghi được → bảng có thể hiện lại
  mỗi lần mở (không vỡ, không báo "đã lưu" — §8).
- Bảng báo: "dùng được trong {con}" — cùng chữ "còn N ngày M giờ" của Ví (làm tròn xuống), không dùng "N ngày" làm tròn lên (soát vòng 1: hứa nhiều hơn khi báo muộn).
- Dòng nhắc ở Thanh toán theo công tắc `hien.vi.quaChao` (cùng công tắc dòng quà ở Ví).
- "Gift card / gói trả trước": App chưa có loại dòng này trong giỏ → nhắc chỉ xét thẻ / nạp (`canNhacQua`); có loại mới thì thêm vào `canNhacQua` (src/quaChaoMung.js).

## Chỗ sẽ gắn cho KH-VI-2b (phiếu mục 6 — CHỜ POS có trường "phần trả bằng quà", không đoán tên)
- Báo giá giỏ / Thanh toán: `src/pages/GioHang.jsx` hàm `BangTien` — sau dòng giảm (`bg.giam.map …`, `.summary-row discount`), trước dòng tổng; đọc trường mới ở
  `src/datDon.js` `docBaoGia` (cạnh `giam`, `phiGiao`).
- Theo dõi đơn: `src/pages/TheoDoiDon.jsx` cạnh dòng giữ ví `td.vi.giu` (`tra.giu_vi`, `tra.con_lai`); Chi tiết đơn đọc hoá đơn POS (`hoa_don[]`) như cũ.

## Câu hỏi
1. (bảng PIN bắt buộc — tệp NGOÀI Phạm vi `src/components/PinBatBuoc.jsx:43`, soát vòng 1 bắt) Từ v32 `so_du_vi` GỒM quà. Điều kiện mở bảng PIN bắt buộc
   (không đóng được, Back bị giữ) ở Ví và Thanh toán dùng ví là `co_pin === false && so_du_vi > 0` → nay ĐÚNG với MỌI khách mới có quà (chưa từng nạp, chưa có PIN).
   Ý chủ quán "3a" (KH-MK-1) là PIN bắt buộc SAU LẦN NẠP ĐẦU. Hệ quả: khách mới bấm "Xem ví" trên bảng quà → vào Ví → bị bắt đặt PIN ngay. Chủ quán chọn:
   (a) giữ như vậy (có tiền trong ví thì đặt PIN cũng hợp lý); (b) chỉ bắt PIN khi có tiền NẠP — cần POS trả trường tách (hợp đồng v32 KHÔNG có `so_du_nap`)
   hoặc App so `so_du_vi > qua_chao_mung.so_tien` (gần đúng, không tính phần đang giữ); (c) khác. Máy KHÔNG tự sửa (ngoài Phạm vi, đổi nghĩa quyết định).

## Phát hiện (ngoài Phạm vi, không sửa)
- `src/kiemKhop/canTuPos.js` dòng `qua_chao_mung`: POS mặc định TẮT quà → `qua_chao_mung` = null → trang /kiemkhop có thể hiện ⏳ "POS chưa trả" dù POS đã làm VI-QUA-1
  (cách trang hiểu null là việc của kiemKhop.js, chưa đọc kỹ).
- Lịch sử ví: dòng quà hiện "Quà chào mừng · 09:00 · 30/11/2026 · Quà chào mừng" vì `ghi_chu` POS trùng tên dòng (như các loại cũ hiện ghi_chu ở dòng phụ). Thẩm mỹ.
- Ví khi có quà có hai dòng nhắc liền nhau (`vt.qua.nhac` + `vt.luat`) — chủ quán có thể tắt / sửa ở /admin.

- (soát vòng 2) Bảng báo ghi "Bạn được tặng Quà chào mừng {so}" với `so` = số quà CÒN LẠI (hợp đồng v32 không có số gốc). Báo lần đầu đúng lúc đăng ký thì
  bằng số gốc; báo lại sau Đăng xuất / trên máy khác mà đã tiêu một phần thì số nhỏ hơn số đã tặng. Chữ giữ đúng phiếu; chủ quán sửa được ở /admin (`vt.qua.bang.t`).
- (soát vòng 2) Khách mới có quà, chưa PIN, vào thẳng /uudai/vi lần đầu: bảng quà (App) và bảng PIN bắt buộc (Ví) có thể mở chồng — gắn với Câu hỏi 1.
- `het_han` chỉ nhận dạng `YYYY-MM-DDTHH:mm:ss` (đúng hợp đồng v32); POS trả dạng có dấu cách thì dòng quà ẩn (không số bịa).

## Nghiệm thu §11 (CLAUDE.md)
- Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin. Khoá đã thêm (src/noiDung/nd/viTien.js): `vt.qua.dong`, `vt.qua.ngay`, `vt.qua.gio`, `vt.qua.duoi`, `vt.qua.nhac`,
  `hien.vi.quaChao`, `vt.loai.qua_chao_mung`, `vt.loai.qua_het_han` (nhóm "Ví của tôi"); `tt.qua.nhac` (nhóm "Thanh toán"); `vt.qua.bang.t`, `vt.qua.bang.p`,
  `vt.qua.bang.xem`, `vt.qua.bang.sau`, `hien.vi.quaBao` (nhóm mới "Bảng Quà chào mừng"). Số tiền = khoá 🔒 `vt.pos` sẵn có. Bằng chứng: thu_KHVI2 A5 + ca Chromium
  "mọi data-nd có trong danh mục".
- Mục mới tới được ở /admin: Đi tới màn → Chữ của màn này / Tìm chữ — nhóm "Bảng Quà chào mừng" gắn ở `trangchu`, `uudai`, `vi` (src/noiDung/manNhom.js);
  "Ví của tôi" có ở `vi`, `uudai`, `menu`; "Thanh toán" có ở `thanhtoan`, `thanhtoanthe`, `napvi`. Tìm chữ tìm toàn danh mục. Bằng chứng: thu_KHVI2 A5, thu_KHADMIN2 (npm test).

## Thử tay (K4 — sau khi quán BẬT quà chào mừng ở POS › Cài đặt)
1. Đăng ký một số điện thoại MỚI trên App → thấy bảng "Bạn được tặng Quà chào mừng …" → bấm "Xem ví" → ô số dư có dòng "Trong đó Quà chào mừng … — còn …".
2. Mua một đơn đồ uống trả bằng số dư ví → mở lại Ví: số dư và số tiền quà ở dòng "Trong đó…" tự giảm (POS trừ quà trước), lịch sử có dòng "Trả đơn".
