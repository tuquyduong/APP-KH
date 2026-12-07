# KH-TN-3 — trạng thái

## Đối chiếu bản chụp (SKILL bước 1)
Nhánh `viec/KH-TN-3`; HEAD = FETCH_HEAD = `2cd0b39` (không kéo gì thêm). `git log --oneline -3` lúc bắt đầu:
```
2cd0b39 PHIEU: KH-TN-3
5b8c344 gop-23: KH-SUA-TONG-1 (don / tien ro rang T-01..T-04, the moi chi don App, Menu tu lam moi), duyet Q1-Q5, so quyet dinh, TIEN-DO
60b644b Merge remote-tracking branch 'origin/viec/KH-SUA-TONG-1' into gop-23
```
11:30 tiến trình của máy khởi động lại giữa lúc chạy `--day-du`: bộ kiểm chạy lại từ đầu bằng lệnh nền mới (không đổi code giữa hai lần).
Không có thông báo đổi model; không có Stop hook đòi git config.

## Câu hỏi
1. **Trang chủ — kiểu "Hợp với thể {thể} của bạn" chưa chạy thật trên App (cần 1 dòng ngoài Phạm vi).**
   `klLuu` mà App truyền vào Trang chủ do `src/dungTracNghiem.js:71` (`klLuu = luu ? ketLuan(DL, luu.diem, luu) : null`) tạo; `ketLuan` (`src/tracNghiem.js`) trả đối tượng KHÔNG có `phuHop`.
   Khối `GoiYHomNay` (đã làm, đã thử tĩnh với `klLuu.phuHop = 'tren80'`) cần `klLuu.phuHop`. Cả hai tệp ngoài Phạm vi nên máy KHÔNG sửa. Hậu quả hiện tại: khách đã đăng nhập + Trên 80% vẫn thấy "Quán gợi ý hôm nay"
   (danh sách A1), không lộ gì, không vỡ. Đề xuất (chat duyệt khi gộp): `src/dungTracNghiem.js:71` → `const klLuu = luu ? { ...ketLuan(DL, luu.diem, luu), phuHop: luu.phuHop } : null;`
   rồi thêm 1 ca Chromium "đã đăng nhập + Trên 80% → Trang chủ có 'Hợp với thể'" vào `thu_KHTN3.js`. (`hien.kl` ở dòng 72 dùng cùng `klLuu`, thêm trường không ảnh hưởng.)

## Giấy tờ / ngoài tinh thần phiếu
- Không đụng bài cũ: thu_KHTN1 (71 ca), thu_KHTN2 (32), thu_KHND3a (74), thu_KHADMIN2 (30) vẫn xanh nguyên văn — KHÔNG sửa bài cũ nào, không cần `## Bài thử cũ sửa`.
- Không tạo `src/giaoDien/goi_y.css` (khuôn có sẵn đủ: `.sec-head`, `.hseg`, `.grid2`, `.prod-card`, `.more-l`, `.care-disclaimer`). Không đụng `src/noiDung/nd/tienIch.js`, `taiKhoan.js`, `no_chu_cung.txt` (chữ mới đều nằm ở `trangChu.js`).
- Soát độc lập: máy không có công cụ khởi chạy agent phụ → TỰ RÀ theo 8 khuôn; **chưa có soát độc lập** — chat App KH soát khi gộp.

## Khoá danh mục đã thêm (nhóm `man` mới "Gợi ý món", gắn cho tuyến `trangchu` và `tracnghiemketqua` ở `manNhom.js`)
`goiY.mon` (danhsach { ma }, mặc định rỗng — A1) · `goiY.tieuDe.quan` · `goiY.tieuDe.the` (bien the) · `goiY.kq.tieuDe` · `goiY.seg.quan` · công tắc `hien.home.goiY` · `hien.tnk.goiYChung`.
Dùng lại: `home.seg.ban`, `home.seg.uu`, `home.banChay`, `home.disc`, `home.q.xem`. Tới được ở /admin: Đi tới màn Trang chủ / Kết quả trắc nghiệm → "Chữ của màn này"; ô "Tìm chữ" ("gợi ý").

## Bảng chỗ vá → đột biến (`viec/KH-TN-3/dot_bien_tay.js`, kết quả `ket_qua_dot_bien.txt`: BẮT Ở CỔNG 22 · SÓT 0)
| Chỗ vá | Đột biến |
|---|---|
| `kieuGoiYHomNay` (tracNghiemLuu.js) | VS-GOI-Y-THE-CHO-MOI-KET-QUA · VS-DOC-KET-QUA-KHI-CHUA-DANG-NHAP |
| `GoiYHomNay` (KhoiGoiYMon.jsx) | VS-THE-KHONG-RONG-KHONG-DUNG-DANH-SACH-QUAN · BV-KHONG-AN-KHOI-HOME-KHI-TRONG · BV-BO-CONG-TAC-HOME · VS-HOME-QUA-4-THE · VS-XEM-KET-QUA-CHO-MOI-KHACH · VS-DOC-THANG-MAY-KHACH |
| Vị trí ở TrangChu.jsx | VS-HOME-DAT-SAI-CHO (sau Chăm sóc theo nhu cầu) |
| `GoiYKetQua` / TracNghiemKetQua.jsx | VS-KET-QUA-HIEN-KHOI-CHO-TREN80 · BV-KET-QUA-BO-KHOI · BV-KHONG-AN-KHOI-KET-QUA-KHI-TRONG · BV-BO-CONG-TAC-KET-QUA · VS-GIO-VANG-KHONG-BO-O-UU-DAI |
| `phanGoiYChung` (monPos.js) | VS-THU-TU-PHAN-NGUOC · VS-PHAN-TRONG-VAN-HIEN · VS-BAN-CHAY-THAY-QUAN-GIOI-THIEU |
| Danh mục / manNhom | BV-KHONG-CO-MUC-GOI-Y-MON · VS-GOI-Y-MON-MAC-DINH-CO-MON · BV-KHONG-CO-KHOA-HIEN-HOME · BV-KHONG-GAN-NHOM-O-TRANG-CHU · BV-KHONG-GAN-NHOM-O-KET-QUA |

## Ảnh
`viec/KH-TN-3/so_anh/`: `home_vanglai_A1co_*`, `home_vanglai_A1rong_*`, `home_dangnhap_tren80_*` (hiện "Quán gợi ý hôm nay" — xem Câu hỏi 1), `ketqua_duoi80_*` × 360/390/430. Đối chiếu: `doi_chieu_demo.md`.

## Kết quả kiểm
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 118 đạt · 0 hỏng (gồm dựng vite, K2d, mọi `thu_*.js`; đầy đủ đã chạy một lần ở HEAD c3a4dbb cũng 0 ✗ tới thu_KHUI5e, rồi chạy lại ở f5bea3e cho phần còn lại — phiên bị khởi động lại 2 lần).
- Chromium (máy làm việc, f5bea3e): thu_KHTN3 60 · KHTN1 98 · KHTN2 37 · KHND2 150 · KHND3a 80 · KHADMIN2 75 · KHNHUCAU2 109 · KHUI5a 356 · 5b 79 · 5c 102 · 5d 84 · 5e 121 — tất cả 0 hỏng.
- `thu_KHTN3.js`: 44 ca (cổng) / 60 ca (có Chromium); SỐ CA ghi 44 trong `bang_chung_do.txt`.
- Cổng: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . origin/main HEAD viec/KH-TN-3`
  ✓ CỔNG CHẠY ĐẠT (kèm 1 cảnh báo A16 không chặn: thu_KHTN3 trên gốc in 25 ca ≠ 44 ở head vì `KhoiGoiYMon.jsx` chưa có trên gốc nên bỏ các ca khối Trang chủ — đúng dự kiến).

## Báo cáo 7 mục
1. VIỆC: KH-TN-3 — gợi ý món cho khách Dưới 80% / chưa trả lời ở màn kết quả + khối "Gợi ý hôm nay" ở Trang chủ.
2. ĐÃ SỬA: `src/components/KhoiGoiYMon.jsx` (mới: KhoiGoiYMon, GoiYKetQua, GoiYHomNay, dungUuDai) · `src/monPos.js` (phanGoiYChung) · `src/tracNghiemLuu.js` (kieuGoiYHomNay) · `TrangChu.jsx` · `TracNghiemKetQua.jsx` · `nd/trangChu.js` (7 khoá) · `manNhom.js`; Trang chủ dùng chung `dungUuDai` (bỏ chép luật Giờ vàng D5).
3. BÀI THỬ: thu_KHTN3 (đỏ 8/17 trên gốc → 44/60 xanh); 22 đột biến đều bị bắt; bài cũ không phải sửa.
4. ĐÃ RÀ K4: `grep hienGoiYTheChat|uuDaiNhieuNhat(` → chỉ còn một chỗ tính ưu đãi (dungUuDai); luật 80% giữ ở một chỗ (`hienGoiYTheChat`), `kieuGoiYHomNay` gọi lại nó.
5. CHƯA KIỂM: kiểu "Hợp với thể" trên App thật (Câu hỏi 1, cần 1 dòng ở dungTracNghiem.js); soát độc lập (chưa có); thử tay trên điện thoại thật / trình duyệt Zalo.
6. GIT: nhánh `viec/KH-TN-3`, mọi commit đã push; không sửa phiếu / TIEN_DO / .claude / .github.
7. BÀI HỌC: (KHOÁ) bài thử dựng bó React MỚI riêng cho từng module thì hook vỡ — gom mọi import vào MỘT bó (đã làm, thu_KHTN3); (BỎ) phiên máy khởi động lại làm mất lệnh nền — chạy bộ kiểm theo phần ≤ 9 phút; (NGUYÊN TẮC, đề xuất) phiếu có khối đọc dữ liệu từ trạng thái App phải kê luôn tệp tạo ra dữ liệu đó trong Phạm vi (ở đây `dungTracNghiem.js` thiếu → Câu hỏi 1).

HEAD ĐÃ KIỂM: f5bea3e

## Chat App KH khi gộp (07.12.2026 12:35, gop-24)
- Câu hỏi 1: DUYỆT + chat làm: `src/dungTracNghiem.js` `klLuu = { ...ketLuan(...), phuHop: luu.phuHop }`; thêm ca tĩnh vào `thu_KHTN3.js` (đỏ khi bỏ dòng sửa, xanh khi có).
- Soát: chat đọc diff `src/` — ĐẠT. Kiểm: `KHONG_TRINH_DUYET=1` 115/0; Chromium KHTN3 61/0, KHTN1 98/0, KHTN2 37/0, KHND3a 80/0.
