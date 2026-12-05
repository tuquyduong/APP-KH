# KH-TN-1 — trạng thái

> **ĐỌC TRƯỚC:** từ đây tới dòng `# BẢN 2` là LỊCH SỬ BẢN 1 (03–04.12). Phiếu bản 2 (05.12) đã THAY: mọi chỗ nói "lời nhắc an toàn / khung vàng / `luuYAnToan` / câu hỏi tình trạng đặc biệt", đột biến `VS-AN-CA-LOI-NHAC-AN-TOAN-KHI-DUOI80`, `## Câu hỏi` 1–5 (đã được trả lời ở phiếu bản 2 mục 7), số dòng cũ, `## Thử tay` bản 1, `## Cổng` / báo cáo 7 mục bản 1 (HEAD `bbcb278`) — KHÔNG còn đúng với code. Sự thật hiện tại: phần `# BẢN 2` ở cuối file.

## Bước 1 (đối chiếu bản chụp)
- HEAD = FETCH_HEAD = dbafb0e (không kéo, đã đồng bộ), nhánh `viec/KH-TN-1`.
```
dbafb0e PHIEU: KH-TN-1
d6b7c18 TIEN-DO: mo KH-DOI-2, KH-VI-2 (Opus), KH-TN-1, KH-NGHI-1, KH-HOSO-1 (Sonnet) - lo 1 theo trang duyet mot lan 03.12; so v85; quyet dinh 03-04.12 (chat tu gop, hop dong v32, cai App, ngay sinh)
444650d HOP-DONG: chep hop dong POS v32 (v27-v32) + cau noi iOS khoa Always (ITMS-90683); bai thu_KHMUA3 D1 nhan ban moi nhat
```
- Kế hoạch: bước 3 không nhờ agent phụ soát riêng (việc thường, không tiền / bảo mật, ~60 dòng); soát độc lập làm ở bước 8 (`/ra-soat`).

## A3 — mọi chỗ App dùng thể chất khách (grep `klLuu|goiYMon|ketLuan|picks|TU_KHOA_MON|THE_CHAT` trong `src/`)
| Chỗ | Việc nó làm | Xử lý |
|---|---|---|
| `pages/TracNghiemKetQua.jsx` — lưới "Thức uống gợi ý tại quán" (`goiYMon().mon`) | gợi ý món theo thể | CHẶN: chỉ khi `hienGoiYTheChat(phuHop)` |
| cùng tệp — thẻ "Nên chọn / Nên hạn chế" + lưu ý (`luuYAnToan` / `luuYThuong`) | gợi ý theo thể | CHẶN: cùng điều kiện |
| `components/KhoiTheChat.jsx` — "Thức uống gợi ý:" (`g.tea`) và câu "Mức này còn nhẹ… thức uống X" | thức uống theo thể | CHẶN qua cờ `goiY` |
| `KhoiTheChat.jsx` — khối "Gợi ý chăm sóc" (`g.care`: nếp sinh hoạt, có câu nhắc món ăn) | CHẶN (soát vòng 2): `care` có món ăn theo thể (bullet đầu cả 9 nhóm "Ăn …"), cùng nội dung với `tea` đã ẩn; quyết định 2 "không hiện gợi ý theo thể chất ở đâu cả" | CHẶN qua cờ `goiY`; chủ quán muốn giữ → `## Câu hỏi` 1 |
| `KhoiTheChat.jsx` — Đặc điểm thường gặp; `moTaKetQua` (tên thể, kết luận tổng thể, điểm), `GhiChu` (xung đột, nhiều thể, **lời nhắc an toàn**) | MÔ TẢ thể chất / an toàn, không phải gợi ý món | GIỮ — phiếu: "kết quả (mô tả thể chất, lời nhắc an toàn) vẫn xem được đầy đủ dù chọn gì" |
| `components/OTracNghiem.jsx` (Trang chủ), `pages/TaiKhoan.jsx` dòng "Thể trạng của tôi", `pages/TracNghiem.jsx` thẻ "Kết quả đã lưu" | hiện TÊN thể đã lưu + lối mở kết quả | GIỮ — là lối xem kết quả, không gợi ý món |
| `pages/KeHoach.jsx` (`coKetQuaTn`) | chỉ hỏi "đã có kết quả chưa" để hiện lời mời làm khảo sát | GIỮ — không gợi ý |
| `pages/KeHoach.jsx` / `pages/TienIch.jsx` (`TU_KHOA_MON`, `ghepMon`) | món theo TIẾT KHÍ / MÙA (lịch), không theo thể chất khách | GIỮ — không đọc kết quả trắc nghiệm |
| `pages/Menu.jsx`, `menuLoc.js`, `pages/TrangChu.jsx` | KHÔNG có khối gợi ý theo thể chất (bài thu_KHTN1 khoá bằng grep: không `goiYMon` / `ketLuan`) | không có gì để chặn — xem Phát hiện 1 |

## Chỗ vá → đột biến (`node viec/KH-TN-1/dot_bien_tay.js [--trinh-duyet]`, đối chứng xanh 55 ca; 27 đột biến, MỌI cái ĐỎ — chạy lại sau soát vòng 3 ("TẤT CẢ ĐỘT BIẾN BỊ BẮT"); vòng 3 thêm VS-GHI-LAI-KET-QUA-DA-XOA, VS-GAN-NHAM-KET-QUA-MOI-TAB-KHAC, VS-LAM-LAI-CHUA-LUU-GHI-DE-BAN-CU; vòng 2: thêm BV-GOI-Y-CHAM-SOC-LUON-HIEN, VS-GHI-DE-BAN-TAB-KHAC; bỏ BV-THUC-UONG-GOI-Y-LUON-HIEN vì mã vá không còn khớp sau khi gộp vào một khối `goiY`)
| Chỗ vá | Đột biến (tên) |
|---|---|
| `tracNghiemLuu.hienGoiYTheChat` chỉ `tren80` | VS-GOI-Y-HIEN-KHI-DUOI80 · VS-GOI-Y-HIEN-KHI-CHUA-TRA-LOI |
| màn kết quả: lưới món / Nên chọn bọc `coGoiY` | VS-LUOI-MON-LUON-HIEN · BV-NEN-CHON-LUON-HIEN |
| `KhoiTheChat` cờ `goiY` (một điều kiện che cả "Gợi ý chăm sóc" lẫn "Thức uống gợi ý" — cùng khối) | BV-CAU-MUC-NHE-LUON-HIEN · BV-GOI-Y-CHAM-SOC-LUON-HIEN |
| `datPhuHop` đọc lại bản trên máy, chỉ ghi khi CÙNG kết quả đang xem (`ngay` khớp) | VS-GHI-DE-BAN-TAB-KHAC · VS-GHI-LAI-KET-QUA-DA-XOA · VS-GAN-NHAM-KET-QUA-MOI-TAB-KHAC (hai tab, Chromium) |
| kết quả làm lại CHƯA lưu: trả lời chỉ ở bộ nhớ, không đè bản đã lưu cũ | VS-LAM-LAI-CHUA-LUU-GHI-DE-BAN-CU (Chromium) |
| lời nhắc an toàn không phụ thuộc câu trả lời | VS-AN-CA-LOI-NHAC-AN-TOAN-KHI-DUOI80 |
| công tắc /admin tắt khối hỏi → không gợi ý | VS-CONG-TAT-KHONG-CHAN-GOI-Y |
| `luuLai` / `hien` đưa `phuHop` vào state (mở lại bản lưu trong cùng phiên) | VS-LUU-LAI-STATE-PHUHOP-NULL · VS-HIEN-TU-BAN-LUU-ROI-PHUHOP |
| `ghiKetQua` / `docKetQua` chỉ 2 giá trị | VS-GHI-NHAN-GIA-TRI-LA · VS-DOC-NHAN-GIA-TRI-LA |
| `xoaKetQua` xoá cả `phuHop` (một khoá) | BV-KHONG-XOA-PHUHOP-KHI-XOA-KET-QUA |
| `luuLai` / `rutGon` mang `phuHop` | BV-LUU-LAI-ROI-PHUHOP · BV-RUT-GON-ROI-PHUHOP |
| `datPhuHop` ghi NGAY khi đã lưu | BV-KHONG-GHI-NGAY-KHI-DA-LUU · BV-CHUA-GHI-KHI-CHON-SAU-KHI-LUU-O-CHROMIUM |
| làm lại → kết quả mới không mang `phuHop` cũ | VS-LAM-LAI-GIU-PHUHOP-CU |
| không gửi mạng | VS-GUI-MANG-PHUHOP · VS-GUI-MANG-PHUHOP-O-MAN |
| danh mục /admin | BV-BO-MUC-CONG-TAC-HIEN · VS-MUC-PHU-HOP-SAI-NHOM-MAN |
| nút "Đổi" mở lại hai nút | VS-DOI-KHONG-MO-LAI-NUT |

## Nghiệm thu từng mục (bằng chứng)
- A1 — `thu_KHTN1` Phần 1 (ghi / đọc hai giá trị; giá trị lạ, số, null, rỗng, mảng, đối tượng → không ghi / đọc null; bản cũ không trường đọc được; sửa tay → null; kho chặn → false) — 52 ca không trình duyệt đạt.
- A2 — Phần 1b (kết xuất: câu hỏi + 2 nút; "Bạn đã chọn: Trên / Dưới 80% · Đổi"; chưa lưu vẫn chọn được) + Chromium (bấm → ghi NGAY vào `kh_tracnghiem`; chưa lưu → giữ trong bộ nhớ, ghi lúc "Đồng ý lưu"); ảnh `so_anh/1_chua_tra_loi.png`, `2_duoi_80.png`, `3_tren_80.png`, `3b_tren_80_goi_y.png` (390×844). Vị trí khối: SAU khối thể chính / phụ, NGAY TRƯỚC phần gợi ý (khách đọc mô tả → được hỏi → gợi ý hiện bên dưới) — chủ quán xem ảnh, muốn đổi chỗ thì nói.
- A3 — bảng grep trên; Phần 1b + Chromium (Dưới 80% / chưa trả lời không gợi ý; Trên 80% có; mô tả + lời nhắc an toàn luôn còn).
- A4 — `luuMay.js` KHÔNG đổi (`KHOA_TRAC_NGHIEM` đã trong `KHOA_DU_LIEU`); Chromium: "Xoá kết quả" và "Đăng xuất" → `kh_tracnghiem` mất (kèm `phuHop`).
- A5 — 7 mục danh mục trong `src/noiDung/nd/tienIch.js` (`man: 'Trắc nghiệm'`, nhóm đã gắn `manNhom.js` cho 3 tuyến trắc nghiệm nên `manNhom.js` KHÔNG đổi): `tnk.phuHopHoi`, `tnk.phuHopPhu`, `tnk.phuHopTren`, `tnk.phuHopDuoi`, `tnk.phuHopDaChon`, `tnk.phuHopDoi`, `hien.tnk.phuHop` (công tắc ẩn / hiện khối; ẩn → khối hỏi ẩn VÀ không bao giờ hiện gợi ý, kể cả khách đã lưu Trên 80% — `TracNghiemKetQua.jsx` `coGoiY = ndHien('hien.tnk.phuHop') && …`; ca thử ở `thu_KHTN1` Phần 1b; lỗi này do soát vòng 1 bắt, đã vá). Mọi mục gắn `ndDau` / `<Chu>`. Mục mới tới được ở /admin: Đi tới màn → Chữ của màn này / Tìm chữ. K10 (chữ cứng) không tăng.
- A6 — `src/api.js` KHÔNG đổi; ba tệp + `KhoiTheChat` không `fetch` / `sendBeacon` / `XMLHttpRequest` / `api.js` (bài thử grep); Chromium: không yêu cầu mạng nào mang `phuHop` / `tren80` / `duoi80`.
- K2 đột biến — 27 đột biến, mỗi cái ĐỎ, đối chứng XANH (bảng trên).
- K1 — `cong_cu/thu_KHTN1.js`: 55 ca không trình duyệt (`SỐ CA`), 77 ca có Chromium; đỏ trên gốc (`bang_chung_do.txt`: 12 đạt · 43 hỏng). Phần Menu của K1 / K3: không có khối ở Menu (Phát hiện 1) → thử ở màn kết quả.
- K3 — ảnh 390×844 + 360 + 430 trong `viec/KH-TN-1/so_anh/` (`1_chua_tra_loi`, `2_duoi_80`, `3_tren_80`, `3b_tren_80_goi_y`; hậu tố `_360` / `_430`), `doi_chieu_demo.md`; ảnh Menu: không có (xem trên). Cổng / `npm test` / `--day-du`: mục `## Cổng` ở cuối file.
- K4 thử tay: xem `## Thử tay` dưới.

## Thử tay (K4 — 2 thao tác trên điện thoại)
1. Đăng nhập → Trang chủ › ô Trắc nghiệm › làm bài tới kết quả → ở câu "Bạn cảm thấy kết quả phù hợp với bạn bao nhiêu %?" bấm **Dưới 80%** → kết quả KHÔNG còn "Thức uống gợi ý tại quán", "Nên chọn / Nên hạn chế", "Thức uống gợi ý:"; mô tả thể chất và điểm vẫn còn. (Lời nhắc an toàn, nếu có chọn tình trạng đặc biệt, vẫn hiện.)
2. Bấm **Làm lại trắc nghiệm** → làm xong, kết quả mới HỎI LẠI (không gợi ý) → bấm **Trên 80%** → gợi ý hiện. Bấm "Đổi" để đổi câu trả lời bất cứ lúc nào. (Máy chưa thử trên điện thoại thật — chỉ Chromium 390×844.)

## Bài thử cũ sửa (xin chủ quán thêm mục `## Bài thử cũ sửa` vào phiếu — gốc vẫn xanh với phần sửa)
- `cong_cu/thu_KHUI5a.js` — `hienTu()` thêm `phuHop: 'tren80'` mặc định (bài này soi PHẦN GỢI Ý của màn kết quả, mà gợi ý nay chỉ hiện khi Trên 80%); regex hook `rutGon(moi.kl, moi.ngay)` → `rutGon(moi.kl, moi.ngay, moi.phuHop)`. Trên code vá, CHƯA sửa bài: 330 đạt · 27 hỏng; sau sửa: 357 · 0. Trên gốc: bài mới sửa đỏ ở ca regex hook (gốc chưa có `moi.phuHop`), các ca gợi ý vẫn xanh.
- `cong_cu/thu_KHUI5f.js` — ca F4 "không mục thừa" cho phép khoá `tnk.*` / `hien.tnk.*` của nhóm Trắc nghiệm trong `tienIch.js` (Phạm vi phiếu chỉ cho đặt mục mới ở `tienIch.js`, không cho `taiKhoan.js`). Trên code vá, chưa sửa bài: 174 đạt · 1 hỏng; sau sửa: 84 đạt · 0 hỏng (KHONG_TRINH_DUYET=1). Trên gốc bài sửa vẫn xanh (đây là ca A11).

## Phát hiện (ngoài Phạm vi, không sửa)
1. **Menu và Trang chủ của App chưa có khối "gợi ý theo thể chất"** (demo có `homeQuiz` — `thiet_ke/app_kh_demo.html` `renderHome`; App chưa làm). Phiếu viết điều kiện "nếu Menu đang có". Vì vậy K1 / K3 phần "Menu có / không có gợi ý" KHÔNG thể thử trên Menu; đã thử đúng chỗ App đang gợi ý (màn kết quả). Khi có việc làm khối `homeQuiz` / gợi ý ở Menu: dùng `hienGoiYTheChat(luu.phuHop)` ở `src/tracNghiemLuu.js` (một chỗ quyết định) — đã sẵn cho việc đó.
2. **Mở thẳng / tải lại `/tracnghiem/ketqua` bị chuyển về `/tracnghiem`** (khi chưa biết khách là ai: `App.jsx:117` `tn.hien = null` cho tới khi `daBiet`; trang kết quả `return null` → quay về). CLAUDE.md §5 đòi "mở thẳng, tải lại … đều đúng". Bài thử đi qua Trang chủ → "Xem kết quả" để tránh. Ngoài Phạm vi (App.jsx).
3. Mục `tnk.*` cũ nằm ở `src/noiDung/nd/taiKhoan.js` (ngoài Phạm vi của phiếu này); 7 mục mới đặt ở `tienIch.js` theo Phạm vi, cùng `man: 'Trắc nghiệm'` nên hiện chung nhóm ở /admin. Có thể gom về một tệp ở việc dọn sau.

## Câu hỏi
1. **"Gợi ý chăm sóc" (`g.care`) trong khối thể — máy đã CHẶN cùng "Thức uống gợi ý" khi chưa Trên 80%; chủ quán có muốn giữ nó luôn hiện không?** Phiếu viết "món gợi ý theo thể chính / phụ" và "mô tả thể chất vẫn xem được", nên có thể hiểu "Gợi ý chăm sóc" là mô tả. Máy chọn chặn vì: nội dung là lời khuyên ăn uống theo thể (vd thể Khí hư: "Ăn các món dễ tiêu, ấm bụng: gạo, kê, khoai, táo đỏ, nấm hương, thịt gà"), cùng nguyên liệu với "Thức uống gợi ý" đã ẩn; quyết định 2 nói "không hiện ở đâu cả"; ẩn thừa thì đảo lại được, hiện thừa thì khách đã thấy. Muốn giữ luôn hiện: bỏ điều kiện `goiY &&` quanh khối chăm sóc ở `KhoiTheChat.jsx` (3 dòng) + đổi ca thử `CHAM_SOC` ở `thu_KHTN1.js`. "Đặc điểm thường gặp" và lời nhắc an toàn luôn hiện.
2. **Xin thêm mục `## Bài thử cũ sửa` vào phiếu** (cổng A11): `cong_cu/thu_KHUI5a.js` và `cong_cu/thu_KHUI5f.js` bị sửa theo (xem mục trên); cả hai nằm trong Phạm vi (`cong_cu/thu_*.js`).
3. **Khối "Nên chọn / Nên hạn chế" (kèm lời khuyên an toàn khi có tình trạng đặc biệt) và "Gợi ý chăm sóc" nhóm dị ứng (`db`) cũng bị ẩn khi chưa Trên 80% — chủ quán có coi đó là "lời nhắc an toàn" cần luôn hiện không?** `safeSolution.tranh` ở `tracNghiem.json` gồm "Cà phê, rượu bia" và "thảo dược mạnh… khi chưa hỏi bác sĩ" cho khách mang thai / tình trạng đặc biệt; ghi chú an toàn luôn hiện (`GhiChu`, `tnk.anToanSau`) chỉ nhắc sơn tra, hoa hồng, quế, cam thảo, ý dĩ, linh chi và bác sĩ — không nhắc cà phê / rượu bia. Máy làm theo phiếu: "lời nhắc an toàn" = ghi chú an toàn luôn hiện; "Nên chọn / Nên hạn chế" là gợi ý theo thể. Chủ quán muốn luôn hiện phần an toàn của nó → tách `luuYAnToan` ra ngoài điều kiện `coGoiY` ở `TracNghiemKetQua.jsx` (việc nhỏ).
4. **Nhãn "Gợi ý tạm thời" (`TracNghiemKetQua.jsx:30`, `taiKhoan.js:313`) vẫn hiện ở kết quả kiểu `none` khi chưa Trên 80%**, trong khi bên dưới chỉ còn "Đặc điểm thường gặp". Nhãn nói ngược nội dung — đổi chữ ở /admin được (khoá có sẵn), hoặc chủ quán chọn chữ khác.
5. **Công tắc /admin `hien.tnk.phuHop` TẮT → khối hỏi ẩn VÀ không gợi ý ở đâu cả** (khách mất hết gợi ý, không có đường nào hiện lại). Máy chọn "ẩn hết" cho an toàn (không gợi ý khi chưa biết độ phù hợp); nhãn công tắc đã ghi rõ. Chủ quán muốn khác (tắt khối hỏi = coi như Trên 80%) thì nói.
(Phát hiện 1 là chỗ phiếu giả định có Menu theo thể chất; máy làm theo vế điều kiện của phiếu — không chặn việc.)

## Soát độc lập — vòng 3 (agent độc lập; vòng sửa thứ 3 và CUỐI — luật tối đa 3 vòng, không soát lại sau vòng này)
KHÔNG ĐẠT, hai lỗi + hai điểm trình bày: (1) `datPhuHop` (bản vá vòng 2 "đọc lại bản trên máy") rơi về `luu` cũ khi tab khác đã xoá kết quả → GHI LẠI kết quả đã xoá; khi tab khác vừa lưu kết quả mới → gán câu trả lời về kết quả cũ cho kết quả mới (đã dựng ca Chromium, ĐỎ); (2) đột biến sót: bỏ vế `(moi && !moi.daLuu)` ở `datPhuHop` vẫn xanh — thiếu ca "làm lại chưa lưu, chọn đáp án thì bản cũ không đổi"; (3) ca đọc nguồn bằng regex là marker suông (lỗi 1 vẫn xanh với regex); (4) `trang_thai.md` dẫn "ghi ở cuối file" mà cuối file chưa có mục, và bản làm việc chưa commit. Nghi ngờ an toàn / nhãn / công tắc → ghi thành `## Câu hỏi` 3–5.
Đã xử lý: (1) `datPhuHop` đọc `docKetQua(DL)`; null hoặc `ngay` khác kết quả đang xem → KHÔNG ghi (chỉ áp dụng trong phiên, trả `false` để App báo "không lưu được"); (2) thêm 3 ca Chromium (hai tab đã xoá, hai tab kết quả mới, làm lại chưa lưu) + 3 đột biến VS-GHI-LAI-KET-QUA-DA-XOA, VS-GAN-NHAM-KET-QUA-MOI-TAB-KHAC, VS-LAM-LAI-CHUA-LUU-GHI-DE-BAN-CU; (3) hành vi hai tab giờ được ca Chromium ghim (regex chỉ còn khoá hình dạng) — ca chạy hook ở Node với kho giả chưa làm (hook là React hook, cần dựng `dung()`; ghi nhận, không mở rộng); (4) có mục `## Cổng` + `HEAD ĐÃ KIỂM` ở cuối. Không sửa (nit): nút "Đổi" `<span>` chỉ nhận Enter, không dấu lựa chọn cũ khi đổi; `phuHop` nằm ở 3 dạng bản (`rutGon` / `datLuu` / `hien`) — đã ghim bằng đột biến từng chỗ.

## Soát độc lập — vòng 2 (agent độc lập)
KHÔNG ĐẠT, hai điểm: (1) "Gợi ý chăm sóc" (`g.care`) vẫn hiện khi Dưới 80% / chưa trả lời — cùng nguyên liệu với `g.tea` đã ẩn, trái quyết định 2; (2) thiếu `doi_chieu_demo.md` + ảnh 360 / 430 (CLAUDE.md §5). Vòng 1 xác nhận đã vá đúng (thu_KHUI5a không che lỗi; công tắc; `luuLai` giữ `phuHop` ở state). Nghi ngờ nhẹ: regex thu_KHUI5f quá rộng; `datPhuHop` ghi từ state cũ có thể đè dữ liệu tab khác; `ghiKetQua(null)` ném lỗi; nút "Đổi" là `<span>` chỉ Enter; chú thích `hien` thiếu `phuHop`; ảnh 3c trùng.
Đã xử lý: (1) chặn `care` cùng `tea` bằng cờ `goiY` (`KhoiTheChat.jsx`) + ca thử `CHAM_SOC` + đột biến BV-GOI-Y-CHAM-SOC-LUON-HIEN, Câu hỏi 1 đổi thành "máy đã chặn, chủ quán đảo lại nếu muốn"; (2) `doi_chieu_demo.md`, ảnh `*_360.png` `*_430.png`; thu_KHUI5f thu hẹp `(?:hien\.)?tnk\.phuHop\w*`; `datPhuHop` đọc lại `docKetQua` trước khi ghi (+ ca đọc nguồn + đột biến VS-GHI-DE-BAN-TAB-KHAC); `ghiKetQua` đưa phần tách `phuHop` vào `try`; sửa chú thích `hien`; gỡ ảnh 3c. Không sửa: "Đổi" là `<span role=button>` chỉ Enter (đúng khuôn `tc-link` có sẵn ở `GhiChu`; nit), hai nút ở Chế độ sửa (chưa có /admin).

## Soát độc lập — vòng 1 (agent độc lập; báo cáo chép nguyên ý, rút gọn câu chữ)
KHÔNG ĐẠT. Lỗi tìm được: (1) `thu_KHUI5a` đỏ 27 ca, bài cũ không sửa theo; (2) "Gợi ý chăm sóc" vẫn hiện khi chưa Trên 80% (máy tự quyết, chưa ghi Câu hỏi); (3) công tắc `hien.tnk.phuHop` tắt không chặn gợi ý, trong khi chữ nói ngược; (4) `## Thử tay` thiếu; ảnh 3 và 3b trùng md5. Nghi ngờ: đột biến `phuHop: null` ở `luuLai` có thể lọt (Chromium không mở lại bản lưu trong phiên); `datPhuHop` ghi `{...luu, phuHop}` khác dạng `rutGon` (vô hại, `docKetQua` tính lại); "Đổi" không có đường huỷ; nút ở Chế độ sửa chưa khoá (chưa có /admin).
Đã xử lý: (1) sửa `thu_KHUI5a` + `thu_KHUI5f` (F4 báo mục thừa do chính việc này — soát chưa thấy, `npm test` bắt); (2) ghi `## Câu hỏi` 1, giữ nguyên; (3) vá `coGoiY` đọc `ndHien`, thêm 2 ca; (4) thêm `## Thử tay`, ảnh 3 / 3b khác nhau; nghi ngờ: thêm ca Chromium "lưu xong → Trang chủ → Xem kết quả trong phiên" + 2 đột biến (VS-LUU-LAI-STATE-PHUHOP-NULL, VS-HIEN-TU-BAN-LUU-ROI-PHUHOP) — cả hai bị bắt. Không sửa: "Đổi" không có đường huỷ (UX nhỏ, ngoài nghiệm thu); `datPhuHop` / `rutGon` hai dạng bản lưu (vô hại); khoá nút ở Chế độ sửa (việc KH-ADMIN-1 chưa làm; khi có, chặn bằng `dangCheDoSua()`).
Nghiệm thu theo soát: 7/10 → sau xử lý: A1–A6, K1, K2 có bằng chứng; K3 (cổng, `npm test`) và K4 (thử tay trên điện thoại thật) chờ chạy cuối / chủ quán.

## Cổng (bước 11) — chạy ở HEAD `bbcb278`, cây sạch
- `node tu_chay/cong.js tinh . dbafb0e^ HEAD viec/KH-TN-1` (trước khi ghi `HEAD ĐÃ KIỂM`): chỉ `✗ [A19]` thiếu dòng `HEAD ĐÃ KIỂM` — đúng dự kiến.
- `npm test` (có Chromium): 82 đạt · 0 hỏng. `node kiem_tra_truoc_khi_giao.js --day-du` (có dựng app): 85 đạt · 0 hỏng. `thu_KHTN1`: 55 ca KHONG_TRINH_DUYET=1 (số GitHub đếm, ghi ở `bang_chung_do.txt`), 77 ca có Chromium. 27 đột biến, MỌI cái ĐỎ.
- `node tu_chay/cong.js chay . dbafb0e^ HEAD viec/KH-TN-1`: lần 1 (có Chromium) đỏ A13 do hai lệnh kiểm quá giới hạn 15 phút của cổng (lệnh chạy riêng thì xanh: 82 · 0 và 85 · 0) và A16 do dòng `SỐ CA` viết thiếu `cong_cu/…js` (đã sửa ở `bbcb278`). Lần 2 chạy `KHONG_TRINH_DUYET=1` (như GitHub, CLAUDE.md §9): 
  `✗ [A11] bài thử `cong_cu/thu_KHUI5f.js` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá` — `✗ CỔNG ĐỎ (CHẠY) — 1 lý do`.
  Lý do duy nhất còn lại là A11: đây là ca đã báo ở `## Câu hỏi` 2 / `## Bài thử cũ sửa` (cần chủ quán thêm mục `## Bài thử cũ sửa` vào phiếu; máy không tự sửa phiếu). `✗ [A8]` không xuất hiện.

## Bài học
KHOÁ (đã làm, trong Phạm vi):
- Hành vi hai tab / làm lại chưa lưu của `datPhuHop` giờ do ca Chromium ghim (`thu_KHTN1` K5 ×3) + 3 đột biến (VS-GHI-LAI-KET-QUA-DA-XOA, VS-GAN-NHAM-KET-QUA-MOI-TAB-KHAC, VS-LAM-LAI-CHUA-LUU-GHI-DE-BAN-CU); đỏ trước khi vá (bản vá vòng 2 ghi đè) — nằm trong `thu_KHTN1`, `dot_bien_tay.js`.
- Công tắc `hien.*` "ẩn → không bao giờ X": ca có công tắc TẮT và X thật sự biến mất (Phần 1b).
KHOÁ — ĐỀ XUẤT (ngoài Phạm vi, chat soát duyệt):
- `thu_KHUI5a` / `thu_KHUI5f` ghim hình dạng màn kết quả và danh mục: bài mới đổi hành vi hiển thị thì PHẢI chạy cả `npm test` trước khi báo xong — lần này `thu_KHUI5a` (27 ca đỏ) và `thu_KHUI5f` F4 chỉ lộ ra ở `npm test`, không ở bài của việc. Đề xuất: dòng trong skill `lam-viec` bước 6 nhắc "chạy mọi `thu_*` có grep tên tệp vừa sửa" (`grep -l <tệp> cong_cu/thu_*.js`).
- Giới hạn 15 phút/lệnh của `tu_chay/cong.js` (dòng 295) không đủ khi máy có Chromium; đề xuất cổng đặt `KHONG_TRINH_DUYET=1` cho lệnh kiểm A13 / A11 (đúng số ca GitHub) — gắn với §9.
NGUYÊN TẮC — ĐỀ XUẤT khuôn mới K4 (`KHUON_LOI.md`, ngoài Phạm vi):
- K4 — "Bản vá đọc lại trạng thái chung phải nói nhánh khi trống / khác". Đã gây: KH-TN-1 vòng 2→3, `datPhuHop` rơi về `luu` cũ khi tab khác xoá / lưu kết quả mới → ghi lại kết quả đã xoá, gán nhầm câu trả lời. Dấu hiệu: `docKetQua(...) || cũ`. Chặn: chỉ ghi khi bản đọc lại CÙNG định danh (`ngay`) với bản đang xem; ca hai tab (đổi `localStorage` giữa chừng) + đột biến cho từng vế điều kiện.
- Phân loại "gợi ý" theo ý chủ quán, không theo tên mục: "Gợi ý chăm sóc" (có món ăn theo thể) cùng bản chất "Thức uống gợi ý"; hai vòng soát bắt vì chia ngược nhau. Khi chưa chắc → chặn + ghi `## Câu hỏi` (đảo lại một điều kiện), đừng hiện.
- Việc có giao diện phải có đủ gói §5 ngay từ đầu (`doi_chieu_demo.md`, ảnh 360 / 430) — vòng 2 phải bổ sung.
BỎ: lệnh người gác chặn (vòng `for`, `&&` sau script) — đã quen luật, một lần.
Dọn: `KHUON_LOI.md` hiện 18 dòng (`wc -l`), không vượt `khuon_loi_toi_da` = 120 (`tu_chay/cau_hinh.json:14`); chưa có lời dặn nào có phép kiểm làm thay để đề xuất xoá.

## Báo cáo 7 mục
1. **VIỆC** — KH-TN-1: sau kết quả trắc nghiệm thể trạng hỏi "Bạn cảm thấy kết quả phù hợp với bạn bao nhiêu %?" (Trên 80% / Dưới 80%); chỉ "Trên 80%" hiện "Gợi ý theo thể chất"; trả lời chỉ lưu trên máy (`phuHop` trong `kh_tracnghiem`), không gửi mạng.
2. **ĐÃ SỬA** — `src/tracNghiemLuu.js` (`PHU_HOP`, `hienGoiYTheChat`, ghi / đọc `phuHop`), `src/dungTracNghiem.js` (`datPhuHop`, `luuLai`, `hien`), `src/pages/TracNghiemKetQua.jsx` (khối hỏi, `coGoiY`), `src/components/KhoiTheChat.jsx` (cờ `goiY`), `src/noiDung/nd/tienIch.js` (7 khoá `tnk.phuHop*`, `hien.tnk.phuHop`); sửa bài cũ `thu_KHUI5a`, `thu_KHUI5f`. `src/api.js` không đổi.
3. **BÀI THỬ** — `cong_cu/thu_KHTN1.js` (55 ca không trình duyệt / 77 có Chromium), đỏ trên gốc 12 đạt · 43 hỏng, xanh trên bản vá; 27 đột biến đều đỏ; `npm test` 82 · 0; `--day-du` 85 · 0; cổng `chay` (KHONG_TRINH_DUYET=1): chỉ A11 `thu_KHUI5f` (chờ chủ quán thêm `## Bài thử cũ sửa`).
4. **ĐÃ RÀ K4** — bảng grep A3 (mọi chỗ dùng thể chất khách): chặn 4 chỗ gợi ý, giữ mô tả / an toàn / lối xem kết quả; `kh_tracnghiem` chỉ ở 3 tệp; không đường mạng.
5. **CHƯA KIỂM** — thử tay trên điện thoại thật / trình duyệt Zalo (chỉ Chromium 390 / 360 / 430); chế độ sửa ở /admin (chưa dựng, KH-ADMIN-1); Câu hỏi 1, 3, 4, 5 và `## Bài thử cũ sửa` chờ chủ quán; chat App KH so ảnh lần cuối.
6. **GIT** — nhánh `viec/KH-TN-1`, đã push; không merge, không PR.
7. **BÀI HỌC** — xem mục `## Bài học` ở trên.

---
# BẢN 2 (05.12.2026 — chủ quán chốt 11:15: bỏ cảnh báo mang thai / dị ứng, bỏ câu hỏi "tình trạng đặc biệt")

## Bước 1 (đối chiếu bản chụp — phiên tiếp)
- Nhánh `viec/KH-TN-1`; HEAD = FETCH_HEAD = `7214b8c` (không kéo, đã đồng bộ).
```
7214b8c PHIEU: KH-TN-1 ban 2 - bo canh bao mang thai / di ung + cau hoi tinh trang dac biet (chu quan 05.12); Bai thu cu sua (A11)
3c868f5 KH-TN-1: trang_thai — cổng, bài học, báo cáo 7 mục, HEAD ĐÃ KIỂM
bbcb278 KH-TN-1: bang_chung_do — dòng SỐ CA đúng dạng đường dẫn (cổng A16)
```
- Kế hoạch bản 2: `ke_hoach.md` (phần "BẢN 2"). Phiếu không chờ duyệt.

## Mọi chỗ dính "tình trạng đặc biệt" (grep `\banToan\b|safeSolution|safetyChecklist|luuYAnToan|anToanTruoc|anToanSau` trong `src/`) và xử lý
| Chỗ | Xử lý |
|---|---|
| `tracNghiem.js` `ketLuan` (`anToan` vào / ra) | bỏ |
| `tracNghiem.js` `goiYMon` nhánh `kl.anToan.length` → `safeSolution` / `MENU.anToan`, trường `an` | bỏ (mọi khách như nhau) |
| `tracNghiem.js` `soanGopY` dòng "Tình trạng đặc biệt" | bỏ |
| `tracNghiemLuu.js` `rutGon` / `docKetQua` | không ghi / không đọc `anToan`; bản cũ có trường đó → bỏ qua (B4) |
| `dungTracNghiem.js` `bai.anToan`, `batTatAnToan`, `luuLai` / `datLuu` | bỏ |
| `TracNghiemKetQua.jsx` khung vàng ở `GhiChu`; `gy.an ? luuYAnToan : luuYThuong` | bỏ khung; luôn `tnk.luuYThuong` |
| `TracNghiemLam.jsx` "Câu an toàn" + danh sách ô | bỏ; còn một câu nóng / lạnh; tên màn "Câu cuối" |
| `taiKhoan.js` `tnk.anToanTruoc` · `tnk.anToanSau` · `tnk.luuYAnToan` · `tnl.cauAnToan` · `tnl.hoiAnToan` · `tnl.chuAnToan` | XOÁ (6 khoá). GIỮ `tnk.nenHanChe` (vẫn dùng cho "Nên hạn chế" của thể) |
| `taiKhoan.js` `tnk.goiYTam` "Gợi ý tạm thời" → **"Thể tham khảo"** (máy chọn chữ ngắn, đúng Trả lời 7.4) · `tnl.cuoi` "Hai câu cuối" → **"Câu cuối"** · mô tả `tnl.cauHoi` | đổi chữ |
| `tracNghiemMenu.json` khoá `anToan` (= TQD_SAFE_MENU) | bỏ (Phạm vi cho) |
| `noiDung/tracNghiem.json` `safeSolution`, `safetyChecklist` | KHÔNG sửa (ngoài Phạm vi, chép nguyên từ demo, mục chuyên môn 🔒): còn như dữ liệu không ai đọc — Phát hiện 4 |
| `KhoiTheChat.jsx`, `luuMay.js`, `api.js` | không đổi |
`guiDonAnToan` (datDon.js, DoiQua / ThanhToan) = "gửi đơn an toàn khi lỗi mạng", KHÔNG liên quan — giữ.

## Chỗ vá → đột biến bản 2 (`node viec/KH-TN-1/dot_bien_tay.js --trinh-duyet`: đối chứng xanh 71 ca; 37 đột biến, MỌI cái ĐỎ — "TẤT CẢ ĐỘT BIẾN BỊ BẮT")
Gỡ `VS-AN-CA-LOI-NHAC-AN-TOAN-KHI-DUOI80` (phần đã bỏ). Giữ 26 đột biến bản 1 (đã đổi chỗ vá `anToan: ban.anToan, phuHop…` → `khiHau: ban.khiHau, phuHop…` ở VS-LUU-LAI-STATE-PHUHOP-NULL). Thêm 11:
| Chỗ vá | Đột biến (tên) |
|---|---|
| khung vàng không còn | VS-KHUNG-VANG-CON-HIEN |
| gợi ý không đổi theo tình trạng | VS-GOI-Y-DOI-THEO-TINH-TRANG |
| màn "Câu cuối" không còn danh sách tình trạng | BV-CAU-HOI-TINH-TRANG-CON · VS-CAU-CUOI-VAN-GHI-HAI-CAU |
| bản lưu không ghi / không đọc `anToan`; ghi lại làm mất | VS-BAN-LUU-CON-GHI-ANTOAN · VS-DOC-BAN-CU-TRA-ANTOAN · VS-GHI-LAI-GIU-ANTOAN-CU (Chromium) |
| sao chép không còn dòng tình trạng | VS-SAO-CHEP-CON-DONG-TINH-TRANG |
| danh mục / menu / nhãn | VS-DANH-MUC-CON-KHUNG-VANG · VS-MENU-CON-DANH-SACH-AN-TOAN · VS-NHAN-GOI-Y-TAM-CU |

## Nghiệm thu bản 2 (bằng chứng — Phiếu bản 2 mục 1–8)
- 1 khung vàng bỏ — `thu_KHTN1` B1 (kết xuất, 3 trạng thái `phuHop`) + Chromium `ban-cu-co-an-toan`, `lam-bai`; ảnh `so_anh/5_ban_cu_dau_ket_qua*.png`.
- 2 `goiYMon` không đổi, không "cà phê, rượu bia", không `luuYAnToan` — B2; ảnh `6_ban_cu_goi_y*.png`.
- 3 bỏ câu tình trạng, giữ nóng / lạnh — B3 + Chromium `lam-bai` ("Câu cuối", không `.chkopt`); ảnh `4_cau_cuoi*.png`.
- 4 bản lưu không ghi `anToan`, bản cũ bỏ qua, ghi lại làm mất; sao chép bỏ dòng — B4, B5 + Chromium `ban-cu-co-an-toan`.
- 5 dị ứng không thêm lời nhắc — KHÔNG có ca thử riêng cho thể Đặc bẩm (chữ "Dễ dị ứng" là đặc điểm hợp lệ ở `theChat.js:20`, nên B1 không dò "dị ứng"; soát bản 2 đã bắt câu dẫn sai này). Bằng chứng: `src/components/KhoiTheChat.jsx` KHÔNG đổi ở bản 2 (`git diff 7214b8c HEAD -- src/components/KhoiTheChat.jsx` rỗng) + B1 dò thêm "mang thai" / "cho con bú" / "bác sĩ" / "sơn tra" trên trang kết quả.
- 6 danh mục: 6 khoá xoá, `tnk.nenHanChe` giữ, K10 hạ 62 → 60 (`no_chu_cung.txt`, `ha_no_chu.js`: 1723 → 1721) — B6, B7.
- 7 trả lời Câu hỏi bản 1: (1) giữ chặn — đúng, không đổi; (3) hết đối tượng; (4) nhãn → "Thể tham khảo"; (5) công tắc như cũ.
- 8 CLAUDE.md không sửa.
- A1–A6, K1–K4 của bản 1 vẫn đạt (`thu_KHTN1` 71 ca không trình duyệt / 98 có Chromium; ca "A3 có tình trạng đặc biệt: lời nhắc an toàn LUÔN hiện" của bản 1 được thay bằng B1).

## Bài thử cũ sửa (bản 2)
- `cong_cu/thu_KHUI5a.js` (357 → 356 ca; mẫu `thu_KHUI5a_mau.json` do demo sinh KHÔNG sửa, bài chuẩn hoá): `tracNghiemMenu.json` không còn `TQD_SAFE_MENU` · 3 ca "gợi ý" kiểu an toàn (thai / nam / hai tình trạng) đổi thành "gợi ý như khách không có tình trạng" · ca ghi / đọc bỏ `anToan` khỏi danh sách khoá, ca "tình trạng đặc biệt đọc lại đúng" + "lạ bị lọc" → "bản cũ có `anToan` đọc bỏ qua" · hai ca "hai câu cuối" + "checklist" → "câu cuối" + "không còn danh sách" · ghi chú: bỏ khung "Bạn đã chọn:" khỏi mẫu demo, nhãn "Gợi ý tạm thời" → "Thể tham khảo" · sao chép bỏ dòng "Tình trạng đặc biệt". Trên code mới chưa sửa bài: 306 đạt · 51 hỏng.
- `cong_cu/thu_KHLUU1.js` (22 ca không trình duyệt): B4 không còn `anToan` trong hook; C1(g) (Chromium) "mở lại kết quả cũ" không còn khung vàng. Chưa sửa: 21 · 1 hỏng.
- `cong_cu/thu_KHND3c.js` (43 ca): A1 danh sách chữ cũ bỏ 7 chuỗi của phần đã bỏ (`BO_TN1`) · A2 số chữ cứng `tracNghiem.js` 62 → 60. Chưa sửa: 40 · 3 hỏng.
- `cong_cu/thu_KHUI5f.js`: không đổi lần này (84 ca, xanh). Phiếu bản 2 liệt kê nhưng không có ca nào đỏ.
(`thu_*` khác grep `anToan|safeSolution|luuYAnToan|Hai câu cuối|Gợi ý tạm thời` ở `cong_cu/`: chỉ 5 tệp trên + `thu_KHTN1`.)

## Phát hiện bản 2 (ngoài Phạm vi, không sửa)
4. `src/noiDung/tracNghiem.json` còn `safeSolution` + `safetyChecklist` (dữ liệu chép từ demo, `thu_KHUI5a` ghim từng byte với `TQDQ`); App không đọc nữa. Dọn khi có việc tải "bản trắc nghiệm mới" (cần sửa bài ghim demo).
5. `thiet_ke/` (demo, đặc tả) vẫn mô tả khung vàng + câu an toàn; CLAUDE.md §8 câu "giữ `anToan`" hết hiệu lực (phiếu bản 2 mục 8) — chủ quán / chat KH sửa tài liệu.
6. Ảnh bản 1 (`1_…`–`3b_…`) vẫn đúng: màn đó không đổi hình (chỉ mất khung vàng khi có tình trạng).

## Thử tay bản 2 (2 thao tác)
1. Làm trắc nghiệm → ở "Câu cuối" chỉ còn câu chịu lạnh / nóng (không danh sách "Đang mang thai…") → Xem kết quả → không có khung vàng nào.
2. Chọn "Trên 80%" → gợi ý theo thể hiện bình thường, không dòng "tránh sơn tra… hỏi bác sĩ".

## Soát độc lập bản 2 — vòng 1 (agent độc lập; chép ý chính)
ĐẠT (phần code và bài thử); 4 điểm hồ sơ / độ chặt, KHÔNG có lỗi chạy hay hành vi sai. Soát tự chạy: `thu_KHTN1` 71 · 0 (không trình duyệt) / 98 · 0 (Chromium); `thu_KHUI5a` 356, `thu_KHLUU1` 22, `thu_KHND3c` 43; chạy chéo 3 bài cũ đã sửa trên src gốc `7214b8c` → cả ba ĐỎ (không xanh giả); nợ chữ cứng 1723 → 1721 khớp. K4: grep toàn `src/ public/ index.html cong_cu/` — chỉ còn chú thích hợp lệ, `tracNghiem.json` (ngoài Phạm vi), mẫu demo, bài thử; mọi chỗ gọi `ketLuan / goiYMon / rutGon / docKetQua / ghiKetQua / soanGopY` khớp chữ ký mới; không còn khoá danh mục bị xoá mà code còn dùng; /admin giữ khoá cũ trong bản nội dung không vỡ (`nd.js:100`, `QuanTri.jsx:90,137`).
LỖI TÌM ĐƯỢC → ĐÃ XỬ LÝ:
1. `trang_thai.md` chưa có `## Cổng` / `HEAD ĐÃ KIỂM` / báo cáo 7 mục bản 2 → ghi bên dưới. (K1/K3)
2. Phần bản 1 nói ngược code (lời nhắc an toàn, `luuYAnToan`, `VS-AN-CA…`, Câu hỏi 3–5 còn mở) → thêm banner "ĐỌC TRƯỚC" ở đầu file đánh dấu bản 1 đã thay. (K1)
3. Nghiệm thu bản 2 ý 5 dẫn "B1 không có chữ dị ứng" là sai (B1 không dò "dị ứng", không có ca thể Đặc bẩm) → sửa: bằng chứng thật = `KhoiTheChat.jsx` không đổi (`git diff 7214b8c HEAD` rỗng) + B1 dò "mang thai / cho con bú / bác sĩ / sơn tra". (K1)
4. `DAU_AN_TOAN` chỉ dò tên / chữ của cảnh báo cũ, cảnh báo viết lại bằng chữ khác lọt B1 → thêm `'mang thai'`, `'cho con bú'` (không thêm "dị ứng": thể Đặc bẩm hợp lệ có "Dễ dị ứng"); `thu_KHTN1` vẫn 71 · 0. (K3)
NGHI NGỜ (không chặn, ghi nhận): `tracNghiem.json` còn `safetyChecklist` / `safeSolution` mà `thu_KHTN1` / `thu_KHUI5a` còn dựa vào (Phát hiện 4: khi dọn dữ liệu phải sửa bài kèm); CSS mồ côi chép từ demo `demo_tracnghiem.css` (`.tc-note.warn`, `.cb`, `.tcq-sub`) — giữ vì K9 bám demo; bản lưu cũ trong localStorage vẫn giữ `anToan` tới lần ghi kế (không hiện ở đâu; đúng phiếu mục 4 "bỏ qua").
NGHIỆM THU (soát): 17/18 trước khi có cổng; mục thiếu = cổng bản 2 + HEAD ĐÃ KIỂM (nay có bên dưới).
Chỉ một vòng soát, không còn lỗi mở → không cần vòng 2.

## Cổng bản 2 (bước 11) — chạy ở HEAD `0d2db18`, cây sạch
- `npm test` (có Chromium, trước khi sửa B1 ở soát): 82 đạt · 0 hỏng. `node kiem_tra_truoc_khi_giao.js --day-du` (có dựng app): 85 đạt · 0 hỏng. Sau soát chỉ đổi `thu_KHTN1.js` B1 (thêm 2 chữ dò): `thu_KHTN1` 71 · 0 (không trình duyệt). Chromium 98 · 0 (lần chạy riêng, trước sửa B1).
- Đột biến: 37, MỌI cái ĐỎ, đối chứng xanh 71 ca (`dot_bien_tay.js --trinh-duyet`, trước sửa B1 ở soát).
- `node tu_chay/cong.js tinh . dbafb0e^ HEAD viec/KH-TN-1`: chỉ `✗ [A19]` thiếu `HEAD ĐÃ KIỂM` (ghi ở cuối file này — đúng dự kiến); Phạm vi / A7 / A17 sạch.
- `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . dbafb0e^ HEAD viec/KH-TN-1` — ĐỎ 2 lý do, cả hai là A11 (HOC-1 d), NGUYÊN văn:
  `✗ [A11] bài thử cũ được miễn nhưng bản gốc đỏ trên code PR: `cong_cu/thu_KHUI5a.js` (thoát 1)` (bản gốc ở mốc chạy: 279 đạt · 78 hỏng)
  `✗ [A11] bài thử cũ được miễn nhưng bản gốc đỏ trên code PR: `cong_cu/thu_KHUI5f.js` (thoát 1)` (83 đạt · 1 hỏng; ca hỏng là F4 "mục thừa": bản gốc của bài chưa cho phép 7 khoá `tnk.phuHop*` bản 1 — lý do từ bản 1, không phải bản 2)
  Lý do: cổng (HOC-1 d) đòi BẢN GỐC của bài được miễn phải XANH trên code PR, nhưng quyết định chủ quán 05.12 cố ý đổi hành vi mà bản gốc `thu_KHUI5a` ghim (khung vàng, câu an toàn, danh sách món an toàn của demo). Không lách (không thay bài bằng bản yếu hơn); cần chủ quán / chat soát quyết định ngoại lệ cho A11-(d) — xem Bài học. A16 chỉ CẢNH BÁO (`thu_KHUI5a` gốc in 1 ca ≠ 356, bài dừng sớm). `thu_KHLUU1` / `thu_KHND3c` không có dòng A11 (đỏ trên gốc, hợp lệ).

## Bài học (bản 2)
KHOÁ (đã làm, trong Phạm vi): bài thử "vắng mặt" dò theo CHỮ NGƯỜI DÙNG THẤY (`mang thai`, `cho con bú`, `bác sĩ`, `sơn tra`) chứ không chỉ tên khoá / marker mã cũ — `DAU_AN_TOAN` ở `thu_KHTN1.js`; B7 quét nguồn bắt tên khoá / biến quay lại.
KHOÁ — ĐỀ XUẤT (ngoài Phạm vi `tu_chay/`, chat soát duyệt): cổng A11-(d) (HOC-1) coi mọi bài được miễn mà bản gốc đỏ trên code PR là lỗi; nhưng việc đổi hành vi theo quyết định chủ quán (phiếu có mục "Bản N" bỏ tính năng) khiến bản gốc của bài ghim tính năng cũ đỏ là đúng ý. Đề xuất: cho phép miễn (d) khi phiếu ghi rõ bài + lý do "bỏ tính năng" (mục `## Bài thử cũ sửa` có từ khoá), kèm ca `tu_chay/thu_cong.js` đỏ trước.
NGUYÊN TẮC — ĐỀ XUẤT khuôn mới (`KHUON_LOI.md`, ngoài Phạm vi): "Bỏ một tính năng: dò sự vắng mặt theo chữ hiển thị + xoá khoá danh mục chết + dữ liệu cũ trên máy khách đọc bỏ qua, ghi lại thì mất". Đã gây: KH-TN-1 bản 2 — soát bắt B1 chỉ dò tên khoá nên cảnh báo viết lại bằng chữ khác lọt. Dấu hiệu: bài "không còn X" chỉ grep tên mã. Chặn: ca kết xuất + dò chữ người dùng thấy; ca Chromium mở bản lưu cũ → đổi câu trả lời → trường cũ biến mất.
BỎ: lệnh người gác chặn (heredoc + `node` cùng một lệnh; `git add <thư mục>`; `sed -i`; chạy script chưa commit có cụm bí mật; `ps -o`, `pgrep`, `until`) — đã quen, một lần.
Dọn: `KHUON_LOI.md` 18 dòng ≤ `khuon_loi_toi_da` 120; chưa có lời dặn nào có phép kiểm làm thay.

## Báo cáo 7 mục (bản 2)
1. **VIỆC** — KH-TN-1 bản 2: bỏ cảnh báo mang thai / dị ứng (khung vàng, nhánh an toàn của gợi ý, câu hỏi "tình trạng đặc biệt", dòng sao chép, 6 khoá danh mục + `anToan` của menu); giữ bản 1 (hỏi "phù hợp %", chỉ Trên 80% mới gợi ý theo thể chất, không gửi gì ra mạng).
2. **ĐÃ SỬA** — `src/tracNghiem.js`, `src/tracNghiemLuu.js`, `src/dungTracNghiem.js`, `src/pages/TracNghiemKetQua.jsx`, `src/pages/TracNghiemLam.jsx`, `src/noiDung/nd/taiKhoan.js`, `src/noiDung/tracNghiemMenu.json`; bài cũ `thu_KHUI5a`, `thu_KHLUU1`, `thu_KHND3c`, `no_chu_cung.txt` (62 → 60). Code giảm; `src/api.js` không đổi.
3. **BÀI THỬ** — `thu_KHTN1`: đỏ trên gốc bản 2 56 đạt · 15 hỏng; xanh 71 (không trình duyệt) / 98 (Chromium); 37 đột biến đều ĐỎ; `npm test` 82 · 0; `--day-du` 85 · 0; cổng `tinh` chỉ A19 (ghi bên dưới); cổng `chay` ĐỎ 2 lý do A11 (xem `## Cổng bản 2`) — chờ chủ quán.
4. **ĐÃ RÀ K4** — grep `anToan / safeSolution / safetyChecklist / luuYAnToan / anToanTruoc / anToanSau` toàn `src/`: bảng ở `## Mọi chỗ dính…`; B7 khoá bằng bài thử; soát độc lập grep thêm `public/ index.html cong_cu/`: sạch.
5. **CHƯA KIỂM** — thử tay trên điện thoại thật / trình duyệt Zalo (chỉ Chromium 390 / 360 / 430); cổng `chay` có trình duyệt (A13 giới hạn 15 phút); A11-(d) của `thu_KHUI5a` / `thu_KHUI5f` chờ chủ quán; `tracNghiem.json` còn dữ liệu an toàn không dùng (ngoài Phạm vi); chat App KH so ảnh lần cuối; CLAUDE.md §8 và `thiet_ke/**` còn mô tả cũ (máy không sửa).
6. **GIT** — nhánh `viec/KH-TN-1`, đã push; không merge, không PR.
7. **BÀI HỌC** — mục `## Bài học (bản 2)` ở trên.

## Phiên tiếp (`/lam-viec KH-TN-1 tiep`, 05.12.2026) — bước 1 đối chiếu
- Hook mở phiên báo "máy và origin lệch nhau" vì kho nông (phiên nạp bản cũ `dbafb0e`, không thấy tổ tiên chung). `git fetch -q --unshallow origin viec/KH-TN-1` rồi so lại: HEAD `dbafb0e` là tổ tiên của FETCH_HEAD `e2eccd1` → `git pull --no-rebase --ff-only` (không merge, không reset). Sau đó HEAD = origin = `e2eccd1`, cây sạch.
```
e2eccd1 KH-TN-1: trang_thai bản 2 — soát, cổng, bài học, báo cáo 7 mục, HEAD ĐÃ KIỂM
0d2db18 KH-TN-1: soát bản 2 — B1 dò thêm chữ 'mang thai' / 'cho con bú'; đánh dấu bản 1 đã thay, sửa ý 5
49800c5 KH-TN-1: trang_thai bản 2 + ảnh Câu cuối / bản cũ (390, 360, 430)
```
- Commit `PHIEU: KH-TN-1` có trong lịch sử (`dbafb0e`, và bản 2 `7214b8c`).
- Không còn bước dở: bản 2 đã xong tới bước 11. Chạy lại `KHONG_TRINH_DUYET=1 node cong_cu/thu_KHTN1.js` → 71 đạt · 0 hỏng (khớp `SỐ CA`). `e2eccd1` chỉ đổi `viec/KH-TN-1/trang_thai.md` nên `HEAD ĐÃ KIỂM: 0d2db18` vẫn đúng với cổng A19. Không đổi code ở phiên này.
- Còn chờ chủ quán (không phải máy làm): A11-(d) của `thu_KHUI5a` / `thu_KHUI5f` (xem `## Cổng bản 2`), thử tay trên điện thoại, chat App KH so ảnh lần cuối.

HEAD ĐÃ KIỂM: 0d2db18
