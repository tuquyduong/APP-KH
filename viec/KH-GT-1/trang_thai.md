# KH-GT-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (05.12.2026)
- Nhánh: `viec/KH-GT-1`; cây sạch (không dòng sửa dở) → fetch được.
- Hai SHA: HEAD `6fcb5bb` · FETCH_HEAD `6fcb5bb` (bằng nhau, không kéo).
- `git log --oneline -3`:
  - `6fcb5bb PHIEU: KH-GT-1`
  - `1d7f211 TIEN-DO: mo lo 2 theo ban hen POS 04.12 - KH-GIAO-2, KH-VI-2b, KH-GT-1, KH-GOOGLE-1 (Sonnet), KH-QUA-1 (Opus, cho duyet ke hoach); chep thu POS vao thiet_ke/trao_doi; so v88`
  - `893f502 TIEN-DO: KH-VIDEO-1 (cho, Sonnet) nhung YouTube - chu quan chot 04.12; KH-ND-2 nhap o /admin; KH-GOOGLE-1 het cho POS (v29); KH-DOI-2 phieu ban 2; so v87`
- Thấy commit `PHIEU: KH-GT-1`. ✓

## Ghi chú đầu việc
- Phiếu dặn "máy làm TRÊN main đã có WEB-2": nhánh này CHƯA có ô đồng ý chính sách (grep `chính sách` trong `src/` không ra) → chỉ THÊM ô Mã giới thiệu, không dời phần khác của `DangNhap.jsx`.
- Cầu nối iPhone (`src/iphone.js`) CHƯA có trên nhánh này → "Chia sẻ" = `navigator.share` rồi Sao chép; gom ở MỘT hàm để sau thay bằng cầu nối.
- Lệnh `git fetch origin main` bị người gác chặn (đúng luật: chỉ fetch nhánh việc) → không so với `main`.
