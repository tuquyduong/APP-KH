# KH-HD-47 — Chép hợp đồng /api/kh v46 + v47 (XOA-TB-1, QUAN-TT-2)
<!-- Chat App KH tự làm 10.12 tối (lịch khai trương 14.12 — thư TRA_LOI_APPKH_GUI_POS_10122026b mục #1). Việc thường [Th], chat làm. -->
## Mục tiêu
App chép đúng hợp đồng POS v47; kiểm khớp đòi các trường mới; ngày cấp ĐKHKD hiện nguyên văn như hợp đồng v47.
## Phạm vi
thiet_ke/HOP_DONG_API_KH.md, src/noiDung/lienHe.js (HKD.ngayCap), src/kiemKhop/canTuPos.js, ghi chú XoaTaiKhoan.jsx; bài thử thu_KHHD47 (mới), thu_KHHD45, thu_KHPHAPLY1, thu_KHIOSWEB5.
Không thêm màn, không thêm chữ cho khách (không mục /admin mới).
## Nghiệm thu
- A1 hợp đồng = bản chép v47 từng byte.
- A2 canTuPos: `quan` có 6 ô v47; `toi_truoc_khi_xoa` có `qua_hien_vat_cho_nhan`; mọi trường ⊆ phần máy đọc của hợp đồng.
- A3 ngày cấp "2024-03-05" hiện "2024-03-05"; null → ẩn.
- A4 Xoá tài khoản vẫn hiện dòng quà đổi điểm chờ nhận khi > 0.
