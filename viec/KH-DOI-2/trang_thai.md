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
| (5) Đổi phiên giữa HAI tab | CÒN ÁP DỤNG → làm: chụp token + dấu vết khách `kh_chu` (`docChu`) lúc mở hộp; mỗi lần gửi (kể cả tự gửi lại) đọc lại kho máy: còn phiên và (cùng token, HOẶC token đổi mà `kh_chu` y như cũ — gia hạn / đổi mật khẩu của CÙNG khách) → gửi CÙNG `ma_bam`; khác khách / đăng xuất / chưa biết chủ mà token đổi / trang đã đổi "đời phiên" (401, phiên tạm) → không gửi, báo `dq.doiKhach` (ra-soat vòng 1: bản đầu so token thô → gia hạn chặn oan; vòng 2: thêm đời phiên) | ca Chromium "hai tab…" + "gia hạn đổi token CÙNG khách…" (thu_KHDOI2); + "chưa biết chủ…" + "hết phiên (401) cùng tab…"; đột biến BV-HAI-TAB-GUI-BANG-PHIEN-LA, VS-SO-PHIEN-THO-CHAN-GIA-HAN, VS-BO-SO-DAU-VET-KHACH, BV-BO-DOI-PHIEN, VS-CHU-RONG-COI-LA-CUNG |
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
- Tab 2 Đăng xuất (cùng khách A) khi tab 1 đang tự gửi lại: tab 1 rơi về `tokenBoNho` = token A (`src/api.js` `docToken`) → vẫn gửi bằng phiên A — cùng khách, không mất điểm người khác.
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
