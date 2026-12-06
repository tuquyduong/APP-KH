# Bản chép hợp đồng /api/kh v35 (chat App KH, 06.12.2026)
- Nguồn: POS main 03362bc (sau PR #155 QUA-TANG-1, #157), PHIEN_BAN 35 — gồm v33 GIAO-MA-1, v34 VI-QUA-2, v35 QUA-TANG-1 (thư `TRA_LOI_POS_06122026.md`).
- `thiet_ke/HOP_DONG_API_KH.md` = đúng từng byte tệp này (các bài A1 đòi bản mới nhất ở viec/*/hop_dong_v<N>.md).
- Đi kèm: `canTuPos.js` — 3 cửa gift card, 3 mục GIAO-MA-1 đổi `co: true`; thêm 2 mục VI-QUA-2 (`qua_chao_mung_dung_duoc` ở báo giá, `don.tra_qua_chao_mung`);
  `GET /gift-card` không token (đúng hợp đồng). `DA_HEN_POS` gỡ 3 cửa gift card (K8d). `/kiemkhop` gọi thêm `GET /gift-card`, `GET /gift-card/da-mua`.
- Đối chiếu App ↔ v35 (đọc code): dòng giỏ `{ loai: "gift", ma_menh_gia }` (`src/datDon.js:24`), mã lỗi `GIFT_*` (`src/viTien.js:91-93`), `da_nhap_truoc` (`src/viTien.js:104`),
  link `/nhanqua?ma=` (`src/viTien.js:70`) — khớp, không cần sửa. `GIFT_KHONG_GOP` App không gặp (đơn gift chỉ một dòng) — nếu có thì hiện lời POS.
- v34 Ghi chú: `tong` của báo giá KHÔNG trừ quà (quà là một phần của khoản trả bằng tài khoản) — trả lời Câu hỏi 3 của KH-VI-2b.
