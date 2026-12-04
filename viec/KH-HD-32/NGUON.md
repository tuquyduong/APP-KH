# Bản chép hợp đồng /api/kh v32 (chat App KH, 04.12.2026)
- Nguồn: POS main fb36fcf (PR #147 VI-QUA-1), PHIEN_BAN 32 — gồm v27 NGHI-LE-1, v28 GIAO-MA-TAI-1, v29 DANH-GIA-1, v30 HO-SO-2, v31 DOI-DIEM-1, v32 VI-QUA-1.
- `thiet_ke/HOP_DONG_API_KH.md` = đúng từng byte tệp này (các bài thu_KHUI3b / KHMUA1b / KHQC1 / KHTHE1 / KHSOHD1 đòi bản mới nhất ở viec/*/hop_dong_v<N>.md).
- Phát hiện khi chép: tên cửa đổi quà POS thật là `GET /qua`, `POST /qua/:id/doi`, `GET /qua-da-doi`; App KH-DOI-1 đang gọi tên hẹn cũ `/kho-qua`, `/doi-diem`, `/qua-cua-toi` (DA_HEN_POS) — KH-DOI-2 phải đổi sang tên thật và gỡ 3 cửa khỏi DA_HEN_POS.
