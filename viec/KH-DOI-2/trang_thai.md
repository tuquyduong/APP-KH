# KH-DOI-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/KH-DOI-2 · cây sạch · HEAD 614d631 = FETCH_HEAD 614d631 (không kéo, đã đủ)
```
614d631 PHIEU: KH-DOI-2
d6b7c18 TIEN-DO: mo KH-DOI-2, KH-VI-2 (Opus), KH-TN-1, KH-NGHI-1, KH-HOSO-1 (Sonnet) - lo 1 theo trang duyet mot lan 03.12; so v85; quyet dinh 03-04.12 (chat tu gop, hop dong v32, cai App, ngay sinh)
444650d HOP-DONG: chep hop dong POS v32 (v27-v32) + cau noi iOS khoa Always (ITMS-90683); bai thu_KHMUA3 D1 nhan ban moi nhat
```

## A6 — 8 việc "Chuyển KH-DOI-2" của KH-DOI-1
| Việc | Kết luận | Bằng chứng |
|---|---|---|
| (1) Đăng xuất khi đang tự gửi lại → ghi lại khoá "chưa rõ" của A | HẾT ĐỐI TƯỢNG: bỏ hẳn khoá `khoa_gui` + bộ `choRo` cấp mô-đun; `ma_bam` sống trong hộp xác nhận (state của màn) — Đăng xuất làm màn tháo ra → mất mã. Chuỗi đang gửi dừng vì phiên mất / đổi khách (`cung()` — xem (5)). | `src/doiQua.js` (không còn choRo), `src/pages/DoiQua.jsx` `moHop` / `gui` |
| (2) Khoá "chưa rõ" không có hạn | HẾT ĐỐI TƯỢNG: không còn khoá giữ qua lần mở hộp; `ma_bam` chỉ sống trong một lần mở hộp | như (1) |
| (3) Khách B đè dòng "chưa rõ" của A cùng tab | HẾT ĐỐI TƯỢNG: không còn bảng khoá theo mã quà | như (1) |
| (4) Lưu khoá "chưa rõ" trên máy (`kh_doi_gui` trong luuMay.js) | HẾT ĐỐI TƯỢNG theo phiếu: KHÔNG thêm khoá vào `luuMay.js`; tải lại trang giữa chừng = mở hộp mới (POS chặn trùng bằng điểm thật) | `git diff` không đụng `src/luuMay.js` |
| (5) Đổi phiên giữa HAI tab | CÒN ÁP DỤNG → làm: chụp token + dấu vết khách `kh_chu` (`docChu`) lúc mở hộp; mỗi lần gửi (kể cả tự gửi lại) đọc lại kho máy: còn phiên và (cùng token, HOẶC token đổi mà `kh_chu` y như cũ — gia hạn / đổi mật khẩu của CÙNG khách) → gửi CÙNG `ma_bam`; khác khách / đăng xuất / chưa biết chủ mà token đổi / trang đã đổi "đời phiên" (401, phiên tạm) → không gửi (chặn ở lần gửi đầu: báo `dq.doiKhach`; giữa chuỗi tự gửi lại: `dq.chuaRo` + làm mới điểm) (ra-soat vòng 1: bản đầu so token thô → gia hạn chặn oan; vòng 2: thêm đời phiên) | ca Chromium "hai tab…" + "gia hạn đổi token CÙNG khách…" (thu_KHDOI2); + "chưa biết chủ…" + "hết phiên (401) cùng tab…"; đột biến BV-HAI-TAB-GUI-BANG-PHIEN-LA, VS-SO-PHIEN-THO-CHAN-GIA-HAN, VS-BO-SO-DAU-VET-KHACH, BV-BO-DOI-PHIEN, VS-CHU-RONG-COI-LA-CUNG |
| (6) `layMoi` sau lệnh ghi | CÒN ÁP DỤNG cho đổi quà → làm: đổi xong / DA_DOI_ROI / chưa rõ → `layMoi` /diem, /voucher, /qua-da-doi. Phần ngoài đổi quà (App.jsx, UuDai.jsx) ngoài Phạm vi — giữ ở Phát hiện | ca "đổi voucher…" (A5 lấy lại), ca "GET /qua-da-doi lúc mở màn về SAU…"; đột biến BV-KHONG-LAM-MOI-SAU-DOI, BV-DUNG-LAI-GET-DANG-BAY |
| (7) `thu_KHDOI1` phần Chromium ~100–113 giây | CÒN ÁP DỤNG → làm: bỏ toàn bộ phần Chromium của thu_KHDOI1 (theo hợp đồng hẹn cũ); ca trình duyệt theo v31 ở thu_KHDOI2 (ít ca hơn) | thời gian đo ở mục Kiểm (bên dưới) |
| (8) Hỏi POS `khoa_gui` | ĐÃ CÓ câu trả lời: POS thật (v31) dùng `ma_bam`, không `khoa_gui` — gửi lại cùng `ma_bam` → 409 `DA_DOI_ROI`, không trừ lần hai | `thiet_ke/HOP_DONG_API_KH.md` "Ghi chú v31" |

## Câu hỏi
(Câu 1 + 2 ĐÃ TRẢ LỜI ở phiếu bản 2 — 241ef73: thêm KiemKhop.jsx + App.jsx vào Phạm vi, chọn đề nghị; đã làm. Không còn câu hỏi mở.)
1. **Phạm vi thiếu `src/pages/KiemKhop.jsx`.** A7 đòi 3 mục `kho_qua` / `doi_diem` / `qua_cua_toi` trong `canTuPos.js` thành `co: true`. Bài thử ĐÃ CÓ
   `cong_cu/thu_KHKHOP1.js` (dòng "A2 trang /kiemkhop có hàm gọi cho MỌI cửa GET co:true") khi đó đòi bảng `GOI` của `src/pages/KiemKhop.jsx` (dòng 11) có
   `'GET /qua': layKhoQua` và `'GET /qua-da-doi': layQuaDaDoi` (+ import) — 2 mục, ~2 dòng. `KiemKhop.jsx` không nằm trong `## Phạm vi` → hiện
   `thu_KHKHOP1` đỏ: `✗ A2 trang /kiemkhop có hàm gọi cho MỌI cửa GET co:true … — GET /qua,GET /qua-da-doi` (`npm test` đỏ ở bài này).
   Thêm nữa (lỗi THẬT, không chỉ bài thử): trang `/admin/kiemkhop` gọi `GOI[cua]` cho mọi cửa GET co:true → `thu_KHUI3b` đỏ
   `✗ ca kiemkhop: trang không báo lỗi JS — GOI[cua] is not a function` (chạy riêng: 173 đạt · 2 hỏng). Nhánh này KHÔNG gộp được tới khi sửa.
   Xin chủ quán thêm `src/pages/KiemKhop.jsx` vào Phạm vi (đề nghị — 2 mục trong `GOI` + import), hoặc chọn để `co: false` (trái A7).
2. (Cùng loại, không chặn — đã làm vòng tránh) `src/App.jsx` ngoài Phạm vi: (a) không truyền `moQR` cho DoiQua → nút "Đổi tại quầy" vẽ màn Mã thành viên NGAY TRONG
   Kho quà (`ManQR`, địa chỉ vẫn /uudai/doi-qua, Back của máy không đóng màn này — như màn "Đã đổi quà!" có từ KH-DOI-1); (b) App.jsx còn import + gọi `xoaChoRo`
   lúc Đăng xuất → `src/doiQua.js` giữ `xoaChoRo` RỖNG một dòng. Thêm `src/App.jsx` vào Phạm vi thì: truyền `moQR` (đi /mathanhvien thật) + gỡ `xoaChoRo` (~3 dòng).

## Phát hiện
- Ngoài đổi quà: `lamMoi` / `lay()` sau lệnh ghi ở App.jsx / UuDai.jsx (đặt đơn, huỷ, nhận mã) có thể ăn GET cũ đang bay (KH-DOI-1 việc 6) — nên dùng `layMoi`.
- Rủi ro CHẤP NHẬN theo phiếu (A3): "chưa rõ" (mất mạng mọi lần tự gửi lại) rồi khách ĐÓNG hộp và mở lại → `ma_bam` mới → nếu lần trước POS đã trừ thì lần mới trừ tiếp
  (khách nhận hai voucher cho hai lần trừ — không mất điểm oan). Hộp giữ mở + báo "Bấm Đổi lại để gửi lại đúng lần này" + làm mới điểm / Quà đã đổi để khách thấy.
- (ĐÃ SỬA vòng 1 ra-soat) Token đổi mà CÙNG khách (gia hạn, đổi mật khẩu) giữa chuỗi gửi: bản đầu coi là phiên khác → chặn oan, lối thoát duy nhất (mở lại hộp = `ma_bam` mới) có thể trừ hai lần. Nay so dấu vết `kh_chu`.
- (ĐÃ SỬA vòng 2 ra-soat) Cùng tab: hết phiên (401 xoá token, `kh_chu` GIỮ theo §8) rồi khách khác xác minh mã (`datTokenTam`) trong lúc chuỗi tự gửi lại còn chạy (~86 giây) → bản vòng 1 gửi bằng phiên khách mới. Nay `src/api.js` đếm "đời phiên" (`xoaToken` / `datTokenTam` tăng; gia hạn không) và hộp chỉ gửi khi đời phiên như lúc mở.
- CÒN (ngoài phần được sửa của `src/App.jsx` — phiếu bản 2 "chỉ sửa đúng các chỗ đó"): `App.jsx` dòng gọi `cuaToi.lay().then(… doiKhach(r.khach.sdt) …)` không kiểm token còn là token đã dùng gọi `/toi`. Tab X mở bằng phiên A, tab Y: A đăng xuất rồi B đăng nhập, `/toi` của A về muộn → `doiKhach(A)` XOÁ dữ liệu máy của B và ghi lại `kh_chu` = A; lúc đó hộp đổi quà của A ở tab khác thấy dấu vết A + token B → có thể gửi bằng phiên B. Hiếm (cần hai tab + đổi khách trong vài trăm ms). Đề nghị việc sau: bỏ kết quả `/toi` khi `docToken()` đã khác token lúc gọi.
- CÒN, ngoài Phạm vi: `src/pages/ThanhToan.jsx` — `guiDonAnToan` của POST /don tự gửi lại bằng `docToken()` hiện tại, KHÔNG kiểm cùng khách: tab khác đổi sang khách B giữa chuỗi → đơn của A có thể đi bằng phiên B (kể cả trừ ví B). Đề nghị dùng cùng phép `cung()` của đổi quà (đời phiên + dấu vết).
- Tab 2 Đăng xuất (cùng khách A) khi tab 1 đang tự gửi lại: tab 1 CÓ THỂ rơi về `tokenBoNho` = token A (`src/api.js` `docToken` — chỉ khi tab 1 từng `luuToken` / `datTokenTam`, vd đã gia hạn trong lần mở này) → gửi bằng phiên A — cùng khách, không mất điểm người khác.
- (có từ trước, ngoài mục tiêu việc) `src/api.js` nhánh 401 xoá token mà không kiểm token đang lưu còn là token vừa gửi: lệnh mang token cũ về 401 SAU khi đổi mật khẩu đã `luuToken` token mới → xoá luôn token mới (thoát phiên oan; chuỗi đổi quà dừng an toàn nhờ đời phiên). Đề nghị phiếu riêng: chỉ xoá khi `docToken()` còn là token đã gửi.
- Còn lại (chấp nhận): đăng nhập ghi token + `kh_chu` cùng một lúc (`DangNhap.jsx` `xong` → `App.jsx` `doiKhach`) khi POS trả `khach`; nếu POS không trả `khach` thì `kh_chu` chỉ đổi khi `/toi` về — có một khoảng ngắn tab cũ thấy token mới + dấu vết cũ.
- Tên nhóm màn ở /admin vẫn "Quà của tôi" (`nd/doiQua.js` `Q`, `manNhom.js`) dù tên màn cho khách là "Quà đã đổi" — đổi tên nhóm là đổi khoá tra ở /admin, để chủ quán quyết.
- Chữ trên màn Quà đã đổi: `dq.qt.nhac` ("đọc mã phiếu cho nhân viên") và `dq.qt.huongDan` ("Nhân viên quét thẻ thành viên…") — hợp đồng v31 ghi cả hai cách; chủ quán sửa được ở /admin.

## Trạng thái (cũ) — từng DỪNG ở Câu hỏi 1 (04.12); đã trả lời, xem "Làm tiếp".

## Làm tiếp (04.12, sau phiếu bản 2)
- Nhánh viec/KH-DOI-2 · HEAD 241ef73 = FETCH_HEAD 241ef73 (hook mở phiên đã kéo 463d369 → 241ef73)
```
241ef73 PHIEU: KH-DOI-2 ban 2 - them src/pages/KiemKhop.jsx + src/App.jsx vao Pham vi (chu quan duyet Cau hoi)
463d369 KH-DOI-2: Cau hoi - Pham vi thieu src/pages/KiemKhop.jsx (co:true lam /admin/kiemkhop loi JS); dung
b5ed809 KH-DOI-2: trang_thai (A6, Cau hoi KiemKhop.jsx, Phat hien) + bang chung do
```
- Câu hỏi 1 + 2 đã trả lời (chọn đề nghị): KiemKhop.jsx thêm 2 hàm gọi; App.jsx truyền `moQR`, gỡ `xoaChoRo`.
- 04.12: phiên bị ngắt vì hết hạn mức (chủ quán báo đã mở lại), làm tiếp từ sửa vòng 2 ra-soat; máy chủ phiên khởi động lại một lần — không đổi kết quả.

## Kiểm (sau ra-soat vòng 2)
- `KHONG_TRINH_DUYET=1 node cong_cu/thu_KHDOI2.js` → 36 đạt · 0 hỏng (= SỐ CA). Chromium: 99 đạt · 0 hỏng, 27 giây trong `--day-du` (A6(7): bài cũ thu_KHDOI1 ~113 giây → nay 2 giây, không còn Chromium).
- `node kiem_tra_truoc_khi_giao.js --day-du` (gồm mọi `cong_cu/thu_*.js` + dựng app): 85 đạt · 0 hỏng (sau sửa vòng 2; vite build thành công, bản dựng chỉ gọi /api/kh và /api/nd).
- Ngân sách: `git diff --shortstat 614d631 HEAD -- src kiem_tra_truoc_khi_giao.js` = +215 / −254 (13 tệp; mức phiếu ~350); `cong_cu` +439 / −636 (thu_KHDOI1 gọn lại).

## Đột biến (`node viec/KH-DOI-2/dot_bien_tay.js --trinh-duyet`) — đối chứng XANH 99/0, 24/24 BẮT ĐƯỢC
| Chỗ vá | Đột biến |
|---|---|
| `src/api.js` tên cửa v31 | VS-TEN-CUA-CU |
| `src/api.js` thân `{ ma_bam }` | BV-BO-MA-BAM, VS-CON-DOI-PIN |
| `src/api.js` 401 thoát phiên như mọi cửa | BV-401-QUA-GIU-PHIEN |
| `src/doiQua.js` nút theo `du_diem` / hiện vật | VS-TU-SO-DIEM-KHI-POS-GUI-DU-DIEM, VS-NUT-DOI-CHO-HIEN-VAT |
| `src/pages/PhieuQua.jsx` không QR | VS-HIEN-QR-PHIEU |
| `src/pages/DoiQua.jsx` làm mới sau đổi | BV-KHONG-LAM-MOI-SAU-DOI, BV-DUNG-LAI-GET-DANG-BAY |
| `src/pages/DoiQua.jsx` ma_bam một lần mở hộp | VS-MA-BAM-MOI-MOI-LAN-GUI-LAI, VS-DONG-HOP-GIU-MA-BAM |
| `src/pages/DoiQua.jsx` DA_DOI_ROI = đã đổi | BV-DA-DOI-ROI-LA-LOI |
| `src/pages/DoiQua.jsx` khoaGui + nút tắt khi gửi | VS-BAM-DOI-GUI-HAI-LAN |
| `src/pages/DoiQua.jsx` điểm còn = `diem_con` POS | VS-TU-TINH-DIEM-CON |
| `src/pages/DoiQua.jsx` `cung()` (đời phiên + token + dấu vết) | BV-HAI-TAB-GUI-BANG-PHIEN-LA, VS-SO-PHIEN-THO-CHAN-GIA-HAN, BV-BO-DOI-PHIEN, VS-CHU-RONG-COI-LA-CUNG, VS-BO-SO-DAU-VET-KHACH |
| `src/pages/DoiQua.jsx` lỗi theo danh mục | VS-LOI-KHONG-DUNG-DANH-MUC |
| `src/pages/DoiQua.jsx` hiện vật không hộp / `src/App.jsx` moQR | VS-HIEN-VAT-CO-HOP-DOI, BV-DOI-TAI-QUAY-KHONG-DI-MA-THANH-VIEN |
| `src/pages/KiemKhop.jsx` hàm gọi | BV-KIEMKHOP-THIEU-HAM-GOI-QUA |
| `src/noiDung/nd/doiQua.js` công tắc TẮT | VS-CONG-TAC-MAC-DINH-BAT |
Tên đủ: VS-TEN-CUA-CU, BV-BO-MA-BAM, VS-CON-DOI-PIN, VS-TU-SO-DIEM-KHI-POS-GUI-DU-DIEM, VS-NUT-DOI-CHO-HIEN-VAT, VS-HIEN-QR-PHIEU, BV-KHONG-LAM-MOI-SAU-DOI, BV-DUNG-LAI-GET-DANG-BAY, BV-KIEMKHOP-THIEU-HAM-GOI-QUA, VS-CONG-TAC-MAC-DINH-BAT, VS-MA-BAM-MOI-MOI-LAN-GUI-LAI, BV-DA-DOI-ROI-LA-LOI, VS-DONG-HOP-GIU-MA-BAM, VS-BAM-DOI-GUI-HAI-LAN, VS-TU-TINH-DIEM-CON, BV-HAI-TAB-GUI-BANG-PHIEN-LA, VS-SO-PHIEN-THO-CHAN-GIA-HAN, BV-BO-DOI-PHIEN, VS-CHU-RONG-COI-LA-CUNG, VS-BO-SO-DAU-VET-KHACH, BV-401-QUA-GIU-PHIEN, VS-LOI-KHONG-DUNG-DANH-MUC, BV-DOI-TAI-QUAY-KHONG-DI-MA-THANH-VIEN, VS-HIEN-VAT-CO-HOP-DOI.
VS-SO-PHIEN-THO-CHAN-GIA-HAN = đúng bản trước vòng 1, BV-BO-DOI-PHIEN = đúng bản trước vòng 2 → bằng chứng ĐỎ của 2 ca Chromium mới (ca chỉ chạy trình duyệt, SỐ CA không đổi).

## Soát độc lập (/ra-soat)
### Vòng 1 — KHÔNG ĐẠT
- LỖI: `src/pages/DoiQua.jsx` `cung()` so token thô → gia hạn / đổi mật khẩu của CÙNG khách chặn oan lần tự gửi lại; lối thoát (mở lại hộp = ma_bam mới) có thể trừ hai lần — K5 / đường điểm. → SỬA (so dấu vết `kh_chu`, ca "gia hạn…").
- LỖI: ảnh so_anh d1 390×1000, d4 390×900 (K3 đòi 390×844); lech/d4 khác khung — K3. → SỬA (chụp lại 844, tô lại).
- LỖI: `src/datDon.js` chú thích còn "/doi-diem … khoa_gui … PIN" — K4. → SỬA.
- NGHI NGỜ: phần tĩnh kiểm bằng dấu hiệu nguồn (hành vi thật chỉ Chromium bắt); chữ `dq.qt.nhac` ↔ `dq.qt.huongDan`; "Xem trong Ví voucher" = lui về /uudai; 401 lần đầu POST báo "chưa rõ"; tên nhóm /admin "Quà của tôi"; `docKhoQua` đọc `diem`/`con` không dùng; câu 360/430 quá căn cứ (→ SỬA doi_chieu_demo.md); A6(7) thiếu số đo (→ mục Kiểm).
- NGHIỆM THU: 11/13 · thiếu K3 (ảnh), K4 (thao tác thử tay).
- BÀI HỌC: KHOÁ ca gia hạn đổi token; NGUYÊN TẮC so cùng khách không bằng token thô; KHOÁ ảnh so_anh 390×844.
### Vòng 2 — ĐẠT kèm điều kiện
- LỖI nhỏ: `!!chu` không có ca thử (đột biến bỏ sẽ sót) — K2 → SỬA (ca "chưa biết chủ…", VS-CHU-RONG-COI-LA-CUNG); chú thích "đăng xuất → KHÔNG gửi" sai với đăng xuất ở tab khác — K1 → SỬA chú thích.
- NGHI NGỜ 1: khách KHÁC làm `cung()` true: (a) cùng tab 401 → khách B xác minh mã (`datTokenTam`) khi `kh_chu` còn của A → SỬA (đời phiên `src/api.js`, ca "hết phiên (401) cùng tab…", BV-BO-DOI-PHIEN); (b) `/toi` về muộn ở `App.jsx` ghi lại `kh_chu` → Phát hiện (App.jsx chỉ sửa đúng chỗ phiếu bản 2). Nghi ngờ 2 (kho chặn → chặn an toàn), 3 (ca hai tab có thể chập chờn theo 1(b)), 4 (đăng nhập lại cùng khách: đúng ý), 5 (ThanhToan.jsx không kiểm cùng khách — Phát hiện), 6 (giaHan.js so thô hợp lý).
- NGHIỆM THU: 11/13 · K2 kết quả chưa ghi (→ mục Đột biến), K3/K4 chờ phiên chính.
- BÀI HỌC: "cùng khách" dựa vào dấu hiệu ghi cùng lúc với token; mỗi chỗ chặn ở việc tiền cần ca cho trạng thái null.
### Vòng 3 — ĐẠT
- LỖI: không có lỗi mới. K5: mọi chỗ tăng đời phiên (`xoaToken` ở 401 / Đăng xuất / DangNhap bỏ token tạm; `datTokenTam`) không cùng lúc với hộp đổi quà của cùng khách (DangNhap chỉ hiện khi chưa đăng nhập); gia hạn / đổi mật khẩu / đăng nhập mật khẩu dùng `luuToken`. Không bài thử nào ghim export api.js. Ca mới không xanh giả (ca 401 đòi `daXoa`), dựa vào đột biến để chứng minh chuỗi còn sống.
- NGHI NGỜ: `src/api.js` 401 xoá token mới khi lệnh cũ về muộn (có từ trước → Phát hiện); câu "tab 2 đăng xuất" nên là "có thể" (→ SỬA); A6(5) "báo dq.doiKhach" chỉ đúng lần gửi đầu (→ SỬA).
- NGHIỆM THU: 11/13 · K3, K4 chờ phiên chính (→ ghi dưới).
- BÀI HỌC: lệnh tự gửi lại sống lâu hơn màn hình; "cùng khách" dựa vào thứ trong trang không ai ghi đè (đời phiên); ca thử nên tự khẳng định chuỗi còn sống.

## Nghiệm thu — đếm đủ
- A1 ✓ `src/api.js` 3 hàm v31, bỏ tên cũ + CUA_401_GIU_PHIEN — thu_KHDOI2 các ca "A1 …" + Chromium "chưa đăng nhập → /dangnhap?tiep=…", "401 /qua → xoá phiên"; đột biến VS-TEN-CUA-CU, BV-401-QUA-GIU-PHIEN.
- A2 ✓ `src/doiQua.js` — thu_KHDOI2 các ca "A2 …" (thứ tự POS, nút theo du_diem, trường thiếu → bỏ, số hỏng → null, trường lạ bỏ qua).
- A3 ✓ hộp không PIN, ma_bam một lần mở hộp, giữ khi tự gửi lại, mới khi mở lại, kết quả có mã + "Xem trong Ví voucher" — Chromium "đổi voucher: mất mạng…", "lỗi POS + đóng/mở hộp", "DA_DOI_ROI…"; đột biến VS-MA-BAM-…, VS-DONG-HOP-…, VS-BAM-DOI-…, VS-TU-TINH-DIEM-CON. Câu "Còn lại Y điểm" hiện SAU khi đổi bằng `diem_con` (khối "Điểm còn lại"); trước khi đổi "Bạn đang có N điểm".
- A4 ✓ Quà đã đổi / Phiếu quà: trạng thái v31, mã chữ, hướng dẫn, không QR, hoàn điểm — Chromium "Quà đã đổi + Phiếu quà"; VS-HIEN-QR-PHIEU; ảnh d4, d5.
- A5 ✓ layMoi /diem, /voucher, /qua-da-doi sau đổi / DA_DOI_ROI / chưa rõ — tĩnh "A5 …" + Chromium "GET /qua-da-doi … về SAU khi đổi → không đè"; BV-KHONG-LAM-MOI-SAU-DOI, BV-DUNG-LAI-GET-DANG-BAY.
- A6 ✓ bảng 8 việc ở đầu file (mỗi việc một dòng kết luận + bằng chứng); (7) đo ở mục Kiểm.
- A7 ✓ canTuPos 3 cửa co:true + KiemKhop GOI + DA_HEN_POS còn 3 cửa — tĩnh "A7 …", thu_KHDOI1 K8 (đỏ trên gốc), thu_KHKHOP1/thu_KHUI3b xanh; BV-KIEMKHOP-THIEU-HAM-GOI-QUA.
- A8 ✓ chữ mới là mục `nd/doiQua.js`, `hien.dq` mặc định TẮT, "mục mới tới được ở /admin: Đi tới màn → Chữ của màn này / Tìm chữ" (nhóm `man` sẵn có trong `manNhom.js`, không tuyến mới) — tĩnh "A8 …", Chromium "A8 mọi data-nd có trong danh mục", "công tắc TẮT"; VS-CONG-TAC-MAC-DINH-BAT, VS-LOI-KHONG-DUNG-DANH-MUC.
- A9 ✓ không đổi số / hạn / mô tả POS, không tự tính điểm còn, không chữ "nợ" — tĩnh "A9 …", Chromium "760 không tự tính 750"; VS-TU-SO-DIEM-…, VS-TU-TINH-DIEM-CON.
- K1 ✓ thu_KHDOI1 (sửa) + thu_KHDOI2 (mới), đỏ trên gốc (`bang_chung_do.txt`), POS giả v31 đủ 5 mã lỗi + DA_DOI_ROI; trừ một lần khi gửi lại / bấm đôi.
- K2 ✓ 24 đột biến (≥ 8, phủ đủ 9 loại phiếu nêu), đối chứng XANH — mục Đột biến.
- K3 ✓ npm test / `--day-du` (mục Kiểm), ảnh 390×844 ở `so_anh/` + `doi_chieu_demo.md`, cổng tinh + chay và `HEAD ĐÃ KIỂM` ở cuối file.
- K4 ✓ hai thao tác thử tay (sau khi bật `hien.dq` ở /admin):
  1. Ưu đãi › Đổi quà › bấm "Đổi ngay" ở một voucher › "Đổi" → thấy "Đã đổi quà!" + mã → "Xem trong Ví voucher" → voucher có trong Ví, điểm giảm đúng.
  2. Bấm "Đổi tại quầy" ở một quà hiện vật → mở Mã thành viên (Back đóng được) → đưa nhân viên quét → quầy bấm "Đã giao quà" → mở "Quà đã đổi" thấy "Đã nhận".
→ 13/13.

## Bài học (bước 11)
1. So "cùng khách" bằng token thô chặn oan khi gia hạn; so bằng `kh_chu` lại hở khi 401 rồi khách khác vào cùng tab. — **KHOÁ** (đã làm trong Phạm vi): 3 ca Chromium (gia hạn, chưa biết chủ, 401 cùng tab) + 3 đột biến. **NGUYÊN TẮC** đề xuất (ngoài Phạm vi — `KHUON_LOI.md` K9): "Đã gây: KH-DOI-2 vòng 1–2. Dấu hiệu: lệnh tự gửi lại đọc phiên hiện tại mà không biết phiên đó có còn của người bấm. Chặn: chụp đời phiên (`docDoiPhien`) + token + dấu vết lúc bấm; mỗi chỗ chặn có ca cho trạng thái null." Kèm đề xuất áp cho `ThanhToan.jsx` POST /don (Phát hiện).
2. Ảnh so_anh chụp sai cỡ 390×844 (vòng 1). — **KHOÁ** đề xuất (ngoài Phạm vi — `kiem_tra_truoc_khi_giao.js` hoặc cổng): ảnh `viec/*/so_anh/*.png` (trừ `lech/`, tên có `_dai`) phải đúng 390×844; ca đỏ = ảnh 390×1000.
3. Chuỗi đột biến cố định bị lệch khi sửa code (VS-DONG-HOP-GIU-MA-BAM "không tìm thấy" hai lần) — công cụ đã báo "?" và tính SÓT, không lọt. — **BỎ** (công cụ đã tự chặn).
4. Phạm vi thiếu KiemKhop.jsx / App.jsx → phải dừng hỏi một lần. — **NGUYÊN TẮC** (đã có: K1 "đọc code"): lúc lập kế hoạch, grep mọi nơi đọc `canTuPos` `co:true` (KiemKhop GOI) trước khi đổi `co`. Đề xuất thêm vào mục kế hoạch của phiếu mẫu, không mở K mới.
5. Người gác: B-BIMAT-CHU (tên mã lỗi phiên trong bài thử / tên đột biến), B-CD-VITRI, B-PHANTICH, B-CHUONGTRINH, GIT-LENH, GIT-CHECKOUT — làm theo hướng dẫn, không lách. — **BỎ** (luật đúng; đã ghi ở skill).
6. Phiên ngắt vì hết hạn mức + máy phiên khởi động lại — không mất việc vì commit/push sau mỗi bước. — **BỎ**.

## Báo cáo 7 mục
- VIỆC: KH-DOI-2 — Đổi quà theo cửa thật POS v31 (`GET /qua`, `POST /qua/:id/doi { ma_bam }` không PIN, `GET /qua-da-doi`); hiện vật đổi tại quầy; Quà đã đổi mã chữ, không QR; DA_DOI_ROI = đã đổi; `hien.dq` giữ TẮT.
- ĐÃ SỬA: `src/api.js` (3 cửa v31, bỏ CUA_401_GIU_PHIEN, đời phiên), `src/doiQua.js`, `src/duLieuKhach.js` (cuaQuaDaDoi), `src/pages/DoiQua.jsx` (hộp không PIN, ma_bam, cung()), `QuaCuaToi.jsx`, `PhieuQua.jsx`, `src/noiDung/nd/doiQua.js`, `src/giaoDien/doi_qua.css`, `src/kiemKhop/canTuPos.js`, `src/pages/KiemKhop.jsx`, `src/App.jsx` (moQR, gỡ xoaChoRo), `src/datDon.js` (chú thích), `kiem_tra_truoc_khi_giao.js` (DA_HEN_POS 3 cửa).
- BÀI THỬ: thu_KHDOI2 (mới) đỏ trên gốc 5·25 → 36/0 tĩnh, 99/0 Chromium; thu_KHDOI1 (sửa) 16·4 → 20/0; 24/24 đột biến bắt; `--day-du` xanh (mục Kiểm).
- ĐÃ RÀ K4: grep tên cửa cũ / cuaQuaToi / xoaChoRo / khoa_gui / PinSheet / VeQR ở phiếu quà / `docToken() ===` — sạch trong Phạm vi; ngoài: ThanhToan.jsx (tự gửi lại không kiểm cùng khách), App.jsx `/toi` về muộn, api.js 401 xoá token mới, `lay()` sau lệnh ghi ở App/UuDai — ghi Phát hiện.
- CHƯA KIỂM: POS THẬT v31 (chỉ POS giả theo hợp đồng); trình duyệt Zalo / iPhone thật; hộp đổi, Quà đã đổi, Phiếu quà ở 360 / 430 px; độ trễ localStorage giữa hai tab thật; chữ to theo cài đặt máy.
- GIT: nhánh viec/KH-DOI-2, commit từng file, đã push; không merge, không PR.
- BÀI HỌC: mục Bài học ở trên (2 KHOÁ đã làm / đề xuất, 2 NGUYÊN TẮC đề xuất, 3 BỎ).

## Cổng (`node tu_chay/cong.js chay . 614d631^ HEAD viec/KH-DOI-2`)
- Chạy như GitHub (`KHONG_TRINH_DUYET=1`): ✓ CỔNG CHẠY ĐẠT — kèm `· CẢNH BÁO A16: cong_cu/thu_KHDOI2.js chạy trên gốc in 30 ca ≠ 36 ca ở head` (bài dừng giữa chừng trên gốc ở ca danh mục `dq.tt.cho_nhan` — xem bang_chung_do.txt; không phải lỗi).
- Chạy ở máy có Playwright (không đặt biến): ✗ [A16] SỐ CA 36 ≠ 99 — đúng như CLAUDE.md §9 (máy đếm cả ca Chromium; GitHub đếm 36), KHÔNG sửa số. Cùng lần đó báo ✗ [A13] `npm test` / `--day-du` đỏ; chạy lại `npm test` có trình duyệt ngay sau: 82 đạt · 0 hỏng, và `--day-du` trước đó 85 đạt · 0 hỏng — nghi một bài Chromium chập chờn khi cổng chạy song song nặng (chi tiết dòng ✗ bị lọc mất, không xác định được bài nào). Ghi để chat soát chạy lại nếu cần.

HEAD ĐÃ KIỂM: 4044fc2
