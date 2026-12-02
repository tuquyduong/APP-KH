# KH-MUA-4 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KH-MUA-4`; cây sạch (không file sửa dở); fetch OK.
- HEAD = FETCH_HEAD = `bdc7c6a` (hai SHA bằng nhau, không cần kéo).
- `git log --oneline -3`:
  - `bdc7c6a PHIEU: KH-MUA-4`
  - `f2a7e86 TIEN-DO: KH-MUA-3 + KH-ND-4 xong (PR gop); mo KH-MUA-4 (Sonnet: khong lo ma vi tri o Chi tiet / Lich su don + hop "Ahamove hieu la"; nhac chon Phuong moi khi co ten quan cu); demo Van khan theo QD 02.12 (ruou -> tra, ruou nep -> nep cam); quyet dinh 02.12 lech phieu MUA-3`
  - `2ce864c Merge pull request #53 from tuquyduong/viec/KH-ND-4`
- Có commit `PHIEU: KH-MUA-4`.

## Ghi chú máy
- Chưa có hook Stop đòi `git config` / amend / rebase ở bước này.

## Tiến độ (giữa chừng)
- Bài mới `cong_cu/thu_KHMUA4.js`: gốc 29 đạt · 23 hỏng (đỏ); sau vá 52 đạt · 0 hỏng (có Chromium 390); `KHONG_TRINH_DUYET=1` = 13 ca (`SỐ CA` đã ghi).
- `npm test`: 76 đạt · 1 hỏng — hỏng duy nhất là `thu_KHND3e.js` do kho NÔNG (bài đọc lịch sử git của KH-ND-3e); `git fetch --unshallow` rồi chạy lại: 43 đạt · 0 hỏng. Không liên quan (`src/datDon.js` không đổi).
- Soát kế hoạch bằng agent phụ: nhận 3 ý (thêm `!dv` ở A3; thêm ca "chọn Phường trước rồi gõ quận cũ" và "đã định vị trước khi /toi về"; ghi Phát hiện bên dưới). Giữ `nhanChip` không cắt 120, tiền tố "Quận/Huyện/Thị xã/Q./H." và khoá `hien.gh.huyenCu` (luật §11 mọi khối mới phải ẩn / hiện được).
- (đã xong ở các mục dưới: `--day-du`, `/ra-soat`, cổng, báo cáo.)

## Báo cáo /ra-soat (vòng 1) — chép nguyên từ agent soát độc lập
```
ĐẠT (không có lỗi chặn; có lỗi nhẹ và vài mục chờ ghi bằng chứng)
LỖI TÌM ĐƯỢC:
- cong_cu/thu_KHMUA4.js:158,165,177 — ba ca A3 chờ waitForTimeout(1500) rồi chỉ kiểm sự VẮNG MẶT; hai ca a3-go-phuong, a3-da-dinh-vi không có bằng chứng dương rằng /toi đã về (chỉ a3-go-duong kiểm tên "Linh"). Trên gốc vẫn đỏ thật; chỉ là độ bền / flaky. — K3
- cong_cu/thu_KHMUA4.js:68-70 — ba ca "đọc nguồn" bằng regex có thể xanh suông (vd `{ ['diaChi']: giao.diaChi }` kèm hai nhanChip thừa vẫn qua). Ở cổng GitHub (KHONG_TRINH_DUYET=1) chỉ ba ca marker canh nối dây; Chromium thì canh đúng hành vi. Nhẹ vì §9 chấp nhận. — K3
- src/diaChiGiao.js:95 — chú thích tachDiaChi còn ghi "(cắt 120)" nhưng hàm đã có tham số toiDa. — K7/đồng bộ
- KhoiGiao.jsx:207-209 + diaChiGiao.js:113 — nhanChip bỏ cắt 120 cũng đổi chữ trên CHIP; bấm chip gọi tachDiaChi có cắt 120 → nhãn chip có thể dài hơn chữ điền vào ô (hiếm, dia_chi ≤ 200, CSS chip đã overflow-wrap). — K5 nhẹ
- trang_thai.md (Phát hiện) — "HoSo.jsx:111,121" chưa chuẩn (111 là useState, 118 là ô nhập, 121 là nút Lưu). — K1 nhẹ
NGHI NGỜ:
- K5(a) effect điền hồ sơ (KhoiGiao.jsx:45-52): không thấy lỗi; o, dv lấy từ render lúc kh đổi nên không cũ; daDien chặn /toi lần 2. Chưa có ca "hồ sơ kiểu cũ (…, Đống Đa) tự điền rồi hiện nhắc A4".
- K5(b) dòng nhắc (KhoiGiao.jsx:179,217): không chặn, không đếm lần bấm, không che lỗi khác. Hai BaoDong role="alert" có thể hiện cùng lúc (đã ghi Phát hiện); nhắc hiện ngay khi gõ đủ tên huyện (gõ dở "Thanh Xuân" trước "Thanh Xuân Bắc" sẽ nháy) — UX.
- K5(d) coTenHuyenCu: gần như mọi tên huyện cũ trùng tên đơn vị mới; khách gõ tên phường mới trần ("…, Hoàn Kiếm") mà chưa chọn ô Phường cũng bị nhắc — đúng ý, không false positive nguy hiểm.
- K5(c) nhanChip ở Chi tiết / Lịch sử đơn: địa chỉ POS dạng cũ giữ nguyên chữ; chữ có tên khớp phường mới được thêm "Phường …" — chấp nhận.
- Giao diện §5: dòng nhắc mới chưa có ảnh so ở 360/430, không có so_anh/; phiếu A5 chỉ đòi Chromium 390 và dòng dùng lại gh-bao → không tính lỗi.
K4 — đường song song: đã xử lý Don.jsx:34,37 · KhoiGiao.jsx:209 (chip) · :223 (hộp "hiểu là"). Không in, không cần xử lý: TheoDoiDon.jsx:156, KhoiGiao.jsx:48,70, giaoHang.js:61-71, tomTatLuu.js, luongDangNhap.js:26-30, DangNhap.jsx:47,184. Chưa xử lý, ngoài Phạm vi, xác nhận ĐÚNG như Phát hiện: HoSo.jsx:111,118 và kehoach.js:394 → VanKhanMan.jsx:74,85 (văn khấn là chỗ lộ nặng nhất). Hợp đồng HOP_DONG_API_KH.md:361: dia_chi hồ sơ "MỘT địa chỉ dùng chung với quầy". Không còn chỗ in thứ tư.
K1: khẳng định đều có căn cứ trừ "npm test 76/1 → 43/0" mơ hồ (43 là kết quả riêng thu_KHND3e).
Đường tiền: không đụng tiền (api.js, datDon.js, giá, ví, điểm, thân gửi POS không đổi).
K10 / §11: ha_no_chu.js lệch 0 tệp; khoá gh.huyenCu, hien.gh.huyenCu có, BaoDong gắn data-nd; không CSS / màu mới.
NGHIỆM THU: 6/8 mục đủ bằng chứng · thiếu: (a) npm test cuối + --day-du ở HEAD cuối + cổng tinh chưa ghi trong trang_thai.md; (b) cổng chay + HEAD ĐÃ KIỂM — chờ phiên chính làm sau soát. A1 ĐẠT (Don.jsx:34,37 + a1-don / a1-khong-tach) · A2 ĐẠT (KhoiGiao.jsx:223 + a2-hieu) · A3 ĐẠT (KhoiGiao.jsx:49-51 + 4 ca) · A4 ĐẠT (diaChiGiao.js:119-121, KhoiGiao.jsx:179,217, nd/giaoHang.js:34-35) · A5 bài mới + đỏ trên gốc ĐẠT · K10 không tăng ĐẠT · Phạm vi / Cấm ĐẠT.
ĐƠN GIẢN: không phần nào quá phức tạp; ba điểm nhẹ — DAU_HUYEN (tiền tố Quận / Huyện / Thị xã / Q. / H.) là thêm ngoài chữ phiếu; tham số toiDa của tachDiaChi chỉ nhanChip dùng (gọn hơn: hàm nội bộ tach(s, toiDa)); hien.gh.huyenCu cần giữ (§11).
CHƯA SOÁT ĐƯỢC: hiển thị máy thật (điện thoại, Zalo, chữ phóng to) của dòng nhắc ở 360/430; POS có tự lưu địa chỉ đơn giao (có Plus Code) vào khach.dia_chi không; chữ thông báo / hoá đơn do POS dựng; cổng chay và --day-du ở HEAD cuối.
BÀI HỌC: (1) bài bất đồng bộ kiểm "không bị ghi đè" phải kèm bằng chứng dương rằng sự kiện muộn đã xảy ra, hoặc chờ theo điều kiện thay vì waitForTimeout cố định — nguyên tắc K3; (2) "không lộ mã vị trí" nên có bộ kiểm cho mọi chỗ in địa chỉ POS cho khách (grep dia_chi / diaChi ngoài danh sách cho phép phải qua nhanChip / boMaCuoi) thay vì danh sách tay — K4 chưa có khoá; (3) ca đọc nguồn bằng regex chỉ là lớp phụ cho cổng không trình duyệt, mọi chuyển đổi hiển thị cần ca Chromium kiểm ĐẦU RA.
```
### Xử lý sau soát vòng 1
- Lỗi K3 (chứng cứ /toi đã về): SỬA — ba ca A3 nay chờ theo điều kiện `.gh-ten === 'Linh'` và ghi thành ca riêng; thêm ca `a4-ho-so-cu` (hồ sơ kiểu cũ tự điền rồi nhắc). Bài đổi: gốc 34 đạt · 24 hỏng, sau vá 58 đạt · 0 hỏng (chép vào `bang_chung_do.txt`); `SỐ CA` (KHONG_TRINH_DUYET=1) vẫn 13.
- Chú thích "(cắt 120)": SỬA. K1 HoSo.jsx số dòng: SỬA (xem Phát hiện).
- Ca regex đọc nguồn xanh suông: GIỮ (lớp phụ cho cổng không trình duyệt; Chromium canh đầu ra).
- Chip dài hơn chữ điền vào ô, tham số `toiDa`, tiền tố Quận / Huyện: GIỮ, đã ghi ở Phát hiện (thay đổi nhỏ, không đổi chữ ký hàm đã xuất).
- Nháy dòng nhắc khi gõ dở / hai BaoDong cùng hiện: GIỮ, chủ quán xem.

## Câu hỏi
(chưa có)

## Phát hiện
- `src/pages/HoSo.jsx:111,118` (ô sửa địa chỉ hồ sơ) và `src/kehoach.js:394` → `VanKhanMan.jsx:74,85` (điền sẵn mục "Địa chỉ" rồi đưa vào bài văn khấn / dòng tín chủ — chỗ lộ nặng nhất) in `dia_chi` hồ sơ nguyên chữ — nếu hồ sơ có Plus Code ở cuối, khách sẽ thấy mã. Ngoài Phạm vi KH-MUA-4, không sửa; đề xuất việc nhỏ dùng `boMaCuoi`. Chưa rõ POS có tự lưu địa chỉ đơn giao (kèm mã) vào `khach.dia_chi` không (HOP_DONG_API_KH.md:361: "MỘT địa chỉ dùng chung với quầy") — chủ quán hỏi chat POS.
- Ngoài chữ phiếu (giữ có lý do): tiền tố "Quận / Huyện / Thị xã / Q. / H." ở `coTenHuyenCu` (khách hay gõ "Quận Đống Đa"); `nhanChip` không cắt 120 (Chi tiết đơn không mất chữ), nên chip có thể dài hơn chữ điền vào ô khi địa chỉ POS > 120 và không tách được (hiếm).
- Hai `BaoDong` dưới ô đường (`gh.thieuSo`, `gh.huyenCu`) có thể hiện cùng lúc (đều `role="alert"`); chưa có quy định ưu tiên — chủ quán xem có cần.

## Kiểm cuối (HEAD 9dc6250, cây sạch)
- `node kiem_tra_truoc_khi_giao.js --day-du` (CÓ Chromium, 53 bài `thu_*` gồm `thu_KHMUA4` 58 ca + dựng vite + dist): 80 đạt · 0 hỏng.
- `thu_KHMUA4.js` có Chromium 390: 58 đạt · 0 hỏng (gốc: 34 đạt · 24 hỏng). `KHONG_TRINH_DUYET=1`: 13 ca (`SỐ CA` = 13).
- Cổng `tinh`: chỉ `✗ [A19]` (chờ dòng `HEAD ĐÃ KIỂM`, ghi ở cuối file này).
- Cổng `chay`, chạy ĐÚNG như GitHub (`KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . bdc7c6a^ HEAD viec/KH-MUA-4`): `✓ CỔNG CHẠY ĐẠT`.
- Lần chạy cổng `chay` trước đó trên máy này KHÔNG đặt `KHONG_TRINH_DUYET=1` (có Chromium) ra 3 lý do: `✗ [A16]` (bài đếm 58 ca có trình duyệt ≠ `SỐ CA` 13 — đúng như CLAUDE.md §9, đếm của máy ≠ của GitHub), `✗ [A13]` và một lý do nữa mà tôi KHÔNG đọc được vì chỉ lấy 25 dòng cuối. Chưa rõ nguyên nhân A13 ở lần đó (cùng lệnh `--day-du` chạy riêng ở HEAD cho 80 đạt · 0 hỏng, và chạy kiểu GitHub thì cổng ĐẠT) — nghi trùng lúc máy bận / hết giờ khi chạy hai việc nặng song song, nhưng đó là suy đoán, chưa kiểm.
- Khi làm: người gác chặn `git stash` → bằng chứng đỏ lấy bằng `git archive bdc7c6a` ra thư mục nháp; kho nông làm `thu_KHND3e` đỏ giả, `git fetch --unshallow` là hết (đã làm).

## Báo cáo 7 mục
1. **VIỆC**: KH-MUA-4 — không lộ mã vị trí (Plus Code) cho khách + nhắc chọn Phường mới khi ô đường có tên quận / huyện cũ.
2. **ĐÃ SỬA**: A1 `Don.jsx:34,37` hiện `nhanChip(giao.diaChi)` (Chi tiết + Lịch sử đơn); A2 `KhoiGiao.jsx` hộp "Ahamove hiểu là" qua `boMaCuoi`; A3 `KhoiGiao.jsx:45-52` điền hồ sơ chỉ khi ô đường + Phường đều trống và chưa định vị; A4 `coTenHuyenCu` + dòng nhắc `gh.huyenCu` (khoá `hien.gh.huyenCu` ẩn / hiện) ở `KhoiGiao.jsx`; `diaChiGiao.js`: `boMaCuoi`, `coTenHuyenCu`, `tachDiaChi(s, toiDa)` (`nhanChip` không cắt 120); `nd/giaoHang.js` hai khoá mới. Không CSS / màu mới.
3. **BÀI THỬ**: `cong_cu/thu_KHMUA4.js` mới — gốc 34 đạt · 24 hỏng, vá 58 đạt · 0 hỏng, `SỐ CA` 13; `--day-du` 80 đạt · 0 hỏng; cổng `tinh` chỉ A19 chờ; cổng `chay` kiểu GitHub ĐẠT. Phiếu A5 ánh xạ: A1 ↔ `a1-don`, `a1-khong-tach` + thuần nhanChip; A2 ↔ `a2-hieu` + thuần boMaCuoi; A3 ↔ `a3-go-duong`, `a3-go-phuong`, `a3-da-dinh-vi`, `a3-doi-chung`; A4 ↔ `a4-nhac`, `a4-chon-truoc`, `a4-ho-so-cu` + thuần coTenHuyenCu; khoá mới ↔ ca F + `kiemDanhMuc`; K10 không tăng (agent soát chạy `ha_no_chu.js`: lệch 0).
4. **ĐÃ RÀ K4**: grep `dia_chi|diaChi|diaChiAhamove` trong `src/` — đã xử lý 3 chỗ in cho khách (`Don.jsx` ×2 dòng, hộp hiểu là; chip đã dùng `nhanChip`); không in: `TheoDoiDon.jsx:156` (chỉ ghi chip, cần giữ mã). Còn 3 điểm ngoài Phạm vi: `HoSo.jsx:111,118`, `kehoach.js:394` → `VanKhanMan.jsx:74,85` (xem Phát hiện).
5. **CHƯA KIỂM**: giao diện trên điện thoại / trình duyệt Zalo / chữ phóng to ở 360 và 430 (chỉ đo ở 390; không có `so_anh/`, `doi_chieu_demo.md` — khối giao là mẫu chủ quán duyệt, không có trong demo, dòng nhắc dùng lại lớp `gh-bao`); POS có tự lưu địa chỉ đơn giao kèm mã vào `khach.dia_chi` hay không; nguyên nhân A13 ở lần chạy cổng có Chromium. Chủ quán thử tay: (1) mở một đơn giao cũ ở Tài khoản › Đơn hàng — dòng "Giao tận nơi · …" không còn dãy chữ-số có dấu +; (2) ở Thanh toán › Giao tận nơi gõ ô đường "12 Nguyễn Chí Thanh, Láng Thượng, Đống Đa" — hiện dòng nhắc, chọn Phường thì mất.
6. **GIT**: nhánh `viec/KH-MUA-4`, đã push; không PR, không merge. Các commit: `03f3110`, `7b1d54e`, `727f32d`, `de1d9fb`, `0d195fc`, `d093c51`, `52a7123`, `9dc6250` (+ commit ghi mục này).
7. **BÀI HỌC**: xem mục dưới.

## Bài học
- KHOÁ (đã làm): ba ca A3 "không bị ghi đè" nay kèm ca chứng cứ dương `/toi đã về` và chờ theo điều kiện (`thu_KHMUA4.js`).
- NGUYÊN TẮC (đề xuất, ngoài Phạm vi — `KHUON_LOI.md` không trong Phạm vi): K-bài-thử-bất-đồng-bộ — Đã gây: ba ca A3 xanh suông nếu máy chậm. Dấu hiệu: ca kiểm "KHÔNG đổi" sau `waitForTimeout` cố định. Chặn: luôn kèm ca chứng cứ sự kiện muộn đã xảy ra, chờ theo điều kiện.
- KHOÁ (đề xuất): bộ kiểm "mọi chỗ in địa chỉ POS cho khách phải qua `nhanChip` / `boMaCuoi`" (grep `dia_chi`/`diaChi` ngoài danh sách cho phép) — K4 hiện chỉ có danh sách tay; kèm việc nhỏ dùng `boMaCuoi` ở `HoSo.jsx` / `kehoach.js`.
- NGUYÊN TẮC (đề xuất): chạy cổng `chay` ở máy có Chromium phải đặt `KHONG_TRINH_DUYET=1` và lấy đủ đầu ra (không chỉ `tail -25`); đã là CLAUDE.md §9 nhưng bị quên một lần ở việc này → có thể thêm ví dụ lệnh vào `/lam-viec`.
- BỎ: kho nông làm `thu_KHND3e` đỏ giả — chỉ do phiên mở từ bản chụp nông; bước 1.3 của `/lam-viec` đã có `--unshallow`.

HEAD ĐÃ KIỂM: 9dc6250
