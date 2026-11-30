# KH-MK-1 — đối chiếu thiết kế (ảnh chủ quán duyệt 30.11 bản 2 ↔ App)

Demo patch39 KHÔNG có các màn này → chuẩn là ảnh thiết kế `viec/KH-MK-1/anh/d_*.webp` (chủ quán duyệt), dựng bằng khối demo
(`pf-card`, `pf-row`, `checkout-btn`, `ghost-btn`, `otp-re`, `menu-item acc-it`, `sec-head`, `sheet pin-sheet`). Ảnh App 390 (và 360 · 430) ở `so_anh/`
(bài `cong_cu/thu_KHMK1.js` chụp khi đặt `LUU_ANH_DIR`).

## Đăng nhập — máy mới (`d_dn1` ↔ `so_anh/dn-may-moi_390.png`)
| Khối thiết kế | App | Khác / lý do |
|---|---|---|
| ✕ góc phải, logo, "Đăng nhập" | có (dn-hd, dn-logo, `dn.mk.t`) | — |
| Ô SĐT, ô Mật khẩu + "Hiện" | có (`#sdt` tel/username, `#mat-khau` current-password, `.mk-hien`) | — |
| Nút "Đăng nhập" | `checkout-btn` | — |
| Gạch + câu "Khách mới…" + nút viền "Nhận mã qua Zalo" | `mk-gach`, `dn.mk.hoi`, `ghost-btn mk-zalo` | — |
| Số mẫu 0909 123 456 trong ô | ô trống | (b) chữ / số mẫu của thiết kế không dùng |

## Đăng nhập — máy đã dùng (`d_dn2` ↔ `so_anh/dn-may-da-dung_390.png`)
| Khối | App | Khác / lý do |
|---|---|---|
| "Chào chị Linh" | `dn.mk.chao` khi App còn nhớ tên (hết phiên); sau "Đăng xuất" → "Chào bạn" (`dn.mk.chaoBan`) | phiếu A3: "nếu App còn nhớ tên… không thì Chào bạn" — tên nằm trong bản tóm tắt bị xoá khi Đăng xuất (luuMay.js, ngoài phạm vi) |
| "090 xxx 3456 · Không phải bạn?" | `mk-so` (cheSdt) | — |
| Ô Mật khẩu "Chạm để dùng Face ID" | `dn.mk.goiY` + ô SĐT ẩn `autocomplete=username` | — |
| "Quên mật khẩu? Nhận mã qua Zalo" | `otp-re` | — |
| Thanh "Dùng mật khẩu đã lưu? Face ID" | của iPhone, không phải App | không vẽ (hệ điều hành hiện) |

## Tạo mật khẩu (`d_dn3` ↔ `so_anh/dn-tao-mk_390.png`)
| Khối | App | Khác / lý do |
|---|---|---|
| Không ✕, logo, "Tạo mật khẩu" | có (`dn.tao.t`; đã có mật khẩu → "Đặt mật khẩu mới") | — |
| Câu giải thích, ô mật khẩu + Hiện, luật dưới ô | `dn.tao.p`, `#mat-khau-moi` new-password, `dn.tao.luat` | — |
| Nút "Lưu mật khẩu & vào App" | `dn.tao.nut` | — |
| Thanh "Lưu mật khẩu vào iPhone?" | của iPhone | không vẽ |

## Tài khoản (`d_tk` ↔ `so_anh/tai-khoan_390.png`)
| Khối | App | Khác / lý do |
|---|---|---|
| Dòng "Mật khẩu & mã PIN" sau "Thông tin cá nhân" | `DongMenu` (`tk.mk`, `tk.mk.phu` / `tk.mk.phuChua`), công tắc `hien.tk.mk` | viền hồng của ảnh chỉ là chỗ đánh dấu của bản đề xuất — không vẽ |

## Mật khẩu & mã PIN (`d_bm` ↔ `so_anh/mat-khau-pin_390.png`)
| Khối | App | Khác / lý do |
|---|---|---|
| Đầu màn ‹ + tiêu đề | `DauManCon` | — |
| ✿ Mật khẩu: hiện tại, mới + Hiện, luật, "Đổi mật khẩu" | có | — |
| ✿ Mã PIN thanh toán: "Đổi mã PIN", "Quên mã PIN" | `mk-dong` (menu-item acc-it) | — |
| Ghi chú "Chưa có mã PIN thì mục này ghi…" | khi `co_pin === false`: dòng "Bạn sẽ đặt mã PIN khi nạp tiền lần đầu" + "Đặt mã PIN" | ghi chú của ảnh là lời dặn cho người làm |

## PIN sau nạp đầu (`d_napin` ↔ `so_anh/pin-bat-buoc_390.png`)
| Khối | App | Khác / lý do |
|---|---|---|
| "✓ Đã nạp 200.000đ vào ví", "Đặt mã PIN cho ví", câu giải thích | `vt.pin.daNap`, `vt.pin.t`, `vt.pin.p` | — |
| Chấm + bàn phím, không nút đóng | PinSheet `batBuoc` | — |
| Nút phải "Tiếp" | "Xác nhận" (PinSheet hiện có, chủ quán chốt 05.11 KH-MUA-1c) | dùng lại bảng PIN đã chốt — một bảng cho mọi chỗ |
| Nền: màn Ví | ảnh App: màn "Đã nạp" (Theo dõi đơn) — nơi App thấy nạp xong; Ví mở lại nếu khách thoát giữa chừng (C2) | phiếu C1 / C2 |

## Ảnh so (máy làm việc, Chromium, 390×844; 360 / 430 cùng tên đổi số)
- `so_anh/cap_<d_…>.png` = [thiết kế (thu về 390×844) | App | App tô ĐỎ chỗ lệch > 40/255]. Ảnh App đơn lẻ: `so_anh/<màn>_<360|390|430>.png`.
- Lệch chung không phải do màn: (1) logo hiện chữ thay hình — POS giả của bài thử trả rỗng cho tệp tĩnh (/anh/logo.webp), App thật có logo;
  (2) ô nhập trống thay số / chấm mẫu — (b); (3) nút chính mờ khi ô trống (khoá tới khi gõ — giống mọi nút của App);
  (4) thanh Face ID / "Lưu mật khẩu" của iPhone không vẽ; (5) bảng PIN sau nạp: nền là màn "Đã nạp" (thiết kế vẽ nền Ví) — màn "Đã nạp" trong bài thiếu
  CSS vi_tien.css (bài chỉ nạp CSS của main.jsx), App thật có; (6) "Xác nhận" thay "Tiếp" — bảng PIN chung đã chốt.
