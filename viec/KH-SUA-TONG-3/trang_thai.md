# KH-SUA-TONG-3 — trạng thái

## Đối chiếu bản chụp (bước 1)
Nhánh `viec/KH-SUA-TONG-3`; HEAD khi bắt đầu = FETCH_HEAD = `b8647da`.
```
b8647da PHIEU: KH-SUA-TONG-3
88aad2f gop-18: KH-THU-TONG-1 (bao cao 12 loi, bai khoa thu_KHTONG1), POS gia + bai theo KH-IOS-WEB-2, so quyet dinh, TIEN-DO
c577c7d Merge remote-tracking branch 'origin/viec/KH-THU-TONG-1' into gop-18
```
Không có thông báo đổi model giữa phiên. Phiên bị khởi động lại một lần giữa lúc chạy `--day-du` (không mất việc; commit `00d8223` đã push).

## Khoá chữ /admin đã thêm (src/noiDung/quanTri.js — chữ khu quản trị, không vào danh mục khách)
`canDangNhapKhach`, `pb.thanhtoan`, `pb.thanhtoanthe`, `pb.tracnghiem`, `pb.tracnghiemlam`. Hàm mới: `gioDeDoc`, `dsManDi` (chuyển từ CheDoSua.jsx sang quanTri.js để bài thử nạp thẳng). Không thêm chữ / ảnh cho khách → không có khoá danh mục `nd/*.js`.

## Bảng chỗ vá → đột biến (viec/KH-SUA-TONG-3/dot_bien_tay.js, kết quả ket_qua_dot_bien.txt: BẮT Ở CỔNG 12 · CHỈ BẮT Ở CHROMIUM 1 · SÓT 0)
| Chỗ vá | Đột biến (mỗi cái ĐỎ) |
|---|---|
| T-05 vẽ 🔒 theo `dn` (CheDoSua.jsx) | BV-BO-DAU-KHOA-DN · VS-KHOA-NGUOC-MUC (chỉ Chromium) · VS-CHAN-MUC-KHOA-DN |
| T-05 cờ `dn` + chữ (quanTri.js) | VS-CO-DN-SAI · BV-BO-CHU-DN |
| T-07 giờ dễ đọc | BV-QT-BO-DOI-GIO · VS-LICH-SU-GIO-THO · VS-XEM-LAI-GIO-THO · VS-GIO-DUNG-NEW-DATE |
| T-10 tên không trùng | BV-BO-PHAN-BIET-TEN · VS-PHAN-BIET-SAI-CHU · VS-LO-MA-THO-TIEN-ICH · VS-DOI-THU-TU-MUC |

## Nghiệm thu — mỗi mục một dòng
- T-05 (a): bài `thu_KHSUATONG3.js` ca "T-05 cờ dn…", "T-05 CheDoSua.jsx vẽ 🔒…", Chromium "Tài khoản có 🔒", "Trang chủ không", "không tràn ngang 390", "bấm mục 🔒 → /dangnhap?tiep=/taikhoan" · ảnh `so_anh/truoc_di_toi_man.png` ↔ `sau_di_toi_man.png`.
- T-07: ca qt hetHan / nguoiKhacLuu / coNhap, K4 grep, Chromium /admin, Lịch sử, Xem lại, bảng sửa · ảnh `truoc_/sau_lich_su.png`, `truoc_/sau_nguoi_khac_luu.png`. K4: mọi `{luc}` đi qua `qt()` (tự đổi giờ); `QuanTri.jsx` lịch sử và `CheDoSua.jsx` Xem lại gọi `gioDeDoc`; `CheDoSuaBang.jsx` dùng `qt('coNhap')` nên KHÔNG phải sửa tệp (đã kiểm Chromium).
- T-10: ca "tên khác nhau", "không lộ mã thô", "Thanh toán (đơn hàng)/(thẻ hạng)", "Trắc nghiệm (giới thiệu)/(đang làm)", "· Theo mùa", Chromium tên nút khác nhau.
- K5: ca "thứ tự + số mục không đổi (35)", bấm 🔒 vẫn đi tới; `thu_KHADMIN1` 176 đạt · 0 hỏng, `thu_KHADMIN2` 75 đạt · 0 hỏng (Chromium).
- Chữ mới ở quanTri.js: có (xem trên).
- K1 bài mới đỏ trên gốc: bang_chung_do.txt (12 hỏng ở cổng, 19 hỏng cả Chromium). K2: 13 đột biến, SÓT 0. K3: xem dưới.

## Bài thử cũ sửa (phiếu cho phép)
`cong_cu/thu_KHADMIN1.js`: 2 ca (D3 "Người khác vừa lưu…", B3/G5 "Xem lại") khoá chuỗi giờ thô → đổi sang "20:59 30/10/2026" / "20:58 30/10/2026". Đỏ trên gốc (174 đạt · 2 hỏng), xanh sau vá (176 đạt · 0 hỏng). SỐ CA ghi ở bang_chung_do.txt.

## Bộ kiểm đầy đủ `--day-du` (Chromium, máy 2 lõi chạy cùng 2 máy khác, load ~12)
`/tmp/may_suatong3_daydu.txt`: 109 đạt · 4 hỏng — cả 4 là "QUÁ GIỜ 120 giây" (KHIOSWEB5, KHMUA2, KHUI5d, KHUI5f), không phải lỗi bài. Chạy riêng: KHMUA2 214 đạt · 0 hỏng; KHUI5d 84 đạt · 0 hỏng; KHUI5f 175 đạt · 0 hỏng; KHIOSWEB5 lần 1 (máy bận) 347 đạt · 2 hỏng là `page.goto Timeout 5000ms`, lần 2 349 đạt · 0 hỏng. `vite build` thành công, K2d xanh. thu_KHSUATONG3 trong bộ: 31 đạt · 0 hỏng.

## Soát độc lập
Chưa có soát độc lập (không khởi chạy được agent phụ) — tự rà theo 8 khuôn: K3 (bài đỏ trên gốc, kiểm vắng mặt giờ thô bằng văn bản hiển thị Chromium, không chỉ marker); K4 (grep `.luc`, `het_han`, `new Date` trong 3 tệp /admin: hết; `KiemKhop.jsx` ngoài Phạm vi, grep không thấy giờ thô); K5 (bấm 🔒 không chặn; thứ tự/ số mục khớp snapshot gốc); K1 (mọi khẳng định có ca); đường tiền: không đụng; dist: không commit; đơn giản: tách `dsManDi` sang quanTri.js là cần để bài thử thuần nạp được. Chat App KH soát khi gộp.

## Báo cáo 7 mục
1. VIỆC: KH-SUA-TONG-3 — /admin gọn (T-05 phương án a, T-07, T-10).
2. ĐÃ SỬA: `quanTri.js` (dsManDi chuyển sang + cờ dn + tên phân biệt + qt đổi giờ + gioDeDoc + 5 khoá chữ), `CheDoSua.jsx` (🔒, gioDeDoc), `QuanTri.jsx` (gioDeDoc), `che_do_sua.css` (1 dòng), bài mới `thu_KHSUATONG3.js`, sửa 2 ca `thu_KHADMIN1.js`, `dot_bien_tay.js`.
3. BÀI THỬ: thu_KHSUATONG3 31 ca (18 ở cổng); đỏ trên gốc; KHADMIN1/2 xanh; đột biến 13/13 bắt.
4. ĐÃ RÀ K4: xem mục Soát độc lập.
5. CHƯA KIỂM: trên điện thoại thật / trình duyệt Zalo; ca Chromium chỉ chạy ở máy (cổng GitHub bỏ qua); KHIOSWEB5 cần máy ít bận (timeout 5 s của bài khi load cao).
6. GIT: commit `00d8223` (đã push) + commit trang_thai này.
7. BÀI HỌC: xem dưới.

## Bài học
- BỎ: bài `thu_KHIOSWEB5` đỏ giả khi máy chạy 3 bộ kiểm cùng lúc (`page.goto` 5 s) — chỉ xảy ra vì tải máy; đề xuất ngoài Phạm vi: phiếu sau nên chạy `--day-du` khi máy nhàn, hoặc bài đó nới hạn goto (chat soát duyệt).
- NGUYÊN TẮC (đề xuất, ngoài Phạm vi `KHUON_LOI.md`): chữ có `{luc}` luôn đi qua một hàm định dạng ở một chỗ (đã làm trong `qt`), để màn mới không quên — hiện chưa có phép kiểm tổng quát cho mọi `{luc}` mới ở `quanTri.js`; bài `thu_KHSUATONG3` canh 3 tệp /admin.
- KHOÁ: đã có (thu_KHSUATONG3 + đột biến).

## Câu hỏi
- Không còn câu hỏi chặn. Ghi chú giấy tờ: dòng `## Bài thử cũ sửa` của phiếu không đúng dạng "- <tệp> — <lý do>" nên cổng không miễn A11; máy xử lý bằng cách thêm vào `thu_KHADMIN1.js` MỘT ca phần 1 (không cần Chromium) "T-07 chữ Người khác vừa lưu hiện giờ dễ đọc" — ĐỎ trên gốc, xanh sau vá (88 ca ở cổng). Hai ca Chromium D3 / B3 đã đổi chuỗi giờ (đỏ trên gốc 174 đạt · 2 hỏng; xanh sau vá 177 đạt · 0 hỏng).

## Cổng (mốc origin/main = 9e32966)
`KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . origin/main HEAD viec/KH-SUA-TONG-3` → ✓ CỔNG CHẠY ĐẠT (cảnh báo A16 "5 ca trên gốc ≠ 18" là bình thường: trên gốc bài dừng sớm do thiếu hàm). `cong.js tinh` chỉ thiếu dòng HEAD ĐÃ KIỂM (ghi dưới đây).

HEAD ĐÃ KIỂM: 6fd8225

## Chat App KH khi gộp (07.12.2026 08:45, gop-21)
- Giấy tờ `## Bài thử cũ sửa` (dòng chung): máy đã tự thêm ca thuần đỏ trên gốc vào `thu_KHADMIN1.js` — không cần sửa phiếu.
- Soát: chat đọc diff `src/` (quanTri.js `dsManDi` / `gioDeDoc`, CheDoSua.jsx, QuanTri.jsx, che_do_sua.css) — ĐẠT; nạp `nd.js` / `dinhDang.js` từ quanTri.js không gây vòng nạp (KHND3a 80/0).
- Kiểm sau gộp: `KHONG_TRINH_DUYET=1` 112 đạt · 0 hỏng; `vite build` đạt; Chromium riêng: KHSUATONG3 31/0, KHADMIN1 177/0, KHADMIN2 75/0, KHND3a 80/0.
