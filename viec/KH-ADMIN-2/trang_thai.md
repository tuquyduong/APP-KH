# Trạng thái KH-ADMIN-2

## Bước 1 — đối chiếu bản chụp (02–03.12.2026)
- Nhánh: `viec/KH-ADMIN-2`. Cây sạch khi mở (không dòng nào ngoài `??`).
- `git fetch origin viec/KH-ADMIN-2`: HEAD = `e116c10`, FETCH_HEAD = `e116c10` (bằng nhau — không cần kéo). Kho nông (`is-shallow-repository` = true), không lệch hai phía.
- `git log --oneline -3` lúc mở:
  - `e116c10 PHIEU: KH-ADMIN-2`
  - `d3fd545 TIEN-DO: mo KH-ADMIN-2 (Sonnet: Che do sua toi duoc moi muc - Chu cua man theo man dang dung + o Tim chu; sua hien thi bang); CLAUDE.md §11 luat moi muc toi duoc o /admin; quyet dinh 02.12`
  - `180d54a TIEN-DO: KH-GD-1 xong (PR #54 gop); mo KH-IOS-WEB-2 (Sonnet: xoa tai khoan + trang Chinh sach rieng tu + o dong y khi dang ky) + KH-NAP-2 (Sonnet: nut Nap tien trong Menu); DA_HEN_POS them 3 cua XOA-TK-1 / DONG-Y-1 (+ thu_KHDOI1 ca K8 ghim danh sach); quyet dinh 02.12`
- Có commit `PHIEU: KH-ADMIN-2` trong lịch sử.

## Câu hỏi
1. **Xin thêm mục `## Bài thử cũ sửa` vào phiếu (CLAUDE phiếu C4 / A11).** Bài cũ `cong_cu/thu_KHADMIN1.js` ca **D5** (phần trình duyệt) đang đòi `"Chữ của màn này" = đúng tập mục cùng nhóm với bút đang thấy` (`can.length === coRow.size`). Phiếu A2 bắt buộc danh sách = nhóm của MÀN đang đứng HỢP nhóm của bút đang thấy → trên Trang chủ danh sách có thêm nhóm "Kế hoạch › Ngày lễ và tiết khí" (kh.leDuong, kh.leAmLich, kh.leQua, kh.tiet — Trang chủ có dùng qua `src/kehoach.js`) nên chạy bản cũ thật ở Chromium ra `✗ D5 … — 165 ≠ 169` (chạy lúc 02.12, sau khi đổi CheDoSua). Đã sửa D5 thành `can.every((x) => coRow.has(x))` (có MỌI mục của nhóm bút thấy; không còn đòi bằng nhau) — ca này XANH trên code gốc nên cổng `chay` sẽ báo `✗ [A11]` tới khi phiếu có mục:
   - `## Bài thử cũ sửa` → `cong_cu/thu_KHADMIN1.js` — D5 "Chữ của màn này": từ "bằng đúng tập nhóm của bút" thành "chứa mọi mục nhóm của bút (có thể nhiều hơn: thêm nhóm của màn đang đứng)".
   Số ca của `thu_KHADMIN1.js` không đổi (86 ca với `KHONG_TRINH_DUYET=1`; 173 khi có Chromium, đều 0 hỏng sau sửa D5 — xem `bang_chung_do.txt`).

## Rà soát §11 (C5)
- Chạy `thu_KHADMIN2` (a)–(c) trên cây hiện tại (nhánh này, chưa gộp main): đủ — **38 nhóm `man`** của danh mục và **27 tuyến `DS_MAN`** đều đã gắn tay trong `src/noiDung/manNhom.js`; không nhóm / tuyến nào mồ côi, không dòng gõ sai. Việc sau thêm nhóm / tuyến → bài đỏ nêu tên.
- Nhóm phải gắn tay (viết một lần trong `manNhom.js`): Khung chung (mọi màn) · Trang chủ · Menu · Trang món · Giỏ hàng · Thanh toán · Theo dõi đơn · Đơn hàng · Bảng PIN · Tài khoản · Ưu đãi · Hồ sơ · Hỗ trợ · Đăng nhập · Mã thành viên · Trắc nghiệm · Mật khẩu & mã PIN · 6 nhóm Kế hoạch · Tiện ích · Hạng thành viên · Thanh toán thẻ · Chào mừng hội viên · Thẻ hội viên (khối dùng chung) · Theo dõi đơn chỉ thẻ · Ví của tôi · Thanh toán nạp · Bảng chọn gói nạp · Đã nạp · Bảng PIN sau nạp · Kho quà · Quà của tôi · Phiếu quà · Đã đổi quà. Tuyến (27): trangchu menu mon giohang thanhtoan theodoi uudai hang thanhtoanthe vi napvi doiqua quatoi phieuqua taikhoan thongtin matkhau donhang don hotro qr dangnhap tracnghiem tracnghiemlam tracnghiemketqua kehoach tienich.
- **Mục danh mục không thấy khoá nguyên văn ở đâu trong `src/` ngoài `src/noiDung/nd/`** (grep chuỗi khoá, 02.12): 126 / 1505 mục. Phần lớn là khoá GHÉP chuỗi lúc chạy (`tab.*`, `loi.*`, `gh.td.*`, `kh.o.*`, `vkd.*`…) — dùng thật. Còn **19 mục nghi là khoá chết, cần chat soát tay xác nhận**: `home.nhac.so`, `menu.gv.so`, `gia.hang`, `thu.t2`…`thu.t8` (7 mục — có thể ghép `thu.t${…}`), `kh.nhacNguoi1/2/3`, `gh.cu.p/x/tt`, `gh.cuMot.p/x/tt`. Chưa xoá / sửa (ngoài phạm vi).
- **Chữ cho khách còn viết thẳng (K10, `cong_cu/no_chu_cung.txt`):** chỉ **2 tệp còn nợ** — `src/duLieu/phuongHaNoi.js` 1661 (danh sách phường Hà Nội — dữ liệu, không phải chữ giao diện) và `src/tracNghiem.js` 62. Mọi tệp khác 0. Đề xuất cho chat mở việc sau: `tracNghiem.js` (62 chữ).
