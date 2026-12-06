# KH-THU-TONG-1 — Chạy thử TOÀN BỘ App như khách thật (POS giả) + /admin, lập danh sách lỗi trước khai trương — CHỈ KIỂM, KHÔNG SỬA

<!-- Chat App KH soạn 06.12.2026 21:50. **Opus**, việc kiểm (không đổi `src/`), KHÔNG chờ duyệt kế hoạch (chủ quán 05.12: chat duyệt thay).
     Nguồn: chủ quán 03.12 "muốn chạy giả lập thử kỹ toàn bộ chức năng (gồm /admin) khi App hoàn thành"; khai trương T4 09.12.
     Đọc CLAUDE.md (§5 giao diện, §8 dữ liệu máy, §11 /admin), `thiet_ke/HOP_DONG_API_KH.md` (v39), `src/duongDan.js` (mọi tuyến), `thiet_ke/QUYET_DINH_APPKH.md`,
     các bài thử Chromium có sẵn (`cong_cu/thu_*.js` — dùng lại cách dựng POS giả, KHÔNG viết lại từ đầu). -->

## Vì sao
Mỗi việc đã có bài thử riêng, nhưng chưa ai đi một vòng TRỌN như khách thật qua mọi màn nối nhau. Trước khai trương cần một danh sách lỗi đầy đủ để chat chia việc sửa.

## Làm gì
1. **POS giả một chỗ** (`viec/KH-THU-TONG-1/pos_gia.js` — dùng lại khuôn của bài cũ): trả đúng hợp đồng v39 cho mọi cửa App gọi; có công tắc tình huống (quán đóng, hết hàng,
   POS lỗi 500, mạng chậm 3 s, 401 hết phiên, 404 cửa tắt).
2. **Đi các luồng** ở 390 px (thêm 360 / 430 / 1280 cho luồng 1–3), mỗi bước chụp ảnh + ghi lỗi console:
   1. Khách vãng lai: mở App → Trang chủ → Menu → lọc nhóm / nhu cầu / tìm → Trang món (topping, ghi chú, video) → giỏ → bị mời đăng nhập đúng lúc.
   2. Đăng ký mới (SĐT → mã → thông tin, ô đồng ý chính sách nếu có) → đăng nhập lại bằng mật khẩu → quên / đổi mật khẩu → PIN.
   3. Đặt đơn nhận tại quán: trả ví (đủ / thiếu → QR phần còn lại), có Quà chào mừng, voucher, mã giảm → Theo dõi đơn → huỷ đơn chờ.
   4. Đặt giao Ahamove: địa chỉ gợi ý / gõ tay / lấy vị trí, báo phí, mã giảm phí → Theo dõi đơn.
   5. Nạp ví bằng QR, mua thẻ hội viên (nâng hạng), mua / tặng / nhập thẻ quà tặng, đổi điểm lấy voucher, giới thiệu bạn bè, nhận điểm bằng mã bill (`/tai?ma=`).
   6. Tiện ích: trắc nghiệm (≥ / < 80 %), Kế hoạch + nhắc việc + ghi âm, văn khấn, lịch âm; Đăng xuất → dữ liệu máy đúng luật §8; khách khác đăng nhập.
   7. /admin: đăng nhập tài khoản POS giả → bật Chế độ sửa → Đi tới màn (mọi màn) → sửa chữ / ảnh / ẩn khối → Lưu → Cập nhật toàn bộ → xem như khách → Quay lại bản cũ.
   8. Tình huống xấu: quán đóng, món hết, POS 500, mạng chậm, hết phiên giữa thanh toán, bấm "Đặt" hai lần, tải lại trang giữa chừng, Back / Tiến trình duyệt.
3. **Bài thử để giữ lâu:** `cong_cu/thu_KHTONG1.js` chạy lại được luồng 1, 2, 3, 7 (Chromium; `KHONG_TRINH_DUYET=1` → phần tĩnh + "BỎ QUA") — bài khoá, phải XANH trên main hiện tại
   (chỗ đang lỗi thật thì ghi ca "BIẾT LỖI: <mã lỗi trong báo cáo>" in ra nhưng không tính hỏng, để chat sửa sau rồi bật lại).

## Kết quả nộp
- `viec/KH-THU-TONG-1/bao_cao_loi.md`: bảng mỗi lỗi một dòng — mã (T-01…), luồng / bước, mức (CHẶN khai trương · NÊN sửa · nhỏ), thấy gì / đúng ra phải gì, file + dòng nghi ngờ (đọc code thật),
  ảnh (`so_anh/<mã>.png`). Mức CHẶN = mất tiền / đơn sai / khách kẹt không đi tiếp / thấy dữ liệu người khác / vỡ giao diện.
- Cuối báo cáo: đề xuất nhóm việc sửa (mỗi nhóm ≤ 1 phiếu, gợi ý Sonnet / Opus, file đụng tới) để chat soạn phiếu.
- `trang_thai.md` báo cáo 7 mục như thường lệ.

## Nghiệm thu
- A1 Đủ 8 luồng, mỗi bước có ảnh hoặc ghi rõ vì sao bỏ (vd cần máy thật).
- A2 Mỗi lỗi có bước tái hiện + file / dòng đọc thật (Luật số 0).
- A3 `thu_KHTONG1.js` xanh (có và không trình duyệt), có trong `npm test`.
- A4 KHÔNG đổi gì trong `src/`, `public/`, `index.html` (bộ kiểm phạm vi chặn).

## Kiểm
- K1 `npm test`, `--day-du`, cổng `tinh` + `chay` (`KHONG_TRINH_DUYET=1`); `HEAD ĐÃ KIỂM`. Bài mới là bài khoá nên không cần đỏ trên gốc — ghi lý do ở `bang_chung_do.txt`.

## Phạm vi
- viec/KH-THU-TONG-1/**
- cong_cu/thu_KHTONG1.js

## Ngân sách
Bài thử ~400 dòng (dùng lại POS giả của bài cũ). Thời gian máy: ưu tiên phủ đủ luồng hơn là sâu một luồng.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa `src/**`, `public/**`, `index.html`, bài thử cũ, `thiet_ke/**`, `tu_chay/**`, `kiem_tra_truoc_khi_giao.js`. Thấy lỗi → GHI, không sửa (chat chia việc sửa).
- Không gọi POS thật / mạng ngoài. Chỉ push `git push -u origin viec/KH-THU-TONG-1`. Không đụng `main`, không merge, không tạo PR.
