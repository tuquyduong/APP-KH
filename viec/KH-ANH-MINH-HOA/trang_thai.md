# KH-ANH-MINH-HOA — trạng thái
- Chủ quán 14.12 10:42 (sổ quyết định). Trang món: chạm ảnh POS → xem to (lớp phủ .vp.anh) + tên món + "Hình ảnh minh hoạ, sản phẩm thật có thể khác với ảnh.";
  máy tính ≥ 1024 px dòng chữ hiện ngay dưới ảnh. Món chỉ có biểu tượng / ảnh lỗi: không chạm, không chữ. Thẻ hạng / gói nạp / quà / thẻ quà / topping không đổi.
- Khoá /admin mới: `mon.anhMinhHoa` (chữ), `hien.mon.anhMinhHoa` (bật/tắt — tắt khi có ảnh chụp thật), `mon.anhTo.dong` (✕). Nhóm "Trang món" đã có ở manNhom → tới được bằng
  Đi tới màn → Trang món → Chữ của màn này / Tìm chữ.
- `KHONG_TRINH_DUYET=1 npm test` xanh; thu_KHANHMINHHOA Chromium 35 đạt · 0 hỏng (390 / 360 / 430 / 1280; ✕, Esc, Back; món không ảnh; ảnh 404; công tắc tắt).
- Thử tay: (1) điện thoại mở một món có ảnh → chạm ảnh → ảnh to + dòng chữ nhỏ dưới, ✕ đóng; (2) máy tính mở Trang món → dòng chữ ngay dưới ảnh.
- Chromium liên quan Trang món: KHND2 148/0, KHTHEMON1 32/0, KHKHONGTHUOC 66/0, KHADMIN2 75/0. `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du` 173/0.

## Cổng
- Clone mới /tmp/cong_amh_32205 (npm ci thật), base b956f10, trên bbf19e8 → ✓ CỔNG CHẠY ĐẠT.
HEAD ĐÃ KIỂM: bbf19e8
