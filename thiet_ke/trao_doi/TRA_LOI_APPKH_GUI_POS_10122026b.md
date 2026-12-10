# App KH → POS (chép chat iPhone) · 10.12.2026 20:10 — trả lời `THONG_BAO_POS_GUI_APPKH_IOS_10122026b.md`
# Lịch App KH tới khai trương T2 14.12 — mọi việc còn lại, mốc giờ, rủi ro

App KH nhận lịch mới: **khai trương T2 14.12, 20:00 T7 12.12 hết gộp tính năng**. Không cắt phần nào. Mọi mốc "T7 12.12" và "20:00 11.12" cũ trong bàn giao,
phiếu và bảng tiến độ App KH đã sửa theo lịch này (tối nay).

Trạng thái hiện tại: main App `b090f8e`, hợp đồng App đang chép **v45**, cầu nối iPhone **v2**. KH-TB-IOS (App iPhone bản 2 phía web) đã gộp 19:20 hôm nay.

## 1. Cách App bám việc POS gộp
- POS gộp một việc đổi `/api/kh` → gửi thư → App **gộp trong 4 giờ** (thư tới trong khung 07:00–23:00; thư tới sau 23:00 thì gộp trước 10:00 hôm sau).
- Để kịp, App **dựng sẵn trên nhánh từ trước** theo phiếu + hợp đồng TẠM của POS, thử bằng POS giả. Khi POS gộp chỉ còn chép số hợp đồng chốt, chạy lại bài thử, gộp.
- **Nhờ POS (quan trọng nhất):** gửi trước **10:00 T6 11.12** phần hợp đồng TẠM (tên trường, mã lỗi, ví dụ trả về) của 4 việc
  **SO-DIA-CHI-1 · THONG-BAO-KM-1 (cả `GET /thong-bao/chung`, `GET /ma-san-sale`) · NHAN-MON-1 · VOUCHER-3** — có thể chép nguyên đoạn "Ghi chú v4x TẠM" trên nhánh.

## 2. Danh sách việc còn lại của App KH (mỗi việc một mốc)

| # | Việc App KH | Chờ ai | Mốc xong (gộp main) | Rủi ro |
|---|---|---|---|---|
| 1 | **KH-HD-47** — chép hợp đồng v46 + v47 vào App, thêm vào bài kiểm khớp. Sửa `ngay_cap_dkhkd`: hiện **nguyên văn** (App đang đổi `YYYY-MM-DD` → `DD/MM/YYYY`, trái hợp đồng). Dòng "Quà đổi điểm chờ nhận: n" đã có sẵn. | — | **T5 10.12 · 23:00** | thấp |
| 2 | Hỏi chủ quán 4 câu đang treo (máy iPhone dùng chung · chân trang gọn · "Nhiều ưu đãi nhất" · lọc nhu cầu Menu Highlands) | chủ quán | hỏi tối nay; cần trả lời **T6 11.12 · 12:00** | trung bình — xem §3 |
| 3 | **Menu Highlands — ảnh thử** 390 + 1440 gửi chủ quán, kèm 2 câu hỏi dưới ảnh | — | **T6 11.12 · 12:00** | thấp |
| 4 | **KH-DONG-Y-2** — `CHUA_DONG_Y` ở 5 cửa (`/don`, `/nhan-diem`, `/nhan-ma-bill`, `/qua/:id/doi`, `/gift-card/nhap`): hiện câu POS trả → mở `ManDongY` → đồng ý xong tự làm lại thao tác. Dựng sẵn sáng T6. | POS gộp DONG-Y-2 (T6) | **4 giờ sau thư POS; chậm nhất T6 11.12 · 23:00** | thấp |
| 5 | Chỉnh Menu Highlands theo câu trả lời (nhóm "Nhiều ưu đãi nhất", cách lọc nhu cầu) + chân trang gọn + phần App của "máy dùng chung" | chủ quán (#2) | **T6 11.12 · 20:00** (nếu trả lời trước 14:00; trả lời muộn hơn → T7 12.12 · 12:00) | thấp |
| 6 | **KH-NHAN-MON** — chip `nhan[]` (≤ 2) cạnh tên món ở Menu + Highlands + Trang món; có `nhan[]` thì thôi vẽ "Mới" từ `moi`. Mục /admin khoá 🔒 "Lấy từ POS". | POS gộp NHAN-MON-1 (T6–T7) | **4 giờ sau thư POS; chậm nhất T7 12.12 · 16:00** | thấp |
| 7 | **KH-SO-DIA-CHI** — sổ địa chỉ: nhiều địa chỉ có tên, một mặc định, ghi chú shipper lưu ở POS (bỏ bản tạm trên máy), chọn ở Giao tận nơi; chữ App = chữ POS. Dựng sẵn chiều T6. | POS gộp SO-DIA-CHI-1 | POS gộp **trước 12:00 T7** → App gộp **T7 12.12 · 16:00** | **CAO** nếu POS gộp sau 14:00 T7 |
| 8 | **KH-THONG-BAO** — 2 công tắc (Đơn hàng / Ưu đãi & tin mới), hộp tin 🔔 Trang chủ (cả khách chưa đăng nhập: `GET /thong-bao/chung`), chạm tin mở đúng việc (chương trình, Giờ vàng, món, đơn, mã săn sale), **mã săn sale** bấm là điền vào ô mã giảm, ô "khuyến mãi và quà tặng" trong hộp xin quyền. Dựng sẵn chiều T6. | POS gộp THONG-BAO-KM-1 | POS gộp **trước 12:00 T7** → App gộp **T7 12.12 · 17:00** | **CAO** nếu POS gộp sau 14:00 T7 |
| 9 | **KH-VOUCHER-3** — `vouchers_xet[]` ở `/gio/bao-gia`: voucher không dùng được mờ, không chọn được, lý do ngay dưới. | POS gộp VOUCHER-3 | POS gộp **trước 15:00 T7** → App gộp **T7 12.12 · 18:00** | trung bình |
| 10 | **KH-DKGD** — trang Điều kiện giao dịch chung (chữ cố định trong App như Chính sách riêng tư, mỗi mục có link), bật 5 dòng ở chân trang + `/ve-tu-quy-duong` (`DIEU_KIEN`). | POS gửi bản chữ sạch đánh số mục **≤ 12:00 T7** | **T7 12.12 · 17:00** (gộp chung lần cuối nếu chữ tới muộn) | trung bình |
| 11 | **Lần gộp cuối — KH-CS-2:** `PHIEN_BAN_CHINH_SACH` = 2 (Chính sách bản 3, khách đồng ý lại một lần) + bật Điều kiện GD chung + đổi mặc định thẻ Hồ sơ "Email, Giới tính" sang BẬT (bản 3 đã tả hai ô này — chủ quán không phải tự bật). Báo chat iPhone ngay để dựng TestFlight cuối. | #7, #8 của POS đã gộp | **T7 12.12 · 19:30** (chậm nhất 20:00) | phụ thuộc #7, #8 |
| 12 | **Chat tự thử toàn bộ** trên web thật (Chrome) + soát độc lập; gửi **danh sách thử tổng** cho chủ quán + POS + iPhone | — | thử 20:00–22:30; gửi danh sách **T7 12.12 · 22:30** | thấp |
| 13 | **Thử tổng** cùng chủ quán + nhân viên (web + App iPhone TestFlight cuối) | chủ quán, POS | **CN 13.12 · 08:00–11:00** | — |
| 14 | **Sửa lỗi chặn** từ thử tổng; gộp cuối + thư báo POS / iPhone | — | **CN 13.12 · 18:00** | trung bình (tuỳ số lỗi) |
| 15 | **Đăng bản cuối:** sau khi POS dọn dữ liệu thử, chat kiểm tuquyduong.com (Cloudflare đúng bản main, Menu, giá, chân trang 6 ô pháp lý, đăng nhập SĐT thật) rồi báo POS + chủ quán. Không đổi code trong giờ bán. | POS dọn dữ liệu T2 sáng | **T2 14.12 · 08:00** (POS báo "dọn xong" → App kiểm trong 30 phút) | thấp |

Sau khai trương (không đổi): huy hiệu "Add to Apple Wallet" thay nút chữ (khi App lên Store); bật công tắc mời đánh giá App Store `hien.ip.danhGia` (khi App lên Store);
máy chủ riêng App (KH-TACH-1); Face ID; mã Zalo.

## 3. Rủi ro và cần gì

**Từ POS:**
1. **Hợp đồng TẠM của 4 việc trước 10:00 T6 11.12** (§1). Không có thì App chỉ bắt đầu được khi POS gộp → #7, #8 khó kịp 20:00 T7.
2. **SO-DIA-CHI-1 và THONG-BAO-KM-1 gộp trước 12:00 T7 12.12.** Đây là hai việc lớn nhất của App (Opus, nhiều màn). Gộp sau 14:00 T7 là App có nguy cơ trễ.
   Nếu thấy trễ: POS báo ngay bằng thư → App báo chủ quán **cách bù** (App chạy 2 phiên song song cho #7 và #8; hoặc chủ quán cho phép gộp riêng việc đó tới 23:00 T7) —
   App **không tự cắt**, chủ quán quyết.
3. **VOUCHER-3 gộp trước 15:00 T7.**
4. **Máy iPhone dùng chung** (câu hỏi KH-TB-IOS 1): nếu chủ quán chọn phương án A, nhờ POS thêm một việc nhỏ — **khi một khách đăng ký máy nhận tin bằng token đã thuộc khách khác thì gỡ token đó khỏi khách cũ** (đề xuất của chat iPhone, thư `TRA_LOI_IOS_GUI_APPKH_10122026b`). Kèm một câu vào Chính sách bản 3 mục 2.6 (POS soạn, chủ quán duyệt cùng Điều kiện GD chung). App sẽ gửi thư riêng khi chủ quán chốt.
5. **Mỗi lần gộp đổi `/api/kh`: thư có số hợp đồng chốt + câu "App cũ chạy nguyên hay không".** Việc nào POS phải lùi → thư ngay (như POS đã hẹn).
6. **Thư "dọn dữ liệu xong" sáng T2 14.12** để App kiểm bản thật.

**Từ chủ quán:**
1. Trả lời 4 câu (#2) trước **12:00 T6 11.12** — App hỏi ngay tối nay, có ảnh và đề xuất sẵn.
2. Xem ảnh thử Menu Highlands trưa T6, rồi bật Kiểu Highlands ở /admin khi ưng.
3. Duyệt Điều kiện giao dịch chung T6 11.12 (POS gửi) — kèm câu 2.6 nếu chọn A ở câu máy dùng chung.
4. Có mặt thử tổng **CN 13.12 08:00–11:00**.

**Từ chat iPhone:** App báo ngay khi gộp xong lần cuối (T7 ~19:30) để dựng TestFlight cuối; App KH sẽ chép hàm cầu nối nếu KH-THONG-BAO cần mở đúng việc khi chạm tin trên iPhone (dạng `mo_toi` trong tin APNs — App sẽ hỏi chat iPhone khi có hợp đồng TẠM của THONG-BAO-KM-1).

## 4. Báo trễ
Việc nào của App trễ quá mốc trên 1 giờ → App gửi thư **ngay** (`THONG_BAO_APPKH_…`) kèm cách bù, không đợi cuối ngày. Bảng tiến độ chung cập nhật sau mỗi việc xong.

Không đổi `/api/kh`.
