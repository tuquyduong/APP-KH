// Áo dịp lễ CÓ SẴN (KH-DIP-3, chủ quán duyệt hình + chuyển động 27.12.2026). Mỗi dịp một dòng; App tự mặc đúng ngày, năm nào cũng tính lại (src/dipLe.js).
// Ảnh: public/anh/dip/<mã>_{mo,ngang,lon,goc,the,nha,khac}.webp. Mục /admin (hien.dip.<mã>, dip.<mã>.*) tự sinh ở cuối tệp. Tệp lịch cho màn khách ở quầy: cong_cu/tao_lich_dip.js.
//   lap: d = hằng năm theo ngày dương · a = hằng năm theo ngày âm (tu / den là ngày dương của năm 2027) · cn = Chủ nhật thứ `thu` của tháng `thang` và ngày trước đó · sale = ngày trùng tháng (2/2 … 12/12)
//   cd = kiểu chuyển động: roi · bay · luon · luot · lap (lấp lánh) · tuyet · khoi; roi = hình dùng để rơi / bay ('nha' | 'khac' | đường ảnh)
//   giua = chữ ở giữa trên màn ngang (hình nằm hai bên), không có → chữ bên trái
export const DIP_SAN = [
  { ma: 'ongTao', anh: 'ong_tao', ten: 'Ông Công ông Táo', ngay: '22 → 23 tháng Chạp', lap: 'a', tu: '2027-01-29', den: '2027-01-30', mau: 'do', cd: 'bay', roi: 'nha', chuc: 'Tiễn ông Táo, đón Tết an vui', nho: 'Bếp ấm, nhà vui' },
  { ma: 'valentine', anh: 'valentine', ten: 'Valentine', ngay: '13/02 → 14/02', lap: 'd', tu: '2027-02-13', den: '2027-02-14', mau: 'hong', cd: 'bay', roi: 'nha', chuc: 'Yêu thương trọn vẹn', nho: 'Pha hai ly ấm cho hai người thương' },
  { ma: 'ramGieng', anh: 'nguyen_tieu', ten: 'Rằm tháng Giêng', ngay: '14 → 15 tháng Giêng', lap: 'a', tu: '2027-02-19', den: '2027-02-20', mau: 'tim', cd: 'roi', roi: 'khac', chuc: 'Rằm tháng Giêng an lành', nho: 'Cầu bình an cho cả nhà' },
  { ma: 'thayThuoc', anh: 'thay_thuoc', ten: 'Ngày Thầy thuốc', ngay: '26/02 → 27/02', lap: 'd', tu: '2027-02-26', den: '2027-02-27', mau: 'xanh', cd: 'roi', roi: 'khac', chuc: 'Tri ân người thầy thuốc', nho: 'Cảm ơn những người giữ gìn sức khoẻ' },
  { ma: 'phuNu83', anh: 'phu_nu_83', ten: 'Quốc tế Phụ nữ', ngay: '05/03 → 08/03', lap: 'd', tu: '2027-03-05', den: '2027-03-08', mau: 'hong', cd: 'luon', roi: 'khac', chuc: 'Mừng 8/3, cảm ơn những người phụ nữ tuyệt vời', nho: 'Hôm nay là ngày của chị' },
  { ma: 'gioTo', anh: 'gio_to', ten: 'Giỗ Tổ Hùng Vương', ngay: 'mùng 9 → 10 tháng 3 âm', lap: 'a', tu: '2027-04-15', den: '2027-04-16', mau: 'dong', cd: 'luot', roi: 'khac', chuc: 'Uống nước nhớ nguồn', nho: 'Nhớ về nguồn cội' },
  { ma: 'le304', anh: 'le_304', ten: 'Lễ 30/4 và 1/5', ngay: '29/04 → 01/05', lap: 'd', tu: '2027-04-29', den: '2027-05-01', mau: 'do', toi: true, cd: 'lap', roi: 'khac', chuc: 'Mừng ngày thống nhất', nho: 'Nghỉ lễ an vui' },
  { ma: 'ngayMe', anh: 'ngay_me', ten: 'Ngày của Mẹ', ngay: 'Chủ nhật thứ hai của tháng 5 và ngày trước đó', lap: 'cn', thang: 5, thu: 2, mau: 'do', cd: 'roi', roi: 'khac', chuc: 'Mẹ ơi, con thương mẹ', nho: 'Nhớ gọi cho mẹ' },
  { ma: 'thieuNhi', anh: 'thieu_nhi', ten: 'Quốc tế Thiếu nhi', ngay: '31/05 → 01/06', lap: 'd', tu: '2027-05-31', den: '2027-06-01', mau: 'lam', cd: 'bay', roi: 'nha', chuc: 'Hôm nay là ngày của bé', nho: 'Chúc các bé luôn vui khoẻ' },
  { ma: 'doanNgo', anh: 'doan_ngo', ten: 'Tết Đoan Ngọ', ngay: 'mùng 3 → 5 tháng 5 âm', lap: 'a', tu: '2027-06-07', den: '2027-06-09', mau: 'xanh', giua: true, cd: 'roi', roi: 'nha', chuc: 'Đoan Ngọ khoẻ trong người', nho: 'Ăn mận, vải, diệt sâu bọ đầu ngày' },
  { ma: 'ngayBo', anh: 'ngay_bo', ten: 'Ngày của Bố', ngay: 'Chủ nhật thứ ba của tháng 6 và ngày trước đó', lap: 'cn', thang: 6, thu: 3, mau: 'lam', cd: 'bay', roi: 'nha', chuc: 'Bố ơi, con thương bố', nho: 'Nhớ gọi cho bố' },
  { ma: 'giaDinh', anh: 'gia_dinh', ten: 'Ngày Gia đình', ngay: '27/06 → 28/06', lap: 'd', tu: '2027-06-27', den: '2027-06-28', mau: 'cam', cd: 'roi', roi: 'khac', chuc: 'Nhà là nơi sum vầy', nho: 'Về nhà uống trà cùng nhau' },
  { ma: 'vuLan', anh: 'vu_lan', ten: 'Vu Lan', ngay: '12 → 15 tháng 7 âm', lap: 'a', tu: '2027-08-13', den: '2027-08-16', mau: 'do', cd: 'roi', roi: 'khac', chuc: 'Trọn đạo hiếu, vẹn yêu thương', nho: 'Nhớ gọi cho ba mẹ hôm nay' },
  { ma: 'quocKhanh', anh: 'quoc_khanh', ten: 'Quốc khánh 2/9', ngay: '31/08 → 02/09', lap: 'd', tu: '2027-08-31', den: '2027-09-02', mau: 'do', cd: 'lap', roi: '/anh/dip/le_304_khac.webp', chuc: 'Mừng Quốc khánh 2/9', nho: 'Nghỉ lễ an vui' },
  { ma: 'trungThu', anh: 'trung_thu', ten: 'Trung thu', ngay: 'mùng 6 → rằm tháng 8 âm', lap: 'a', tu: '2027-09-06', den: '2027-09-15', mau: 'lam', cd: 'bay', roi: 'nha', chuc: 'Trăng tròn đoàn viên', nho: 'Phá cỗ, uống trà, ngắm trăng' },
  { ma: 'phuNu2010', anh: 'phu_nu_2010', ten: 'Phụ nữ Việt Nam', ngay: '17/10 → 20/10', lap: 'd', tu: '2027-10-17', den: '2027-10-20', mau: 'do', cd: 'roi', roi: 'khac', chuc: 'Mừng 20/10, tôn vinh phụ nữ Việt Nam', nho: 'Hôm nay là ngày của chị' },
  { ma: 'halloween', anh: 'halloween', ten: 'Halloween', ngay: '30/10 → 31/10', lap: 'd', tu: '2027-10-30', den: '2027-10-31', mau: 'tim', toi: true, giua: true, cd: 'bay', roi: 'khac', chuc: 'Halloween vui nhộn', nho: 'Trà ấm cho đêm hội' },
  { ma: 'nhaGiao', anh: 'nha_giao', ten: 'Ngày Nhà giáo', ngay: '18/11 → 20/11', lap: 'd', tu: '2027-11-18', den: '2027-11-20', mau: 'xanh', cd: 'roi', roi: 'khac', chuc: '20/11, con cảm ơn thầy cô', nho: 'Gửi thầy cô lời cảm ơn' },
  { ma: 'quanDoi', anh: 'quan_doi', ten: 'Ngày Quân đội', ngay: '21/12 → 22/12', lap: 'd', tu: '2027-12-21', den: '2027-12-22', mau: 'xanh', cd: 'lap', roi: 'khac', chuc: 'Mừng ngày Quân đội 22/12', nho: 'Biết ơn những người giữ bình yên' },
  { ma: 'noel', anh: 'noel', ten: 'Noel', ngay: '18/12 → 25/12', lap: 'd', tu: '2027-12-18', den: '2027-12-25', mau: 'do', cd: 'tuyet', roi: 'khac', chuc: 'Giáng sinh an lành', nho: 'Ấm áp bên người thương' },
  { ma: 'sale', anh: 'sale', ten: 'Ngày sale', ngay: 'ngày trùng tháng: 2/2, 3/3 … 12/12', lap: 'sale', tat: true, mau: 'do', toi: true, cd: 'khoi', roi: 'khac', chuc: 'Ngày sale {so}', nho: 'Xem ưu đãi hôm nay', nhan: 'Sale {so}' },
];
/** Hình Hồ Gươm của Tết Dương lịch: ngày và chữ vẫn ở `dip.duongLich.*`; chỉ dùng khi bật `dip.duongLich.hoGuom`. */
export const HO_GUOM = { ma: 'duongLich', anh: 'duong_lich', mau: 'do', cd: 'lap', roi: 'khac' };

const ANH = [['anhMo', 'mo', 'ảnh màn mở', '9:16'], ['anhNgang', 'ngang', 'nền NGANG của màn mở (máy tính bảng, máy tính) — đổi ảnh dọc thì đổi cả ảnh này', '3:2'], ['anhLon', 'lon', 'ảnh lớn Trang chủ', 'tự do'],
  ['anhKhach', 'ngang', 'nền màn khách ở quầy (máy POS đọc)', '8:5'],
  ['anhGoc', 'goc', 'hình góc màn (nền trong suốt)', 'tự do'], ['anhThe', 'the', 'hình ở thẻ hội viên (nền trong suốt)', 'tự do'], ['anhNha', 'nha', 'hình nhỏ ở nút Trang chủ (nền trong suốt)', '1:1'], ['anhKhac', 'khac', 'hình nhỏ ở các nút khác (nền trong suốt)', '1:1']];
const TRONG_ANH = { anhMo: 'anhTrong', anhNgang: 'anhTrong', anhLon: 'anhTrong', anhKhach: 'anhTrong', anhGoc: 'anhTrong', anhThe: 'anhTrong', anhNha: 'anhTrong', anhKhac: 'anhTrong' };
const toanChu = (ds) => Object.fromEntries(ds.map((x) => [x, 'chu']));
/** Phần chủ quán đặt lại ở /admin/ao (ngày, màu, chuyển động, băng rôn, mẫu hình đang dùng) — các trường: dipLe.js TRUONG_DAT (bài thử so). */
const mucDat = (ma, man, ten) => ({ khoa: `dip.${ma}.dat`, man, ten: `${ten}: ngày mặc, màu, chuyển động, băng rôn (sửa ở Quản trị › Áo App)`, loai: 'danhsach', macDinh: [], truong: toanChu(['tu', 'den', 'lap', 'truoc', 'uu', 'mau', 'nen', 'cd', 'bangRon', 'hinh']), truongThem: ['tu', 'den', 'lap', 'truoc', 'uu', 'mau', 'nen', 'cd', 'bangRon', 'hinh'] });
/** Các mẫu hình chủ quán thêm cho dịp có sẵn; mẫu gốc là bộ ảnh `dip.<mã>.anh…`. */
const mucMau = (ma, man, ten) => ({ khoa: `dip.${ma}.mauThem`, man, ten: `${ten}: các mẫu hình thêm (sửa ở Quản trị › Áo App)`, loai: 'danhsach', macDinh: [], truong: { ten: 'chu', nen: 'chu', ...TRONG_ANH }, truongThem: ['nen', ...Object.keys(TRONG_ANH)] });
/** Mục của Tết Dương lịch (khungChung.js gộp). */
export const mucDatDuongLich = (man) => mucDat('duongLich', man, 'Tết Dương lịch');

const mucAnh = (d, man, ten) => ANH.map(([k, t, mo, tiLe]) => ({ khoa: `dip.${d.ma}.${k}`, man, ten: `${ten}: ${mo}`, loai: 'anh', macDinh: `/anh/dip/${d.anh}_${t}.webp`, tiLe }));

/** Mục /admin của mọi dịp có sẵn (khungChung.js gộp vào nhóm của nó). */
export const mucDipSan = (man) => [
  { khoa: 'hien.dip.anhLon', man, ten: 'Áo dịp lễ có sẵn: ảnh lớn ở Trang chủ đổi theo dịp', loai: 'battat', macDinh: true },
  ...DIP_SAN.flatMap((d) => {
    const chu = (k, mo, macDinh, toiDa) => ({ khoa: `dip.${d.ma}.${k}`, man, ten: `${d.ten}: ${mo}`, loai: 'chu', macDinh, toiDa, ...(/\{so\}/.test(macDinh) ? { bien: ['so'] } : {}) });
    return [
      { khoa: `hien.dip.${d.ma}`, man, ten: `${d.ten}: tự mặc áo (${d.ngay})${d.tat ? ' — chỉ bật khi quán có chương trình' : ''}`, loai: 'battat', macDinh: !d.tat },
      chu('chuc', 'lời chúc trên màn mở và dưới lời chào Trang chủ', d.chuc, 60), chu('nho', 'dòng nhỏ sau lời chúc ở Trang chủ', d.nho, 40), chu('nhan', 'nhãn trên ảnh lớn Trang chủ', d.nhan || d.ten, 24),
      ...mucAnh(d, man, d.ten),
      mucDat(d.ma, man, d.ten), mucMau(d.ma, man, d.ten),
    ];
  }),
  { khoa: 'dip.duongLich.hoGuom', man, ten: 'Tết Dương lịch: dùng hình Hồ Gươm thay áo đỏ son', loai: 'battat', macDinh: false },
  ...mucAnh(HO_GUOM, man, 'Tết Dương lịch (Hồ Gươm)'),
];
