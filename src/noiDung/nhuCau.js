// 6 nhóm "Chăm sóc theo nhu cầu" như demo. `ma` = mã nhu cầu của POS (`nhu_cau[]` trong /menu, hợp đồng v4); `ten` = tên nhóm App (khoá cấu trúc của
// danh sách home.need ở /admin); `bieuTuong` = nhãn nhỏ trên thẻ món (demo NEED_IC). Đổi mã POS ↔ tên nhóm App: chỉ ở đây (đọc qua src/monPos.js).
export const NHU_CAU = [
  { ma: 'ngu_ngon', ten: 'Ngủ ngon', anh: '/anh/nhucau-ngu.webp', bieuTuong: 'need-moon' },
  { ma: 'dep_da', ten: 'Đẹp da', anh: '/anh/nhucau-da.webp', bieuTuong: 'need-blossom' },
  { ma: 'am_bung', ten: 'Ấm bụng', anh: '/anh/nhucau-am.webp', bieuTuong: 'need-flame' },
  { ma: 'tinh_tao', ten: 'Tỉnh táo', anh: '/anh/nhucau-tinh.webp', bieuTuong: 'need-sun' },
  { ma: 'bo_khi', ten: 'Bổ khí', anh: '/anh/nhucau-bo.webp', bieuTuong: 'need-swirl' },
  { ma: 'giai_nhiet', ten: 'Giải nhiệt', anh: '/anh/nhucau-nhiet.webp', bieuTuong: 'need-drop' },
];

/** Mã nhu cầu POS → `ten` nhóm App (khoá để khớp món với ô home.need; chữ hiện là `nhan` của danh mục) — src/monPos.js đọc. */
export const NHOM_THEO_MA_POS = Object.fromEntries(NHU_CAU.map((n) => [n.ma, n.ten]));
