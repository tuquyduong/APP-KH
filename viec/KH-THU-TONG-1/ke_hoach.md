# KH-THU-TONG-1 — kế hoạch (việc kiểm, KHÔNG đổi `src/`)

## Phần 1 — POS giả một chỗ
- A (chọn): `viec/KH-THU-TONG-1/pos_gia.js` ~330 dòng — POS giả CÓ TRẠNG THÁI (khách, ví, điểm, voucher, đơn, báo phí, kho nội dung `/api/nd`), tự tính báo giá
  bằng một hàm cho cả `/gio/bao-gia` và `POST /don`, công tắc tình huống `tinh.{dong, hetHang, loi500, cham, hetPhien, tat404}`, `traTien()` giả tiền QR về.
  Khuôn dựng App (esbuild `src/main.jsx` + CSS gộp vào `index.html`, `ctx.route`) chép từ `cong_cu/thu_KHADMIN1.js`.
- B: dùng lại POS giả rời rạc của từng bài cũ (thu_KHMUA1b, thu_KHADMIN1…) — mỗi bài một khung, không có trạng thái xuyên luồng (đặt đơn → ví → lịch sử) → bỏ.
- Rủi ro: POS giả lệch hợp đồng → bài khoá Phần 1 so POS giả với khối máy đọc của `thiet_ke/HOP_DONG_API_KH.md` (mọi cửa có lời, lỗi có `code`) và mọi cửa `src/api.js` gọi.

## Phần 2 — đi 8 luồng
- Công cụ `viec/KH-THU-TONG-1/di_luong.js` (nháp giữ trong việc để chạy lại; ảnh ra `/tmp/may_thutong_anh`, không vào kho): mỗi bước ảnh + chữ màn + lỗi console.
  390 cho cả 8 luồng; 360 / 430 / 1280 cho luồng 1–3. Ảnh của từng lỗi chép (nén 128 màu) vào `so_anh/T-xx.png`.

## Phần 3 — bài khoá `cong_cu/thu_KHTONG1.js` (~250 dòng, dưới ngân sách 400)
- Luồng 1, 2, 3, 7 ở 390; ca "BIẾT LỖI: T-xx" cho lỗi thật (không tính hỏng). Phải chạy < 120 s (bộ kiểm cắt) — đo 50–75 s.

## Ánh xạ nghiệm thu → bằng chứng
| Mục | Bằng chứng |
|---|---|
| A1 đủ 8 luồng, mỗi bước có ảnh / lý do bỏ | `bao_cao_loi.md` § "Các luồng đã đi" (tên ảnh từng bước) |
| A2 mỗi lỗi có tái hiện + file / dòng | `bao_cao_loi.md` bảng lỗi |
| A3 `thu_KHTONG1.js` xanh có / không trình duyệt, trong `npm test` | `trang_thai.md` (kết quả chạy), `npm test` tự gom `cong_cu/thu_*.js` |
| A4 không đổi `src/`, `public/`, `index.html` | `git diff --stat <mốc>..HEAD` chỉ `viec/KH-THU-TONG-1/**` + `cong_cu/thu_KHTONG1.js` |

## Soát kế hoạch (tự soát theo 4 câu — việc kiểm, không chờ duyệt)
- Ngoài phạm vi? Không: chỉ hai mục của `## Phạm vi`.
- Ngắn hơn? Bài khoá dùng chung POS giả + khuôn dựng của `pos_gia.js` (không chép lần hai).
- Ca nghiệm thu thiếu bài thử? A1/A2 là báo cáo (không phải bài thử); A3/A4 có lệnh kiểm.
- Đường song song sót? Bấm "Đặt" hai lần, tải lại giữa chừng, hai máy (khách thấy bản nội dung mới), khách khác đăng nhập cùng máy — có trong luồng 3, 6, 7, 8.
