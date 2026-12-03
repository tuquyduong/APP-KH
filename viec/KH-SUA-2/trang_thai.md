# KH-SUA-2 — trạng thái

## Đồng bộ nhánh (bước 1)
Đầu phiên (máy mở từ bản chụp đúng): `git rev-parse --short HEAD FETCH_HEAD` → `c40062b` · `c40062b`.
```
c40062b PHIEU: KH-SUA-2
0393fdd TIEN-DO: mo lan A (chu quan 03.12 13:02, thu POS 03122026): KH-CAI-1 + KH-THU-2 + KH-CHU-MA-1 + KH-SUA-2 (Sonnet), KH-UI-4 (Opus); quyet dinh 03.12
c9bcaf1 TIEN-DO: mo KH-IOS-WEB-4 (Sonnet: chua vung tai tho phia tren trong App iPhone - bien CSS --an-tren, web khong doi; gop toi CN 06.12 cung WEB-1); quyet dinh 03.12
```
Giữa phiên chủ quán báo phiếu có BẢN 2 (`6d446fd PHIEU: KH-SUA-2 - ban 2: … dong y bo … (B19)`, chỉ đổi `phieu.md`). `git fetch` đã lấy được; `git pull --ff-only` báo không fast-forward (nhánh máy có commit chưa push);
người gác chặn `git reset --soft` (GIT-LENH), `git checkout origin/… -- phieu.md` (GIT-CHECKOUT) và sửa tay `phieu.md` (G1-PHIEU) → KHÔNG gộp được ở máy này, không lách. Em đã ĐỌC phiếu bản 2 bằng `git show origin/viec/KH-SUA-2:viec/KH-SUA-2/phieu.md`
và làm B19 theo đó. HEAD của máy mang phiếu bản 1 (B19 "chờ") — chủ quán gộp `6d446fd` vào nhánh này (chỉ khác `phieu.md`, không xung đột với việc làm).

## Bảng 23 mục
| Mục | Trạng thái | Bằng chứng |
|---|---|---|
| B1 | LÀM — mã lễ = tên MẶC ĐỊNH của dòng cùng ngày (không thêm cột `ma`, xem Phát hiện 1); gộp Tết, gợi ý quà VÀ nhắc lễ (`leNhac`) đều theo mã | `thu_KHSUA2` B1 ×13 ca; `thu_KHUI5b` A3 (ca đỏ trên gốc: holList có `ma`); VS-B1-LE-QUA…, BV-B1-KHOP-LAI…, VS-B1-THEM-COT-MA…, BV-B1-NHAC-LE-LAI-THEO-TEN…, VS-B1-NHAC-LE-MA-LA-TEN… |
| B2 | LÀM — `GioHang.jsx` nút xoá gắn `data-nd="gio.xoaAria"` (khoá CÓ SẴN, như phiếu dặn); `thu_KHADMIN1` D7 nêu khoá này trong nhóm "KHÔNG xoá dữ liệu" — xem Câu hỏi 5 | B2 nguồn + DOM; D7 (ca đỏ trên gốc); BV-B2 |
| B3 | LÀM — `sw.js` bỏ `/kiemkhop` | B3 ×2; BV-B3; bài cũ PWA1 / TOPPING1 đổi theo |
| B4 | LÀM — `quangCao.js` mã thoát `️` `‍`; (soát v1) `voucherGio.js` ký tự ẩn U+FFFF → mã thoát `￿` | B4 ×4; BV-B4, BV-B4-VOUCHERGIO |
| B5 | LÀM — `TheoDoiDon.jsx` dòng 79: `thay` chỉ khi `hetHan !== undefined` | B5 nguồn + 3 ca Chromium; BV-B5 |
| B6 | LÀM — `ud.the.chipDb` "(cả chưa có hạng lẫn có hạng)" | B6; BV-B6 |
| B7 | LÀM — chú thích đầu `KiemKhop.jsx` | B7; BV-B7; bài cũ KHKHOP1 B6 đổi theo |
| B8 | CHỈ BÀI THỬ (hành vi đã đúng). Ca Chromium `tab [1,2,1,2]` khoá hành vi NHÌN THẤY nhưng KHÔNG đỏ khi bỏ hai lớp chặn: GioHang dựng lại mỗi lần vào tab Giỏ (`App.jsx` `taiTab('giohang') &&`) nên `bgCu` mất — màn hình không tới được hai lớp. Hai lớp (`hoi && !loi ? bgCu` ở GioHang; `bgCu: bat ? … : null` ở dungBaoGia) khoá ở NGUỒN | B8 nguồn ×2 + 1 ca Chromium; BV-B8-LOP-1, BV-B8-LOP-2 (mỗi cái đỏ đúng ca nguồn của nó). Soát v2 bắt: đột biến kép cũ "bắt" giả vì bản sao thiếu `node_modules` |
| B9 | LÀM — `dungDatDon.js` báo giá lỗi → xoá `bgCu` (sửa ở hook: Giỏ và Thanh toán cùng hưởng) | B9 nguồn + Chromium; BV-B9 |
| B10 | LÀM — `datDon.js` `thanBaoGia` bỏ mã trùng `ma_giam` khỏi `vouchers` (không phân hoa / thường); đặt đơn cùng hàm | B10 ×4; BV-B10, VS-B10 |
| B11 | ĐÃ ĐÚNG, không đổi code — `chaoMung` (hien.the.cm) và `daNap` (hien.nap.dn) đối xứng: tắt khối chỉ ẩn màn chúc mừng, còn hoá đơn POS | ca nguồn khoá hành vi trong `thu_KHSUA2` |
| B12 | KHÔNG LÀM — cần `api.js` (Cấm) → `## Câu hỏi` | — |
| B13 | LÀM — `dungDatDon.js` `!bat` → `gop.current.huy()` | B13 nguồn + Chromium; BV-B13 |
| B14 | HOÃN (phiếu) | — |
| B15 | LÀM — `trangThaiVoucher(ma, bg, maGiam)` + Giỏ truyền `maGiam`, ô trùng mã khoá | B15 ×5; BV-B15, VS-B15, BV-B15-BO-KHOA-O-TRUNG-MA |
| B16 | LÀM — hạn CHỈ NGÀY = `T23:59:59`, so chuỗi | B16 ×4; BV-B16, VS-B16 |
| B17 | LÀM — `.huy-vi{ margin-bottom:12px }` (= `.nt-state` demo) | B17 css + đo Chromium; BV-B17, VS-B17; ảnh `so_anh/*/theodoi-huy-390.png` |
| B18 | LÀM — check 16 như cảnh báo; `docDon` một biến `huy` | B18 ×3; BV-B18, VS-B18 |
| B19 | LÀM (phiếu bản 2) — `HoSo.jsx` bỏ thẻ Bảo mật (chỉ có dòng PIN) + `PinSheet`; `tk.thongTin.phu` = "Xưng hô, địa chỉ"; `hs.phu` (dòng dưới tên màn Hồ sơ) = "Xưng hô, tên và địa chỉ" (soát v1: còn sót chữ "mã PIN"); `PinSheet.jsx` và 5 khoá `hs.bm.t`, `hs.pin.t/phu/nut/ghiChu` GIỮ (chỉ Hồ sơ dùng, đã có thể có bản /admin) nhưng tên mục ghi "KHÔNG CÒN DÙNG" | B19 ×6 pure + 2 Chromium (Hồ sơ 4 thẻ; PIN vẫn đặt được ở `/taikhoan/matkhau`); BV-B19 ×4, VS-B19 |
| B20 | KHÔNG LÀM — lỗi ở `DangNhap.jsx` `luuMk` (Cấm) → `## Câu hỏi` | — |
| B21 | HOÃN (phiếu) | — |
| B22 | LÀM — `DaNap` dựng theo `napXong`, khối `hien.nap.dn` chỉ ẩn phần chữ; `PinBatBuoc` đứng riêng | B22 nguồn + Chromium (bản nội dung mới đổi khối khi bảng PIN mở); BV-B22 |
| B23 | LÀM — nút trả khoá khi `chonGiao && !cheDoThe && !cheDoNap && caiDat === null` (soát v2: không khoá ở chế độ trả thẻ / nạp ví vì ở đó không tải `/giao/cai-dat`) | B23 nguồn ×2 + Chromium; BV-B23, VS-B23 |

## Bảng "chỗ vá → đột biến" (`viec/KH-SUA-2/dot_bien_tay.js`, 36 đột biến, bắt 36 · lọt 0 — chạy lần cuối sau soát vòng 3. Bộ chạy có ĐỐI CHỨNG NỀN: bản chưa đột biến phải xanh (không Chromium 55 đạt; Chromium 93 đạt) mới tính; "bị bắt" = có ca ✗ CỦA ĐÚNG MỤC (`B<số>`), không chỉ thoát khác 0 — vòng 1 từng tính nhầm vì bản sao thiếu `node_modules`. LƯU Ý: mọi đột biến chạy không Chromium, bắt bằng ca thuần / nguồn (regex) — hành vi trình duyệt của B5, B9, B13, B17, B22, B23 chỉ có ca Chromium ở máy làm việc, CHƯA có đột biến Chromium. Đột biến B8 là regex-bắt-chuỗi-vừa-sửa (hai lớp chặn không tới được qua màn hình))
- B1 `kehoach.js` / `TienIch.jsx`: VS-B1-LE-QUA-KHONG-THEO-MA · BV-B1-KHOP-LAI-THEO-TEN · (`nd/keHoach.js`) VS-B1-THEM-COT-MA-VAO-DANH-MUC · BV-B1-NHAC-LE-LAI-THEO-TEN-O-MAN-NGAY-LE · VS-B1-NHAC-LE-MA-LA-TEN-HIEN-TAI · BV-B1-BO-DI-CHUYEN-KHOA-NHAC-LE-THEO-TEN-CU
- B2 `GioHang.jsx`: BV-B2-BO-DATA-ND-NUT-XOA
- B3 `sw.js`: BV-B3-LAI-NHAC-KIEMKHOP-O-SW
- B4 `quangCao.js` / `voucherGio.js`: BV-B4-LAI-KY-TU-AN-O-QUANG-CAO · BV-B4-VOUCHERGIO-LAI-KY-TU-AN-FFFF
- B5 `TheoDoiDon.jsx`: BV-B5-BO-DIEU-KIEN-HAN-THAY-THE
- B6 `nd/taiKhoan.js`: BV-B6-TEN-MUC-CHIP-CU
- B7 `KiemKhop.jsx`: BV-B7-CHU-THICH-KIEMKHOP-CU
- B8 `GioHang.jsx` / `dungDatDon.js` (ca NGUỒN, mỗi lớp một đột biến): BV-B8-BO-LOP-1-GIO-HANG-DUNG-BG-CU-KHI-KHONG-HOI · BV-B8-BO-LOP-2-DUNG-BAO-GIA-TRA-BG-CU-KHI-KHONG-HOI
- B9 `dungDatDon.js`: BV-B9-BO-XOA-BAO-GIA-CU-KHI-LOI
- B10 `datDon.js`: BV-B10-GUI-LAI-MA-TRUNG-TRONG-VOUCHERS · VS-B10-SO-MA-PHAN-BIET-HOA-THUONG
- B13 `dungDatDon.js`: BV-B13-BO-HUY-LUOT-DUOI-KHI-KHONG-HOI
- B15 `voucherGio.js` / `GioHang.jsx`: BV-B15-BO-DONG-MA-GIAM-O-HAM · VS-B15-GIO-KHONG-TRUYEN-MA-GIAM · BV-B15-BO-KHOA-O-TRUNG-MA
- B16 `voucherGio.js`: BV-B16-HAN-CHI-NGAY-NHU-CU · VS-B16-HAN-CHI-NGAY-DAU-NGAY
- B17 `the_hang.css`: BV-B17-BO-LUAT-CACH-NUT-XEM-VI · VS-B17-CACH-8PX
- B18 `DonHuy.jsx` / `datDon.js`: BV-B18-DAU-CHECK-LAI-18 · VS-B18-DOC-DON-LAP-BIEU-THUC
- B19 `HoSo.jsx` / `MatKhauPin.jsx` / `nd/taiKhoan.js`: BV-B19-HOSO-LAI-LOI-DAT-PIN · VS-B19-BO-LUON-PINSHEET-O-MAT-KHAU · BV-B19-DONG-PHU-THONG-TIN-LAI-CHU-PIN · BV-B19-DONG-PHU-HO-SO-LAI-CHU-PIN · BV-B19-TEN-MUC-HS-PIN-BO-GHI-CHU-KHONG-CON-DUNG
- B22 `TheoDoiDon.jsx`: BV-B22-DA-NAP-LAI-THEO-KHOI-HIEN
- B23 `ThanhToan.jsx`: BV-B23-BO-KHOA-NUT-KHI-CHUA-CO-CAI-DAT-GIAO · VS-B23-KHOA-CA-CHE-DO-THE-VA-NAP

## Câu hỏi
1. **B12** — `baoGiaGio` thiếu tham số `choMs` và `MS_CHO_DAT_DON` không được export: cần sửa `src/api.js` (Cấm). Đề xuất: việc sau cho phép `api.js`, hoặc chủ quán cho phép sửa đúng hai dòng đó.
2. **B20** — "Lưu mật khẩu" rồi Back khi `PUT /toi/mat-khau` đang chạy → lỗi về muộn vẫn vào App: lỗi ở `DangNhap.jsx` `luuMk` (Cấm). Đề xuất 1 dòng: bỏ kết quả khi khách tạm đã xoá (màn đã rời) — cần cho phép sửa `DangNhap.jsx`.
3. **Phiếu bản 2 chưa vào HEAD máy** (xem đầu tệp) — cần chủ quán gộp `6d446fd`. Chưa gộp thì `phieu.md` của HEAD vẫn ghi B19 "chờ"; việc đã làm B19 theo bản 2.
4. **Bài cũ phải đổi theo chính các mục của phiếu** (phiếu không có `## Bài thử cũ sửa`; xin chat thêm vào phiếu, A11):
   - đỏ trên gốc (hợp lệ): `thu_KHKHOP1` B6 (B7) · `thu_KHTOPPING1` C6 (băm `sw.js` mới, B3) · `thu_KHPWA1` A2 (B3; thêm 1 ca đỏ trên gốc, bỏ nhắc `/kiemkhop` ở 2 ca cũ) · `thu_KHND3c` (B19: E1 Hồ sơ 4 thẻ, `tk.thongTin.phu`, ngoại lệ A1 / D1 cho 5 khoá giữ) · `thu_KHUI3b` B6 (B19: dòng phụ không còn "mã PIN"; ca Chromium, khi chạy toàn bộ `npm test` mới lộ).
   - `thu_KHMUA1c` F1 / F3 (Chromium): đổi đường vào đặt PIN (`/taikhoan/thongtin` → `/taikhoan/matkhau`, dòng "Đặt mã PIN") vì Hồ sơ không còn lối PIN. Phần đổi đó xanh cả trên gốc, nên đã thêm 1 ca thuần đỏ trên gốc (HoSo.jsx không còn PinSheet) để cổng A11 thấy đỏ — không cần miễn.
   - `thu_KHUI5b` A3 (B1): `holList` có thêm trường `ma` nên phép so từng mục với mẫu demo bỏ trường đó; thêm 1 ca ĐỎ trên gốc (mỗi mục có `ma`).
   - `thu_KHADMIN1` D7 (B2): thêm `gio.xoaAria` vào nhóm "KHÔNG xoá dữ liệu" (có lý do) + 1 ca ĐỎ trên gốc (GioHang gốc chưa gắn `data-nd` vào nút xoá).
5. **B2 — cần chủ quán quyết (hoặc cho phép sửa `src/noiDung/quanTri.js`)**: `thu_KHADMIN1` D7 đòi mọi khoá `ndDau('…xoa…')` hoặc nằm trong `NUT_KHOA_KHI_SUA` (`quanTri.js` — Cấm) hoặc thuộc nhóm KHÔNG xoá dữ liệu của chính bài thử. Làm đúng phiếu (dùng khoá CÓ SẴN `gio.xoaAria`) nên em ghi khoá vào nhóm KHÔNG xoá dữ liệu của D7 kèm lý do (nút chỉ bỏ món khỏi giỏ trên máy, không gọi POS). Hệ quả: nút bỏ món KHÔNG bị khoá khi bật Chế độ sửa (/admin). Nếu chủ quán muốn khoá nó: cho phép sửa `quanTri.js` thêm `gio.xoaAria` vào `NUT_KHOA_KHI_SUA` (1 dòng) và gỡ khỏi nhóm KHÔNG xoá trong D7. (Vòng 1 em từng ĐỔI TÊN khoá thành `gio.boMonAria` để né D7 — soát v2 chỉ ra đó là lách và làm mất bản /admin đã lưu của khoá cũ; đã trả về `gio.xoaAria`.)
6. **B23 / B12 cùng gốc**: nếu `/giao/cai-dat` treo (không về), nút trả và "Nhận tại quầy" đứng khoá vì `api.js` không có `choMs` (xem B12) — B23 chỉ khoá khi mở sẵn Giao, chưa hết treo. Cần B12 làm xong mới tháo được.
7. **B19**: nếu /admin tắt khối `hien.tk.mk` (Mật khẩu & mã PIN), khách chỉ còn nhập PIN ở `PinBatBuoc` / Thanh toán — không còn chỗ ĐẶT / ĐỔI PIN. Cần chủ quán biết khi tắt khối đó. Ngoài ra Hồ sơ nay khác demo (demo có dòng "Mã PIN thanh toán · Đổi ›") theo quyết định chủ quán 03.12 — `doi_chieu_demo.md` ghi rõ để chat App KH duyệt khi so ảnh lần cuối.

## Phát hiện (ngoài phạm vi / lưu ý)
1. **B1 đổi hướng khi làm**: phương án đã lập là cột `ma` mới ở `kh.leDuong` / `kh.leAmLich` / `kh.leQua`; làm thử thì `hopLe` (`nd.js`, ngoài Phạm vi) đòi đủ cột → bản /admin cũ thiếu cột bị loại, `thu_KHND3d` đỏ. Đã bỏ cột; mã lễ = tên MẶC ĐỊNH của dòng cùng ngày d/m, đọc từ `KE_HOACH` trong `kehoach.js`. Soát v1 bắt thêm: danh sách `leNhac` (nhắc ngày lễ) từng khớp theo TÊN → đã chuyển sang khoá theo MÃ (`doiNhacLe`, `docKeHoach`, `TienIch.jsx`; bản lưu cũ đọc được vì mã mặc định = tên mặc định). Hệ quả cần biết: lễ do /admin THÊM MỚI (không có ở mặc định) có mã = tên lúc đó, đổi tên sau vẫn mất nhắc.
2. **B2**: xem Câu hỏi 5 — dùng khoá có sẵn `gio.xoaAria`, D7 nêu khoá này ở nhóm KHÔNG xoá dữ liệu. Không đổi tên khoá, không mất bản /admin đã lưu.
10. **B18 K4 (soát v2 / v3)**: dấu ✓ cỡ 18 còn ở `.nt-state on` của `TheoDoiDon.jsx:190`, `ThanhToan.jsx:358` và `components/BaoDonXong.jsx:41`, trong khi demo dùng `ICO('check',16)` (`app_kh_demo.html` ~4118) và `NhanMa.jsx:53` dùng 16. Phiếu chỉ nêu `DonHuy` → KHÔNG sửa ở đây; đề nghị gom việc sau (đổi hình hai màn).
11. **B22**: `DaNap` nay chạy `dungTai(layToi)` / `dungTai(layViDau)` (hai lần gọi POS) kể cả khi `hien.nap.dn` tắt — cần cho bảng PIN; chấp nhận được.
12. Các ca B5 / B9 / B13 / B22 / B23 ở cổng GitHub (không có trình duyệt) chỉ là kiểm nguồn bằng regex; hành vi thật chỉ chạy trong Chromium ở máy làm việc. B8: hai lớp chặn không tới được qua màn hình (xem bảng 23 mục) nên cũng khoá ở nguồn.
14. **Biên hiếm còn lại (soát v3, không sai tiền)**: (a) B1 — lễ /admin thêm mới trùng TÊN với MÃ của một lễ mặc định đã đổi tên (vd đổi "Tết Trung thu" → "Rằm Trung thu" rồi thêm lễ "Tết Trung thu" ở ngày khác) → cùng mã nên Ngày lễ gộp và ẩn lễ mới. (b) B15 — lúc chờ báo giá mới, ô voucher dùng báo giá cũ; nếu báo giá cũ có dòng `ma_giam` của mã khác thì ô trùng mã vừa áp thoáng hiện "dung" tới khi báo giá mới về. (c) B10 — nếu POS từ chối `ma_giam` (không có dòng `ma_giam`), ô voucher cùng mã ở "cho" và chạm vào không có tác dụng (vì `thanBaoGia` vẫn bỏ nó): khách xoá ô mã. (d) B2 — D7 nay đóng băng "chưa khoá" cho `gio.xoaAria` (`!nut.includes`); chủ quán quyết khoá thì phải sửa ca đó cùng `quanTri.js`.
13. `nd/taiKhoan.js`: ngoài B6 / B11 còn đổi `hs.phu` và tên 5 mục `hs.bm.t`, `hs.pin.*` ("KHÔNG CÒN DÙNG") — theo B19 phiếu bản 2 + soát v1.
3. **B22** đổi nhẹ hành vi: tắt `hien.nap.dn` nay CHỈ ẩn phần chữ chúc mừng "Đã nạp"; bảng PIN bắt buộc sau nạp vẫn hiện (đúng luật PIN bắt buộc).
4. **B17 / B18** còn đổi ảnh Chi tiết đơn huỷ (`Don.jsx` cũng dùng `DonHuy`): dấu ✓ 18 → 16, nút "Xem ví" cách xuống 12px.
5. **B9** sửa ở hook `dungBaoGia` (không phải `GioHang.jsx` như phiếu ghi) — Thanh toán cùng được hưởng.
6. Máy dựng của `thu_KHMUA1b.js` chỉ nạp CSS của `main.jsx` (CSS do trang tự `import` không có) — ca B17 tự thêm `the_hang.css` để đo đúng như bản dựng thật.
7. `thu_KHND3e` (2 ca) đọc lịch sử git (`PHIEU: KH-ND-3e`) → đỏ ở kho nông của máy mây, xanh sau `git fetch --unshallow`; không liên quan việc này.
8. Ảnh bài cũ đổi (theo mục): Theo dõi đơn huỷ + Chi tiết đơn huỷ (B17 khoảng cách, B18 ✓ 16); Chào mừng khi hạn không đọc được (B5: chữ hạn một lần); Hồ sơ (B19: bỏ thẻ Bảo mật, dòng dưới tên màn); Tài khoản (B19: dòng phụ "Xưng hô, địa chỉ"). Giỏ hàng (B2) không đổi hình. CHỈ có cặp ảnh trước / sau cho Theo dõi đơn huỷ, Chào mừng và Hồ sơ (mục 9); Tài khoản và Chi tiết đơn huỷ chưa chụp cặp ảnh.
9. Ảnh trước / sau: `viec/KH-SUA-2/so_anh/truoc/`, `so_anh/sau/` (Theo dõi đơn huỷ, 3 ca Chào mừng, Hồ sơ 390). Ảnh "sau" chụp lại sau soát v1 (dòng dưới tên màn Hồ sơ đã bỏ "mã PIN").

## Gắn manNhom khi gộp
Không có: việc này không thêm nhóm `man` / tuyến `DS_MAN` / màn, không thêm khoá danh mục. Khoá có sẵn `gio.xoaAria` nay gắn `data-nd` ở nút xoá dòng giỏ (CÙNG nhóm màn Giỏ hàng — mục tới được ở /admin: Đi tới màn → Chữ của màn này / Tìm chữ — không đổi).
Mọi thứ khách thấy đều sửa được ở /admin như trước: không thêm chữ / ảnh / nút / khối mới.
