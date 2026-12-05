# KH-GOOGLE-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KH-GOOGLE-1`; `git status --short` sạch.
- SHA: HEAD `d856b47` · FETCH_HEAD `d856b47` (bằng nhau, không kéo; kho nông `true`).
- `git log --oneline -3`:
  - `d856b47 PHIEU: KH-GOOGLE-1`
  - `1d7f211 TIEN-DO: mo lo 2 theo ban hen POS 04.12 - KH-GIAO-2, KH-VI-2b, KH-GT-1, KH-GOOGLE-1 (Sonnet), KH-QUA-1 (Opus, cho duyet ke hoach); chep thu POS vao thiet_ke/trao_doi; so v88`
  - `893f502 TIEN-DO: KH-VIDEO-1 (cho, Sonnet) nhung YouTube - chu quan chot 04.12; KH-ND-2 nhap o /admin; KH-GOOGLE-1 het cho POS (v29); KH-DOI-2 phieu ban 2; so v87`

## Câu hỏi
(chưa có)

## Bảng "chỗ vá → đột biến" (`viec/KH-GOOGLE-1/dot_bien_tay.js`, việc chỉ đổi `src/` nên không có `dot_bien.py`)
Đối chứng (không đột biến) XANH 70 đạt · 0 hỏng; cả 15 đột biến ĐỎ (9 bị bắt cả khi `KHONG_TRINH_DUYET=1`, 6 ở phần Chromium).
| Chỗ vá | Đột biến |
|---|---|
| `linkGoogleHopLe` kiểm tiền tố | `VS-MO-LINK-KHONG-KIEM` · `VS-MO-LINK-HOST-GIA` |
| mở link do POST trả (không lấy từ GET) | `VS-MO-LINK-LAY-TU-GET` |
| `cau_moi` nguyên văn | `VS-SUA-CAU-MOI` |
| 404 `KHONG_TIM_THAY` → ẩn, không báo lỗi | `VS-BAO-LOI-KHI-404` |
| cửa `POST /danh-gia/da-danh-gia` | `VS-DA-DANH-GIA-SAI-DUONG` |
| `cau_moi` là mục khoá nhóm A | `VS-CAU-MOI-KHONG-KHOA-POS` |
| thẻ theo công tắc `hien.tk.danhGia` | `BV-THE-KHONG-THEO-CONG-TAT` |
| `/kiemkhop` gọi thử `GET /danh-gia` | `BV-KIEMKHOP-KHONG-GOI-GET` |
| `moi` null → không vẽ | `VS-HIEN-KHI-MOI-NULL` |
| "Tôi đã đánh giá" → ẩn thẻ | `BV-DA-DANH-GIA-KHONG-AN-THE` |
| link sai → đóng tab trống | `VS-KHONG-DONG-TAB-KHI-LINK-SAI` |
| thẻ còn sau khi mở | `VS-THE-BIEN-MAT-SAU-KHI-MO` |
| nút mở lại được sau lần bấm đầu | `VS-KHOA-NUT-KHONG-MO-LAI` |
| lỗi → đóng tab trống | `BV-KHONG-DONG-TAB-KHI-LOI` |

## Phát hiện
- Cầu nối App iPhone (`thiet_ke/HOP_DONG_CAU_NOI_IOS.md` hàm 6 `moNgoai`) CHƯA có trong kho này (`grep -rn "moNgoai\|trongAppIphone" src` rỗng, không có `src/iphone.js`). Phiếu dặn "App iPhone: `moNgoai`; web: tab mới" → việc này chỉ làm đường web (tab mới), gói trong MỘT hàm `moTabNgoai` ở `src/components/TheDanhGia.jsx`; khi KH-IOS-WEB-1 gộp `src/iphone.js` thì thay thân hàm đó bằng `moNgoai(link)`.
- `GET /danh-gia` TẠO lời mời thật lần đầu (hợp đồng v29 dòng 66). Phiếu A3 + bài `thu_KHKHOP1` buộc `/kiemkhop` gọi thử cửa này → chủ quán mở `/kiemkhop` khi đã đăng nhập sẽ kích lời mời cho chính tài khoản đó (chỉ khi POS bật). Ghi để chủ quán biết; không đổi ở đây.
- Khoá nút trong Chế độ sửa (`NUT_KHOA_KHI_SUA`, `src/noiDung/quanTri.js`) ngoài Phạm vi → thẻ tự kiểm `dangCheDoSua()` thay vì thêm vào danh sách đó.
