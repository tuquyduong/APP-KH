# KH-KHOP-2 — trạng thái

Nhánh `viec/KH-KHOP-2` từ main 5f20c57 (chưa push). Chat giao dưới mã "KH-KHOP-1" — mã đó đã dùng (trang /kiemkhop 31.10, có trong TIEN_DO_APPKH.json,
viec/KH-KHOP-1/ + cong_cu/thu_KHKHOP1.js) → máy đặt KH-KHOP-2, bài mới cong_cu/thu_KHKHOP2.js.

## Đã làm
1. Nhận điểm (src/components/NhanMa.jsx): hàm `baoNhanDiem` — thành công đọc `diem_cong` (số nguyên dương) → câu App `nm.diemCong` ("Đã cộng {so} điểm",
   data-nd đúng khoá); không số → `nm.daNhanDiem`. KHÔNG còn hiện `message` của POS (POS server/routes/signup-codes.js `res.json` cuối nhanDiemMaBill: `message`
   "Đã cộng N điểm cho <SĐT> từ đơn <mã>."). Lỗi giữ lời POS (`e.message` từ `error`), khoá `nm.loi` chỉ còn ở nhánh catch.
   /nhan-ma-bill: không đổi (thành công đọc `data.mo_ta` / `data.voucher_code` — hợp đồng v15, dòng 627 / 1011).
2. src/kiemKhop/canTuPos.js: bỏ `gio_vang_gia` (gia_mon[] không có trong hợp đồng, không code nào đọc); dòng `gio_vang` kiểm đủ 5 trường hợp đồng
   (thêm bat_dau, ket_thuc — App đọc ở src/gioVang.js); bỏ `ho_so_them` "Nhiều địa chỉ" (sổ địa chỉ v48 đã có 4 dòng co:true); thêm `ma_san_sale`
   GET /ma-san-sale (v53, không token, trường = "tra" hợp đồng); src/pages/KiemKhop.jsx gọi bằng `layMaSanSale` có sẵn.
3. Báo phí bằng chữ ≤ 200 (POS server/utils/giaoHang.js phanGiaiDiaChi: `DIA_CHI_TOI_DA.GO` 200, quá → DIA_CHI_TRONG): src/diaChiGiao.js `DIA_CHI_TOI_DA = 200`;
   `ghepDiaChi` giữ mã + đường + Phường đã chọn, tên phường sổ (`phuongChu`) cắt theo từ từ cuối / bỏ khi quá; `diaChiQuaDai` đếm như POS.
   src/components/KhoiGiao.jsx: chỉ đường đã quá (chữ sổ ≤ 200 rồi sửa) → nhắc `gh.diaChi.dai`, KHÔNG gửi. (Chỉ xảy ra khi có mã vị trí, hoặc chữ đường > 120 từ sổ.)
4. thiet_ke/HOP_DONG_API_ND.md = bản POS origin/main d03494df (thêm đoạn 16.11 `nguoi` chuỗi | null + dòng lịch sử; khối máy đọc không đổi).
   thu_KHADMIN1 A1 ghim sha mới + "bản gốc KH-ADMIN-1 + đúng 4 dòng 16.11".

## Khoá danh mục mới
- `gh.diaChi.dai` (chữ, màn Thanh toán, src/noiDung/nd/giaoHang.js) — "Địa chỉ dài quá — bạn rút gọn số nhà, tên đường giúp quán rồi bấm lại."
  Tới được ở /admin: Đi tới màn Thanh toán → Chữ của màn này / Tìm chữ (nhóm Thanh toán đã gắn). Hiện kèm data-nd (`ndDau(loi.khoa …)` có sẵn ở KhoiGiao).

## Câu hỏi
- Hợp đồng /api/kh chưa ghi trường trả của `POST /nhan-diem` (chỉ "kết quả nhân điểm theo mã trên bill", dòng 63). App đọc `diem_cong` theo code POS
  (signup-codes.js: `diem_cong, diem_goc, he_so, het_han, da_cong_truoc_do, don, message`) — đề nghị POS ghi các trường này vào hợp đồng (và `tra` khối máy đọc).
  POS không gửi số → App vẫn hiện câu chung `nm.daNhanDiem` (không số bịa).

## Kiểm (máy làm việc)
- `KHONG_TRINH_DUYET=1 node kiem_tra_truoc_khi_giao.js --day-du`: 150 đạt · 0 hỏng.
- Chromium (từng bài): thu_KHKHOP2 25/0 · thu_KHKHOP1 90/0 · thu_KHSUATHU1 71/0 · thu_KHMUA3 185/0 · thu_KHSODIACHI 87/0
  (lần chạy đầu 86/1 — ca B13 hụt giờ khi máy bận; chạy lại 2 lần 87/0, trên gốc 87/0; bài không chạm tệp nào của việc này).
- Không đột biến VS- (A18 chỉ áp server/ · client/src/; việc thường, không tiền / bảo mật) — bài đỏ trên gốc ở bang_chung_do.txt.
## Thử tay (chủ quán, điện thoại)
1. Ưu đãi → nhập mã bill → Nhận điểm: thấy "Đã cộng N điểm" (không có số điện thoại).
2. /admin/kiemkhop: có dòng "Mã săn sale…" ✓; không còn dòng "Giá từng món trong Giờ vàng" / "Nhiều địa chỉ".
## Cổng
- Mốc 5f20c57: `KHONG_TRINH_DUYET=1 node tu_chay/cong.js chay . 5f20c57 HEAD viec/KH-KHOP-2` ✓ CỔNG CHẠY ĐẠT.

HEAD ĐÃ KIỂM: 6172244

## Soát độc lập (chat App KH, 12.12 ~08:45) — ĐẠT 13/13
Sửa theo nghi ngờ 1 của soát (chat quyết): ghepDiaChi không cắt tên phường sổ theo từ nữa (có thể ra tên một phường khác có thật) — không vừa 200 thì BỎ hẳn tên phường sổ.
Bài thu_KHKHOP2 C3/C4 đổi theo (vẫn 23 ca). Ghi nhận (có từ trước, việc sau): KhoiGiao.jsx câu gh.diaChi.ngan không gắn khoá (hiện data-nd="tt.thongBao").
