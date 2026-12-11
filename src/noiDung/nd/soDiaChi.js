// Danh mục nội dung — SỔ ĐỊA CHỈ (KH-SO-DIA-CHI, hợp đồng /api/kh v48): thẻ Giao hàng ở Tài khoản › Thông tin cá nhân (nhóm màn "Hồ sơ").
// Tối đa 5 địa chỉ, một mặc định; chữ theo bảng "Từ dùng chung" của POS. Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11).

const c = (khoa, ten, macDinh, them = {}) => ({ khoa, man: 'Hồ sơ', ten, loai: 'chu', macDinh, ...them });
const d = (khoa, ten, macDinh, them = {}) => ({ khoa, man: 'Hồ sơ', ten, loai: 'doan', macDinh, ...them });

export const SO_DIA_CHI = [
  c('hs.so.macDinh', 'Sổ địa chỉ: nhãn địa chỉ mặc định', 'Mặc định'),
  c('hs.so.datMacDinh', 'Sổ địa chỉ: nút đặt làm mặc định', 'Đặt làm mặc định'),
  c('hs.so.sua', 'Sổ địa chỉ: nút sửa một địa chỉ', 'Sửa'),
  c('hs.so.bo', 'Sổ địa chỉ: nút xoá một địa chỉ', 'Xoá'),
  c('hs.so.boHoi', 'Sổ địa chỉ: hỏi lại trước khi xoá ({ten} = tên địa chỉ)', 'Xoá địa chỉ "{ten}"?', { bien: ['ten'] }),
  c('hs.so.boCo', 'Sổ địa chỉ: nút xác nhận xoá', 'Xoá'),
  c('hs.so.huy', 'Sổ địa chỉ: nút huỷ (không xoá / không lưu)', 'Huỷ'),
  c('hs.so.them', 'Sổ địa chỉ: nút thêm địa chỉ', '+ Thêm địa chỉ'),
  d('hs.so.day', 'Sổ địa chỉ: báo sổ đã đủ 5 địa chỉ', 'Sổ đã đủ 5 địa chỉ — xoá bớt một địa chỉ để thêm mới.'),
  d('hs.so.trong', 'Sổ địa chỉ: khi chưa có địa chỉ nào', 'Chưa có địa chỉ giao hàng. Thêm địa chỉ để đặt giao nhanh hơn.'),
  c('hs.so.ten', 'Sổ địa chỉ: tên ô Tên địa chỉ', 'Tên địa chỉ'),
  { khoa: 'hs.so.tenGoiY', man: 'Hồ sơ', ten: 'Sổ địa chỉ: các tên gợi ý chạm nhanh', loai: 'danhsach', truong: { ten: 'chu' }, macDinh: [{ ten: 'Nhà' }, { ten: 'Cơ quan' }, { ten: 'Khác' }] },
  c('hs.so.ten.goiY', 'Sổ địa chỉ: chữ mờ trong ô tên', 'Hoặc gõ tên khác (vd Nhà mẹ)'),
  c('hs.so.moiMacDinh', 'Sổ địa chỉ: ô tích đặt địa chỉ mới / đang sửa làm mặc định', 'Đặt làm địa chỉ mặc định'),
  c('hs.so.loi.ten', 'Sổ địa chỉ: báo thiếu tên', 'Chọn hoặc gõ tên địa chỉ.'),
  c('hs.so.loi.duong', 'Sổ địa chỉ: báo thiếu địa chỉ (không vị trí, chữ dưới 5 ký tự)', 'Nhập số nhà, đường (ít nhất 5 ký tự) hoặc lấy vị trí.'),
  // KH-SUA-THU-1 C2: sửa địa chỉ có sẵn mà bấm lấy vị trí → hỏi "Bạn đang ở chỗ khác …?" (câu hỏi gh.viTri.hoi dùng chung với Thanh toán)
  c('hs.so.viTri.khac', 'Sổ địa chỉ (sửa): nút "đang ở chỗ khác" — xoá số nhà, đường, Phường, ghi chú rồi lấy vị trí chỗ đang đứng', 'Đúng — lấy vị trí chỗ tôi đang đứng, nhập lại địa chỉ'),
  c('hs.so.viTri.day', 'Sổ địa chỉ (sửa): nút "đang ở đúng địa chỉ này" — lấy vị trí, giữ chữ ({ten} = tên địa chỉ)', 'Không — tôi đang ở "{ten}"', { bien: ['ten'] }),
  c('hs.so.daXoa', 'Sổ địa chỉ: báo đã xoá', 'Đã xoá địa chỉ'),
  d('hs.so.goiY', 'Sổ địa chỉ: ghi chú cuối thẻ', 'Địa chỉ mặc định dùng chung với quầy và được in trên hoá đơn. Khi đặt giao, chạm một địa chỉ đã lưu để chọn nhanh.'),
];
