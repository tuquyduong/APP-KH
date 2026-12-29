// Khối tắt được mà Chế độ sửa VẪN cho người quản trị thấy (KH-ADMIN-3c, bản dùng thử chủ quán duyệt 25.12): khoá công tắc → [chỗ dò, khối bao] trên màn.
// `ndHien` coi các khoá này là đang hiện CHỈ khi CheDoSua bật cách xem 'sua'; lớp phủ dựa vào chỗ dò để vẽ viền nâu + nhãn. Khách không bao giờ đi qua nhánh này.
// Chỉ khai khối NHÌN THẤY ĐƯỢC và tắt / bật không kéo theo việc khác (không gọi POS, không hỏi quyền, không mở bảng). Khoá không có ở đây: sửa ở "Chữ của màn này" / trang /admin.
const dong = (khoa) => [`[data-nd="${khoa}"]`, '.menu-item'];
export const KHOI_AN = {
  'hien.home.guide': ['#home .guide-card'],
  'hien.home.member': ['#home .top-row .points-card'],
  'hien.home.cal': ['#home .util.cal'],
  'hien.home.hb': ['#home .hb-one'],
  'hien.home.gv': ['#home .hb-t-flash'],
  'hien.home.quiz': ['#home .hb-t-quiz'],
  'hien.home.needs': ['#home .need-grid'],
  'hien.home.feat': ['#home [data-nd="home.mon"]'],
  'hien.home.goiY': ['#home [data-nd="goiY.tieuDe.quan"], #home [data-nd="goiY.tieuDe.the"]'],
  'hien.home.nhapMa': ['#home .nmb-home'],
  'hien.home.ref': ['#home .ref-mini'],
  'hien.ud.dai': ['#rewards .ud-dai'],
  'hien.ud.moi': ['#rewards .ud-moi'],
  'hien.ud.bang': ['#rewards .ud-bang-khoi'],
  'hien.ud.nhapMa': ['#rewards .ud-nhap-ma'],
  'hien.tk.nhapMa': ['#account .nmb-vao'],
  'hien.tk.quaDaDoi': dong('tk.quaDaDoi'),
  'hien.tk.moi': dong('tk.moi'),
  'hien.tk.mk': dong('tk.mk'),
  'hien.xoaTK': ['#account .xtk-lien'],
  'hien.tier.cmp': ['#buycard .ss-dau'],
  'hien.tier.ben': ['#buycard .ti-ben'],
  'hien.tier.note': ['#buycard .ti-note'],
  'hien.vt.nhapMa': ['#wallet .nmb-vao'],
  'hien.vt.theQua': ['#wallet .gc-vao'],
  'hien.vt.luat': ['#wallet [data-nd="vt.luat"]'],
  'hien.vt.nhapQua': ['#wallet .gc-vi-nhap'],
  'hien.gc.mua': ['.denom-grid'],
  'hien.kh.viecNay': ['#viecNay'],
  'hien.vkKhung': ['.vk-khung'],
  'hien.vkGoiYLe': ['.vk-goiy'],
  'hien.mon.anhMinhHoa': ['#detail [data-nd="mon.anhMinhHoa"]'],
  'hien.ct': ['.ctw'],
};
/** Các phần tử của khối `khoa` đang có trong `goc`. */
export function timKhoi(goc, khoa) {
  const [cho, bao] = KHOI_AN[khoa];
  return [...goc.querySelectorAll(cho)].map((e) => (bao ? e.closest(bao) || e : e));
}
