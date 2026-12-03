# KH-SUA-2 — đối chiếu demo (CLAUDE.md §5)

Việc này là gom lỗi nhỏ, KHÔNG thêm khối / màn mới. Chỉ các mục chạm giao diện có bảng dưới đây; mọi chỗ còn lại giữ nguyên hình.
Chuẩn: `thiet_ke/app_kh_demo.html` (patch39). Ảnh trước / sau (390×844): `viec/KH-SUA-2/so_anh/truoc/`, `so_anh/sau/`.

## Theo dõi đơn huỷ (`TheoDoiDon.jsx` + `DonHuy.jsx`) — B17, B18
| Khối trong demo | Đã làm | Khác gì / lý do |
|---|---|---|
| `.nt-state` (cảnh báo + dòng chữ, `ICO('warning',16)`) | giữ | — |
| dấu ✓ của `.nt-state.on` (`ICO('check',16)`, demo dòng 4118) | `DonHuy.jsx` check 16 (trước 18) | chép đúng demo (B18) |
| khoảng cách dưới nút "Xem ví" tới khối các bước (`.nt-state` margin-bottom 12px) | lớp `.huy-vi{ margin-bottom:12px }` ở `the_hang.css` | chép đúng demo (B17); trước đó khoảng cách 0 |
| Chi tiết đơn (`Don.jsx`) dùng chung `DonHuy` | đổi theo (✓ 16, cách 12px) | cùng thành phần; chưa chụp cặp ảnh riêng |

## Chào mừng khi hạn thẻ không đọc được (`TheoDoiDon.jsx` `ChaoMung`) — B5
| Khối trong demo | Đã làm | Khác gì / lý do |
|---|---|---|
| dòng hạn dưới thẻ (`cm-han`) | chữ hạn thay thẻ chỉ dựng khi `hetHan !== undefined` → chữ hạn hiện đúng MỘT lần | khác (a): dữ liệu POS về hạn không đọc được thì chỉ giữ dòng chữ riêng đã có |

## Hồ sơ (`HoSo.jsx`) — B19
| Khối trong demo | Đã làm | Khác gì / lý do |
|---|---|---|
| dòng "Mã PIN thanh toán · Đổi ›" (`pf-link`, demo ~dòng 3944) trong thẻ Bảo mật; dòng phụ Tài khoản của demo còn ghi "mã PIN" (~2240) | bỏ thẻ Bảo mật; Hồ sơ còn 4 thẻ | KHÁC DEMO vì chủ quán quyết 03.12 14:51 (phiếu bản 2 mục B19), KHÔNG thuộc lý do (a)–(e): chỗ đặt / đổi PIN thứ hai bị bỏ, chỉ còn ở Tài khoản › Mật khẩu & mã PIN — chat App KH duyệt khi so ảnh lần cuối |
| dòng dưới tên màn "Xưng hô, tên, địa chỉ và mã PIN" | "Xưng hô, tên và địa chỉ" (`hs.phu`) | theo B19, bỏ nhắc PIN |

## Tài khoản › Thông tin cá nhân (`tk.thongTin.phu`) — B19
Dòng phụ "Xưng hô, mã PIN, địa chỉ" → "Xưng hô, địa chỉ" (demo ~dòng 2240 ghi "Xưng hô, mã PIN, ngày sinh, địa chỉ"). Khác demo cùng lý do với Hồ sơ (quyết định chủ quán 03.12, B19).

## Mục không đổi hình
B1 (Ngày lễ: gộp Tết / gợi ý quà / nhắc lễ theo mã — hành vi), B2 (nút xoá dòng giỏ chỉ thêm `data-nd`), B9 / B13 (hành vi báo giá), B10 / B15 / B16 (voucher), B22 (bảng PIN sau nạp — hành vi), B23 (khoá nút trả — hành vi). Thanh toán khi nút trả đang khoá do chờ `/giao/cai-dat` hiện như trạng thái khoá cũ của nút.
