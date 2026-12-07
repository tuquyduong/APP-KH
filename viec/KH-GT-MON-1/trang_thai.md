# KH-GT-MON-1 — Ô giới thiệu món luôn có ở Chế độ sửa (chat App KH tự làm, 07.12.2026 15:40)

Chủ quán 07.12 15:21 (ảnh /mon/tra-nhuan-nhan ở Chế độ sửa): "Chúng ta chưa có ô cho mô tả giới thiệu sản phẩm"; 15:22: "Demo xem mô tả cho vào đâu".

## Nguyên nhân
- Mô tả / thành phần / công dụng = POS (nhóm A, `mon.thongTin`) — POS trống → App ẩn, Chế độ sửa không có chỗ 🔒 chỉ đường.
- Giới thiệu dài + video = /admin `mon.chiTiet` (danh sách theo mã món) — món CHƯA có dòng → Trang món không vẽ gì → không có ✎; chỉ tìm qua "Tìm chữ" và tự gõ mã món.

## Đã làm (theo demo dòng 3440–3442: mô tả ngay dưới giá / chip, trên topping; trống → chữ `.desc-wait`)
- `TrangMon.jsx`: mô tả POS trống → ô `.detail-desc.trong` (🔒 mon.thongTin, chữ "Mô tả và thành phần: chưa có — nhập ở POS › Sản phẩm › Thông tin món");
  ô Giới thiệu `.mon-gt` LUÔN vẽ, `data-nd-loc` = mã món; trống → `.trong` + "Giới thiệu món: chưa có — bấm ✎ để viết…". `.trong` chỉ hiện khi `.cms-on` (khách không thấy — CLAUDE.md §5 "dữ liệu chưa có → ẩn").
- Danh mục: `truongLoc: 'ma_mon'` cho `mon.chiTiet` (nd.js kiểm truongLoc ∈ truong).
- `CheDoSua.jsx` đọc `data-nd-loc` của chỗ chạm → bảng `CheDoSuaBang` chỉ hiện dòng của món đó (chưa có → dòng mới, mã tự điền, khoá); không Thêm dòng / Lên / Xuống; dòng món khác giữ nguyên khi Lưu.
  Mở từ "Chữ của màn này" / "Tìm chữ" (không loc) → bảng đủ danh sách như cũ.
- Chữ mới ở `src/noiDung/quanTri.js` (chữ chỉ người sửa thấy): moTaTrong, gioiThieuTrong, chiMon. CSS `.desc-wait` chép nguyên demo dòng 956.

## Kiểm
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js`: 116 đạt · 0 hỏng; `npm run build` đạt.
- Chromium: thu_KHADMIN1 183 đạt (ca mới `gioi-thieu-mon` GT1–GT3) · thu_KHND2 151 đạt (A1/A3 theo: khách không thấy ô trống; Chế độ sửa thấy) · thu_KHSUATONG3 31 đạt.
- Ảnh: `so_anh/390_mon_gioi_thieu_trong.png`, `390_mon_gioi_thieu_bang.png`.
- Mục mới tới được ở /admin: Đi tới màn → Trang món → ✎ ô Giới thiệu; Tìm chữ "Giới thiệu dài" vẫn ra bảng đủ.

## Chưa làm (khác demo, lý do (a))
- Nút "🔊 Nghe giới thiệu" của demo (đọc mô tả) chưa có trong App — ghi Phát hiện, chờ chủ quán chọn.
