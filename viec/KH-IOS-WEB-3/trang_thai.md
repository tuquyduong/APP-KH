# KH-IOS-WEB-3 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KH-IOS-WEB-3`; cây sạch; HEAD = FETCH_HEAD = `faea357` (không kéo gì).
- `git log --oneline -3`:
  - `faea357 PHIEU: KH-IOS-WEB-3`
  - `d28d56c TIEN-DO: mo KH-IOS-WEB-1 + KH-IOS-WEB-3 (Sonnet, chi tren nhanh; WEB-1 gop toi 06.12, WEB-3 sau khi nop Apple); them KH-IOS-WEB-2 + KH-TB-WEB (cho POS); hop dong cau noi iOS v1; K12/K12b; CLAUDE.md §8 chuyen du lieu bang tep; quyet dinh 01.12 App iPhone`
  - `ab97385 TIEN-DO: mo KH-GD-1 (Sonnet: the moi Trang chu, o khoa, the hoi vien o Menu, chu hang khac chim, nhap lai mat khau, co chu o nhap 16px); quyet dinh 01.12 giao dien; K9 DUYET_NGOAI_DEMO 13 mau chu_hang.css (chu quan duyet)`

## Khoá dữ liệu — chọn khoá nào vào `KHOA_CHUYEN` (đọc `src/luuMay.js` dòng 14–17 + nơi định nghĩa từng khoá)
| Khoá | Chuyển? | Lý do (code đã đọc) |
|---|---|---|
| `kh_kehoach` | CÓ | khách TỰ nhập: việc, thuốc, xe, người thân… (`src/kehoach.js:16`) |
| `kh_tracnghiem` | CÓ | khách tự làm, chỉ lưu trên máy (`src/tracNghiemLuu.js:4`) |
| `kh_dia_chi_giao` | CÓ | địa chỉ khách TỰ gõ lúc đặt, tối đa 3, không SĐT / mã báo phí (`src/giaoHang.js:50–52`) |
| `kh_tom_tat` | KHÔNG | bản chép từ POS (tên, hạng, ví, điểm) — nguồn là POS, nhập lại sẽ hiện số cũ (K3) |
| `kh_dung_vi` | KHÔNG | công tắc ví, không phải dữ liệu khách nhập |
| `kh_gio` | KHÔNG | giỏ hàng (phiếu cấm) |
| `kh_don_gui` | KHÔNG | đơn đang gửi (phiếu cấm) |
| `kh_gia_han` | KHÔNG | ngày gia hạn phiên (phiếu cấm) |
| `kh_token`, `kh_sdt_may`, `kh_chu` | KHÔNG | phiên / số điện thoại / dấu vết chủ — phiếu cấm |

## Câu hỏi
1. **Nhận diện App iPhone (B1).** Phiếu: nút "Lưu dữ liệu ra tệp" ẨN khi `trongAppIphone()`. Hàm đó cần chữ `Capacitor` (hợp đồng `thiet_ke/HOP_DONG_CAU_NOI_IOS.md` dòng 12),
   mà K12 (`kiem_tra_truoc_khi_giao.js:69–74`) chỉ cho chữ này ở `src/iphone.js` — chưa có trên nhánh này, và `kiem_tra_truoc_khi_giao.js` / `src/iphone.js` ngoài Phạm vi.
   → Máy KHÔNG viết chữ khung. `src/chuyenDuLieu.js` có MỘT hàm `trongAppIphone()` tạm trả `false` (một dòng, ghi chú); nút Lưu hiện trên App iPhone tới khi chat nối hàm này vào
   `iphone.js` lúc gộp WEB-1 + WEB-3 (đổi thân hàm thành `import { trongAppIphone } from './iphone.js'`). Chủ quán / chat xác nhận cách này.

2. **Không có tiêu đề nhóm riêng "Dữ liệu trên máy".** Bài cũ `thu_KHND3c.js` ca E1 đòi ĐÚNG ba nhóm (Của tôi / Sức khỏe / Cài đặt). Thêm nhóm thứ tư làm ca đó đỏ; phiếu cấm sửa bài cũ cho đổi màu
   → hai dòng "Lưu dữ liệu ra tệp" / "Nhập dữ liệu từ tệp" nằm trong nhóm **Cài đặt**, trước "Đăng xuất". Khoá `dl.nhom` chỉ còn là tiêu đề bảng báo lỗi. Nếu chủ quán muốn có tiêu đề nhóm → thêm `## Bài thử cũ sửa` (thu_KHND3c E1) vào phiếu.
3. **Kho git nông ở máy mây** (500 commit): `thu_KHND3e.js` B1 (so datDon.js với commit `PHIEU: KH-ND-3e`) đỏ vì thiếu lịch sử, KHÔNG liên quan việc này (không đụng datDon.js). Đã `git fetch --unshallow` (chỉ tải lịch sử) → xanh 43/0.

## Đột biến (`viec/KH-IOS-WEB-3/dot_bien.py` — 11 đột biến, TẤT CẢ ĐỀU BỊ BẮT; số "đạt·hỏng" ở `bang_chung_do.txt`)
| Chỗ vá | Đột biến |
|---|---|
| `KHOA_CHUYEN` chỉ 3 khoá khách nhập (`chuyenDuLieu.js`) | `VS-KHOA-PHIEN-VAO-TEP` (thêm `kh_token`) |
| tệp mang dấu vết, không số thô | `VS-SDT-THO-VAO-TEP` |
| kiểm dấu vết khi nhập | `BV-KIEM-DAU-VET` |
| chưa đăng nhập không nhập được (`!dv`) | `VS-NHAP-KHI-CHUA-DANG-NHAP` |
| chỉ nhận khoá trong `KHOA_CHUYEN` (`loc`) | `VS-GHI-KHOA-LA` |
| giới hạn 2 MB | `BV-GIOI-HAN-2-MB` |
| khoá chuyển nằm trong `KHOA_DU_LIEU` (Đăng xuất xoá) — `luuMay.js` | `BV-KHOA-CHUYEN-KHONG-BI-XOA-KHI-DANG-XUAT` |
| ẩn nút Lưu trong App iPhone | `BV-AN-NUT-LUU-TRONG-APP-IPHONE` |
| bảng xác nhận trước khi lưu | `BV-BANG-XAC-NHAN-LUU` |
| chỉ ghi sau khi khách bấm Đồng ý | `VS-GHI-TRUOC-KHI-DONG-Y` |
| tải lại App sau khi nhập | `BV-TAI-LAI-SAU-KHI-NHAP` |
