# KH-THONG-BAO — đối chiếu demo (thiet_ke/app_kh_demo.html patch39)

Ảnh: `so_anh/demo_trangchu_dau_{360,390,430}.png` ↔ `so_anh/app_trangchu_dau_{360,390,430}.png` (+ `lech_trangchu_dau_*.png` tô đỏ chỗ lệch), `app_trangchu_dau_1440.png`,
`hop_tin_{360,390,430,1440}.png`, `hop_tin_dang_nhap_{360,390,430,1440}.png`, `tai_khoan_hai_cong_tac_{360,390,430,1440}.png`.
Lệch ở dải đầu Trang chủ ngoài ô chuông là DỮ LIỆU (lời chào "Chào bạn!" của khách chưa đăng nhập, khẩu hiệu "Đông Y Dưỡng Thể", thẻ hướng dẫn) — có từ trước việc này.

## Trang chủ — đầu trang
| Khối trong demo | Đã làm | Khác gì / lý do |
|---|---|---|
| `.topbar-right` = `.qr-header-btn` + `.icon-btn` (i-bell 20) + `.badge-dot` | Nút `.icon-btn.tin-chuong` (i-bell 20) đặt SAU nút QR, cùng cỡ 36, nền trắng, bóng, màu biểu tượng `--pink-deep` (chép CSS demo vào `demo_1.css`) | Demo vẽ CHẤM `.badge-dot`; App vẽ SỐ chưa đọc ≤ "9+" (viên số như `.tab-so`, màu `--coral`) — QĐ 08.12 18:25 "chuông 🔔 Trang chủ (≤ "9+")". Demo chạm chuông mở Tài khoản; App mở Hộp tin (QĐ 08.12). Quán tắt / POS chưa trả → KHÔNG vẽ chuông (a) |
| (màn rộng ≥ 1024: `.topbar-right` ẩn — QR ở thanh trên) | Chuông VẪN hiện ở góc phải đầu Trang chủ (`man_rong.css` `.topbar-right.co-chuong` — lớp chỉ gắn khi chuông thật sự hiện) | Mẫu màn to không có chuông (d) — không có chỗ khác cho hộp tin; giữ chuông ở đúng chỗ của bản điện thoại |

## Màn Hộp tin `/thongbao` (demo KHÔNG có màn này)
| Khối | Đã làm (khuôn của demo) | Ghi chú |
|---|---|---|
| Thanh đầu | `DauManCon` (nút lùi `.back-btn` + h1 + `.sub`, kiểu `.trai` như "Thông tin cá nhân") | chữ `tin.tieuDe`, `tin.phu` |
| Lời mời đăng nhập (khách vãng lai) | dòng chữ nhỏ màu `--muted` + nút `.hq-b` (nút của demo) | chỉ khi chưa đăng nhập (`GET /thong-bao/chung` không có tin đơn / tin riêng) |
| Lọc 3 nhóm Ưu đãi / Đơn hàng / Tin quán | `.hseg` của demo (Trang chủ "Bán chạy \| Ưu đãi") | chỉ nhóm có tin; ≤ 1 nhóm → ẩn thanh lọc (QĐ 08.12: 3 nhóm) |
| Mỗi tin | thẻ `.notif-row` của demo (nền trắng, bo 14, đệm 14, bóng `0 1px 4px rgba(26,54,93,.08)`, `.t` 12.5/600, `.s` 10.5 `--muted`) + nội dung 12.5 `--ink` | chấm chưa đọc = `.badge-dot` thu gọn (7 px, `--coral`); tin hết hạn mờ `opacity:.55` (như `.notif-row.dim`) + "Đã hết hạn" |
| Trống / lỗi tải | `.tin-rong` + nút `.hq-b` "Thử lại" | |

## Tài khoản › Cài đặt — hai công tắc
| Khối trong demo | Đã làm | Khác gì / lý do |
|---|---|---|
| Màn "Thông báo & âm thanh": `.notif-row` + `.switch` mỗi loại tin (`NOTI_TX`: Nhắc việc, Đơn hàng, Giờ vàng, Quà…) | Hai dòng `.menu-item.acc-it` + `.switch` ngay ở Tài khoản (khuôn KH-TB-WEB đã duyệt): "Thông báo đơn hàng" (chủ quán 11.12 15:53; huy hiệu m-bell) và "Ưu đãi & tin mới" (huy hiệu m-gift) | QĐ 08.12 HAI công tắc như Shopee (không 5 loại của demo); câu dưới "Ưu đãi & tin mới" là câu xin phép chủ quán chốt "Bật để không bỏ lỡ khuyến mãi và quà tặng bất ngờ từ quán" (Apple 4.5.4: nói rõ tin khuyến mãi). Câu hướng dẫn khi máy chặn / chưa thêm App chỉ ở dòng đầu |

## App iPhone — hộp xin quyền đúng lúc (HopQuyenNhac)
| Khối | Đã làm | Ghi chú |
|---|---|---|
| (thư iPhone 08.12b: ô "Nhận thông báo về khuyến mãi và quà tặng") | ô tích `.dy-o` (khuôn ô đồng ý Chính sách), KHÔNG tích sẵn, chỉ khi quán bật + máy chưa bật ưu đãi | chữ `ip.hop.uu` nói rõ tin ưu đãi, khuyến mãi và quà tặng, không nêu số tin / ngày |

## Mục /admin mới (CLAUDE.md §11)
`hien.tb.uu`, `tb.tk.uu.ten`, `tb.tk.uu.loiIch`, `ip.hop.uu`; nhóm mới "Hộp tin": `hien.tin.chuong`, `tin.chuong`, `tieuDe.thongbao`, `tin.tieuDe`, `tin.phu`, `tin.tatCa`,
`tin.nhom.uu_dai`, `tin.nhom.don_hang`, `tin.nhom.tin_quan`, `tin.rong`, `tin.hetHan`, `tin.chuaDoc`, `tin.khach`, `tin.khach.nut`, `tin.loi`, `tin.thuLai`, `tin.monHet`, `tin.gvHet`,
khoá 🔒 `tin.pos` (chữ từng tin — POS › Thông báo cho khách). Đổi mặc định `tb.tk.ten` "Thông báo đơn sẵn sàng" → "Thông báo đơn hàng" (chủ quán 11.12 15:53). Nhóm "Hộp tin" gắn tuyến `trangchu` + `thongbao`
(manNhom) — Đi tới màn → Hộp tin → Chữ của màn này; Tìm chữ "hop tin".
