# KH-THANH-DUOI-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
Nhánh `viec/KH-THANH-DUOI-1`; hai SHA (HEAD / FETCH_HEAD): `03a8495` / `03a8495`. Máy mở bằng `git clone` mới nên không cần kéo.
```
03a8495 PHIEU: KH-THANH-DUOI-1
b5aa14f gop-20: KH-SUA-TONG-4 (loi lat vat T-06/08/11/12), so quyet dinh, TIEN-DO
c385b11 Merge remote-tracking branch 'origin/viec/KH-SUA-TONG-4' into gop-20
```
Ghi chú: commit đầu `fe1f55e` (bài thử + bằng chứng đỏ) không có dòng Co-Authored-By (quên); các commit sau có. Không sửa lịch sử (không amend).

## Câu hỏi
(không còn câu hỏi chặn việc)
- Giấy tờ (không chặn, chat duyệt khi gộp): phiếu ghi biểu tượng "hiện 32 px", code thật là 28 px (`src/giaoDien/demo_1.css` dòng 302, `!important`) → làm +18 % từ 28 px = 33 px. Phiếu nên sửa số này khi ghi sổ.
- Không sửa `## Bài thử cũ sửa`: KHIOSWEB4 / KHIOSWEB5 / KHUI4 KHÔNG khoá cứng cỡ thanh → không đổi bài cũ nào.

## Phát hiện (ngoài Phạm vi, không sửa)
- `src/giaoDien/che_do_sua.css:19` `.cms-bar{ bottom:86px }` (thanh sửa của /admin) và `src/giaoDien/demo_tracnghiem.css:18` `.toast{ bottom:96px }` là số cứng đặt trên thanh tab cũ. Thanh mới cao 60,65 px (+ vùng an toàn iPhone ≈ 34 px = 95 px): toast còn 1 px chừa, `.cms-bar` ở iPhone sẽ chạm / đè thanh tab ~9 px (chỉ khi bật Chế độ sửa). Đề xuất: đổi hai số này thành `calc(var(--thanh-cao) + …)` (biến có sẵn ở `thanh_duoi.css`) — việc nhỏ cho KH-SUA-TONG-3 (CheDoSua) hoặc phiếu mới.
- `.screens :where(.screen)` (thanh_duoi.css) thay vì `.screen{}`: bài `thu_KHSUA1` cấm "lớp gốc" định nghĩa ở ≥ 2 tệp css; `:where()` giữ độ ưu tiên bằng `.screen` nên `man_rong.css` (64 px ở ≥ 1024) và `.cms-on .screen` (170 px) vẫn đè đúng.

## Bảng chỗ vá → đột biến (dot_bien_tay.js; kết quả ở ket_qua_dot_bien.txt: BẮT Ở CỔNG 7 · CHỈ BẮT Ở CHROMIUM 1 · SÓT 0; đối chứng xanh cả hai)
| Chỗ vá | Đột biến |
|---|---|
| ThanhTab.jsx nạp CSS | BV-BO-NAP-CSS |
| đệm đáy `.screens :where(.screen)` | BV-BO-DEM-DAY-MAN |
| biểu tượng 33 px | VS-BIEUTUONG-QUA-TO, VS-BIEUTUONG-NHU-CU |
| chữ 11 px | VS-CHU-QUA-TO |
| vùng an toàn iPhone ở `.tabbar` | VS-MAT-VUNG-AN-TOAN |
| đệm ngang 0 (chữ 130 % ở 360 px) | VS-DEM-NGANG-4PX (chỉ Chromium bắt) |
| số món `.tabbar .tab-so` | VS-SO-MON-LUAT-CHUNG |

## Nghiệm thu — mỗi mục một dòng
- A1 biểu tượng 28 → 33 px (+18 %), chữ 10 → 11 px, thanh 52,5 → 60,65 px; vùng an toàn, nền lụa, ◆, số món giữ; số ở biến CSS đầu `thanh_duoi.css`; `!important` chỉ vì luật cũ `demo_1.css:300-305` đã dùng: `thu_KHTHANHDUOI1.js` ca "A1 [360/390/430px chữ 100%]" + ca Phần 1.
- A2 đệm đáy `.screen` = `--thanh-cao` + 26 px: ca "A2 [rộng chữ] cuối trangchu / menu / taikhoan nằm trên thanh" × 6 cỡ.
- A3 ≥ 1024 không đổi: ca "A3 [1280px]" (thanh trên 22 px, số món left 30 px, đệm 64 px) + KHUI4 xanh (142 đạt).
- A4 chữ 130 % ở 360 px: ca "A4 [360px chữ 130%] nhãn mọi tab không tràn" (đo ở cả 3 màn, tab đang chọn chữ đậm). Bài thử bắt được lỗi thật: chữ 11,5 px + đệm 4 px làm "Trang chủ" 74 px > tab 70 px → đổi thành 11 px + đệm ngang 0.
- A5 App iPhone: KHIOSWEB4 (89 đạt) và KHIOSWEB5 (349 đạt, chạy riêng) xanh; vùng an toàn còn trong CSS (ca Phần 1) — Chromium không có `env()` thật.
- Ảnh trước / sau 360 / 390 / 430 × chữ 100 % / 130 % × 3 màn: `viec/KH-THANH-DUOI-1/so_anh/truoc_*.png`, `sau_*.png` (36 tệp).
- Không có chữ mới: ThanhTab.jsx chỉ thêm một dòng import CSS (không mục danh mục / data-nd mới).
- K1 bài mới, đỏ trên gốc: `bang_chung_do.txt` (cổng 1 đạt · 8 hỏng; Chromium 33 đạt · 18 hỏng) → xanh 51 đạt · 0 hỏng. K2 8 đột biến, 0 sót. K3 xem dưới.

## Báo cáo 7 mục
1. VIỆC: KH-THANH-DUOI-1 — thanh tab dưới to hơn một chút.
2. ĐÃ SỬA: `src/giaoDien/thanh_duoi.css` (mới), `src/components/ThanhTab.jsx` (+1 dòng import), `cong_cu/thu_KHTHANHDUOI1.js` (mới), `viec/KH-THANH-DUOI-1/*`. Không sửa `demo_1.css`, `man_rong.css`, `App.jsx`, bài thử cũ.
3. BÀI THỬ: `thu_KHTHANHDUOI1.js` 51 đạt (9 ở cổng `KHONG_TRINH_DUYET=1`); `npm test` / `--day-du`: mọi bài xanh trừ `thu_KHIOSWEB5` QUÁ GIỜ 120 s (máy bận, hai máy chạy song song) — chạy riêng 349 đạt · 0 hỏng; lần `npm test` đầu còn `thu_KHMK1` (1 hỏng khi máy bận; chạy riêng 208 đạt) và `thu_KHSUA1` (hỏng thật vì `.screen` ở 2 tệp → đổi `:where()`, chạy lại 27 đạt). `--day-du`: 114 đạt · 1 hỏng (chỉ KHIOSWEB5 quá giờ), `vite build` xanh.
4. ĐÃ RÀ K4: `grep` mọi luật `.tabbar` / `.tab` / `.tabmed` / `.tab-so` / `bottom:` cố định (xem Phát hiện): `ThanhTrenRong.jsx` dùng chung `.tab-so` → luật mới chỉ trong `.tabbar`; 2 chỗ `bottom` cứng còn lại ghi Phát hiện.
5. CHƯA KIỂM: iPhone / Safari thật (Chromium không có `env(safe-area-inset-bottom)` thật, nên vùng an toàn chỉ kiểm bằng đọc CSS + bài cũ); cỡ chữ hệ điều hành thật (mô phỏng ×1,3 bằng cách nhân cỡ chữ tính ra); soát độc lập bằng agent phụ: chưa có (máy không có công cụ khởi chạy agent) — tự rà theo 8 khuôn của `/ra-soat`; chat App KH soát khi gộp.
6. GIT: nhánh `viec/KH-THANH-DUOI-1`, push từng nhóm commit; không push main / PR / merge.
7. BÀI HỌC: xem dưới.

## Bài học
- NGUYÊN TẮC (đề xuất, ngoài Phạm vi — K3 hoặc K9 mới): "Số trong phiếu cũng là hồ sơ" — phiếu ghi biểu tượng 32 px, code thật 28 px (`!important` ở `demo_1.css:302`); đo / đọc code trước khi tính phần trăm. Đã áp dụng ở việc này (K1).
- KHOÁ (đề xuất): cỡ thanh dưới đã có bài `thu_KHTHANHDUOI1.js` + chữ 130 % ở 360 px; số cứng `bottom` đặt trên thanh (`.cms-bar`, `.toast`) nên có phép kiểm "bottom ≥ --thanh-cao" khi sửa việc sau.
- BỎ: quên trailer Co-Authored-By ở commit đầu — chỉ một lần.
- Bài `thu_KHSUA1` cấm lớp gốc ở 2 tệp: ghi đè lớp gốc của tệp khác dùng `.cha :where(.lop)`.

## Cổng
✓ CỔNG CHẠY ĐẠT (KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . origin/main HEAD viec/KH-THANH-DUOI-1; có một dòng ghi chú "dòng hỏng ở ## Bài thử cũ sửa" của phiếu, không phải ✗)

HEAD ĐÃ KIỂM: 7f3c724

## Chat App KH khi gộp (07.12.2026 09:45, gop-22)
- Ghi chú giấy tờ: số "32 px" trong phiếu là nhầm (code thật 28 px) — máy đã tính từ 28 px, đúng. Quyết định chủ quán đã ghi vào `thiet_ke/QUYET_DINH_APPKH.md`.
- Soát: chat đọc diff (`thanh_duoi.css`, `ThanhTab.jsx`) — ĐẠT. Kiểm sau gộp: `KHONG_TRINH_DUYET=1` 113 đạt · 0 hỏng; `vite build` đạt; Chromium riêng KHTHANHDUOI1 51/0, KHSUA1 27/0, KHUI4 142/0, KHIOSWEB4 89/0.
