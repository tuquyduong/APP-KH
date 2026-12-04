# KH-DOI-2 — đối chiếu ảnh thiết kế đã duyệt ↔ App

Chuẩn: bản thiết kế chủ quán duyệt cho KH-DOI-1 (`viec/KH-DOI-1/anh/*.webp`; Kho quà theo kiểu b `d2b_kho_quay.webp`) — demo patch39 không có màn đổi quà.
Ảnh App: `viec/KH-DOI-2/so_anh/d1…d5.png` (390 rộng, Chromium + POS giả dựng theo hợp đồng v31, `LUU_ANH_DIR` của `cong_cu/thu_KHDOI2.js`).
Ảnh tô chỗ lệch (đỏ = điểm ảnh lệch > 40, cắt cùng chiều cao): `so_anh/lech/` — d1 9,6 % · d3 0,6 % · d4 6,8 %.
Cỡ 360 / 430: các bài KH-DOI-1/2 kiểm không tràn ngang.
Lý do được khác: (a) dữ liệu POS chưa có / hợp đồng v31 khác · (b) chữ / số mẫu · (c) chưa có giỏ / đặt đơn · (d) màn rộng · (e) khẩu hiệu.

## d1 — Kho quà (so `d2b_kho_quay.webp`)
| Khối thiết kế | App | Khác gì, lý do |
|---|---|---|
| Đầu màn, nút lùi, khối điểm cam | có | — |
| Ô "Quà của tôi" + "2 chờ nhận" | "Quà đã đổi" + số chờ nhận đếm từ `GET /qua-da-doi` | tên do phiếu KH-DOI-2 đổi; số theo dữ liệu thử (b) |
| Dải nhắc "Phiếu … còn 2 ngày" | không có | (a) v31 bỏ trường `nhac` — phiếu KH-DOI-2 |
| Thẻ quà, chip "Quà tại quầy", nút Đổi ngay / Đổi tại quầy (viền) / mờ "Chưa đủ điểm" | có, thứ tự POS | thẻ "Hết lượt / Cần thêm / Tạm hết" không còn — (a) v31 chỉ có `du_diem`, `con` |
| Ghi chú cuối màn | chữ mới (không PIN) | (a) v31 không PIN |
Phần lệch đỏ còn lại là thẻ dời lên vì bỏ dải nhắc và bộ quà thử khác (b).

## d2 — Hộp xác nhận đổi (thay bảng PIN `d3_pin.webp`)
| Khối | App | Khác gì |
|---|---|---|
| Bảng `.sheet .panel` trượt lên, tiêu đề tên quà + số điểm | có — câu hỏi "Đổi 500 điểm lấy …?", "Bạn đang có …" | (a) v31 không PIN: bàn phím thay bằng nút "Đổi" + "Huỷ" (khuôn `checkout-btn` / `ghost-btn` của demo) |

## d3 — Đã đổi quà! (so `d4_xong_vc.webp`)
| Khối | App | Khác gì |
|---|---|---|
| Khối "Điểm còn lại" (số `diem_con` POS), huy hiệu vé, tiêu đề, câu, mã nét đứt, 2 nút | có | 0,6 % — số / mã mẫu (b) |

## d4 — Quà đã đổi (so `d6_qua_toi.webp`)
| Khối | App | Khác gì |
|---|---|---|
| Đầu màn "Quà đã đổi", dải hướng dẫn | có | tên mới theo phiếu |
| Danh sách phiếu + chip trạng thái | MỘT danh sách theo thứ tự POS, chip `trang_thai` v31 (Chờ nhận / Chưa dùng / Đã nhận / Đã dùng / Đã hoàn điểm), dòng "Mã …", hạn | (a) v31 trả một danh sách gồm cả voucher; phiếu bỏ QR → hiện mã chữ |

## d5 — Phiếu quà (thay `d5_phieu_qr.webp`)
| Khối | App | Khác gì |
|---|---|---|
| Tên quà, "Đổi … điểm · hạn nhận …", mã phiếu, lời dặn | có | KHÔNG QR — phiếu KH-DOI-2 A4 (quầy quét thẻ thành viên, không quét phiếu) |

Mọi chữ mới có khoá `dq.*` trong `src/noiDung/nd/doiQua.js` + `data-nd`; nhóm màn giữ nguyên tên nên tới được ở /admin (Đi tới màn → Chữ của màn này / Tìm chữ).
