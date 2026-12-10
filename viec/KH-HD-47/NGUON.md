# Bản chép hợp đồng /api/kh v47 (chat App KH, 10.12.2026 21:00)
- Nguồn: POS main sau PR #205 (QUAN-TT-2, v47) — trước đó PR #204 (XOA-TB-1, v46). Thư `THONG_BAO_POS_GUI_APPKH_IOS_10122026b.md` (bảng §2), `ban_giao_ban50_10122026.md`.
- `thiet_ke/HOP_DONG_API_KH.md` = đúng từng byte `hop_dong_v47.md`.
- v46: `GET /toi/truoc-khi-xoa` thêm `qua_hien_vat_cho_nhan`; xoá tài khoản xoá mọi máy nhận thông báo (App không phải gọi `DELETE /thiet-bi` sau khi xoá).
- v47: `GET /quan` thêm `ten_ho_kd, so_dkhkd, ngay_cap_dkhkd, noi_cap_dkhkd, ma_so_thue, nguoi_dai_dien` (chuỗi hoặc `null`; bỏ tích "Hiện trên web" → `null`).
  `ngay_cap_dkhkd` là CHỮ quán gõ → App hiện NGUYÊN VĂN.
