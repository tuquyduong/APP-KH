# KH-SUA-2 — kế hoạch

Nguyên tắc: mỗi mục sửa tại chỗ, nhỏ nhất có thể; không dời code giữa tệp. Phương án A = chọn; B = đã xét, bỏ.
Mục cần tệp trong mục Cấm của phiếu → `## Câu hỏi` (B12, B20). B19: phiếu bản 2 (03.12 14:51) đã đồng ý → làm.
Lưu ý B1 (đã đổi hướng khi làm): KHÔNG thêm cột `ma` — `hopLe` (`nd.js`, ngoài Phạm vi) đòi đủ cột nên bản /admin đã lưu thiếu cột sẽ bị loại, và `thu_KHND3d` đỏ. Mã lễ = tên MẶC ĐỊNH của dòng cùng ngày d/m (đọc từ `KE_HOACH` ngay trong `kehoach.js`); ngày /admin thêm mới → mã là tên hiện tại.
Lưu ý B2 (đã đổi hướng 2 lần): vòng 1 từng đổi tên khoá `gio.xoaAria` → `gio.boMonAria` để né `thu_KHADMIN1` D7 — soát v2 chỉ ra đó là lách, và mất bản /admin đã lưu. Bản cuối: giữ khoá CÓ SẴN `gio.xoaAria`, D7 nêu khoá trong nhóm "KHÔNG xoá dữ liệu" (nút chỉ bỏ món khỏi giỏ trên máy); khoá khi Chế độ sửa là việc chủ quán quyết (`quanTri.js` — Cấm; xem `trang_thai.md` Câu hỏi 5).

| Mục | Phương án A (chọn) — tệp · ~dòng | Phương án B (bỏ) | Rủi ro |
|---|---|---|---|
| B1 | (bản CUỐI — xem lưu ý trên: KHÔNG có cột `ma`) `kehoach.js` bảng lễ giữ thêm mã `ma` của từng dòng = tên MẶC ĐỊNH của dòng cùng ngày d/m (`MA_LE`, đọc từ `KE_HOACH`); `holList` + `leTrongThang` gộp theo mã; `holList` mỗi mục có `ma`; `leCoQua()` trả TÊN HIỆN TẠI của lễ có mã trong `kh.leQua`; nhắc lễ (`leNhac`) khoá theo MÃ (soát v1: `doiNhacLe`, `docKeHoach`, `TienIch.jsx` đổi sang `h.ma`; bản lưu cũ đọc được vì mã mặc định = tên mặc định). ~35 dòng | thêm cột `ma` vào danh mục (hopLe loại bản /admin cũ — thử rồi bỏ); khoá theo `ngày` d/m (lễ dương và âm trùng d/m → nhầm) | bài cũ so từng byte với demo: `thu_KHUI5b` A3 so holList bỏ trường `ma` (ca thêm đỏ trên gốc) |
| B2 | `GioHang.jsx` thêm `{...ndDau('gio.xoaAria')}` (khoá có sẵn); `thu_KHADMIN1` D7 nêu khoá trong nhóm KHÔNG xoá dữ liệu. ~2 dòng | thêm `gio.xoaAria` vào `NUT_KHOA_KHI_SUA` (cần `quanTri.js` — Cấm) → `## Câu hỏi` 5; đổi tên khoá để né D7 (đã thử ở vòng 1, bỏ) | nút bỏ món KHÔNG bị khoá khi bật Chế độ sửa (xem `## Câu hỏi`) |
| B3 | `public/sw.js` bỏ `p === '/kiemkhop'` + chữ nhắc trong chú thích. 2 dòng | — | `/kiemkhop` công khai đã đóng (duongDan.js:100) → mở vỏ rồi chuyển Trang chủ |
| B4 | `quangCao.js` regex dùng `️`, `‍`. 1 dòng | — | không |
| B5 | `TheoDoiDon.jsx` dòng 79: `thay` chỉ dựng khi `hetHan !== undefined` (hạn không đọc được đã có dòng chữ riêng dưới thẻ, dòng 80). 1 dòng (`TheHoiVien.jsx` không đổi) | sửa `TheHoiVienToi` + cờ "thẻ vẽ được" truyền ngược lên | không |
| B6 | `nd/taiKhoan.js` dòng `ud.the.chipDb`: tên mục "(cả chưa có hạng lẫn có hạng)" — chip hiện ở cả hai thẻ (UuDai.jsx:178 + :194). 1 dòng | tách thành 2 khoá (đổi cấu trúc) | không |
| B7 | `KiemKhop.jsx` chú thích đầu theo code (đường `/admin/kiemkhop`, vào qua QuanTri.jsx, đường công khai `/kiemkhop` đã đóng). 3 dòng chú thích | — | không |
| B8 | CHỈ bài thử (Chromium): giỏ đã báo giá → món thành hết (menu về mới) → `hoi` false → không ô nào tích. Đột biến: bỏ `hoi &&` ở GioHang VÀ `bat ?` ở dungBaoGia (mỗi chỗ một mình là phòng thủ kép — đột biến đơn lọt vì tương đương, ghi rõ) | — | — |
| B9 | `dungDatDon.js` báo giá lỗi → `cu.current = null` (bgCu). 1 dòng. Phiếu ghi `GioHang.jsx`; bgCu sinh ở hook nên sửa ở hook — Thanh toán cùng hưởng | xoá ở GioHang (không đủ: ThanhToan vẫn hiện số cũ mờ) | không |
| B10 | `datDon.js` `thanBaoGia` lọc mã `ma_giam` khỏi `vouchers` (so hoa / thường) — một chỗ cho báo giá + đặt đơn + Giỏ + Thanh toán. ~2 dòng. (`App.jsx` Cấm nên không lọc ở `dsGui`) | lọc ở `dsGui` (cần App.jsx) | thân báo giá khi KHÔNG trùng mã phải y nguyên (K5) |
| B11 | KHÔNG đổi code — đã đúng: `chaoMung` (hien.the.cm) và `daNap` (hien.nap.dn) đối xứng, tắt khối chỉ ẩn màn chúc mừng, còn hoá đơn POS. Thêm ca khoá hành vi (regex) | — | — |
| B12 | KHÔNG làm — cần `api.js` (`baoGiaGio` thiếu `choMs`; `MS_CHO_DAT_DON` không export) → `## Câu hỏi` | race + hằng mới ở datDon.js (thêm hằng, bỏ dở fetch) | — |
| B13 | `dungDatDon.js` effect: `!bat` → `gop.current.huy()` (lượt đuôi 600 ms còn treo gửi báo giá cho giỏ đã xoá hết). 1 dòng | — | không |
| B15 | `voucherGio.js` `trangThaiVoucher(ma, bg, maGiam)`: mã trùng `maGiam` đang áp + dòng `ma_giam` → 'dung'; `GioHang.jsx` truyền `maGiam`, ô đó không chạm (khoá). ~6 dòng | — | ô voucher khác giữ y nguyên |
| B16 | `voucherGio.js` `han()`: hạn CHỈ NGÀY → coi là hết ngày đó (`T23:59:59`), so chuỗi, không `new Date`. 1 dòng | — | thứ tự cùng ngày đổi (chỉ khi POS gửi CHỈ NGÀY) |
| B17 | `DonHuy.jsx` nút có lớp `huy-vi`; `the_hang.css` `.huy-vi{ margin-bottom:12px }` (12px = `.nt-state` của demo). 2 dòng | thêm style trực tiếp | không |
| B18 | `DonHuy.jsx` check 18 → 16 (demo `ICO('check',16)` ở `.nt-state.on`); `datDon.js` `docDon` một biến `huy` thay hai ba ngôi. 3 dòng | — | ảnh Theo dõi đơn huỷ đổi 2px |
| B19 | (phiếu bản 2, chủ quán 03.12 14:51 đồng ý bỏ) `HoSo.jsx` bỏ cả thẻ Bảo mật (chỉ có dòng PIN) + `PinSheet` import + state; `nd/taiKhoan.js` `tk.thongTin.phu` bỏ "mã PIN". KHÔNG xoá `PinSheet.jsx`, KHÔNG xoá khoá `hs.bm.t` / `hs.pin.*` (khoá đã có bản /admin). ~12 dòng. Bài cũ ràng buộc vào dòng PIN ở Hồ sơ (`thu_KHND3c` E1/A1/D1, `thu_KHMUA1c` F1/F3) đổi theo | giữ thẻ, bỏ dòng (thẻ rỗng) | đặt PIN vẫn còn ở Tài khoản › Mật khẩu & mã PIN (ca K5) |
| B20 | KHÔNG làm — lỗi nằm ở `DangNhap.jsx` `luuMk` (Cấm) → `## Câu hỏi` kèm đề xuất 1 dòng | — | — |
| B22 | `TheoDoiDon.jsx` `DaNap` luôn dựng khi `napXong`; tắt `hien.nap.dn` chỉ ẩn phần chữ, `PinBatBuoc` đứng riêng (không gỡ khi bản nội dung mới đổi khối). ~5 dòng | giữ nguyên chỉ thêm ca | PIN sau nạp không còn phụ thuộc khối hiển thị (đúng luật PIN bắt buộc) |
| B23 | `ThanhToan.jsx` `khoa` thêm: mở sẵn Giao (`chonGiao`) mà `caiDat === null` → khoá. 1 dòng | — | không |

## Ca thử ↔ nghiệm thu (`cong_cu/thu_KHSUA2.js`, ca đặt tên `B<số> …`)
- Phần thuần (chạy `KHONG_TRINH_DUYET=1`): B1 (đổi tên 1/3 ngày Tết, gợi ý quà theo mã, bản cũ không `ma`), B2 (nguồn), B3, B4, B6, B7, B10, B15 (hàm), B16, B18 (nguồn + hàm), B17 (css), B22 (nguồn), B23 (nguồn), B9 / B13 (nguồn hook), B11 / B12 / B19 / B20 (không có ca: ghi Câu hỏi).
- Chromium 390×844 (máy làm việc; GitHub bỏ qua): B2 (DOM `data-nd`), B5, B8, B9, B13, B17 (đo khoảng cách), B22 (bản nội dung mới đổi khối), B23.
- K5: bài cũ `thu_KHVC2`, `thu_KHND3d`, `thu_KHUI5b`, `thu_KHADMIN1`, `thu_KHNHANH2`, `thu_KHTHE3`, `thu_KHNAP1`, `thu_KHHUY1`, `thu_KHMUA2`, `thu_KHPWA1` giữ xanh.
- Đột biến `dot_bien_tay.js`: ≥ 1 / mục có code đổi (VS- vá sai, BV- bỏ vá).
- Đường song song canh: `thanBaoGia` dùng cho cả Giỏ và Thanh toán (B10 một chỗ); `dungBaoGia` dùng cho cả Giỏ và Thanh toán (B9 / B13); `leDuong()` / `leAmLich()` dùng ở lịch tháng, thẻ ngày, Ngày lễ, Sắp tới (B1).
