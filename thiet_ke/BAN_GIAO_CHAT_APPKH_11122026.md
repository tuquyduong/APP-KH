# BÀN GIAO CHAT App KH: 11.12.2026 11:10 (thay bản 10.12 22:10)

> **KHAI TRƯƠNG T2 14.12.** Hết gộp tính năng **20:00 T7 12.12**. Lịch từng việc + rủi ro: thư `TRA_LOI_APPKH_GUI_POS_10122026b.md`. Sổ quyết định `thiet_ke/QUYET_DINH_APPKH.md` mục 11.12.

Chat mới đọc file này trước, rồi đọc ở kho `tuquyduong/APP-KH`: `CLAUDE.md` · `LUAT_XAY_APP.md` · `thiet_ke/QUYET_DINH_APPKH.md` (mục 10.12, 11.12).

**Lấy kho:** `add_repo tuquyduong/APP-KH` (push), clone vào `/home/claude/app-kh`, `npm ci`. Hợp đồng POS: sparse clone `pos-tuquyduong/pos-tuquyduong`, lấy `HOP_DONG_API_KH.md` (POS PHIEN_BAN 47).
**Gộp:** commit lên nhánh `viec/<MÃ>`, `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . <base> HEAD viec/<MÃ>` phải ĐẠT, rồi `git -c push.negotiate=true push origin HEAD:main`. Proxy chặn push tag → mốc thiết kế dùng nhánh.
**Bằng chứng:** `viec/<MÃ nhánh>/bang_chung_do.txt`, dòng `SỐ CA cong_cu/thu_X.js: N` (ĐƯỜNG DẪN ĐẦY ĐỦ, số đếm với `KHONG_TRINH_DUYET=1`); nhánh nhiều việc gom về tệp của mã nhánh.
**Thử:** POS giả `viec/KH-THU-TONG-1/pos_gia.js`; bài có trình duyệt chạy với `NODE_PATH=$(npm root -g)`.
**Cẩn thận:** KHÔNG `git worktree add` + symlink `node_modules` rồi `worktree remove --force` — 11.12 làm mất sạch node_modules (phải `npm ci` lại). Cần bản gốc thì `git show <commit>:<tệp>` hoặc worktree không symlink.
**Soát độc lập:** Agent general-purpose chạy được (vòng ~20 phút).

## 1. Main `0c83f6e` · hợp đồng App v47 · cầu nối iPhone v2
Gộp 11.12 11:00 (nhánh `viec/KH-MAY-CHUNG`, soát 2 vòng — vòng 2 ĐẠT, cổng ĐẠT):
| Việc | Nội dung |
|---|---|
| **KH-CHAN-TRANG-2** | Chủ quán chọn A: chân trang web (khối hộ kinh doanh đầy đủ) CHỈ ở Trang chủ (`App.jsx` `trang === 'trangchu'`); /admin nhóm "Chân trang" thuộc Trang chủ (`manNhom.js`). Mốc trước: nhánh `thiet-ke/truoc-chan-trang-2-11122026`. |
| **KH-MAY-CHUNG** | Chủ quán chọn A: cờ `kh_may_tung_bat` (CLAUDE.md §8 ngoại lệ 2). Khách khác đăng nhập → POST apns `cho_phep false` (chuyển máy, KHÔNG nhớ id → vẫn mời bật). Chưa đồng ý Chính sách → POS nhận false, máy giữ lựa chọn; đồng ý xong gửi lại. "Để sau" → `goKhiDeSau()` DELETE máy, giữ bat. Bật / Tắt chờ lời gửi lại lúc mở App (`choGuiLai`). Bài `thu_KHMAYCHUNG` 15 ca. |
Ghi lại (có sẵn trên main, không làm trước khai trương): web không mời khách B bật (thẻ mời web chỉ khi quyền 'default'); Đăng xuất lúc mất mạng → DELETE hỏng.

## 2. Chờ
1. **Chủ quán — 2 câu Menu Highlands** (trang ảnh thử https://claude.ai/artifact/BZQ3JSBa72v5e9T5CzE97V, gửi 10:20): (1) lọc nhu cầu — đề xuất giữ C; (2) "Nhiều ưu đãi nhất" — hiện = mọi món có giá hạng rẻ hơn (≈ cả menu), đề xuất B: 5 món giảm nhiều nhất như Trang chủ, số món là mục /admin mới (`menu.hl.uuDaiSo` — khai danh mục + manNhom). Code: `src/pages/Menu.jsx:84` (`uuDaiNhieuNhat(…, Infinity)`), `UU_DAI_TOI_DA` ở `monPos.js`. Trả lời trước 14:00 → gộp 20:00 hôm nay.
2. **POS** (thư `YEU_CAU_APPKH_GUI_POS_11122026.md`, sửa 10:20): xác nhận chuyển máy với `apns` (hợp đồng v38) + câu Chính sách 2.6 (App đề xuất sẵn). Chữ chốt → chép `src/noiDung/coDinh/chinh_sach_v2.md` ở lần gộp cuối 12.12.
   Hợp đồng TẠM 4 việc (SO-DIA-CHI-1 · THONG-BAO-KM-1 · NHAN-MON-1 · VOUCHER-3) — hạn 10:00 11.12, CHƯA tới (11:10).
3. **Chat iPhone:** thư `YEU_CAU_APPKH_GUI_IOS_11122026.md` (không đổi khung).
4. Trigger nhắc 10:00 11.12 (`trig_01GcFodhA7iJwURHhArYFYXr`) gắn phiên cũ — chữ còn ghi mốc cũ.

## 3. Lịch còn lại (khai trương 14.12)
| Việc | Chờ | Mốc |
|---|---|---|
| Chỉnh Menu HL theo 2 câu | chủ quán | 20:00 11.12 (trả lời sau 14:00 → 12:00 12.12) |
| KH-DONG-Y-2 (`CHUA_DONG_Y` ở `/don`, `/nhan-diem`, `/nhan-ma-bill`, `/qua/:id/doi`, `/gift-card/nhap` → câu POS + ManDongY → làm lại thao tác). Hướng dựng: một chỗ ở `api.js` (như `khiHetPhien`) — mã `CHUA_DONG_Y` → App mở ManDongY (kèm câu POS), đồng ý xong gọi lại đúng lệnh một lần; "Để sau" → trả lỗi cũ. `loi.CHUA_DONG_Y` đã có ở danh mục. | POS gộp DONG-Y-2 | 4 giờ sau thư POS, chậm nhất 23:00 11.12 |
| KH-NHAN-MON | POS NHAN-MON-1 (v48 TẠM) | chậm nhất 16:00 12.12 |
| KH-SO-DIA-CHI (Opus) — dựng sẵn chiều 11.12 | POS gộp trước 12:00 12.12 | 16:00 12.12 — RỦI RO CAO |
| KH-THONG-BAO — dựng sẵn chiều 11.12 | POS gộp trước 12:00 12.12 | 17:00 12.12 — RỦI RO CAO |
| KH-VOUCHER-3 | POS trước 15:00 12.12 | 18:00 12.12 |
| KH-DKGD | POS gửi chữ sạch ≤ 12:00 12.12 | 17:00 12.12 |
| Lần gộp cuối KH-CS-2 (bản 3 + câu 2.6 + DKGD + Email/Giới tính BẬT) → thư chat iPhone | các việc trên | 19:30 T7 12.12 |
| KH-THU-TONG-2 (thêm ca máy dùng chung 2 SĐT + chân trang chỉ Trang chủ) | — | 20:00–22:30 12.12 |
| Thử tổng với chủ quán · sửa lỗi chặn · kiểm bản thật | | CN 13.12 · T2 14.12 08:00 |

## 4. Thư 11.12
Gửi: `YEU_CAU_APPKH_GUI_POS_11122026.md` (09:50, sửa 10:20) · `YEU_CAU_APPKH_GUI_IOS_11122026.md`. Nhận: chưa có thư mới từ POS / iPhone sau 10.12 20:10.

## 5. Bảng tiến độ
Artifact `4b7a20a3-4770-4988-a591-7171ab93d9e2`, doc `data/tiendo/he/KH`, hiện **v59** (11:05: KH-MAY-CHUNG + KH-CHAN-TRANG-2 xong; việc chủ quán cập nhật). Ghi bằng merge, gửi đủ mảng `viec` + `chu_quan`, kèm `ifVersion`.
