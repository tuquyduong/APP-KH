// "App KH cần gì từ POS" — MỘT chỗ, máy đọc được (trang /kiemkhop và bài thử cong_cu/thu_KHKHOP1.js cùng đọc).
//   co = cửa ĐÃ có trong hợp đồng thiet_ke/HOP_DONG_API_KH.md (khối HOP_DONG_MAY_DOC); false → trang không gọi, bài thử canh đúng hai chiều.
//   moi = trường mới trên cửa đã có (POS chưa trả thì ⏳, không ✗) · token: true | false | 'tuy_chon' · viec_pos = việc phía POS lo phần này.
// POS gộp việc nào → sửa `co` / `moi` ở đây (bài thử sẽ đỏ nếu hợp đồng đã đổi mà dòng này chưa đổi). Nguồn: thiet_ke/DOI_CHIEU_TINH_NANG.md + thiet_ke/trao_doi/.
const T = 'truoc_kt', S = 'sau_kt';
export const CAN_TU_POS = [
  { ma: 'hang', ten: 'Hạng thành viên và % giảm', cua: 'GET /hang', token: false, truong: ['data[].id', 'data[].ten', 'data[].phan_tram', 'data[].gia_the'], khi: T, co: true },
  // KH-KHOP-2 bỏ dòng `gio_vang_gia` cũ; v62 (KH-HD64, GIOVANG-1) hợp đồng có `gia_mon[]` thật (mức riêng từng món) — kiểm cùng dòng gio_vang. App KHÔNG tự tính giá Giờ vàng.
  { ma: 'gio_vang', ten: 'Giờ vàng (khung giờ, % cao nhất, mức riêng từng món)', cua: 'GET /gio-vang', token: false, truong: ['dang_chay', 'bat_dau', 'ket_thuc', 'phan_tram', 'mon', 'gia_mon'], khi: T, co: true },
  { ma: 'gio_hoat_dong', ten: 'Giờ mở cửa, nhận đơn', cua: 'GET /gio-hoat-dong', token: false, truong: ['bay_gio', 'dang_mo', 'nhan_don', 'hom_nay', 'bao_nghi', 'lich_tuan[].thu', 'lich_tuan[].mo', 'lich_tuan[].dong'], khi: T, co: true },
  { ma: 'toi', ten: 'Hồ sơ khách, số dư ví', cua: 'GET /toi', token: true, truong: ['khach.sdt', 'khach.ten', 'khach.qr', 'khach.so_du_vi'], khi: T, co: true },
  { ma: 'toi_v9', ten: 'Ngày sinh', cua: 'GET /toi', token: true, truong: ['khach.ngay_sinh'], khi: T, co: true, moi: true, viec_pos: 'CT-1a' },
  { ma: 'toi_v44', ten: 'Thẻ Ví Apple dùng được chưa (ẩn / hiện nút Thêm vào Ví)', cua: 'GET /toi', token: true, truong: ['khach.the_vi'], khi: T, co: true, moi: true, viec_pos: 'WALLET-2' }, // KH-HD-44 — hợp đồng v44
  { ma: 'toi_v30', ten: 'Email và giới tính (không bắt buộc)', cua: 'GET /toi', token: true, truong: ['khach.email', 'khach.gioi_tinh'], khi: T, co: true, moi: true, viec_pos: 'HO-SO-2' }, // KH-HOSO-1 — hợp đồng v30
  { ma: 'toi_v3', ten: 'Xưng hô và địa chỉ giao hàng', cua: 'GET /toi', token: true, truong: ['khach.xung_ho', 'khach.dia_chi'], khi: T, co: true },
  { ma: 'menu', ten: 'Menu và giá từng hạng', cua: 'GET /menu', token: 'tuy_chon', truong: ['data[].ma', 'data[].ten', 'data[].nhom', 'data[].gia', 'data[].con_hang', 'data[].gia_hang[].hang_id', 'data[].gia_hang[].gia'], khi: T, co: true },
  { ma: 'menu_sp', ten: 'Thông tin món: nhu cầu, thể chất, công dụng', cua: 'GET /menu', token: 'tuy_chon', truong: ['data[].nhu_cau', 'data[].the_chat', 'data[].mo_ta', 'data[].cong_dung', 'data[].thanh_phan', 'data[].anh', 'data[].gioi_thieu', 'data[].youtube'], khi: T, co: true }, // v42 KH-HD-42: + giới thiệu dài, video
  // KH-DON-4: trường v54 (GIAM-DOT-1), v55 (CO-LY-1), v56 (KH-CO-2) — đã có trong hợp đồng (không `moi`: POS thiếu → ✗). `co[].uu_dai` (v56) KHÔNG ghi được thành đường trường: `co` là null ở món một cỡ → kiemTruong báo thiếu oan.
  { ma: 'menu_v54', ten: 'Đợt giảm giá và giá ưu đãi của món (đợt / Giờ vàng đang chạy)', cua: 'GET /menu', token: 'tuy_chon', truong: ['data[].dot', 'data[].gia_dot', 'data[].uu_dai'], khi: T, co: true, viec_pos: 'GIAM-DOT-1' },
  { ma: 'menu_v55', ten: 'Cỡ ly của món (giá từng cỡ, giá ưu đãi từng cỡ)', cua: 'GET /menu', token: 'tuy_chon', truong: ['data[].co'], khi: T, co: true, viec_pos: 'CO-LY-1' },
  { ma: 'don_v56', ten: 'Cỡ ly của từng món trong đơn (Đặt lại đúng cỡ)', cua: 'GET /don/:ma', token: true, truong: ['don.mon[].co'], khi: T, co: true, viec_pos: 'KH-CO-2' },
  { ma: 'diem', ten: 'Điểm tích luỹ', cua: 'GET /diem', token: true, truong: ['points', 'history'], khi: T, co: true },
  { ma: 'voucher', ten: 'Voucher', cua: 'GET /voucher', token: true, truong: ['data', 'ma_khach_moi'], khi: T, co: true },
  { ma: 'don', ten: 'Lịch sử đơn', cua: 'GET /don', token: true, truong: ['trang', 'con_nua', 'data[].ma', 'data[].tong', 'data[].trang_thai'], khi: T, co: true },
  { ma: 'don_chi_tiet', ten: 'Chi tiết đơn', cua: 'GET /don/:ma', token: true, truong: ['don.ma', 'don.tong', 'don.trang_thai', 'don.mon[].ten', 'don.mon[].so_luong'], khi: T, co: true },
  { ma: 'don_v7', ten: 'Ví đã giữ, QR còn lại, dòng hoá đơn của đơn', cua: 'GET /don/:ma', token: true, truong: ['don.cach_tra', 'don.giu_vi', 'don.con_lai', 'don.hoa_don[].loai', 'don.hoa_don[].trai', 'don.hoa_don[].phai'], khi: T, co: true, moi: true, viec_pos: 'HD-KH-1' },
  { ma: 'don_ds_v7', ten: 'Ví đã giữ trong Lịch sử đơn', cua: 'GET /don', token: true, truong: ['data[].cach_tra', 'data[].giu_vi', 'data[].con_lai'], khi: T, co: true, moi: true, viec_pos: 'HD-KH-1' },
  { ma: 'don_tien_trinh', ten: 'Tiến trình đơn (đang làm, đang giao…)', cua: 'GET /don/:ma', token: true, truong: ['don.tien_trinh', 'don.qr', 'don.tien_ve_cho_doi_soat'], khi: T, co: true },
  { ma: 'don_v11', ten: 'Số hoá đơn, tiền về muộn của đơn', cua: 'GET /don/:ma', token: true, truong: ['don.so_hd', 'don.tien_ve_da_cong_vi', 'don.thong_bao_tien_ve'], khi: T, co: true, moi: true, viec_pos: 'SOHD-1' },
  { ma: 'don_ds_v11', ten: 'Số hoá đơn, tiền về muộn trong Lịch sử đơn', cua: 'GET /don', token: true, truong: ['data[].so_hd', 'data[].tien_ve_da_cong_vi', 'data[].thong_bao_tien_ve'], khi: T, co: true, moi: true, viec_pos: 'SOHD-1' },
  { ma: 'don_huy_v14', ten: 'Lý do quán huỷ, số đã hoàn vào ví của đơn', cua: 'GET /don/:ma', token: true, truong: ['don.hoan_vao_tai_khoan', 'don.ly_do_huy'], khi: T, co: true, moi: true, viec_pos: 'HUY-1' },
  { ma: 'don_ds_huy_v14', ten: 'Số đã hoàn vào ví trong Lịch sử đơn', cua: 'GET /don', token: true, truong: ['data[].hoan_vao_tai_khoan', 'data[].ly_do_huy'], khi: T, co: true, moi: true, viec_pos: 'HUY-1' },
  { ma: 'hang_v10', ten: 'Hạng: chỉ cấp, gói thời hạn, thứ bậc', cua: 'GET /hang', token: false, truong: ['data[].chi_cap', 'data[].goi[].so_thang', 'data[].goi[].gia', 'data[].thu_bac'], khi: T, co: true, moi: true, viec_pos: 'HANG-1' },
  { ma: 'hang_v13', ten: 'Quyền lợi từng hạng', cua: 'GET /hang', token: false, truong: ['data[].quyen_loi'], khi: T, co: true, moi: true, viec_pos: 'KH-THE-1' },
  { ma: 'the_bao_gia', ten: 'Báo giá giỏ có thẻ hạng', cua: 'POST /gio/bao-gia', token: true, truong: [], khi: T, co: true, viec_pos: 'KH-THE-1' },
  { ma: 'the_dat_don', ten: 'Mua thẻ hạng trong đơn (chung giỏ đồ uống)', cua: 'POST /don', token: true, truong: [], khi: T, co: true, viec_pos: 'KH-THE-1' },
  { ma: 'chuong_trinh', ten: 'Chương trình đặc biệt đang bật (v69: ảnh, hạn, kênh)', cua: 'GET /chuong-trinh', token: false, truong: ['data[].ma', 'data[].ten', 'data[].mo_ta', 'data[].loai', 'data[].dang_bat', 'data[].kenh', 'data[].anh', 'data[].ket_thuc'], khi: T, co: true, viec_pos: 'CT-1a' },
  { ma: 'quang_cao', ten: 'Chữ dải quảng cáo + banner Trang chủ do chủ quán đặt', cua: 'GET /quang-cao', token: false, truong: ['bay_gio', 'data[].id', 'data[].chu_dai', 'data[].tieu_de', 'data[].phu', 'data[].chu_nut', 'data[].dich', 'data[].ma_mon', 'data[].tu_gio', 'data[].den_gio', 'data[].uu_tien'], khi: T, co: true, viec_pos: 'QC-APP-1' },
  { ma: 'goi_nap', ten: 'Gói nạp tiền vào ví', cua: 'GET /goi-nap', token: false, truong: ['data[].ma', 'data[].ten', 'data[].tra', 'data[].vao'], khi: T, co: true, viec_pos: 'KH-NAP-1' },
  { ma: 'vi_v17', ten: 'Lịch sử ví (tiền vào, ra)', cua: 'GET /vi', token: true, truong: ['trang', 'con_nua', 'data[].ngay', 'data[].loai', 'data[].so_tien', 'data[].thuong', 'data[].ma_don', 'data[].ghi_chu'], khi: T, co: true, viec_pos: 'KH-NAP-1' },
  { ma: 'qua_bao_gia_v34', ten: 'Phần trả bằng Quà chào mừng ở báo giá', cua: 'POST /gio/bao-gia', token: true, truong: [], khi: T, co: true, moi: true, viec_pos: 'VI-QUA-2' }, // trường qua_chao_mung_dung_duoc (v34)
  { ma: 'qua_don_v34', ten: 'Phần đơn đã trả bằng Quà chào mừng', cua: 'GET /don/:ma', token: true, truong: ['don.tra_qua_chao_mung'], khi: T, co: true, viec_pos: 'VI-QUA-2' },
  { ma: 'qua_chao_mung', ten: 'Quà chào mừng trong ví (số tiền, hạn)', cua: 'GET /toi', token: true, truong: ['khach.qua_chao_mung.so_tien', 'khach.qua_chao_mung.het_han'], khi: T, co: true, moi: true, viec_pos: 'VI-QUA-1' }, // KH-VI-2 (v32)
  { ma: 'xin_ma', ten: 'Xin mã đăng nhập', cua: 'POST /dang-nhap/xin-ma', token: false, truong: [], khi: T, co: true },
  { ma: 'dn_mat_khau', ten: 'Đăng nhập bằng mật khẩu', cua: 'POST /dang-nhap/mat-khau', token: false, truong: [], khi: T, co: true, viec_pos: 'MATKHAU-1' }, // KH-MK-1
  { ma: 'mat_khau', ten: 'Đặt / đổi mật khẩu', cua: 'PUT /mat-khau', token: true, truong: [], khi: T, co: true, viec_pos: 'MATKHAU-1' }, // KH-MK-1
  { ma: 'toi_v22', ten: 'Khách đã có mật khẩu chưa', cua: 'GET /toi', token: true, truong: ['khach.co_mat_khau'], khi: T, co: true, viec_pos: 'MATKHAU-1' }, // KH-MK-1
  { ma: 'toi_co_pin', ten: 'Khách đã có mã PIN chưa', cua: 'GET /toi', token: true, truong: ['khach.co_pin'], khi: T, co: true, moi: true, viec_pos: 'MATKHAU-1' }, // KH-MK-1 — hợp đồng v25/v26 đã có (KH-MUA-3)
  { ma: 'xac_minh', ten: 'Xác minh mã, đăng ký', cua: 'POST /dang-nhap/xac-minh', token: false, truong: [], khi: T, co: true },
  { ma: 'sua_toi', ten: 'Sửa tên, xưng hô, địa chỉ, email, giới tính', cua: 'PUT /toi', token: true, truong: [], khi: T, co: true },
  // KH-SO-DIA-CHI — hợp đồng v48 (POS SO-DIA-CHI-1): sổ địa chỉ tối đa 5, một mặc định ("Nhiều địa chỉ" — dòng cũ ho_so_them co:false đã bỏ ở KH-KHOP-2). Đọc sổ ở GET /toi; ghi ở POST / PUT / DELETE /toi/dia-chi.
  { ma: 'toi_so_dia_chi', ten: 'Sổ địa chỉ giao hàng (tên, chữ, vị trí, ghi chú cho shipper, mặc định)', cua: 'GET /toi', token: true, truong: ['khach.dia_chi_ds[].id', 'khach.dia_chi_ds[].ten', 'khach.dia_chi_ds[].dia_chi', 'khach.dia_chi_ds[].chu', 'khach.dia_chi_ds[].phuong', 'khach.dia_chi_ds[].ma_vi_tri', 'khach.dia_chi_ds[].ghi_chu', 'khach.dia_chi_ds[].mac_dinh'], khi: T, co: true, moi: true, viec_pos: 'SO-DIA-CHI-1' },
  { ma: 'them_dia_chi', ten: 'Thêm địa chỉ vào sổ', cua: 'POST /toi/dia-chi', token: true, truong: [], khi: T, co: true, viec_pos: 'SO-DIA-CHI-1' },
  { ma: 'sua_dia_chi', ten: 'Sửa địa chỉ / đặt mặc định', cua: 'PUT /toi/dia-chi/:id', token: true, truong: [], khi: T, co: true, viec_pos: 'SO-DIA-CHI-1' },
  { ma: 'xoa_dia_chi', ten: 'Xoá địa chỉ khỏi sổ', cua: 'DELETE /toi/dia-chi/:id', token: true, truong: [], khi: T, co: true, viec_pos: 'SO-DIA-CHI-1' },
  { ma: 'dat_pin', ten: 'Đặt mã PIN ví', cua: 'PUT /pin', token: true, truong: [], khi: T, co: true },
  { ma: 'nhan_ma_bill', ten: 'Nhận mã trên hoá đơn', cua: 'POST /nhan-ma-bill', token: true, truong: [], khi: T, co: true },
  { ma: 'nhan_diem', ten: 'Nhận điểm', cua: 'POST /nhan-diem', token: true, truong: [], khi: T, co: true },
  { ma: 'gia_han', ten: 'Tự gia hạn đăng nhập', cua: 'POST /gia-han', token: true, truong: [], khi: T, co: true },
  { ma: 'bao_gia', ten: 'Báo giá giỏ hàng', cua: 'POST /gio/bao-gia', token: true, truong: [], khi: T, co: true, viec_pos: 'KH-MUA-1' },
  { ma: 'dat_don', ten: 'Đặt đơn, trả bằng QR hoặc ví', cua: 'POST /don', token: true, truong: [], khi: T, co: true, viec_pos: 'KH-MUA-1' },
  { ma: 'huy_don', ten: 'Huỷ đơn chưa trả', cua: 'POST /don/:ma/huy', token: true, truong: [], khi: T, co: true, viec_pos: 'KH-MUA-1' },
  // KH-MUA-2 (v23): giao tận nơi. GET /giao/dia-chi KHÔNG ghi (App không gọi — chủ quán 30.11: một cách "Ahamove hiểu là").
  { ma: 'giao_cai_dat', ten: 'Giao tận nơi: quán mở giao, giờ nhận, bán kính, câu không hoàn', cua: 'GET /giao/cai-dat', token: false, truong: ['mo', 'dang_nhan', 'gio_nhan', 'km_toi_da', 'chu_khong_hoan'], khi: T, co: true, viec_pos: 'KH-MUA-2' },
  { ma: 'giao_bao_phi', ten: 'Giao tận nơi: báo phí Ahamove (+ toa_do — chỗ ghim, v26)', cua: 'POST /giao/bao-phi', token: true, truong: [], khi: T, co: true, viec_pos: 'KH-MUA-2' },
  // KH-GIAO-2: GIAO-MA-1 — đã vào hợp đồng v33 (KH-HD-35). "trường=giá trị" = loại dòng mới (không phải tên trường).
  //   báo phí: số đồng | null · báo giá: dòng giam[] loai "ma_ahamove" (không có `ma`) · đơn đã đặt: dòng tờ hoá đơn hoa_don[] loai "ma_ahamove" (POST /don và GET /don/:ma KHÔNG có giam[]).
  { ma: 'giao_ma_ahamove', ten: 'Mã Ahamove giảm phí giao: số đồng | null ở báo phí', cua: 'POST /giao/bao-phi', token: true, truong: [], khi: T, co: true, moi: true, viec_pos: 'GIAO-MA-1' }, // trường giam_ma_ahamove (v33)
  { ma: 'giao_ma_ahamove_bg', ten: 'Mã Ahamove ở báo giá: dòng giảm loai "ma_ahamove"', cua: 'POST /gio/bao-gia', token: true, truong: [], khi: T, co: true, moi: true, viec_pos: 'GIAO-MA-1' }, // giam[].loai "ma_ahamove" (v33)
  { ma: 'giao_ma_ahamove_hd', ten: 'Mã Ahamove ở đơn đã đặt: dòng tờ hoá đơn loai "ma_ahamove"', cua: 'GET /don/:ma', token: true, truong: ['don.hoa_don[].loai'], khi: T, co: true, moi: true, viec_pos: 'GIAO-MA-1' },
  // KH-HD59 (v59, LAM-TRON-1a): làm tròn tiền mặt — "trường=giá trị" như trên: loại dòng mới, không phải tên trường.
  { ma: 'vi_tien_le_v59', ten: 'Lịch sử ví: dòng tiền lẻ làm tròn (loai "tien_le")', cua: 'GET /vi', token: true, truong: ['data[].loai'], khi: T, co: true, viec_pos: 'LAM-TRON-1a' },
  { ma: 'hd_lam_tron_v59', ten: 'Hoá đơn đơn tiền mặt: dòng Làm tròn, THANH TOÁN, Tiền lẻ cộng vào ví, Số dư ví, Tiền thừa', cua: 'GET /don/:ma', token: true, truong: ['don.hoa_don[].loai'], khi: T, co: true, viec_pos: 'LAM-TRON-1a' },
  // KH-NHAP-MA-2 (v60 HOAN-TIEN-2, v61 LAM-TRON-1b)
  { ma: 'don_hoan_ngoai_v60', ten: 'Đơn: khoản quán hoàn tiền mặt / chuyển khoản (hoan_ngoai)', cua: 'GET /don', token: true, truong: ['data[].hoan_ngoai'], khi: T, co: true, viec_pos: 'HOAN-TIEN-2' },
  { ma: 'quan_ma_bill_v61', ten: 'Quán: dạng mã hoá đơn (8 số, nhóm 4-4)', cua: 'GET /quan', token: false, truong: ['ma_bill.do_dai', 'ma_bill.nhom'], khi: T, co: true, viec_pos: 'LAM-TRON-1b' },
  { ma: 'vi_tien_thua_v61', ten: 'Lịch sử ví: dòng tiền thừa hoá đơn (loai "tien_thua")', cua: 'GET /vi', token: true, truong: ['data[].loai'], khi: T, co: true, viec_pos: 'LAM-TRON-1b' },
  // KH-HD64 (v62 GIOVANG-1, v63 TANG-TAY-1, v64 DIEM-HESO-2)
  { ma: 'menu_gv_sap_v62', ten: 'Món: giá Giờ vàng báo trước khi chưa tới giờ', cua: 'GET /menu', token: 'tuy_chon', truong: ['data[].uu_dai_gv_sap'], khi: T, co: true, viec_pos: 'GIOVANG-1' },
  { ma: 'diem_quan_tang_v63', ten: 'Lịch sử điểm: dòng quán tặng (type "quan_tang")', cua: 'GET /diem', token: true, truong: ['history[].type'], khi: T, co: true, viec_pos: 'TANG-TAY-1' },
  { ma: 'voucher_quan_tang_v63', ten: 'Voucher: nguồn quán tặng (nguon "quan_tang")', cua: 'GET /voucher', token: true, truong: ['data'], khi: T, co: true, viec_pos: 'TANG-TAY-1' }, // `nguon` có trong Ghi chú v63 nhưng chưa ghi ở khối máy đọc của /voucher — kiểm cửa
  { ma: 'menu_diem_dot_v65', ten: 'Món: đợt nhân điểm (nhãn "×N điểm tới dd/mm")', cua: 'GET /menu', token: 'tuy_chon', truong: ['data[].nhan_diem_dot'], khi: T, co: true, viec_pos: 'DIEM-HESO-3' },
  { ma: 'menu_he_so_v64', ten: 'Món: hệ số điểm ×1 – ×10, bước 0,5 (nhãn "×N điểm")', cua: 'GET /menu', token: 'tuy_chon', truong: ['data[].he_so_diem'], khi: T, co: true, viec_pos: 'DIEM-HESO-2' },
  { ma: 'bao_gia_diem_v64', ten: 'Báo giá: điểm dự kiến (dòng "Dự kiến nhận N điểm")', cua: 'POST /gio/bao-gia', token: true, truong: [], khi: T, co: true, viec_pos: 'DIEM-HESO-2' }, // trường diem_du_kien (v64) — cửa POST trang không gọi
  // KH-HD70 (v70, KH-THEM-TT-1)
  { ma: 'menu_uu_dai_dot_v70', ten: 'Món: giá đợt giảm giá tách khỏi Giờ vàng', cua: 'GET /menu', token: 'tuy_chon', truong: ['data[].uu_dai_dot'], khi: T, co: true, viec_pos: 'KH-THEM-TT-1' },
  { ma: 'don_them_v70', ten: 'Chi tiết đơn: đã trả thực sau hoàn', cua: 'GET /don/:ma', token: true, truong: ['don.da_tra_sau_hoan'], khi: T, co: true, viec_pos: 'KH-THEM-TT-1' }, // `nhan_uu_dai` chỉ có ở dòng được giảm → không kiểm ở đây
  { ma: 'don_hoan_v75', ten: 'Chi tiết đơn: hoàn một phần vào tài khoản, tiền quán đền', cua: 'GET /don/:ma', token: true, truong: ['don.hoan_vao_tai_khoan_mot_phan', 'don.den_bu'], khi: T, co: true, viec_pos: 'KH-THEM-TT-2' },
  { ma: 'don_ds_hoan_v75', ten: 'Lịch sử đơn: hoàn một phần vào tài khoản, tiền quán đền', cua: 'GET /don', token: true, truong: ['data[].hoan_vao_tai_khoan_mot_phan', 'data[].den_bu'], khi: T, co: true, viec_pos: 'KH-THEM-TT-2' },
  { ma: 'giao_bao_gia', ten: 'Báo giá giỏ giao tận nơi (khối giao)', cua: 'POST /gio/bao-gia', token: true, truong: [], khi: T, co: true, viec_pos: 'KH-MUA-2' },
  { ma: 'giao_dat_don', ten: 'Đặt đơn giao tận nơi (khối giao)', cua: 'POST /don', token: true, truong: [], khi: T, co: true, viec_pos: 'KH-MUA-2' },
  { ma: 'don_giao_v23', ten: 'Theo dõi giao: trạng thái Ahamove, tài xế', cua: 'GET /don/:ma', token: true, truong: ['don.giao'], khi: T, co: true, viec_pos: 'KH-MUA-2' },
  { ma: 'don_ds_giao_v23', ten: 'Giao tận nơi trong Lịch sử đơn', cua: 'GET /don', token: true, truong: ['data[].giao'], khi: T, co: true, viec_pos: 'KH-MUA-2' },
  { ma: 'nhu_cau_ds', ten: 'Nhu cầu do quán đặt (tên, ảnh, biểu tượng, thứ tự) + nhãn Mới của món', cua: 'GET /menu', token: 'tuy_chon', truong: ['nhu_cau_ds[].id', 'nhu_cau_ds[].ten', 'nhu_cau_ds[].anh', 'nhu_cau_ds[].icon', 'nhu_cau_ds[].thu_tu', 'data[].moi'], khi: T, co: true, moi: true, viec_pos: 'NHU-CAU-1' }, // KH-NHU-CAU-2 — hợp đồng v37
  { ma: 'topping', ten: 'Topping + nút ghi chú nhanh theo món', cua: 'GET /menu', token: 'tuy_chon', truong: ['data[].topping', 'data[].ghi_chu_nhanh', 'topping_toi_da_phan'], khi: T, co: true, moi: true, viec_pos: 'TOPPING-1' },
  // KH-GT-1: giới thiệu bạn bè — GIOI-THIEU-1 đã vào hợp đồng v36 (KH-HD-36).
  { ma: 'toi_gioi_thieu', ten: 'Mã giới thiệu, số bạn đã mời, thưởng tháng này, bật / tắt', cua: 'GET /toi', token: true, truong: ['khach.gioi_thieu.ma', 'khach.gioi_thieu.bat'], khi: S, co: true, moi: true, viec_pos: 'GIOI-THIEU-1' },
  { ma: 'xac_minh_gioi_thieu', ten: 'Mã giới thiệu khi khách mới đăng ký (sai thì POS vẫn đăng ký, không báo lỗi)', cua: 'POST /dang-nhap/xac-minh', token: false, truong: [], khi: S, co: true, moi: true, viec_pos: 'GIOI-THIEU-1' }, // trường ma_gioi_thieu (v36)
  { ma: 'combo', ten: 'Combo bán trên App', cua: 'GET /menu', token: 'tuy_chon', truong: ['combo'], khi: T, co: true, viec_pos: 'COMBO-1c' },
  // Đổi điểm lấy quà (hợp đồng v31 DOI-DIEM-1 — KH-DOI-2 đổi từ tên hẹn cũ /kho-qua, /doi-diem, /qua-cua-toi sang cửa thật).
  { ma: 'kho_qua', ten: 'Kho quà đổi điểm', cua: 'GET /qua', token: true, truong: ['diem', 'data[].id', 'data[].ten', 'data[].loai', 'data[].diem', 'data[].du_diem', 'data[].con', 'data[].mo_ta', 'data[].doi_o'], khi: S, co: true, viec_pos: 'DOI-DIEM-1' },
  { ma: 'doi_diem', ten: 'Đổi điểm lấy voucher (không PIN, ma_bam)', cua: 'POST /qua/:id/doi', token: true, truong: [], khi: S, co: true, viec_pos: 'DOI-DIEM-1' },
  { ma: 'qua_cua_toi', ten: 'Quà đã đổi (mã phiếu bằng chữ)', cua: 'GET /qua-da-doi', token: true, truong: ['data[].id', 'data[].ten', 'data[].loai', 'data[].diem', 'data[].ma', 'data[].het_han', 'data[].trang_thai'], khi: S, co: true, viec_pos: 'DOI-DIEM-1' },
  // Thẻ quà tặng (KH-QUA-1): QUA-TANG-1 — đã vào hợp đồng v35 (KH-HD-35).
  { ma: 'the_qua', ten: 'Mệnh giá thẻ quà tặng', cua: 'GET /gift-card', token: false, truong: ['menh_gia[].ma', 'menh_gia[].ten', 'menh_gia[].khach_tra', 'menh_gia[].vao_tk'], khi: S, co: true, viec_pos: 'QUA-TANG-1' },
  { ma: 'the_qua_da_mua', ten: 'Thẻ quà khách đã mua', cua: 'GET /gift-card/da-mua', token: true, truong: ['data[].ma_the', 'data[].menh_gia', 'data[].mua_luc', 'data[].trang_thai', 'data[].het_han_nhap'], khi: S, co: true, viec_pos: 'QUA-TANG-1' },
  { ma: 'nhap_the_qua', ten: 'Nhập mã thẻ quà', cua: 'POST /gift-card/nhap', token: true, truong: [], khi: S, co: true, viec_pos: 'QUA-TANG-1' },
  // KH-IOS-WEB-2: xoá tài khoản (XOA-TK-1 — hợp đồng v40, KH-HD-40 07.12) + đồng ý chính sách (DONG-Y-1 — đã có ở hợp đồng v39).
  { ma: 'toi_truoc_khi_xoa', ten: 'Xem trước những thứ mất khi xoá tài khoản', cua: 'GET /toi/truoc-khi-xoa', token: true, truong: ['so_du_vi', 'qua_chao_mung', 'diem', 'voucher_chua_dung', 'the.hang_ten', 'the.het_han', 'goi_tra_truoc_con', 'don_dang_lam', 'chan', 'qua_hien_vat_cho_nhan'], khi: S, co: true, viec_pos: 'XOA-TK-1' }, // v46 XOA-TB-1: + qua_hien_vat_cho_nhan
  { ma: 'xoa_tai_khoan', ten: 'Khách tự xoá tài khoản (mật khẩu hoặc mã xác nhận)', cua: 'POST /toi/xoa-tai-khoan', token: true, truong: [], khi: S, co: true, viec_pos: 'XOA-TK-1' },
  { ma: 'dong_y', ten: 'Khách đồng ý Chính sách riêng tư (số phiên bản)', cua: 'POST /toi/dong-y', token: true, truong: [], khi: S, co: true, viec_pos: 'DONG-Y-1' },
  // KH-DONG-Y-2 (hợp đồng v50): bắt buộc đồng ý — 403 CHUA_DONG_Y ở 6 cửa (đặt đơn, nhận điểm, nhận ưu đãi khách mới, đổi quà, nhập thẻ quà; đăng ký khách MỚI). Không cửa / trường mới.
  { ma: 'dong_y_bat_buoc', ten: 'Bắt buộc đồng ý Chính sách: quán chặn đặt đơn / nhận điểm / đổi quà / nhập thẻ quà khi khách chưa đồng ý', cua: 'POST /don', token: true, truong: [], khi: T, co: true, viec_pos: 'DONG-Y-2' },
  { ma: 'toi_dong_y', ten: 'Số phiên bản chính sách khách đã đồng ý', cua: 'GET /toi', token: true, truong: ['khach.dong_y_phien_ban'], khi: S, co: true, moi: true, viec_pos: 'DONG-Y-1' },
  // KH-KHOP-2: mã săn sale (THONG-BAO-KM-2 — hợp đồng v53, KH-SAN-SALE). Không token.
  { ma: 'ma_san_sale', ten: 'Mã săn sale quán bật "Hiện trên App"', cua: 'GET /ma-san-sale', token: false, truong: ['data[].ma', 'data[].mo_ta', 'data[].het_han', 'data[].con_luot'], khi: S, co: true, viec_pos: 'THONG-BAO-KM-2' },
  // KH-TB-WEB: máy nhận thông báo "Đơn đã sẵn sàng" (THONG-BAO-1 — hợp đồng v38). Công tắc POS tắt → cả ba 404 KHONG_TIM_THAY (App ẩn mục, /kiemkhop báo ✗ là đúng).
  { ma: 'thiet_bi_khoa_web', ten: 'Khoá Web Push của quán (quán bật gửi thông báo chưa)', cua: 'GET /thiet-bi/khoa-web', token: true, truong: ['khoa_cong_khai'], khi: S, co: true, viec_pos: 'THONG-BAO-1' },
  { ma: 'thiet_bi', ten: 'Đăng ký máy nhận thông báo, bật / tắt tin đơn sẵn sàng', cua: 'POST /thiet-bi', token: true, truong: [], khi: S, co: true, viec_pos: 'THONG-BAO-1' },
  { ma: 'thiet_bi_xoa', ten: 'Gỡ máy nhận thông báo khi Đăng xuất', cua: 'DELETE /thiet-bi/:id', token: true, truong: [], khi: S, co: true, viec_pos: 'THONG-BAO-1' },
  // KH-THONG-BAO: hộp tin 🔔 + hai công tắc (THONG-BAO-KM-1 bước 1–2 — hợp đồng v49, KH-HD-52). Công tắc quán tắt → 404 KHONG_TIM_THAY (App ẩn chuông; /kiemkhop báo ✗ là đúng).
  { ma: 'hop_tin', ten: 'Hộp tin của khách (tin ưu đãi, tin quán, tin đơn 30 ngày)', cua: 'GET /thong-bao', token: true, truong: ['data[].id', 'data[].nhom', 'data[].tieu_de', 'data[].noi_dung', 'data[].luc', 'data[].het_han', 'data[].mo'], khi: S, co: true, viec_pos: 'THONG-BAO-KM-1' },
  { ma: 'hop_tin_chung', ten: 'Hộp tin cho khách chưa đăng nhập (tin gửi tất cả khách)', cua: 'GET /thong-bao/chung', token: false, truong: ['data[].id', 'data[].nhom', 'data[].tieu_de', 'data[].noi_dung', 'data[].luc', 'data[].het_han', 'data[].mo'], khi: S, co: true, viec_pos: 'THONG-BAO-KM-1' },
  { ma: 'hop_tin_cham', ten: 'Đếm lượt chạm tin (không danh tính)', cua: 'POST /thong-bao/:id/cham', token: false, truong: [], khi: S, co: true, viec_pos: 'THONG-BAO-KM-1' },
  // KH-HD-43: ảnh nhóm / ô cố định / hạng / gói / quà + thông tin quán — hợp đồng v43 (ANH-APP-1, POS gộp 07.12 22:32).
  { ma: 'menu_o_dac_biet_v58', ten: 'Ảnh 5 nhóm đặc biệt (Bán chạy · Nhiều ưu đãi nhất · Mới · Hot · Đặc biệt)', cua: 'GET /menu', token: 'tuy_chon', truong: ['o_co_dinh.ban_chay', 'o_co_dinh.moi', 'o_co_dinh.hot', 'o_co_dinh.dac_biet', 'o_co_dinh.uu_dai'], khi: T, co: true, viec_pos: 'ANH-O-2' },
  { ma: 'menu_nhom_v43', ten: 'Ảnh + thứ tự nhóm món, ảnh ô Tất cả / Nạp tiền / Thẻ thành viên', cua: 'GET /menu', token: 'tuy_chon', truong: ['nhom_ds[].ma', 'nhom_ds[].ten', 'nhom_ds[].anh', 'nhom_ds[].thu_tu', 'o_co_dinh.tat_ca', 'o_co_dinh.nap', 'o_co_dinh.the'], khi: T, co: true, viec_pos: 'ANH-APP-1' },
  { ma: 'hang_anh_v43', ten: 'Ảnh thẻ của từng hạng', cua: 'GET /hang', token: false, truong: ['data[].anh'], khi: T, co: true, moi: true, viec_pos: 'ANH-APP-1' },
  { ma: 'goi_nap_anh_v43', ten: 'Ảnh gói nạp', cua: 'GET /goi-nap', token: false, truong: ['data[].anh'], khi: T, co: true, moi: true, viec_pos: 'ANH-APP-1' },
  { ma: 'qua_anh_v43', ten: 'Ảnh quà đổi điểm', cua: 'GET /qua', token: true, truong: ['data[].anh'], khi: S, co: true, moi: true, viec_pos: 'ANH-APP-1' },
  { ma: 'quan', ten: 'Thông tin quán: tên, địa chỉ, số điện thoại, Zalo, email', cua: 'GET /quan', token: false, truong: ['ten', 'dia_chi', 'dien_thoai', 'zalo', 'email', 'ban_do', 'ten_ho_kd', 'so_dkhkd', 'ngay_cap_dkhkd', 'noi_cap_dkhkd', 'ma_so_thue', 'nguoi_dai_dien'], khi: T, co: true, viec_pos: 'ANH-APP-1' }, // v45 QUAN-TT-1: + ban_do · v47 QUAN-TT-2: + 6 ô hộ kinh doanh
  { ma: 'vi_lich_su', ten: 'Sổ ví, nạp ví, đổi quà', cua: 'chưa chốt tên cửa', token: true, truong: [], khi: S, co: false, viec_pos: 'P3b' },
  { ma: 'danh_gia', ten: 'Lời mời đánh giá Google', cua: 'GET /danh-gia', token: true, truong: ['moi.link', 'moi.cau_moi', 'moi.moi_luc', 'moi.het_han', 'moi.da_mo'], khi: S, co: true, viec_pos: 'DANH-GIA-1' },
  { ma: 'danh_gia_mo', ten: 'Mở trang đánh giá Google (ghi giờ mở)', cua: 'POST /danh-gia/mo', token: true, truong: [], khi: S, co: true, viec_pos: 'DANH-GIA-1' },
  { ma: 'danh_gia_da', ten: 'Khách bấm "Tôi đã đánh giá"', cua: 'POST /danh-gia/da-danh-gia', token: true, truong: [], khi: S, co: true, viec_pos: 'DANH-GIA-1' },
];
