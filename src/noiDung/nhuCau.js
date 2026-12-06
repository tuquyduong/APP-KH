// 6 nhu cầu CŨ như demo — chỉ là DỰ PHÒNG khi POS chưa trả `nhu_cau_ds` (hợp đồng v37; menuLoc.layNhuCauDs). Từ v37 danh sách nhu cầu là dữ liệu của POS
// (Cài đặt quán › App khách hàng). `ma` = mã nhu cầu POS gieo sẵn; `bieuTuong` = nhãn nhỏ trên thẻ món (demo NEED_IC). Bỏ được khi mọi POS đã có v37.
export const NHU_CAU = [
  { ma: 'ngu_ngon', ten: 'Ngủ ngon', anh: '/anh/nhucau-ngu.webp', bieuTuong: 'need-moon' },
  { ma: 'dep_da', ten: 'Đẹp da', anh: '/anh/nhucau-da.webp', bieuTuong: 'need-blossom' },
  { ma: 'am_bung', ten: 'Ấm bụng', anh: '/anh/nhucau-am.webp', bieuTuong: 'need-flame' },
  { ma: 'tinh_tao', ten: 'Tỉnh táo', anh: '/anh/nhucau-tinh.webp', bieuTuong: 'need-sun' },
  { ma: 'bo_khi', ten: 'Bổ khí', anh: '/anh/nhucau-bo.webp', bieuTuong: 'need-swirl' },
  { ma: 'giai_nhiet', ten: 'Giải nhiệt', anh: '/anh/nhucau-nhiet.webp', bieuTuong: 'need-drop' },
];

