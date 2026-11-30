# KH-TOPPING-1 — đối chiếu demo / ảnh đề xuất ↔ app

Ảnh: `so_anh/truoc/` (bản gốc 8c43c49) · `so_anh/sau/` (nhánh) — chụp bằng Chromium có sẵn, 360 · 390 · 430 × 844, cùng POS giả của `cong_cu/thu_KHTOPPING1.js`
(`LUU_ANH_DIR=… node cong_cu/thu_KHTOPPING1.js`). Ảnh tô chỗ lệch trước ↔ sau (điểm khác tô đỏ trên nền xám của ảnh sau): `so_anh/lech/` —
menu-anh 360/390/430 (~10%: chỉ ô ảnh POS của món có ảnh; món ảnh 404 giữ biểu tượng, không lệch) · gio-het-topping_390 (~16%: ảnh POS + dòng topping đẩy khối dưới xuống) ·
thanh-toan-topping_390 (~11%: dòng topping). Trang món topping / ảnh và giỏ topping không có ảnh "trước" (gốc chưa có khối đó). Ảnh đề xuất chủ quán duyệt: `anh/de_mon_top.webp`, `anh/de_gio.webp`. Ảnh món của POS giả là hình vuông
nâu / vàng (SVG đục) — ảnh thật do quán tải lên POS.

## Trang món (`trang-mon-anh_*.png`, `trang-mon-topping_*.png` ↔ `anh/de_mon_top.webp`, demo dòng 1045–1075, 3448–3456)
| Khối demo / đề xuất | Đã làm | Khác gì · lý do |
|---|---|---|
| Ảnh lớn đầu trang | MỘT ảnh POS phủ kín `detail-hero` (cover), vòng `ring` + nhãn Giờ vàng / Hết hàng nằm trên | — (phiếu C6) |
| "Thêm topping" + dòng phụ + góc phải "N phần · +X" | `top-head` chép CSS demo | — |
| Lưới 3 cột thẻ topping, `+` góc, `×N`, `− giá +` | `tgrid` / `tcard` / `ck` / `tq` / `tstep` chép CSS demo | nút + mờ khi đủ `topping_toi_da_phan` (quyết định 29.11) — demo không giới hạn |
| Ảnh tròn trên thẻ topping | ảnh của món `nhom: "topping"` cùng tên (POS), không có → biểu tượng nhóm | (a) POS không có ảnh riêng cho topping không bán riêng |
| Thẻ hết "Hết hôm nay" mờ | `tcard dis` (opacity .45 của demo) | — (Câu 2a) |
| Hàng nút ghi chú nhanh trên ô ghi chú | `.pf-chips.gcn`; nút sáng = viền + chữ hồng trên nền `#FFF2F6` (như `.tcard.on`, theo ảnh đề xuất) | demo không có nút ghi chú nhanh — theo ảnh đề xuất (Câu 3a) |
| Cỡ ly, mức đường, nhiệt độ | không có | (a) POS chưa có (COMBO-1a / việc sau) |
| Nút "Thêm vào giỏ  71.000đ →" | giá hình dung (ly + topping theo hạng) × số ly | số trong ảnh đề xuất là số mẫu (b) |

## Giỏ hàng (`gio-topping_*.png`, `gio-het-topping_390.png` ↔ `anh/de_gio.webp`)
| Khối | Đã làm | Khác gì · lý do |
|---|---|---|
| Ảnh ô món | ảnh POS phủ `cart-thumb` | — |
| Dòng "+ Táo đỏ ×2 · Kỳ tử ×1", rồi "“Ít đá, Ít ngọt”" | đúng thứ tự đó (Câu 4a) | — |
| "Không topping" ở dòng không topping | không hiện | (b) chữ mẫu — phiếu C4 không đòi; ít chữ hơn |
| Giá gạch (giá thường) cạnh giá hạng | không | (a) giỏ chỉ hiện giá hình dung một số như hôm nay (KH-MUA-1) |
| Topping hết | dòng đỏ "Hết Táo đỏ" + nút "Bỏ topping này", nút Tiếp tục khoá | ảnh đề xuất không vẽ trạng thái này — theo phiếu C4 |

## Thanh toán (`thanh-toan-topping_390.png`)
| Khối | Đã làm | Khác gì · lý do |
|---|---|---|
| Bảng tiền | khi báo giá CÓ topping: từng ly "Tên ×N  thanh_tien" + dòng topping thụt vào "+ Táo đỏ ×2  10.000đ" (tiền POS), rồi Tiền hàng / Tổng | demo Thanh toán không liệt kê món — phiếu C5 đòi dòng topping dưới ly; báo giá KHÔNG có topping → Thanh toán y như cũ (màn không liên quan không đổi) |

## Menu (`menu-anh_*.png`)
| Khối | Đã làm | Khác gì · lý do |
|---|---|---|
| Ô món `prod-img` | ảnh POS phủ kín ô (ảnh vuông bị cắt trên / dưới — chủ quán làm ảnh theo vùng an toàn); không ảnh → biểu tượng nhóm như cũ; ảnh 404 → biểu tượng | — (phiếu C6) |
| Topping bán riêng | thẻ `MonO` như món thường, nhóm "Topping" | — (Câu 5b) |

## Theo dõi đơn / Chi tiết đơn
Chỉ khi POS không trả `hoa_don[]` (tờ hoá đơn dựng sẵn): dòng topping thụt vào dưới ly + tiền POS. Có `hoa_don[]` → vẽ nguyên tờ POS như hôm nay
(hợp đồng v20 chưa ghi dòng topping trong `hoa_don` — Phát hiện).

## Mọi thứ mới có khoá + `data-nd` (sửa được ở /admin)
Sửa được: `mon.top.t`, `mon.top.s`, `mon.top.tong`, `mon.top.gia`, `mon.top.het`, `gio.top`, `gio.top.het`, `gio.top.bo`, `gio.top.boLa`, `loi.TOPPING_KHONG_CHO_MON`,
`loi.TOPPING_SO_PHAN`, `loi.TOPPING_KHONG_BAN_RIENG`. Khoá POS: tên / giá topping, nút ghi chú nhanh → `menu.mon` ("POS › Sản phẩm (ảnh, topping, ghi chú nhanh)");
tiền topping ở Thanh toán / đơn → `gio.tien`. Không khối mới cần `hien.*` (khối topping / ghi chú nhanh tự ẩn khi POS không trả).
