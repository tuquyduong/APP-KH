# KH-SUA-TONG-1 — đối chiếu demo (390×844)

Việc không thêm màu / phông / khối mới: mọi phần mới dùng LẠI lớp đã chép từ demo (bộ kiểm K9 không đổi). Ảnh "trước" là ảnh của báo cáo
`viec/KH-THU-TONG-1/so_anh/T-01…T-04.png`; ảnh "sau" ở `so_anh/sau_*.png` (bài `cong_cu/thu_KHSUATONG1.js` với `LUU_ANH_DIR`).

| Màn | Khối trong demo | Đã làm | Khác demo? lý do |
|---|---|---|---|
| Theo dõi đơn (T-01) | `.summary-row.discount` của bảng tiền giỏ (`cartSum`) | dòng "Đã giảm −x" trong `.card.the-tong` như dòng phí giao / Tổng sẵn có (`sau_t01_theo_doi_giam.png`) | demo không có dòng giảm ở tracking — (a) số `giam` chỉ POS có (v12) |
| Theo dõi đơn (T-04) | nút `.ghost-btn` "Hủy đơn" (`cancelOrder`, demo huỷ một chạm) | giữ nút, thêm khung hỏi lại `.hoi-xoa` (khuôn HoiXoa của Kế hoạch, chép demo bảng ngày) ngay dưới (`sau_t04_hoi_huy.png`) | khác: thêm bước hỏi lại — phiếu T-04 (chủ quán / chat chốt) |
| Thanh toán (T-03) | `.nt-state` cảnh báo + `.ghost-btn` | câu "<món> vừa hết — …" bằng `canhBao` sẵn có + nút "Về giỏ hàng" sẵn có (`sau_t03_thanh_toan_mon_het.png`) | không |
| Thanh toán (T-04) | — (demo chưa có đơn chờ) | "Huỷ đơn đó" → `.hoi-xoa` như Theo dõi đơn | (c) |
| Mọi màn (T-02) | `.toast` (demo `toast()`) | lời "Phiên đăng nhập đã hết — …" qua `Thongbao` sẵn có (`sau_t02_het_phien_thanh_toan.png`) | không |
| Theo dõi đơn quầy (T-TB) | — | ẩn thẻ mời ở đơn `kenh: quay` (`sau_ttb_don_quay.png`) | không |
| Menu / Giỏ (LM) | `.prod-card` mờ "Đã bán hết", dòng giỏ "Đã bán hết" | không đổi giao diện — chỉ tự làm mới dữ liệu (`sau_lm_menu_het_sau_hien_lai.png`, `sau_lm_gio_het_sau_60s.png`) | không |
