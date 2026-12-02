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
- Còn: `--day-du`, cổng `tinh` + `chay`, `/ra-soat`, `HEAD ĐÃ KIỂM`, báo cáo 7 mục.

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
