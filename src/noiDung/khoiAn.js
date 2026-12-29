// Khối tắt được mà Chế độ sửa VẪN cho người quản trị thấy (KH-ADMIN-3c, bản dùng thử chủ quán duyệt 25.12): khoá công tắc → [chỗ dò, khối bao, gộp?] trên màn. `GOP` = khối gồm nhiều mảnh rời (tiêu đề + lưới + chú thích): MỘT khung ôm hết.
// `ndHien` coi các khoá này là đang hiện CHỈ khi CheDoSua bật cách xem 'sua'; lớp phủ dựa vào chỗ dò để vẽ viền nâu + nhãn. Khách không bao giờ đi qua nhánh này.
// Chỉ khai khối NHÌN THẤY ĐƯỢC mà hiện ra không gửi gì, không hỏi quyền, không mở bảng (`hien.ud.dai` chỉ kéo theo một lần ĐỌC danh sách quà, trên máy quản trị). Khoá không có ở đây: sửa ở "Chữ của màn này" / trang /admin.
const GOP = true;
const dong = (khoa) => [`[data-nd="${khoa}"]`, '.menu-item'];
export const KHOI_AN = {
  'hien.home.guide': ['#home .guide-card'],
  'hien.home.member': ['#home .top-row .points-card'],
  'hien.home.cal': ['#home .util.cal'],
  'hien.home.hb': ['#home .hb-one'],
  'hien.home.gv': ['#home .hb-t-flash'],
  'hien.home.quiz': ['#home .hb-t-quiz'],
  'hien.home.needs': ['#home .sec-head:has([data-nd="home.needs"]), #home .need-grid, #home .need-grid + .care-disclaimer', '', GOP],
  'hien.home.feat': ['#home :has(+ [data-nd="home.mon"]), #home [data-nd="home.mon"], #home [data-nd="home.mon"] + .more-l', '', GOP],
  'hien.home.goiY': [['quan', 'the'].flatMap((x) => { const d = `#home .sec-head:has([data-nd="goiY.tieuDe.${x}"])`; return [d, `${d} + .grid2`, `${d} + .grid2 + .more-l`, `${d} + .grid2 + .care-disclaimer`, `${d} + .grid2 + .more-l + .care-disclaimer`]; }).join(', '), '', GOP],
  'hien.home.nhapMa': ['#home .nmb-home'],
  'hien.home.ref': ['#home .ref-mini'],
  'hien.ud.dai': ['#rewards .ud-dai'],
  'hien.ud.moi': ['#rewards .ud-moi'],
  'hien.ud.combo': ['#rewards .cb-khoi'],
  'hien.ud.bang': ['#rewards .ud-bang-khoi'],
  'hien.ud.nhapMa': ['#rewards .ud-nhap-ma'],
  'hien.tk.nhapMa': ['#account .nmb-vao'],
  'hien.tk.quaDaDoi': dong('tk.quaDaDoi'),
  'hien.tk.moi': dong('tk.moi'),
  'hien.tk.mk': dong('tk.mk'),
  'hien.xoaTK': ['#account .xtk-lien'],
  'hien.tier.cmp': ['#buycard .ss-dau, #buycard .ss-khung', '', GOP],
  'hien.tier.ben': ['#buycard .ti-ben'],
  'hien.tier.note': ['#buycard .ti-note'],
  'hien.vt.nhapMa': ['#wallet .nmb-vao'],
  'hien.vt.theQua': ['#wallet .gc-vao'],
  'hien.vt.luat': ['#wallet [data-nd="vt.luat"]'],
  'hien.vt.nhapQua': ['#wallet .gc-vi-nhap'],
  'hien.gc.mua': [':has(+ .denom-grid), .denom-grid, .denom-grid + .gc-mua', '', GOP],
  'hien.kh.viecNay': ['#viecNay'],
  'hien.vkKhung': ['.vk-khung'],
  'hien.vkGoiYLe': ['.vk-goiy'],
  'hien.mon.anhMinhHoa': ['#detail [data-nd="mon.anhMinhHoa"]'],
  'hien.ct': ['.ctw'],
};
/** Các khung cần vẽ cho khối `khoa` đang có trong `goc`: mảng các NHÓM phần tử (khối gộp: một nhóm nhiều phần tử). */
export function timKhoi(goc, khoa) {
  const [cho, bao, gop] = KHOI_AN[khoa];
  const ds = [...goc.querySelectorAll(cho)].map((e) => (bao ? e.closest(bao) || e : e));
  return gop ? (ds.length ? [ds] : []) : ds.map((e) => [e]);
}
