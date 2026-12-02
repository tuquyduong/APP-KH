# Nguồn dữ liệu 126 phường / xã Hà Nội (KH-MUA-3)

- Căn cứ pháp lý: Nghị quyết 1656/NQ-UBTVQH15 ngày 16.06.2025 của Ủy ban Thường vụ Quốc hội (hiệu lực 01.07.2025) — Hà Nội 126 đơn vị cấp xã: 51 phường, 75 xã.
- Bảng mới ↔ cũ lấy từ dữ liệu mở của tiện ích "Tra cứu ĐVHC" (kho GitHub `trongthanh/wx-tra-cuu-dvhcvn`, tệp `public/data/new_wards.csv`, `old_wards.csv`,
  `ward_mappings.csv`; giấy phép kiểu ISC — được dùng / chép, giữ ghi công: "Copyright 2026 Trần Trọng Thanh"). Chat App KH lọc tỉnh "Thành phố Hà Nội" ngày 02.12.2026.
- Đối chiếu (chat, 02.12.2026): 126 tên mới khớp danh sách Wikipedia "List of administrative divisions of Hanoi" (khác duy nhất dấu "–"/"-" ở Văn Miếu - Quốc Tử Giám);
  thành phần cũ khớp các bài đăng NQ 1656 (thuvienphapluat, luatvietnam, vina-ca) ở: Xã Phúc Thọ, Phường Cửa Nam, Phường Hoàng Liệt, Xã Kim Anh, Phường Tương Mai,
  Phường Vĩnh Tuy, Phường Thanh Xuân, Xã Hát Môn, Xã Vân Đình.
- Chuẩn hoá của chat: viết hoa chữ đầu mỗi từ (nguồn có "Đại áng" → "Đại Áng"), Unicode NFC, tách loại (p / x / tt; q / h / tx).
- `biChia` = 1 khi một tên cũ (cùng quận / huyện cũ) nằm trong ≥ 2 đơn vị mới (198 / 526 tên cũ). Nguồn KHÔNG ghi "toàn bộ / một phần" — `biChia` 1 tương đương "một phần".
- Dạng mỗi mục: `{ ma, loai, ten, cu: [[loaiCu, tenCu, loaiHuyen, tenHuyen, biChia], …] }`; `ma` = mã đơn vị hành chính mới (QĐ 19/2025/QĐ-TTg) theo nguồn.
- sha256 `phuong_hn.json`: 973ded69da52d091… (đầy đủ trong bài thử).
