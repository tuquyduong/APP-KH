# KH-NHU-CAU-2 — kế hoạch (Sonnet, việc thường: không chờ duyệt)

## Phương án
| Phần | A (chọn) | B | Lý do |
|---|---|---|---|
| Nguồn nhu cầu | MỘT hàm thuần `menuLoc.layNhuCauDs(dl)` → `[{ ma, ten, anh, bieuTuong }]`; Trang chủ + Menu ghi vào kho nhỏ (`monPos.dungNhuCauTuMenu`), thẻ món / Trang món đọc `dungNhuCauDs(mon)`; Trang món còn nhận `mon.nhuCauDs` từ `monChoTrang` (mở thẳng /mon/… không qua Trang chủ) | truyền danh sách qua props từng màn / thêm vào `NguCanhGia` (phải sửa `App.jsx`, `heThong.js` — ngoài Phạm vi; `TracNghiemKetQua.jsx` cũng ngoài Phạm vi nên không nhận được props) | A ~60 dòng, 0 file ngoài Phạm vi |
| Ô nhu cầu | ảnh POS → `<img>` tròn 64px; không ảnh / ảnh lỗi → `Ico` trong vòng tròn 64px | luôn ảnh | đúng quyết định 2 của phiếu |
| 3 biểu tượng mới | vẽ thẳng trong `ICO_NHUNG` (BieuTuong.jsx), `Ico` tự dùng khi tên có trong đó | thêm `<symbol>` vào `index.html` | `index.html` thuộc mục Cấm |
| Nhãn "Mới" | `.prod-tag.moi` (lớp nhãn -% của demo) đặt bên phải ảnh; Trang món `.tag.moi` | nhãn `.pill` trong `prod-tags` | A không đổi chiều cao thẻ (K: thẻ cùng hàng vẫn bằng nhau) |
| Hết hàng | `.prod-card.het{opacity}` + `.detail-hero.het`; bỏ `boNhomHetHang`; chữ "Đã bán hết" ở 3 khoá | mờ riêng ảnh | phiếu: CẢ THẺ mờ |
| /admin | `home.need` → `khoa(...)` pos; thêm `mon.moi` ở nhóm "Khung chung" (tới được ở mọi màn qua NHOM_MOI_MAN) | — | CLAUDE.md §11 |

## Ca thử ↔ nghiệm thu
A1 (7 mục POS, thứ tự, ảnh, icon tea, icon lạ, lọc Menu) · A2 (nhãn tên mới, mã lạ bỏ, mở thẳng /mon) · A3 ([] ẩn, vắng → 6 cũ) · A4 (moi true / false / "true", 360-390-430-1280, thẻ cùng hàng cao bằng nhau, Trang món) ·
A5 (home.need khoá, mon.moi sửa được + tới được, kiemDanhMuc) · A6 (canTuPos) · A7 (nhóm toàn hết hiện, thẻ mờ + "Đã bán hết", nút / giỏ) — tất cả ở `cong_cu/thu_KHNHUCAU2.js`.
Đường song song (K4): `grep` toàn `src/` các chỗ đọc `nhu_cau`, `home.need`, "Hết hàng" → xem `trang_thai.md`.
K5 (không chặn oan): POS cũ (vắng `nhu_cau_ds`) chạy 6 cũ; `moi` thiếu = không nhãn; món `con_hang` null vẫn rõ nét; thẻ hết vẫn bấm được.
