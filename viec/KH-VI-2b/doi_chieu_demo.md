# KH-VI-2b — đối chiếu demo

Demo `thiet_ke/app_kh_demo.html` KHÔNG có Quà chào mừng (đã ghi ở `viec/KH-VI-2/doi_chieu_demo.md`) → không có bản demo để so từng điểm ảnh. Các dòng mới chỉ dùng lớp / màu / phông ĐÃ CÓ
của demo (không CSS mới, K9 không đổi): `.summary-row` thường (dòng thông tin TRONG bảng tiền `.card.bang-tien`, bản 4), `.card.the-tong` + `.summary-row` (khối tổng của Theo dõi đơn), `.summary-row` (Chi tiết đơn).
Ảnh 390 × 844 ở `so_anh/`: `tt_qua_vi.png`, `tt_qua_vi_qr.png`, `don_qua_theodoi.png`, `don_qua_chitiet.png`.

## Thanh toán — `tt_qua_vi.png`, `tt_qua_vi_qr.png`
| Khối | Đã làm | Khác demo / lý do |
|---|---|---|
| Bảng tiền (tạm tính, giảm, tổng) | không đổi — số POS | như KH-MUA-1 |
| Dòng "Trong đó trả bằng Quà chào mừng X" | (phiếu bản 4) dòng THÔNG TIN `.summary-row` thường (không lớp `discount`, không dấu −; cỡ 13px thường — nhỏ hơn "Tổng cộng" 15px đậm) TRONG bảng tiền (`BangTien`, tham số `hienQua`), NGAY DƯỚI "Tổng cộng"; chỉ khi trả bằng tài khoản (`vi` / `vi_qr`) VÀ POS báo số > 0; Giỏ hàng không truyền → không vẽ | khối mới (phiếu KH-VI-2b, bản hẹn VI-QUA-2); lý do (a) dữ liệu mới của POS. Quà là MỘT PHẦN tiền trả bằng tài khoản, không phải khoản giảm (POS không trừ vào `tong`) → bản 3 (dấu −, trên Tổng cộng) đã bỏ. Không CSS mới |
| Nút "Trừ ví …" | không đổi — số POS (`tong`) | App không tự trừ / tính lại |

## Theo dõi đơn (xác nhận sau khi đặt) — `don_qua_theodoi.png`
| Khối | Đã làm | Khác demo / lý do |
|---|---|---|
| Dòng "Đã trả bằng Quà chào mừng X" | thẻ `.card.the-tong` + `.summary-row` dưới khối tổng; chỉ khi `GET /don/:ma` có `tra_qua_chao_mung` > 0 (kể cả đơn huỷ) | khối mới (phiếu); `vi_qr` vừa đặt POS trả 0 → ẩn, hiện khi lần hỏi lại có số |

## Chi tiết đơn — `don_qua_chitiet.png`
| Khối | Đã làm | Khác demo / lý do |
|---|---|---|
| Dòng "Đã trả bằng Quà chào mừng X" | `.summary-row` cuối thẻ đơn, dưới tổng / tờ hoá đơn POS; chỉ khi > 0 | khối mới (phiếu) |

Mọi chữ mới sửa được ở /admin (nhóm "Quà chào mừng ở đơn": `tt.qua.tra`, `vt.qua.daTra`, `hien.don.qua`; số tiền dùng khoá chỗ POS sẵn có `gio.tien` / `td.tien` / `dh.tien`);
tới được ở /admin: Đi tới màn → Thanh toán / Theo dõi đơn / Chi tiết đơn → "Chữ của màn này", hoặc ô Tìm chữ "Quà chào mừng".
