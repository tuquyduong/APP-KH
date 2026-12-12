# KH-CHAN-TRANG-3 — đối chiếu demo / mẫu chủ quán chọn

Demo `thiet_ke/app_kh_demo.html` không có chân trang web (chân trang là KH-PHAP-LY-1, luật TMĐT). Chuẩn so của việc này là **ảnh mẫu chủ quán chọn 12.12 08:30**
(`/home/claude/nguon/dien_thoai_B3*.png`, `may_tinh_bang_B3*.png`, chụp từ App thật + CSS / DOM tạm `demo_chan_trang_chup.js` biến thể B3), rồi **đổi phạm vi 08:41**
(chân trang đầy đủ chỉ ≥ 1024 px; điện thoại một dòng gọn; Tài khoản kiểu Highlands). Màu chỉ lấy từ demo (K9 xanh): `#F8D789`, `rgba(255,255,255,.14/.28/.82/.6/.75)`,
biến `--navy`, `--muted`, `--pink-deep`, `--white`, `--ink`, `--line`.

Công cụ chụp + so (nháp, không vào kho): `/tmp/kct3_nhap/chup2.js` (POS giả `viec/KH-THU-TONG-1/pos_gia.js`, dữ liệu như ảnh mẫu, deviceScaleFactor 2).

## 1. Chân trang kiểu B — so điểm ảnh với mẫu (cùng cỡ, cùng dữ liệu)
Mẫu chụp ở 390 / 820; sau 08:41 khối này chỉ hiện ≥ 1024 px, nên để so đúng điểm ảnh, ảnh `doi_chieu_*` chụp ở 390 / 820 với MỘT thẻ style ép hiện khối B3 (bỏ luật ẩn < 1024) —
CSS khối là CSS thật của App. Lệch = điểm có tổng sai khác RGB > 40.

| Cặp ảnh (so_anh/) | Cỡ ảnh | Điểm lệch | Ảnh tô chỗ lệch | Ghi chú |
|---|---|---|---|---|
| `doi_chieu_390_B3.png` ↔ `mau_390_B3.png` | 780×710 = 780×710 | 292 (0,05 %) | `doi_chieu_390_B3_lech.png` | khử răng cưa vài nét chữ ("Kinh", "ầ") — không lệch bố cục / màu |
| `doi_chieu_390_B3_mo.png` ↔ `mau_390_B3_mo.png` | 780×936 = 780×936 | 292 (0,04 %) | `doi_chieu_390_B3_mo_lech.png` | như trên |
| `doi_chieu_820_B3.png` ↔ `mau_820_B3.png` | 1440×642 = 1440×642 | 614 (0,07 %) | `doi_chieu_820_B3_lech.png` | như trên |
| `doi_chieu_820_B3_mo.png` ↔ `mau_820_B3_mo.png` | 1440×868 = 1440×868 | 614 (0,05 %) | `doi_chieu_820_B3_mo_lech.png` | như trên |

Vòng 1 lệch 3 959 điểm ở 390-mở: chữ số / email Liên hệ trắng `#fff` thay vì `rgba(255,255,255,.82)` (luật `.ctw a{color:inherit}` thắng `.pl-d`) → sửa `.ctw .ct-lh{color:rgba(255,255,255,.82)}`;
vòng 1 tên hộ cao hơn 2 px → `.ctw-gap.luon .pl-ten{margin:0}` như mẫu.

## 2. Bảng khối — Trang chủ ≥ 1024 px (`1024_chantrang_B3*.png`, `1280_chantrang_B3*.png`)
| Khối trong mẫu | Đã làm | Khác gì / lý do |
|---|---|---|
| Hàng trên: logo 30 px, TỨ QUÝ ĐƯỜNG + khẩu hiệu một dòng, nút Zalo nhỏ | như mẫu | đệm ngang 32 px ở màn rộng (giữ luật màn rộng cũ) |
| Hộ kinh doanh: tên đậm; Địa chỉ; Đăng ký kinh doanh số … · cấp ngày … tại …; Chủ hộ; nhãn vàng đậm; không tiêu đề | như mẫu | MST chỉ khi khác số ĐKKD (so sau khi bỏ dấu cách / gạch); POS trống → bỏ phần đó (a) |
| 3 nút tròn Liên hệ · Chính sách · Hỗ trợ khách hàng, mở xuống nguyên chiều ngang, nút mở nền sáng | như mẫu; mỗi lúc một nhóm (phiếu) | — |
| Liên hệ: biểu tượng + giá trị; giờ mở cửa; Chỉ đường › | như mẫu | nhãn "Điện thoại: …" thành aria-label (máy đọc màn hình) |
| Hàng dưới: © 2026 Hộ kinh doanh … | như mẫu | nhãn Bộ Công Thương hiện khi dán link (chưa duyệt → ẩn) (a) |
| (cũ) 4 cột | bỏ | quyết định 08:41: màn rộng dùng kiểu B |

## 3. Bảng khối — Trang chủ < 1024 px (`360/390/430/820_trangchu_cuoi.png`)
| Khối | Đã làm | Khác gì / lý do |
|---|---|---|
| Chân trang to (mẫu B3) | KHÔNG hiện | quyết định 08:41 |
| Dòng nhỏ cuối trang | "© 2026 <tên hộ> · Thông tin quán ›", chữ nhỏ nhạt như dòng ghi chú demo (`--muted`), "Thông tin quán ›" màu `--pink-deep` gạch chân, là nút | chạm → `/ve-tu-quy-duong`; POS chưa có tên → chỉ "Thông tin quán ›" (a) |

## 4. Bảng khối — Tài khoản (`360/390/430/820/1024/1280_taikhoan.png`)
| Khối | Đã làm | Khác gì / lý do |
|---|---|---|
| (cũ) dòng Hỗ trợ + dòng "Về Tứ Quý Đường & chính sách" (huy hiệu men + dòng phụ) | gom vào 2 nhóm mới, bỏ dòng cũ (không trùng) | quyết định 08:41 |
| Nhóm "HỖ TRỢ" (tiêu đề `.acc-g` của demo) | thẻ trắng bo 12 px, bóng như thẻ demo; Về Tứ Quý Đường · Hỗ trợ khách hàng · Liên hệ <số> | Hỗ trợ khách hàng chỉ khi quán khai cách liên hệ (như dòng cũ, KH-HD-43); Liên hệ chỉ khi có số (a) |
| Nhóm "CHÍNH SÁCH" | Chính sách bảo vệ dữ liệu cá nhân (+ Điều kiện giao dịch chung khi bật `BAT_DIEU_KIEN`) | Điều kiện GD chung đang tắt tới lần gộp cuối (KH-DKGD) (a) |

## 5. Bảng khối — Tài khoản khi CHƯA đăng nhập (chủ quán 09:20; `390/820/1280_taikhoan_chua_dang_nhap.png`)
| Khối | Đã làm | Khác gì / lý do |
|---|---|---|
| (cũ) bấm tab Tài khoản → màn Đăng nhập | màn Tài khoản rút gọn | quyết định 09:20 |
| Tên màn "Tài khoản" | như màn đã đăng nhập (`tk.tieuDe`), không nút Mã thành viên | mã thành viên là của riêng khách |
| Thẻ mời | thẻ mời có sẵn của App (`TheMoi`, dáng thẻ vàng hội viên của demo — như thẻ mời ở Ưu đãi): "Thành viên Tứ Quý Đường" · dòng mời · nút "Đăng nhập / Đăng ký" | màn rộng: thẻ đứng cột trái như thẻ tên khách |
| Nhóm Hỗ trợ · Chính sách | đúng như khách đã đăng nhập | — |
| Thẻ tên, ví / điểm / voucher, Của tôi, Sức khỏe, Cài đặt, Đăng xuất | KHÔNG có | của riêng khách |

Mọi thứ mới có khoá + `data-nd`, sửa được ở /admin: `tk.moi.t`, `tk.moi.p`, `tk.moi.nut`, `tk.moi.anh` (nhóm Tài khoản), `ct.hkd.diaChi`, `ct.hkd.dk`, `ct.hkd.mst`, `ct.hkd.cap`, `ct.hkd.capNgay`, `ct.hkd.capNoi`, `ct.hkd.chuHo`, `ct.gon.mo`
(nhóm Chân trang → Trang chủ), `tk.ho.t`, `tk.ho.ve`, `tk.ho.lienHe`, `tk.cs.t`, `tk.cs.dkgd`, `tk.cs.riengTu` (+ `tk.hoTro` đổi chữ "Hỗ trợ khách hàng") (nhóm Tài khoản).
Giá trị POS gắn `data-nd-khoa` (`ct.pos`; số ở Tài khoản `ht.pos` như màn Hỗ trợ).
