# Bản chép hợp đồng /api/kh v43 (chat App KH, 07.12.2026 23:30)
- Nguồn: POS main `859bd68` (sau PR #190 ANH-APP-1 + #191 CHUONG-KEO-1), PHIEN_BAN 43 — thư `TRA_LOI_POS_07122026h.md`.
- `thiet_ke/HOP_DONG_API_KH.md` = đúng từng byte `hop_dong_v43.md`.
- Tên trường khớp phần làm sẵn: `/menu` nhom_ds[] {ma,ten,anh,thu_tu}, o_co_dinh {tat_ca,nap,the}; `/hang|/goi-nap|/qua` data[].anh; `GET /quan` cấp ngoài {ten,dia_chi,dien_thoai,zalo,email}.
- Gỡ `GET /quan` khỏi DA_HEN_POS; canTuPos co:true; chữ chỉ đường 🔒 theo bảng mục 3 thư POS.
