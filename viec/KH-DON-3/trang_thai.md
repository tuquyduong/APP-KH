# KH-DON-3 — Dọn lỗi nhỏ sau HD-43 (chủ quán 08.12 14:14 "dọn lỗi luôn chiều nay", chat tự làm)
- A. `src/menuLuu.js`: bản menu lưu trên máy giữ cả `nhom_ds` / `o_co_dinh` (v43) → POS lỗi / mất mạng, Menu vẫn có ảnh nhóm + ô cố định. POS cũ không có → không ghi khoá đó.
- B. `src/noiDung/lienHe.js` `posThayMuc` + `src/components/CheDoSua.jsx` `mucHien`: ở /admin "Chữ của màn này" / "Tìm chữ", mục ht.dienThoai / ht.zalo / ht.email / ht.diaChi
  mà POS (/quan) đã có giá trị → 🔒 "Lấy từ POS" (chỉ đường của ht.pos), không cho sửa vô ích. POS trống → sửa như cũ.
- BỎ (có lý do): thẻ điểm Trang chủ dùng ảnh hạng — từ KH-THE-ANH-1 ảnh thẻ POS là thẻ hoàn chỉnh có chữ; làm nền thẻ điểm (đang có logo, tên hạng, số điểm) sẽ chồng chữ lại.
- Bài cũ sửa: bản giả lienHe.js trong thu_KHMUA1b / thu_KHIOSWEB2 thêm `posThayMuc`; thu_KHUI3b B3 (lỗi CŨ từ KH-GIAO-TK, chỉ hiện khi có trình duyệt):
  địa chỉ lưu có ghép "Hà Nội", ô số nhà giới hạn 120 (DUONG_TOI_DA) — sửa kỳ vọng theo hành vi đã duyệt.
- Kiểm (Chromium): thu_KHDON3 12/0 · KHUI3b 176/0 (gốc 164/12) · KHTOPPING1 158/0 · KHMUA1b 261/0 · KHIOSWEB2 317/0 · KHADMIN2 75/0 · KHHD43 68/0 · KHKHOP1 90/0 · KHXEM1 62/0.
  Code gốc: thu_KHDON3 2 đạt · 4 hỏng. Bộ kiểm trước khi giao 123/0; build xanh.
- Thử tay: tắt mạng → mở lại Menu → ô nhóm vẫn có ảnh; /admin › Hỗ trợ › Chữ của màn này: dòng số điện thoại / địa chỉ 🔒 khi POS đã có.
SỐ CA cong_cu/thu_KHDON3.js: 6
SỐ CA cong_cu/thu_KHUI3b.js: 59
SỐ CA cong_cu/thu_KHMUA1b.js: 54
SỐ CA cong_cu/thu_KHIOSWEB2.js: 49
