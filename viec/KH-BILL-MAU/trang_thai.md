# KH-BILL-MAU — trạng thái
- Ảnh `public/anh/bill-mau.webp` (46 KB, 660×960) từ ảnh chủ quán gửi 18.12 14:23 (bản có khung đỏ). Mã nhận điểm THẬT in trên bill đã thay bằng mã mẫu
  4821 7730 cùng phông, cùng chỗ; tên tài khoản nhân viên trên bill đổi thành "Quầy" — kiểm bằng mắt (A3). Bill là "Khách lẻ", không SĐT; QR chỉ là trang /tai.
  (Không chép giá trị thật vào giấy tờ của việc — bài học soát vòng 1.)
- /nhapma: khối "Mã nằm ở đâu?" + ảnh dưới nút Nhận điểm; chỉ ở màn nhập, không ở thẻ kết quả.
- Khoá mới (sửa được ở /admin, nhóm "Nhập mã hoá đơn"): `nmb.anhBill` (ảnh), `nmb.anhBill.t`, `nmb.anhBill.p`, `hien.nmb.anhBill`.
  Mục mới tới được ở /admin: Đi tới màn → "Nhập mã hoá đơn" → Chữ của màn này / Tìm chữ (manNhom tuyến nhapma đã gắn nhóm từ KH-NHAP-MA).
- Chromium (máy làm việc): thu_KHBILLMAU — ảnh tải, tỉ lệ đúng, không tràn ở 360 / 390 / 430; sau khi nhận mã không có ảnh; "Nhập mã khác" có lại.

## Soát độc lập vòng 1 (agent riêng, 18.12) — KHÔNG ĐẠT (tóm ý)
LỖI: (1) giấy trạng thái chép nguyên mã thật của bill (commit chưa đẩy); (2) thiếu dòng cổng / --day-du trong trang_thai.
NGHI: data-nd của công tắc gắn lên thẻ → 3 bút ✎ chồng nhau; ảnh lộ tên tài khoản POS; ca K9 riêng thừa và yếu; regex dựa vào thụt dòng; object-fit thừa.
NGHIỆM THU 5/5 (A3 phần ghi chép, A5 chưa ghi). Soát tự chạy: cổng ĐẠT, --day-du 183/0, nhapma 40/0, nhapma2 48/0 Chromium.
## Sửa sau soát vòng 1
- (1) Viết lại commit (nhánh chưa đẩy) — mã thật không còn trong lịch sử nhánh; (2) dòng Cổng dưới đây.
- Bỏ data-nd của công tắc trên thẻ (ca A1 mới); tên NV trên ảnh → "Quầy"; bỏ ca K9 riêng (K9 chung đã giữ); regex không dựa thụt dòng; bỏ object-fit.
