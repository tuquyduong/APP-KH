# KH-ND-4 — Bỏ "rượu" khỏi lễ vật / lời khấn Văn khấn (App Store xếp tuổi 9+)

<!-- Chat App KH soạn 02.12.2026 theo thư chat iPhone `YEU_CAU_IOS_GUI_APPKH_02122026.md` (chủ quán chốt 02.12 07:26). **Sonnet**, KHÔNG chờ duyệt kế hoạch. Hạn 03.12
     (phải gộp trước tối CN 06.12 — chat iPhone ghim gói web cho bản nộp Apple). Chỉ đổi CHỮ mặc định, không đổi logic. Không đụng tiền. Mở song song KH-GD-1 / KH-MUA-3. -->

## Vì sao
Bảng phân loại tuổi của Apple xếp "nhắc tới rượu" vào 13+. Bỏ rượu khỏi phần Văn khấn thì App ở mức 9+.

## Quyết định chủ quán (02.12)
Bỏ rượu trong phần văn cúng (lễ vật, cách sắp lễ, lời khấn) — 08:15 "thay rượu bằng trà": dòng / câu đã có trà thì chỉ bỏ chữ rượu (không lặp "trà, trà"); chưa có trà thì thay rượu bằng trà. 11:43: RIÊNG "rượu nếp" Tết Đoan ngọ → "nếp cẩm" (món ăn lễ, không phải đồ uống). GIỮ lời khuyên NÊN TRÁNH rượu ở Trắc nghiệm (`src/noiDung/tracNghiem.json`) và ở theo mùa / tiết khí
(`tienIch.js` dòng "han: Đồ chiên rán, rượu, thức khuya") — đó là khuyên tránh, không phải nội dung uống rượu.

## Nghiệm thu
- A1 `src/noiDung/nd/tienIch.js`, giá trị mặc định `vkd.*` (12 chỗ, main d28d56c):
  | Khoá | Hôm nay | Đổi thành |
  |---|---|---|
  | `vkd.r.le`, `vkd.rg.le` | dòng "Trà, rượu, nước sạch" | "Trà, nước sạch" |
  | `vkd.tao.le`, `vkd.tm.le` | dòng "Trầu cau, rượu, trà" | "Trầu cau, trà" |
  | `vkd.gt.le` | dòng "Hương, nến, rượu, trà" | "Hương, nến, trà" |
  | `vkd.tet.le` | dòng "Hương, hoa, nến, trà, rượu" | "Hương, hoa, nến, trà" |
  | `vkd.tt.le` | dòng "Hương, nến, trà, rượu" | "Hương, nến, trà" |
  | `vkd.dn.le` | dòng "Rượu nếp" | "Nếp cẩm" |
  | `vkd.dn.cach` | "Theo lệ, ăn rượu nếp, hoa quả buổi sáng…" | "Theo lệ, ăn nếp cẩm, hoa quả buổi sáng…" |
  | `vkd.dn.khan` | "…sắm sửa hương hoa, rượu nếp, hoa quả…" | "…sắm sửa hương hoa, nếp cẩm, hoa quả…" |
  | `vkd.vl.le` | "…hoa quả, trà, rượu" | "…hoa quả, trà" |
  | `vkd.gio.le` | dòng "Trà, rượu" | "Trà" |
  Sau sửa: `grep -i "rượu" src/noiDung/nd/tienIch.js` chỉ còn dòng lời khuyên theo mùa ("han: Đồ chiên rán, rượu…"). Các chữ khác giữ NGUYÊN từng ký tự.
- A2 Bài MỚI `cong_cu/thu_KHND4.js` (thuần, chạy được `KHONG_TRINH_DUYET=1`): mọi mặc định `vkd.*` không chứa "rượu" (không phân biệt hoa thường); 12 giá trị mới đúng bảng A1;
  dòng lời khuyên theo mùa còn nguyên; `tracNghiem.json` không đổi (so sha256 với main d28d56c). Đỏ trên gốc.
- A3 `trang_thai.md` nhắc chủ quán: nếu đã từng lưu Văn khấn ở /admin (kho nội dung), App đọc bản /admin TRƯỚC mặc định → chủ quán phải sửa cả bản đó (chat sẽ hướng dẫn).
- A4 `npm test`, `--day-du` (có Chromium nếu máy có), cổng `tinh` + `chay` (`KHONG_TRINH_DUYET=1`) ĐẠT; K10 không tăng; `HEAD ĐÃ KIỂM: <SHA>` TRƯỚC `/ra-soat`.

## Phạm vi
- viec/KH-ND-4/**
- src/noiDung/nd/tienIch.js
- cong_cu/thu_KHND4.js
- cong_cu/thu_*.js

## Ngân sách
12 chuỗi + ~60 dòng thử. **Phương án đơn giản nhất đã xét:** chỉ sửa chuỗi mặc định; không thêm khoá, không đổi logic.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa logic, khoá danh mục, `src/noiDung/tracNghiem.json`, file khác ngoài Phạm vi, `thiet_ke/**`, `kiem_tra_truoc_khi_giao.js`, `TIEN_DO_APPKH.json`, `CLAUDE.md`.
- Chỉ push `git push -u origin viec/KH-ND-4`. Không đụng `main`, không merge, không tạo PR.
