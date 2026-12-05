# KH-DOI-2 — Đổi quà bằng điểm theo cửa THẬT của POS (v31): voucher đổi ngay trên App KHÔNG PIN · quà hiện vật chỉ đổi ở quầy · "Quà đã đổi" (mã phiếu bằng chữ)

<!-- Chat App KH soạn 04.12.2026. **Opus**, KHÔNG chờ duyệt kế hoạch (chủ quán duyệt trang "duyệt một lần" 03.12 15:57, phiếu 1; kế hoạch nằm gọn trong khung — chat duyệt thay, ghi
     "duyệt theo trang duyệt một lần 03.12" vào commit PHIEU nếu phải sửa). Việc TIỀN (trừ điểm) → soát độc lập + đột biến + đối chứng. GỘP: T2 07.12 cùng POS (POS đã gộp DOI-DIEM-1 #146).
     Hợp đồng: `thiet_ke/HOP_DONG_API_KH.md` v32 (bản chép đã có ở main 444650d), "Ghi chú v31" + bản hẹn `claude/HEN_POS_GUI_APPKH_03122026.md` mục 1. Thư chủ quán 03.12 15:57 + 18:00.
     PHÁT HIỆN CHAT 04.12: KH-DOI-1 làm theo bản hẹn CŨ 16.11 (`GET /kho-qua`, `POST /doi-diem` có PIN + `khoa_gui`, `GET /qua-cua-toi` có QR). POS thật làm KHÁC:
     `GET /qua`, `POST /qua/:id/doi` (voucher, KHÔNG PIN, gửi `ma_bam`), `GET /qua-da-doi`. Nên DOI-2 là việc ĐỔI CỬA, không chỉ "8 việc thấp còn lại". Công tắc `hien.dq` GIỮ TẮT
     tới khi chủ quán tự bật sau khi thử (không bật trong việc này). Đọc CLAUDE.md §4, §5, §8, §11; `viec/KH-DOI-1/trang_thai.md` mục "Chuyển KH-DOI-2" + "Bài học";
     `src/pages/DoiQua.jsx`, `QuaCuaToi.jsx`, `PhieuQua.jsx`, `src/doiQua.js`, `src/noiDung/nd/doiQua.js`, `src/duLieuKhach.js`, `src/datDon.js` (guiDonAnToan), `src/kiemKhop/canTuPos.js`. -->

## Vì sao
App đang gọi tên cửa đã hẹn nháp (`/kho-qua`, `/doi-diem`, `/qua-cua-toi`) mà POS thật không có → bật `hien.dq` là khách thấy lỗi. Chủ quán chốt 03.12: voucher đổi trên App KHÔNG cần PIN; quà
hiện vật (ly, túi trà…) chỉ đổi ở quầy (khách nhập PIN ở quầy); phiếu "Chờ nhận" hiện MÃ CHỮ, không QR (POS không có quét mã phiếu — nhân viên quét THẺ thành viên rồi bấm "Đã giao quà").

## Quyết định chủ quán (chép từ sổ; trái → dừng, ghi `## Câu hỏi`)
1. Voucher: `POST /qua/:id/doi` `{ ma_bam }`, KHÔNG PIN. `ma_bam` = chuỗi ngẫu nhiên App tạo MỘT lần cho mỗi lần mở hộp đổi (≤ 100 ký tự); gửi lại cùng `ma_bam` (mạng chập chờn / bấm đôi) → POS trả 409 `DA_DOI_ROI` → App coi như ĐÃ ĐỔI, tải lại "Quà đã đổi" + điểm, KHÔNG báo lỗi, KHÔNG trừ lần hai.
2. Quà hiện vật (`loai: "hien_vat"`, `doi_o: "quay"`): chỉ hiện + chip "Quà tại quầy" + dòng "Đổi tại quầy"; KHÔNG có nút đổi trên App (nút phụ mở Mã thành viên để quầy quét thẻ, như mẫu đã duyệt).
3. "Quà đã đổi" (`GET /qua-da-doi`, mới trước): `cho_nhan` → "Chờ nhận" + MÃ PHIẾU bằng chữ (`ma`), không QR; `da_nhan`; voucher `chua_dung` / `da_dung`; `hoan_diem` → "Đã hoàn điểm" (quá hạn chưa dùng — POS tự hoàn). Voucher đã đổi cũng hiện ở Ví voucher (`GET /voucher`, `nguon: "doi_diem"`).
4. Quà chưa đủ điểm: làm mờ (theo `du_diem`), nút "Chưa đủ điểm" — App KHÔNG tự so điểm khi POS đã gửi `du_diem`. `con` = số quà hiện vật còn (`null` với voucher — không đếm); hiện vật hết thì POS không trả → không hiện.
5. Chữ lỗi: `KHONG_DU_DIEM` 400 · `QUA_KHONG_CO` 404 · `QUA_DOI_O_QUAY` 403 ("Quà này đổi tại quầy") · `HET_QUA` 409 (chỉ ở quầy, không gặp ở App) · `DA_DOI_ROI` 409 (xem 1). `mo_ta` voucher do POS dựng — hiện nguyên văn, App KHÔNG tự ghép câu ưu đãi.
6. KHÔNG đổi điểm trong lúc thanh toán; KHÔNG đổi điểm ra tiền / tiền ví; KHÔNG thêm loại quà. Màn có khối mới phải sửa được ở /admin (CLAUDE.md §11) + gắn `manNhom.js`.

## Nghiệm thu
- A1 `src/api.js`: `layKhoQua` → `GET /qua`; `doiDiemApp(id, maBam)` → `POST /qua/:id/doi`; `layQuaDaDoi` → `GET /qua-da-doi`. Bỏ ba tên cũ (`/kho-qua`, `/doi-diem`, `/qua-cua-toi`). `CUA_401_GIU_PHIEN` đổi theo. Hợp đồng v31: cả ba cửa `/qua`, `/qua/:id/doi`, `/qua-da-doi` CÓ TOKEN → chưa đăng nhập thì màn Đổi quà dẫn tới Đăng nhập rồi quay lại (như Ví / Ưu đãi).
- A2 `src/doiQua.js` (hàm thuần): đọc `GET /qua` (id, ten, loai, diem, du_diem, con, mo_ta, doi_o), trả lời `POST /qua/:id/doi` (`ma`, `het_han`, `diem_da_tru`, `diem_con`), đọc `GET /qua-da-doi`; trường lạ bỏ qua; thiếu trường bắt buộc → bản ghi bị bỏ (không số bịa).
- A3 `DoiQua.jsx`: bỏ bảng PIN và `khoa_gui`; hộp xác nhận "Đổi X điểm lấy <tên>? Còn lại Y điểm" (Y = `diem_con` thật sau khi đổi; trước khi đổi chỉ hiện "Bạn đang có N điểm"); `ma_bam` tạo khi mở hộp, GIỮ nguyên khi tự gửi lại; đóng hộp rồi mở lại = `ma_bam` MỚI. Đổi xong: màn kết quả có `ma` voucher + nút "Xem trong Ví voucher".
- A4 `QuaCuaToi.jsx` / `PhieuQua.jsx` đọc `GET /qua-da-doi`: danh sách theo `trang_thai`; "Chờ nhận" hiện mã chữ + câu hướng dẫn ("Nhân viên quét thẻ thành viên của bạn rồi giao quà"); bỏ QR phiếu; `hoan_diem` có câu "Đã hoàn điểm vì quá hạn".
- A5 Làm mới: sau đổi xong / `DA_DOI_ROI` → `layMoi` điểm (`/diem`), `/voucher`, `/qua-da-doi` (không để GET cũ đang bay đè bản mới — `duLieuKhach.js` `taoCua.layMoi`).
- A6 **8 việc kỹ thuật của KH-DOI-1** (mục "Chuyển KH-DOI-2"): với MỖI việc ghi vào `trang_thai.md` một dòng: "còn áp dụng → làm + ca thử" hoặc "hết đối tượng vì <lý do cụ thể: khoá `khoa_gui` bỏ, chuyển sang `ma_bam`>". Dự kiến: (1)(2)(3)(4) gắn với khoá `khoa_gui` "chưa rõ" → thay bằng `ma_bam` giữ trong bộ nhớ trang (KHÔNG thêm khoá vào `luuMay.js`: tải lại trang giữa chừng = mở hộp mới, POS chặn trùng bằng điểm thật); (5) đổi phiên giữa 2 tab — VẪN áp dụng (nghe `storage`, không để tab cũ đổi quà bằng token của khách khác); (6) `layMoi` sau lệnh ghi — áp dụng cho đổi quà; (7) tách ca Chromium của `thu_KHDOI1` — VẪN áp dụng (bài đang ~113 giây, mức 120); (8) ĐÃ CÓ câu trả lời của POS (cửa mới dùng `ma_bam`, không `khoa_gui`) → ghi lại.
- A7 `src/kiemKhop/canTuPos.js`: 3 mục `kho_qua` / `doi_diem` / `qua_cua_toi` chuyển sang tên thật (`co: true`, trường theo hợp đồng v31); `kiem_tra_truoc_khi_giao.js` `DA_HEN_POS` GỠ `GET /kho-qua`, `POST /doi-diem`, `GET /qua-cua-toi` (còn lại `GET /toi/truoc-khi-xoa`, `POST /toi/xoa-tai-khoan`, `POST /toi/dong-y`); bài `thu_KHDOI1` K8 (ghim đúng 6 cửa) sửa theo → còn 3, và CHẶT hơn (đỏ trên gốc).
- A8 /admin (CLAUDE.md §11): mọi chữ mới (chip "Quà tại quầy", "Đổi tại quầy", "Chờ nhận", "Đã hoàn điểm", câu hướng dẫn nhận quà, lỗi 5) là mục `src/noiDung/nd/doiQua.js`; công tắc `hien.dq` GIỮ nguyên mặc định TẮT. Dòng nghiệm thu: "mục mới tới được ở /admin: Đi tới màn → Chữ của màn này / Tìm chữ" (nhóm `man` đã có trong `manNhom.js`; thêm tuyến mới thì gắn ngay).
- A9 Không đổi số điểm / hạn / mô tả POS trả; không tự tính điểm còn lại ngoài `diem_con`; không hiện chữ "nợ".

## Kiểm
- K1 Bài `cong_cu/thu_KHDOI1.js` (SỬA — bài cũ) + bài MỚI `cong_cu/thu_KHDOI2.js`: POS giả theo hợp đồng v31 (đủ 5 mã lỗi, `DA_DOI_ROI`, quà hiện vật không có nút đổi, `du_diem: false` mờ). Chạy cả `KHONG_TRINH_DUYET=1`; ca Chromium: đổi voucher (không PIN) → điểm giảm đúng `diem_da_tru` → voucher vào Ví; bấm đôi / mất mạng giữa chừng gửi lại CÙNG `ma_bam` → chỉ MỘT lần trừ (POS giả trả `DA_DOI_ROI` ở lần hai) và App báo "đã đổi"; đổi hộp → `ma_bam` mới. Mỗi ca đỏ trên gốc.
- K2 Đột biến `viec/KH-DOI-2/dot_bien_tay.js` ≥ 8, mỗi cái ĐỎ, đối chứng XANH: gửi `ma_bam` mới mỗi lần tự gửi lại · bỏ `ma_bam` · còn đòi PIN · hiện nút đổi cho quà hiện vật · coi `DA_DOI_ROI` là lỗi · hiện QR phiếu · tự so điểm khi POS gửi `du_diem` · không `layMoi` sau đổi · giữ tên cửa cũ.
- K3 `npm test`, `--day-du` (so ảnh: Kho quà / Quà của tôi đổi là ĐÚNG, màn khác không đổi), cổng `tinh` + `chay` ĐẠT; ảnh 390×844: Kho quà (voucher + quà hiện vật + mờ), hộp xác nhận, kết quả đổi, Quà đã đổi (Chờ nhận / Đã nhận / Đã hoàn điểm) vào `viec/KH-DOI-2/so_anh/`; `trang_thai.md` + `HEAD ĐÃ KIỂM: <SHA>`.
- K4 Ghi 2 thao tác để chủ quán thử tay (sau khi bật `hien.dq`): (1) Ưu đãi › Đổi quà › đổi một voucher → vào Ví voucher; (2) quà hiện vật → "Đổi tại quầy" → quầy thử "Đã giao quà".

## Phạm vi
- viec/KH-DOI-2/**
- src/api.js
- src/doiQua.js
- src/pages/DoiQua.jsx
- src/pages/QuaCuaToi.jsx
- src/pages/PhieuQua.jsx
- src/noiDung/nd/doiQua.js
- src/noiDung/nd/index.js
- src/noiDung/manNhom.js
- src/duLieuKhach.js
- src/datDon.js
- src/kiemKhop/canTuPos.js
- src/pages/KiemKhop.jsx
- src/App.jsx
- src/giaoDien/*.css
- cong_cu/thu_KHDOI1.js
- cong_cu/thu_KHDOI2.js
- cong_cu/thu_KHKHOP1.js
- cong_cu/thu_*.js
- cong_cu/no_chu_cung.txt
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~350 dòng đổi (DoiQua.jsx bớt ~60 dòng PIN / khoá) + ~300 dòng thử. **Phương án đơn giản nhất đã xét:** sửa tại chỗ 3 hàm gọi mạng + `doiQua.js` + màn đang có, bỏ nhánh PIN / `khoa_gui` (không viết màn mới). Vượt 1,5 lần thì giải thích.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Cấm
- KHÔNG bật `hien.dq`; không sửa `thiet_ke/**` (hợp đồng chép bởi chat), `CHECKLIST_CODE.md`, `tu_chay/**`, `public/**`, `index.html`; không sửa kho POS. Cần POS gì → `## Câu hỏi`.
- KHÔNG thêm khoá vào `luuMay.js` (dữ liệu đổi quà không lưu trên máy). Không PIN ở đường đổi voucher.
- Chỉ push `git push -u origin viec/KH-DOI-2`. Không đụng `main`, không merge, không tạo PR.

<!-- Bản 2 (04.12 18:40, chủ quán duyệt Câu hỏi của máy — chọn đề nghị của máy): thêm `src/pages/KiemKhop.jsx` (2 hàm gọi cho `GET /qua`, `GET /qua-da-doi` để A7 `co: true` không làm /admin/kiemkhop lỗi JS) và `src/App.jsx` (nút "Đổi tại quầy" chuyển sang `/mathanhvien` để nút Back đóng được; bỏ hàm `xoaChoRo` rỗng) vào Phạm vi. Chỉ sửa đúng các chỗ đó. Làm tiếp: `/lam-viec KH-DOI-2 tiep`. -->
