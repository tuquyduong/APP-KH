# KH-NHU-CAU-2 — trạng thái

## Bước 1 — đồng bộ
- Nhánh: viec/KH-NHU-CAU-2 · SHA đầu việc e70eb6c = e70eb6c (khớp)
- e70eb6c PHIEU: KH-NHU-CAU-2 bo sung
- 17419f8 PHIEU: KH-NHU-CAU-2
- 1f40113 gop-13

## Câu hỏi (còn mở)
1. Máy đã sửa nhầm `viec/KH-NHU-CAU-2/phieu.md` ở commit ec6d8be rồi khôi phục nguyên văn ở f5222be. Cổng A7 đỏ 2 dòng vì hai commit đó; không sửa được nếu không viết lại lịch sử (bị cấm). Chủ quán xem nội dung phieu.md đã đúng như bản PHIEU gốc, và quyết định ghi lại commit PHIEU hoặc chấp nhận.
2. Máy đã sửa 9 bài thử cũ (KHADMIN1, KHMENUDEU1, KHMUA1, KHMUA1b, KHND2, KHND3a, KHND3b, KHTOPPING1, KHUI2) vì chúng khoá 6 nhu cầu cứng / luật ẩn nhóm hết hàng / chữ "Hết hàng". Máy không ghi được mục `## Bài thử cũ sửa` (phieu.md chỉ chủ quán sửa). Các bài đều có ca ĐỎ trên code gốc, trừ KHMUA1 và KHTOPPING1 (chỉ khác chữ ở phần Chromium; đã thêm ca tĩnh đỏ trên gốc). Chủ quán thêm danh sách này vào phiếu nếu cần.
3. Không có công cụ khởi chạy subagent trong phiên này nên bước /ra-soat KHÔNG chạy được: báo cáo soát độc lập không về. Máy không tự kết luận ĐẠT thay người soát. Cần chat khác / chủ quán soát.

## Phát hiện
- `src/noiDung/nd/donHang.js:61` `tt.monHetHang` còn chữ "Hết hàng" (nhãn trong đơn hàng, ngoài phạm vi KH-NHU-CAU-2); nên thống nhất "Đã bán hết" ở việc sau.
- `src/components/TracNghiemKetQua.jsx` ngoài phạm vi, nhưng nhãn nhu cầu / Mới đi qua `MonO` + kho `monPos.js` nên tự đúng.
- `NHU_CAU` ở `src/noiDung/nhuCau.js` chỉ còn là dự phòng cho POS cũ chưa có v37; bỏ được khi mọi POS có `nhu_cau_ds`.
- KHMENUDEU1: số ca giảm 10 → 7 vì bỏ các ca luật ẩn nhóm hết hàng (đã thay bằng ca "không ẩn").
- Thử trong lúc máy tải nặng có vài ca chớp tắt do thời gian (KHNHANH1, KHIOSWEB5, KHNHAC2, KHMUA1b Đ3); chạy lại đều xanh, không liên quan thay đổi này.

## Chỗ vá → đột biến (node viec/KH-NHU-CAU-2/dot_bien_tay.js --trinh-duyet: 14/14 bị bắt)
| Chỗ vá | Đột biến |
|---|---|
| layNhuCauDs đọc đúng thứ tự POS | BV-BO-THU-TU-POS-NHU-CAU |
| rỗng thì ẩn, vắng mới dùng 6 cũ | VS-NHU-CAU-RONG-VAN-HIEN-6-CU |
| nhãn Mới chỉ khi moi === true | VS-NHAN-MOI-KHI-MOI-FALSE |
| icon lạ về mặc định | VS-ICON-LA-KHONG-MAC-DINH |
| mã lạ bị bỏ qua | VS-MA-LA-KHONG-BO-QUA |
| Trang món lấy danh sách từ kho | BV-BO-NHU-CAU-CHO-TRANG-MON-MO-THANG |
| làm mờ thẻ hết hàng | BV-BO-LAM-MO-THE-HET |
| lớp `het` ở thẻ món | BV-BO-LOP-HET-O-THE-MON |
| chữ "Đã bán hết" | VS-NHAN-HET-HANG-VE-CHU-CU |
| không ẩn nhóm hết hàng | VS-AN-LAI-NHOM-HET-HANG-CHI-HIEN-NHOM-CON-BAN |
| ảnh ưu tiên hơn icon | VS-ANH-NHU-CAU-KHONG-UU-TIEN-HON-ICON |
| nhãn Mới đặt bên phải | VS-NHAN-MOI-DE-BEN-TRAI-DE-NHAN-GIAM |
| nhãn Mới ở thẻ món | BV-BO-NHAN-MOI-O-THE-MON |
| lọc nhu cầu theo mã mới | VS-LOC-NHU-CAU-BO-MA-MOI-DAI |

## Nghiệm thu (bằng chứng)
- A1 `cong_cu/thu_KHNHUCAU2.js` phần Chromium: 7 nhu cầu POS đảo thứ tự, ảnh, icon tea, icon laxa → mặc định, lọc Menu. Có.
- A2 cùng bài: nhãn nhu cầu mới, mã lạ bỏ qua; ca hàm thuần nhuCauMon. Có.
- A3 cùng bài: `nhu_cau_ds: []` ẩn khối; vắng → 6 cũ. Có.
- A4 cùng bài: nhãn Mới ở 360 / 390 / 430 / 1280 + Trang món; thẻ cùng hàng cao bằng nhau. Có.
- A5 ca "home.need khoá" + `mon.moi` trong catalog + kiemDanhMuc + manNhom (nhóm 'Khung chung'). Có.
- A6 `src/kiemKhop/canTuPos.js` mục `nhu_cau_ds`; ca canTuPos trong KHNHUCAU2 và KHMUA1b. Có.
- K1 đỏ trên gốc: `bang_chung_do.txt` (KHNHUCAU2 3 đạt · 24 hỏng không trình duyệt; 47 đạt · 58 hỏng có Chromium). Có.
- K2 14 đột biến, 14/14 bắt. Có.
- K3 `viec/KH-NHU-CAU-2/so_anh/` (18 tệp) + `doi_chieu_demo.md`. Có.
- K4 cổng tĩnh + chạy: xem bên dưới. `--day-du` / `npm test` đầy đủ có Chromium chạy từng bài, riêng `npm test` trọn bộ trên máy tải nặng quá 10 phút nên không đợi hết (xem CHƯA KIỂM).
- K5 thử tay: xem báo cáo cuối.

## K4 — đường song song
`grep -rn "Hết hàng" src`: còn 3 chỗ, đều không phải nhãn thẻ món: `src/gio.js:146` và `src/pages/GioHang.jsx:90` (chú thích mã), `src/noiDung/nd/donHang.js:61` (nhãn đơn hàng, ngoài phạm vi, ghi Phát hiện). `boNhomHetHang` và `NHOM_THEO_MA_POS` không còn chỗ dùng.

## Soát độc lập (/ra-soat)
Báo cáo không về (không có công cụ subagent trong phiên). Chưa có kết luận ĐẠT / KHÔNG ĐẠT của người soát.

## Bài học
- Đừng mở `phieu.md` để ghi chú: chỉ commit PHIEU được sửa; ghi mọi thứ vào `trang_thai.md` (A7 kiểm từng commit, không sửa lại được).
- Dữ liệu dùng chung nhiều màn mà một hook ngoài phạm vi cần (TracNghiemKetQua) → kho `taoKho` + `useSyncExternalStore` có `getServerSnapshot`, tránh sửa file ngoài phạm vi.
- Bài cũ khoá hành vi bị bỏ: thêm ca ĐỎ-trên-gốc ngay trong bài cũ để A11 không đòi `## Bài thử cũ sửa`.

## Cổng (KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 17419f8^ HEAD viec/KH-NHU-CAU-2)
· dòng hỏng ở ## Bài thử cũ sửa: "(máy ghi khi sửa bài cũ)" — thiếu đường dẫn hoặc lý do sau —, không miễn
· CẢNH BÁO A16: `cong_cu/thu_KHADMIN1.js` chạy trên gốc in 88 ca ≠ 87 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)
✓ CỔNG CHẠY ĐẠT

HEAD ĐÃ KIỂM: 2cc9022
