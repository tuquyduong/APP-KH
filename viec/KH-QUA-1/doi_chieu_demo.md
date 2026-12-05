# KH-QUA-1 — đối chiếu demo ↔ App (CLAUDE.md §5)

Bản 3 (05.12): chụp lại cả 3 cỡ sau UI bản 3 (`the_qua_*`, `lech_the_qua_*` — bài thử 172·0 có Chromium, không tràn ngang 360 / 430).
Demo: `thiet_ke/app_kh_demo.html` (patch39) — màn `#wallet` (dòng 2326…), `#giftcard` (dòng 2468…). Ảnh App: `so_anh/` (390 / 360 / 430, dữ liệu POS giả của bài thử).
Lý do được khác demo: (a) dữ liệu POS chưa có / việc sau · (b) chữ, số mẫu của demo · (c) chưa có giỏ / đơn · (d) màn rộng · (e) khẩu hiệu B2.3.

## Ví (`/uudai/vi`, `#wallet`)
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| Hàng `menu-item acc-it` "Thẻ quà tặng / Tặng, nhận và dùng thẻ quà" trên đầu, huy hiệu `m-gift` 44 | Chép nguyên (lớp, chữ, huy hiệu, `margin-bottom:12px`) | Ẩn khi POS chưa bán thẻ quà (`GET /gift-card` 404 / rỗng) — (a) |
| Tiêu đề "Ví & Thẻ quà tặng" | Giữ tiêu đề Ví đã có (KH-NAP-1) | Không đổi trong việc này |
| — | Khối "Nhập mã thẻ quà" (ô + nút Nhận) dưới số dư | Demo đặt "Đổi vào Ví" ở màn #giftcard theo thẻ đã nhận; POS không có cửa "thẻ đã nhận" → nhập mã (phiếu mục 3) — (a). Kiểu ô / nút lấy từ style viết thẳng của demo (ô SĐT, nút mint "Đổi vào Ví nội bộ") |
| Dòng lịch sử ví | Thêm loại `gift_card` → "Nhận thẻ quà tặng" | — |

## Thẻ quà tặng (`/uudai/thequa`, `#giftcard`)
| Khối trong demo | Đã làm | Khác gì, lý do |
|---|---|---|
| Topbar "Thẻ quà tặng" + nút lui | Chép | — |
| `giftcard-hero` (huy hiệu quà, "Mua thẻ quà tặng điện tử", câu nhỏ) | Chép nguyên CSS + chữ (khoá `gc.t`, `gc.s` theo `data-cms` demo) | — |
| "Chọn mệnh giá" `denom-grid` 4 ô 100K/200K/500K/1M, ô 2 chọn sẵn | `denom-grid` từ `menh_gia[]` POS: biểu tượng quà (`Med gift` của demo) + tên POS + "Trả X" / "Trả X · nhận Y"; ô có `vao_tk > khach_tra` gắn nhãn `.pill` "Khuyến mãi" (bản 3); CHƯA chọn sẵn | Mệnh giá mẫu → dữ liệu POS (b); biểu tượng + nhãn Khuyến mãi theo phiếu bản 3 (ý chủ quán "UI đẹp", mẫu đợt B) — kiểu lấy từ `.pill` / huy hiệu demo, không màu mới; không chọn sẵn để khách không mua nhầm (phiếu) |
| Ô "Số điện thoại người nhận" | Bỏ | Tặng bằng link Chia sẻ (phiếu mục 2) — (a) |
| Nút "Mua & Tặng ngay" (hồng, bo 12) | Chép kiểu; bấm → Thanh toán thẻ quà (QR) | Chưa chọn mệnh giá → mờ, chữ "Chọn một mệnh giá" |
| "Thẻ tôi đã nhận" + `giftcard-received` + nút "Đổi vào Ví nội bộ" | "Thẻ đã mua" (chỉ khi đăng nhập) dùng khuôn `giftcard-received`, mỗi thẻ một hàng (bản 3): mệnh giá, mã (đủ khi `chua_nhap`, che `••••-••••-XXXX` khi khác), "Mua … · Hạn …", bên phải chip trạng thái ("Chưa nhập" xanh mint / "Đã nhập" / "Hết hạn" / "Đã huỷ" xám) + nút "Chia sẻ" khi chưa nhập; câu nhỏ "Mã dùng một lần — giữ kín như tiền mặt" dưới tiêu đề | POS chỉ có cửa thẻ ĐÃ MUA (`/gift-card/da-mua`) — (a); hàng / chip / câu theo phiếu bản 3 (UI chủ quán), màu chip lấy biến demo (`--mint-dark`, `--cream`, `--muted`); nhận thẻ qua ô nhập mã |

## Thanh toán thẻ quà (`/uudai/thequa/mua?menh=`, `#checkout`)
Demo không có màn riêng — dùng CHUNG khối Thanh toán nạp (KH-NAP-1, đã duyệt): thẻ tóm tắt (huy hiệu quà, tên POS, "Người nhận được Y", giá báo giá), dòng xanh,
một cách trả QR khoá, dòng khoá, bảng tiền. Không công tắc ví, không ô mã, không cách nhận, không điểm — (c) / phiếu mục 1.

## Nhận thẻ quà (`/nhanqua`, `#nhanqua`)
Demo không có màn này — (a): topbar + `giftcard-hero` (cùng khuôn #giftcard, chữ `gc.nq.*`) + khối Nhập mã (như ở Ví).

## Theo dõi đơn chỉ thẻ quà
Khuôn Theo dõi đơn chỉ nạp (KH-NAP-1): 2 bước "Chờ thanh toán" → "Thẻ quà sẵn sàng"; dòng món có huy hiệu quà; xong → nút "Xem thẻ đã mua".

## Mọi thứ mới sửa được ở /admin
Khoá mới (danh mục `src/noiDung/nd/viTien.js`): `tieuDe.thequa`, `tieuDe.thanhtoanqua`, `tieuDe.nhanqua`, `vt.theQua`, `vt.theQua.phu`, `vt.loai.gift_card`,
`gc.*` (màn thẻ quà, thẻ đã mua, chia sẻ, ô nhập mã, 4 câu lỗi, nhận thẻ quà, thanh toán `gc.tt.*`, theo dõi `gc.td.*`); công tắc `hien.vt.theQua`, `hien.vt.nhapQua`,
`hien.gc.mua`, `hien.gc.daMua`; mục khoá POS `gc.pos`, `gc.nhap.pos`, `gc.tt.pos`, `gc.td.pos`. Tới được ở /admin: nhóm màn gắn ở `src/noiDung/manNhom.js`
(`thequa`, `thanhtoanqua`, `nhanqua`; nhóm "Nhập mã thẻ quà" ở `vi`, nhóm đơn thẻ quà ở `theodoi`) → "Đi tới màn → Chữ của màn này" / "Tìm chữ".
Bài thử kiểm: mọi `data-nd` trên các màn mới có trong danh mục (ca §11, Chromium).

Khoá thêm ở bản 3 (cùng danh mục, cùng nhóm màn đã gắn): `gc.menh.km`, `gc.daMua.giuKin`, `gc.chip.chua_nhap|da_nhap|het_han|da_huy` (thay `gc.tt.<trạng thái>`), `gc.nhan.xongSoDu`, `gc.nhan.daNhanSo`,
`gc.loi.GIFT_DA_HUY`, `gc.loi.GIFT_KHONG_BAN`, `gc.loi.GIFT_KM_HET_LUOT`, `gc.loi.GIFT_TRA_TIEN_THAT` — ca §11 (mọi `data-nd` có trong danh mục) xanh; câu lỗi P5 kiểm thêm ĐÚNG khoá `data-nd=gc.loi.<MÃ>` không kèm `data-nd-khoa` (soát bản 3 vòng 1: trước đó gắn nhầm 🔒 `tt.thongBao`). Thêm `gc.nhan.xongKhongSo`.
