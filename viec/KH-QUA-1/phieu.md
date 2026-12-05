# KH-QUA-1 — Thẻ quà tặng (gift card): mua, "Thẻ đã mua" + Chia sẻ, nhập mã → tiền vào tài khoản

<!-- Chat App KH soạn 04.12.2026 19:30. **Opus** (đơn tiền thật QR + nhập mã vào tài khoản — sai một chỗ là khách mất tiền), CHỜ DUYỆT KẾ HOẠCH (việc tiền — LUAT_XAY_APP §7: chat App KH duyệt thay theo quyết định chủ quán).
     Gộp T4 09 (sau khi POS QUA-TANG-1 gộp, dự kiến T3 08 – T4 09).
     Nguồn: BẢN HẸN POS `thiet_ke/trao_doi/TRA_LOI_POS_04122026.md` mục 1.3a (chưa vào hợp đồng → 3 cửa mới vào `DA_HEN_POS`); quyết định `thiet_ke/QUYET_DINH_APPKH.md` ("Thẻ quà tặng", "Nạp tiền và thẻ quà chỉ trả bằng tiền thật (QR)", "Voucher KHÔNG áp lên … thẻ quà").
     Giao diện CHÉP từ demo `thiet_ke/app_kh_demo.html` khối "THẺ QUÀ TẶNG" (CSS ~dòng 308, HTML ~dòng 2467). Đường dẫn mới khai ở `src/duongDan.js`.
     Đọc CLAUDE.md §4–§8, §11; luồng nạp v17 (`src/datDon.js` `laNap`, `laDonChiNap`, bước `nap_vao_vi`; KH-NAP-1/2), `src/pages/ViTien.jsx`, `src/viTien.js`. -->

**Chờ duyệt kế hoạch:** viết `viec/KH-QUA-1/ke_hoach.md`, commit, push, rồi DỪNG ở bước 3 của `/lam-viec`.

## Quyết định + hợp đồng (chép; trái → dừng, ghi `## Câu hỏi`)
1. **Mua:** màn "Thẻ quà tặng" (theo demo): danh sách mệnh giá từ `GET /gift-card` (`ten`, `khach_tra` = khách trả, `vao_tk` = người nhận được) — hiện nguyên số POS, KHÔNG tự tính khuyến mãi. Chọn → đơn CHỈ gồm dòng `{ loai: "gift", ma_menh_gia, so_luong? }` đi đúng luồng báo giá / đặt đơn như đơn nạp (cùng hàm, KHÔNG đường tắt). Trả CHỈ bằng QR (ẩn trả bằng tài khoản, ẩn ô mã giảm / voucher, không hiện điểm). Không trộn với món trong giỏ: như nạp (dùng lại cách KH-NAP đã làm).
2. **Thẻ đã mua:** `GET /gift-card/da-mua` → danh sách (mệnh giá, ngày mua, trạng thái "Chưa ai nhận" / "Đã được nhận" / "Hết hạn nhận" / "Đã huỷ", hạn nhận). Thẻ `chua_nhap`: hiện mã thẻ + nút **Chia sẻ** (bảng chia sẻ của máy — Zalo / tin nhắn; trong App iPhone dùng cầu nối nếu có, không thì `navigator.share`, không có thì Sao chép) với câu + link `https://tuquyduong.com/nhanqua?ma=<mã>` (câu sửa được ở /admin). Thẻ đã nhập: mã che như POS trả.
3. **Nhập mã:** ở Ví (và màn mở từ link `/nhanqua?ma=`): ô nhập mã → `POST /gift-card/nhap`. Link: đọc `ma` xong XOÁ khỏi thanh địa chỉ (`history.replaceState`, CLAUDE.md §7); chưa đăng nhập → Đăng nhập / Đăng ký rồi quay lại đúng màn với mã đã điền sẵn (giữ mã trong bộ nhớ phiên, KHÔNG localStorage), khách BẤM "Nhận" mới gửi. Thành công → "Đã cộng X vào tài khoản" (`vao_tk`) + cập nhật số dư (`so_du_vi`). Lỗi: `GIFT_KHONG_CO` / `GIFT_DA_NHAP` / `GIFT_HET_HAN` / `QUA_NHIEU_LAN` — câu sửa được ở /admin.
4. **Bấm hai lần / mất mạng khi nhập:** nút khoá khi đang gửi; lỗi mạng → không tự gửi lại; khách bấm lại thì POS trả `GIFT_DA_NHAP` nếu lần trước đã vào → App coi như "đã nhận" và tải lại số dư (ghi rõ trong kế hoạch).
5. `GET /vi` loại `gift_card` → dòng lịch sử "Nhận thẻ quà tặng" (+).
6. Vào màn: từ Ưu đãi / Ví theo demo; khối mới có `hien.<khối>` để ẩn ở /admin; mặc định HIỆN nhưng màn tự ẩn khi `GET /gift-card` trả rỗng / lỗi 404 (POS chưa bật).
7. Mọi chữ / nút mới sửa được ở /admin; nhóm `man` + tuyến mới gắn `src/noiDung/manNhom.js`.

## Nghiệm thu
- A1 `src/api.js`: 3 cửa mới (viết thẳng); `kiem_tra_truoc_khi_giao.js` `DA_HEN_POS` thêm `GET /gift-card`, `GET /gift-card/da-mua`, `POST /gift-card/nhap` (chỉ thêm, không gỡ cửa khác — KH-DOI-2 gỡ cửa cũ của nó).
- A2 Luồng mua dùng chung hàm đơn nạp; bài thử chứng minh thân `POST /don` không có `ma_giam`, `vouchers`, cách trả tài khoản.
- A3 Thẻ đã mua + Chia sẻ (3 đường: cầu nối / share / sao chép).
- A4 Nhập mã + link `/nhanqua` (`duongDan.js`), xoá `?ma=`, quay lại sau đăng nhập, mục 4.
- A5 Ví: loại `gift_card`.
- A6 `src/kiemKhop/canTuPos.js`: 3 cửa `co: false` (đổi khi vào hợp đồng; KiemKhop.jsx không phải gọi thử).
- A7 Ảnh demo ↔ App 390 / 360 / 430 + `doi_chieu_demo.md` (CLAUDE.md §5).

## Kiểm
- K1 Bài mới `cong_cu/thu_KHQUA1.js` (cả `KHONG_TRINH_DUYET=1`): thân đơn mua gift; mọi mã lỗi; link xoá `?ma=`; chưa đăng nhập → quay lại; bấm hai lần chỉ một yêu cầu; Chromium 390×844. Đỏ trên gốc.
- K2 Đột biến VS-/BV- (việc tiền): ≥ 8, mỗi cái ĐỎ, đối chứng XANH — vd cho trả bằng tài khoản · gửi kèm `ma_giam` · tự gửi lại khi mất mạng · giữ `?ma=` trên thanh địa chỉ · lưu mã vào localStorage · tự nhập khi mở link không bấm · tự tính `vao_tk` · hiện mã đủ khi đã nhập. Ca K5 đường hợp lệ (mua QR, nhập đúng mã) không bị chặn oan.
- K3 `npm test`, `--day-du`, cổng `tinh` + `chay`; `so_anh/`; `HEAD ĐÃ KIỂM`.
- K4 Thử tay (sau POS gộp + bật): mua thẻ 100.000 bằng QR → Thẻ đã mua → Chia sẻ qua Zalo → máy khác mở link, đăng ký, bấm Nhận → số dư tăng.

## Phạm vi
- viec/KH-QUA-1/**
- src/api.js
- src/datDon.js
- src/viTien.js
- src/duongDan.js
- src/App.jsx
- src/pages/TheQua.jsx
- src/pages/ViTien.jsx
- src/pages/UuDai.jsx
- src/pages/ThanhToan.jsx
- src/gio.js
- src/pages/TheoDoiDon.jsx
- src/pages/Don.jsx
- src/pages/GioHang.jsx
- src/components/*.jsx
- src/noiDung/nd/*.js
- src/noiDung/manNhom.js
- src/kiemKhop/canTuPos.js
- src/giaoDien/*.css
- kiem_tra_truoc_khi_giao.js
- cong_cu/thu_KHQUA1.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt

## Ngân sách
~400 dòng + ~400 dòng thử. **Phương án đơn giản nhất đã xét:** dùng lại trọn luồng đơn nạp + một màn theo demo + một ô nhập ở Ví. Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG sửa `thiet_ke/**`, `CHECKLIST_CODE.md`, `tu_chay/**`, `public/**`, `index.html`; không sửa kho POS / kho iPhone. Không bịa trường ngoài bản hẹn / hợp đồng — thiếu → `## Câu hỏi`.
- KHÔNG tự tính tiền / khuyến mãi; không lưu mã thẻ trên máy; không cho trả bằng tài khoản.
- Chỉ push `git push -u origin viec/KH-QUA-1`. Không đụng `main`, không merge, không tạo PR.

## Duyệt kế hoạch (chat App KH, 05.12.2026 11:05 — theo quyền chủ quán giao)
**ĐÃ DUYỆT** `viec/KH-QUA-1/ke_hoach.md` (commit fc066e2), phương án A ở mọi mục. Trả lời câu hỏi:
- C1: ĐỒNG Ý — đã thêm `src/gio.js`, `src/pages/TheoDoiDon.jsx`, `src/pages/Don.jsx` vào Phạm vi (chỉ sửa đúng các chỗ kế hoạch mục 2.1, 2.7).
- C2: lối vào CHỈ từ Ví (đúng demo).
- C3: mã từ link giữ ở bộ nhớ trang (state App), KHÔNG sessionStorage / localStorage.
- C4: ĐỒNG Ý — "Thẻ đã được nhận vào tài khoản" không kèm số tiền + tải lại số dư.
- C5: ĐỒNG Ý — A3 = bảng chia sẻ của máy + Sao chép + ô tự chép; đường cầu nối iPhone ghi "chờ cầu nối v2" ở `## Phát hiện` (chat App KH gửi chat iPhone). Không gọi `window.Capacitor`.
- P1–P7: làm theo mặc định an toàn trong kế hoạch; chat App KH đã chuyển câu hỏi cho POS — POS trả lời khác mặc định thì chat báo bằng phiếu bản 3.
Làm tiếp từ bước 4 của `/lam-viec`.

## Bản 3 (chat App KH, 05.12.2026 11:45) — POS trả lời P1–P7 (`thiet_ke/trao_doi/TRA_LOI_POS_05122026.md` mục 1) + chủ quán dặn "UI đẹp"
- P1 đúng mặc định: dòng `mon[]` có `loai: "gift"`, `ten` = tên mệnh giá, `so_luong`; tiền về → `tien_trinh` `xong` ngay như đơn nạp. Mã thẻ vừa mua KHÔNG nằm trong `/don` — đọc ở `GET /gift-card/da-mua` (nút "Xem thẻ đã mua" ở Theo dõi đơn như kế hoạch).
- P2 `GET /gift-card` KHÔNG cần token (công khai) → THÊM `/gift-card` vào `CUA_CONG_KHAI` ở `src/api.js` (vãng lai xem mệnh giá không bị coi là hết phiên).
- P3 mã 12 ký tự `XXXX-XXXX-XXXX` (bảng không có 0 O 1 I L), POS tự bỏ khoảng trắng / gạch, không phân biệt hoa thường → giữ mặc định; ô nhập có thể gợi ý dạng `XXXX-XXXX-XXXX`.
- P4 `menh_gia[].ma` là SỐ → gửi nguyên số; 1 thẻ / đơn, không gửi `so_luong`.
- P5 lỗi riêng ở `/gio/bao-gia`, `/don`: `GIFT_KHONG_BAN`, `GIFT_KM_HET_LUOT`, `GIFT_TRA_TIEN_THAT` → câu riêng sửa được ở /admin (`gc.loi.<MÃ>`), khoá nút đặt + nút "Về Thẻ quà tặng".
- P6 POS ĐỒNG Ý: chính khách đã nhập mã đó nhập lại → **200** `{ success: true, vao_tk, so_du_vi, da_nhap_truoc: true }` (không cộng lần hai) → App báo "Thẻ này đã được nhận vào tài khoản của bạn (X)" và tải lại số dư. 409 `GIFT_DA_NHAP` từ nay CHỈ là người khác đã nhập → "Mã này đã được dùng". BỎ cờ `chuaRo` / luật C4 của kế hoạch (không cần đoán nữa); vẫn KHÔNG tự gửi lại khi mất mạng. Thêm 409 `GIFT_DA_HUY` → "Mã này đã bị huỷ".
- P7 giờ VN đúng mặc định; dòng `GET /vi` loại `gift_card`: `ma_don` null, `ghi_chu` "Gift card <4 ký tự cuối>" → hiện `ghi_chu` của POS dưới "Nhận thẻ quà tặng".
- Link `https://tuquyduong.com/nhanqua?ma=<ma_the>` — POS in QR phiếu gift card bằng ĐÚNG link này.
- **UI (chủ quán 05.12):** "làm UI đẹp" — chép demo khối Thẻ quà tặng + mẫu chủ quán duyệt (artifact "Mẫu màn mới đợt B" tab ①, chat đã chép ý): thẻ mệnh giá dạng ô có biểu tượng quà, ô khuyến mãi có nhãn "Khuyến mãi"; "Thẻ đã mua" mỗi thẻ một hàng: mã (đủ khi chưa nhập, che khi đã nhập), mệnh giá, chip trạng thái ("Chưa nhập" xanh / "Đã nhập" / "Hết hạn" / "Đã huỷ"), "hạn …", nút Chia sẻ; câu nhỏ "Mã dùng một lần — giữ kín như tiền mặt". Thành công khi nhập: "Đã cộng X vào tài khoản · số dư mới Y".
- Ca thử / đột biến cập nhật theo P2, P5, P6 (bỏ `VS-qua-da-nhap-luon` cũ; thêm: coi 409 `GIFT_DA_NHAP` là của mình · bỏ `/gift-card` khỏi cửa công khai · `GIFT_DA_HUY` không có câu).

## Trả lời "bản 2 hay bản 3" (chat App KH, 05.12.2026 15:45)
- **BẢN 3 LÀ CHUẨN.** Bản 3 bị gỡ khỏi nhánh lúc 13:20 CHỈ để máy đẩy được commit (nhánh lệch) — nội dung không đổi, nay đặt lại.
- Thư POS mà bản 3 dẫn tới: `thiet_ke/trao_doi/TRA_LOI_POS_05122026.md` (đã ở main; chat đã gộp main vào nhánh này cùng commit phiếu).
- Chỗ sai của bản 2 máy nêu (thẻ chia cho nhiều người, người nhận sau bị báo "đã nhận" sai) HẾT theo P6: 409 `GIFT_DA_NHAP` từ nay CHỈ là người khác đã nhập → "Mã này đã được dùng"; chính khách nhập lại → 200 `da_nhap_truoc: true`.
- Làm 4 chỗ máy đã liệt kê ở `## Câu hỏi` + phần UI bản 3; chạy lại kiểm, soát độc lập vòng mới (bản 3 là phạm vi mới — đếm lại từ vòng 1), cổng, `HEAD ĐÃ KIỂM`.
Làm tiếp: `/lam-viec KH-QUA-1 tiep`.
