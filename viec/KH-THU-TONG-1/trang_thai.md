# KH-THU-TONG-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/KH-THU-TONG-1` · cây sạch · HEAD `c4cb522` = FETCH_HEAD `c4cb522` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - `c4cb522 PHIEU: KH-THU-TONG-1`
  - `1f40113 gop-13: so quyet dinh + TIEN-DO (HD-38, mo NHU-CAU-2, TB-WEB)`
  - `8626922 KH-HD-38: chep hop dong POS v38 (v37 NHU-CAU-1, v38 THONG-BAO-1)`
- Mốc (commit `PHIEU: KH-THU-TONG-1` đầu tiên): `c4cb522`.

## Việc đã làm
- `viec/KH-THU-TONG-1/pos_gia.js` — POS giả MỘT chỗ (hợp đồng `/api/kh` v38 + `/api/nd` v1), có trạng thái, công tắc tình huống `dong · hetHang · loi500 · cham · hetPhien · tat404`,
  `traTien()` giả tiền QR về; khuôn dựng App (esbuild + CSS) chép từ `cong_cu/thu_KHADMIN1.js`.
- `viec/KH-THU-TONG-1/di_luong.js` — công cụ đi 8 luồng (ảnh + chữ màn + lỗi console mỗi bước). Đã đi: 390 cho 8 luồng; 360 / 430 / 1280 cho luồng 1–3 (≈ 340 ảnh ở `/tmp/may_thutong_anh`).
- `viec/KH-THU-TONG-1/bao_cao_loi.md` — 12 lỗi (0 CHẶN · 5 NÊN · 7 nhỏ), danh sách đã thử chạy đúng, bảng bước từng luồng, đề xuất 4 phiếu sửa. Ảnh lỗi `so_anh/T-01…T-12.png`.
- `cong_cu/thu_KHTONG1.js` — bài khoá luồng 1, 2, 3, 7 (Chromium 390) + Phần 1 tĩnh (POS giả ↔ hợp đồng, cửa `api.js` ⊆ hợp đồng). Ca "BIẾT LỖI": T-01, T-02, T-03.

## Kết quả bài thử
- `KHONG_TRINH_DUYET=1 node cong_cu/thu_KHTONG1.js` → `6 đạt · 0 hỏng` (= `SỐ CA` trong `bang_chung_do.txt`).
- `NODE_PATH=$(npm root -g) node cong_cu/thu_KHTONG1.js` (Chromium) → `52 đạt · 0 hỏng`, in 3 dòng `BIẾT LỖI: T-01 / T-02 / T-03`; 50 s (máy rảnh) – 75 s (một máy khác chạy song song) — bộ kiểm cắt ở 120 s.
- Trên cây gốc `c4cb522^` (+ bài của head): `0 đạt · 1 hỏng` — đỏ vì chưa có `pos_gia.js` (tệp của việc này), KHÔNG vì lỗi App (xem `bang_chung_do.txt`).

## Phát hiện
- Phiếu ghi hợp đồng **v39**; kho chỉ có v38 (`thiet_ke/HOP_DONG_API_KH.md` dòng 3 `PHIEN_BAN: 38`, commit `8626922 KH-HD-38`). POS giả dựng theo v38. Chat xem lại số trong phiếu.
- Việc soát độc lập `/ra-soat`: máy này KHÔNG có công cụ Agent để khởi chạy agent soát → **báo cáo không về**; chat soát làm thay (xem § Soát).
- Phát hiện về khung (đóng băng — ghi lại, làm sau): cổng A11 đòi MỌI bài thử mới đỏ trên gốc, kể cả bài KHOÁ mà phiếu cho xanh (phiếu Kiểm K1). Bài này đỏ trên gốc chỉ vì
  thiếu `pos_gia.js` — đúng chữ luật A11 nhưng không chứng minh gì. Đề xuất KHOÁ: thêm mục phiếu `## Bài khoá` (đường dẫn + lý do) → cổng cho bài xanh trên gốc mà vẫn đòi xanh trên head.

## Câu hỏi
- (không chặn việc) T-05: "Đi tới màn" ở /admin với màn cần đăng nhập khách — chủ quán chọn (a) đánh dấu 🔒 "cần đăng nhập khách" trong danh sách, hay (b) làm dữ liệu mẫu (QĐ 14.11 đang hoãn).
- (không chặn việc) Màn đăng ký chưa có ô đồng ý Điều khoản / Chính sách dữ liệu cá nhân — có cần trước khai trương?
