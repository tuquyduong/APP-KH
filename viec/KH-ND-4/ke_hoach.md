# KH-ND-4 — kế hoạch

## Phần 1 — sửa 12 chuỗi mặc định `vkd.*` (`src/noiDung/nd/tienIch.js`)
- **A (chọn):** sửa đúng 12 chuỗi bằng Edit, từng chuỗi một; 1 file, ~12 dòng đổi, rủi ro: sót / sai ký tự → bài thử A2 ghim nguyên giá trị.
- B: viết hàm lọc "rượu" lúc chạy (`replace`) — thêm logic, che mất nguồn chữ, sai với "nếp cẩm"; bỏ.
- Chọn A: ít dòng nhất, đúng phiếu ("chỉ sửa chuỗi mặc định").

## Phần 2 — bài thử `cong_cu/thu_KHND4.js` (thuần, không cần trình duyệt)
- **A (chọn):** nạp `TIEN_ICH` bằng `import()` (khuôn của các bài `thu_KHND3*`), ~60 dòng. Không phân nhánh theo `KHONG_TRINH_DUYET` (không có phần trình duyệt) → `SỐ CA` giống nhau ở máy và GitHub.
- B: dựng giao diện Văn khấn trong Chromium để tìm chữ — nặng, chỉ chạy được ở máy, không thêm giá trị vì App đọc `macDinh` qua `nd()`. Bỏ.

## Phần 3 — bài cũ `thu_KHND3d.js` (phát sinh, xem `trang_thai.md › Câu hỏi`)
- Bài cũ ghim 11 chuỗi gốc có "rượu" qua `chu_goc.json`. **A (chọn):** trong `thu_KHND3d.js` bỏ các chuỗi ảnh chụp có "rượu" (trừ dòng `thức khuya`) khỏi phép so — ~3 dòng.
- B: sửa `chu_goc.json` — ngoài Phạm vi, đổi ảnh chụp lịch sử. Bỏ.

## Ca thử ↔ nghiệm thu
| Nghiệm thu | Ca trong `thu_KHND4.js` |
|---|---|
| A1 12 giá trị đúng bảng | 12 ca "giá trị `<khoá>` đúng" (so nguyên chuỗi) |
| A1 hết "rượu" ở `vkd.*` | 1 ca quét mọi mặc định `vkd.*` (không phân biệt hoa thường, đã chuẩn hoá NFC) |
| A1 chỉ còn dòng lời khuyên theo mùa | ca: mọi dòng chứa "rượu" trong `tienIch.js` đều là `han: "Đồ chiên rán, rượu, thức khuya."` + dòng đó còn nguyên |
| A1 "các chữ khác giữ nguyên" | ca: số khoá `vkd.*` không đổi (44 = 11 dịp × 4) + các khoá `vkd.*.ten` giữ nguyên + mỗi chuỗi mới = chuỗi cũ bỏ đúng đoạn "rượu" (so độ dài) |
| A2 `tracNghiem.json` không đổi | ca sha256 = `c7756a5b…c441d` (cùng main d28d56c) |
| A3 nhắc /admin | `trang_thai.md` (đã ghi) |
| A4 cổng | `npm test`, `--day-du`, `tinh`, `chay`, `HEAD ĐÃ KIỂM` |
- Luồng hợp lệ không được chặn (K5): các khoá `vkd.*` khác (tên dịp, bài khấn các dịp còn lại, `{bien}`) vẫn qua `kiemDanhMuc` — bài `thu_KHND3d` (ca "bài khấn điền đủ chỗ", "kiemDanhMuc") phải còn xanh.
- Đường song song cần canh: nơi khác chứa chữ "rượu" — `grep -rni rượu src public index.html` chỉ còn `tienIch.js` (dòng `han:`) + `tracNghiem.json` (giữ theo phiếu); `thiet_ke/` nằm ngoài Phạm vi.
- Không đụng tiền / bảo mật → không cần `dot_bien.py` (đổi chữ mặc định, không đổi code chạy logic).
- Soát kế hoạch bằng agent phụ: bỏ qua riêng bước này (phiếu 12 chuỗi, không logic); `/ra-soat` ở bước 8 là lần soát độc lập đầy đủ.
