// Chữ của bảng điều khiển Áo App (/admin/ao, KH-DIP-4) — cho người quản trị, không phải khách: hằng ở MỘT chỗ, không vào danh mục nội dung (cùng luật với quanTri.js).
const CHU = {
  tieuDe: 'Áo App · Tứ Quý Đường',
  ten: 'Áo App',
  veQuanTri: '‹ Quản trị',
  'vao.dangMac': 'Đang mặc {ten}',
  'vao.thuong': 'Đang mặc áo ngày thường',
  'vao.tiep': 'Tiếp theo: {ten}, {con}',
  'tab.lich': 'Lịch áo', 'tab.bo': 'Bộ hình và câu lệnh',
  dangTai: 'Đang tải…', taiLai: 'Tải lại',
  chiXem: 'Tài khoản này chỉ được xem, chưa được sửa nội dung App.',

  'nay.nhan': 'Khách đang thấy', 'nay.thuong': 'Áo ngày thường', 'nay.tiep': 'Tiếp theo: {ten}, {ngay}, {con}',
  'nay.sap': 'Sau khi đăng, khách sẽ thấy: {ten}',
  'nay.macKhac': 'Mặc áo khác ngay', 'nay.veLich': 'Về mặc theo lịch', 'nay.dangGiu': 'Đang giữ áo này, chưa theo lịch',
  'nay.chon': 'App mặc áo này tới khi chị bấm Về mặc theo lịch.',
  thieuNgay: '{ten} chưa đặt ngày', datNgay: 'Đặt ngày', thieuAnh: '{ten} chưa có ảnh màn mở', themAnh: 'Thêm ảnh',
  'loc.sap': 'Sắp tới', 'loc.ca': 'Cả năm', 'loc.tat': 'Đang tắt', 'loc.trong': 'Không có áo nào đang tắt.',
  'con.dang': 'đang mặc', 'con.mai': 'ngày mai', 'con.ngay': 'còn {so} ngày',
  chuaNgay: 'Chưa đặt ngày', moi: '+ Làm áo mới', moiTen: '+ Làm áo mới: {ten}', gat: 'Bật áo {ten}',
  chonBen: 'Chọn một áo ở bên trái.', veLich: '‹ Lịch áo',

  'xem.mo': 'Màn mở', 'xem.nha': 'Trang chủ', 'xem.pc': 'Máy tính', 'xem.khach': 'Màn khách',
  'xem.thieu2': 'Áo này chưa có ảnh 2. Tải ảnh 2 lên là chỗ này tự có hình.', 'xem.thieu1': 'Chưa có ảnh màn mở',
  'xem.banner': 'Banner chỉ đổi ảnh nền. Chữ trên banner vẫn theo quảng cáo ở POS hoặc câu chị đặt.',
  'xem.khach1': 'Lúc quầy rảnh: trang chào', 'xem.khach2': 'Rồi tới trang thực đơn, có hình góc',
  'xem.khachGhi': 'Màn khách chỉ đổi áo khi máy POS đã có bản đọc các hình này.',
  'nha.chao': 'Chào buổi sáng!', 'nha.the': 'Thẻ hội viên', 'nha.hoi': 'Hôm nay bạn muốn uống gì?', 'nha.xem': 'Xem Menu', 'nha.tab': 'Trang chủ|Menu|Giỏ hàng|Ưu đãi|Tài khoản',
  'khach.tieu': 'Trà thảo mộc', 'khach.mon': 'Gừng táo đỏ|Nhãn kỷ tử|Hoa hồng|Hoa cúc|Sâm quy|La hán|Atiso|Long nhãn',

  chay: 'Xem chạy thật', 'chay.dong': 'Đóng', 'chay.lai': 'Chạy lại', 'chay.dt': 'Điện thoại', 'chay.pc': 'Máy tính', 'chay.giam': 'Máy này đang bật Giảm chuyển động nên hình đứng yên.',

  mauHinh: 'Mẫu hình', mauGoc: 'Mẫu gốc', mauThu: 'Mẫu {so}', themMau: 'Thêm mẫu', xoaMau: 'Xoá mẫu này', 'mau.duongLich.0': 'Đỏ son', 'mau.duongLich.1': 'Hồ Gươm',
  mauTrong: 'Mẫu này chưa có ảnh màn mở nên App vẫn mặc mẫu gốc.', mauTet: 'Hình đỏ son dùng chung với áo Tết. Đổi ở đây thì áo Tết đổi theo.',
  ngayMac: 'Ngày mặc', tuNgay: 'Từ ngày', denNgay: 'Đến hết ngày', motTuan: 'Một tuần', motThang: 'Một tháng', lap: 'Lặp lại',
  'lap.1': 'Chỉ lần này', 'lap.d': 'Hằng năm, ngày dương', 'lap.a': 'Hằng năm, ngày âm', tuTinh: 'App tự tính ngày mỗi năm: {ngay}.', ngayTet: '23 tháng Chạp đến hết mùng 10 tháng Giêng',
  macSom: 'Mặc sớm hơn', dungNgay: 'Đúng ngày', soNgay: '{so} ngày',
  'kq.tat': 'Áo này đang tắt.', 'kq.chon': 'Chọn ngày thì App mới mặc áo này.', 'kq.nguoc': 'Ngày kết thúc đang trước ngày bắt đầu.', 'kq.qua': 'Những ngày này đã qua.',
  'kq.dang': 'Đang mặc, {ngay}, {so} ngày.', 'kq.mai': 'Ngày mai mặc, {ngay}, {so} ngày.', 'kq.con': 'Còn {con} ngày nữa mặc, {ngay}, {so} ngày.', khoang: '{tu} đến hết {den}',
  trung: 'Trùng {ds}.', trungUu: 'Những ngày trùng, App mặc áo này.', trungNgan: 'Những ngày trùng, App mặc áo của quán trước, rồi tới áo ít ngày hơn.', uuTien: 'Ưu tiên áo này', boUu: 'Để App tự chọn',
  loiChuc: 'Lời chúc', tenDip: 'Tên dịp', tenGoi: 'Ví dụ: Sinh nhật quán', chucMo: 'Trên màn mở', chucGoi: 'Ví dụ: Mừng sinh nhật quán', nhoNha: 'Dòng nhỏ ở Trang chủ', chaoNha: 'Dòng dưới lời chào ở Trang chủ',
  kieuChuc: 'Kiểu chữ', 'br.': 'Chữ thường', 'br.do': 'Băng rôn đỏ', 'br.vang': 'Băng rôn vàng', giuCho: 'Giữ nguyên {ds}, App tự điền.', chuSai: 'Chưa lưu: lời này quá dài hoặc thiếu {ds}.', bangRonDai: 'Lời chúc dài quá {so} chữ nên App hiện chữ thường, không có băng rôn.', chuDai: 'Chưa lưu: lời này dài quá {so} chữ.',
  mauAo: 'Màu áo', 'mau.do': 'Đỏ son', 'mau.hong': 'Hồng sen', 'mau.xanh': 'Xanh lá', 'mau.lam': 'Xanh đêm', 'mau.cam': 'Cam thu', 'mau.tim': 'Tím', 'mau.dong': 'Đồng',
  chuyenDong: 'Chuyển động', cdGhi: 'App lấy hình nhỏ của áo để bay. Hình góc tự đung đưa, hình ở nút tự lắc nhẹ. Chạm từng kiểu rồi nhìn khung xem trước.',
  'cd.roi': 'Rơi nhẹ|hoa, lá, cánh đào', 'cd.bay': 'Bay lên|bóng, tim', 'cd.luon': 'Lượn|bướm, hoa', 'cd.luot': 'Lướt ngang|chim, cá', 'cd.lap': 'Lấp lánh|sao, lá vàng', 'cd.tuyet': 'Tuyết rơi|Noel', 'cd.khoi': 'Khói trà|ấm áp', 'cd.dung': 'Đứng yên|',
  cacHinh: 'Các hình của áo này', chuaCo: 'chưa có', anhThuong: 'ảnh ngày thường', doiHinh: 'Đổi hình, xem kích thước', moLenh: 'Mở câu lệnh tổng hợp',
  viecKhac: 'Việc khác', macNgay: 'Mặc ngay áo này', nhanBan: 'Nhân bản', banSao: '{ten} (bản sao)', xoaAo: 'Xoá áo', xoaHoi: 'Xoá áo {ten}?', xoaMauHoi: 'Xoá mẫu {ten}?', xoaPhu: 'Khách chỉ mất áo này sau khi chị đăng.', giuLai: 'Giữ lại', xoa: 'Xoá', thoi: 'Thôi',

  'h.anhMo': 'Màn mở điện thoại', 'h.anhNgang': 'Màn mở máy tính', 'h.to': 'Tờ 4 hình nhỏ', 'h.anhLon': 'Banner Trang chủ', 'h.anhKhach': 'Màn khách ở quầy', 'h.anhGoc': 'Góc trên bên phải', 'h.anhThe': 'Thẻ hội viên', 'h.anhNha': 'Nút Trang chủ', 'h.anhKhac': 'Các nút khác, hình bay',
  'co.anhMo': '1080 × 1920|dọc 9:16', 'co.anhNgang': '1500 × 1000|ngang 3:2', 'co.to': '1500 × 1500|vuông 1:1', 'co.anhLon': '1200 × 650', 'co.anhKhach': '1280 × 800', 'co.anhGoc': '600 × 600', 'co.anhThe': '400 × 400', 'co.anhNha': '300 × 300', 'co.anhKhac': '300 × 300',
  'yc.anhMo': 'Nửa trên để trống cho logo và lời chúc|Hình chính ở nửa dưới, tránh sát hai mép', 'yc.anhNgang': 'Nửa trái để trống|Hình chính ở nửa phải', 'yc.to': 'Bốn hình rời, mỗi hình một góc|Nền xanh dương trơn để App tách nền',
  anhSo: 'Ảnh {so}. {ten}', trong: 'Để trống', trongNgan: 'Trống', tuCat2: 'App tự cắt ra hai hình này', tuCat4: 'App tự cắt ra bốn hình này', doiAnh: 'Đổi ảnh', taiAnh: 'Tải ảnh lên', doi: 'Đổi', dangXuLy: 'Đang cắt ảnh…', chepMot: 'Chép câu lệnh', daChep: 'Đã chép', chuaChep: 'Chưa chép được',
  'anh.dat': 'Đạt. {w} × {h}', 'anh.du4': 'Đạt, đã cắt đủ 4 hình.', 'anh.thieu4': 'Mới thấy {so} hình, cần đủ 4 hình, mỗi hình một góc.', 'anh.mo': 'Không mở được ảnh này. Chị thử ảnh JPG hoặc PNG.', 'anh.trong': 'Không thấy hình trong ảnh này.',
  'anh.tiLe': 'Ảnh {w} × {h} chưa đúng tỉ lệ, App đã cắt bớt.', 'anh.nho': 'Ảnh {w} × {h} hơi nhỏ, lên App có thể bị mờ.', 'anh.roi': 'Chỗ để logo hơi rối, chữ có thể khó đọc.',
  hinhODau: 'Tám hình nằm ở đâu', xemTheo: 'Xem theo áo', oDauPhu: 'Muốn đổi hình nào: Lịch áo, chạm tên áo, mục Các hình của áo này.', ve3: 'Chỉ cần vẽ 3 ảnh',
  lenhTieu: 'Câu lệnh tổng hợp cho áo mới', lenhVe: 'Câu lệnh vẽ', canh: 'Cảnh muốn có', canhGoi: 'Bỏ trống thì máy tự chọn', mauChinh: 'Màu chính', mauGoi: 'Ví dụ: hồng phấn, kem, vàng kim', nenToi: 'Nền tối, chữ vàng', chepBo: 'Chép câu lệnh cả bộ', dipTrong: '(tên dịp)',
  'cach.1': 'Dán câu lệnh vào Gemini hoặc ChatGPT. Máy vẽ ảnh 1 trước.', 'cach.2': 'Chưa ưng thì nói chỗ cần sửa. Ưng rồi thì gõ “tiếp” để máy vẽ ảnh 2, rồi ảnh 3.', 'cach.3': 'Lưu cả ba ảnh về máy.', 'cach.4': 'Tải ba ảnh lên ở phần dưới. App tự cắt, tách nền và báo ảnh nào chưa đạt.', 'cach.4moi': 'Bấm Làm áo mới ở dưới. App tự cắt, tách nền và báo ảnh nào chưa đạt.',
  chiLam: 'Chị làm', appLam: 'App tự làm', chiLamDs: 'Đặt tên dịp, ngày mặc và lời chúc|Tải 3 ảnh lên|Xem lại rồi bấm Đăng cho khách',
  appLamDs: 'Cắt 3 ảnh thành 8 hình, tách nền, nén nhẹ|Đặt từng hình vào đúng chỗ, kể cả banner Trang chủ|Đặt logo, chọn màu chữ sáng hay tối theo ảnh|Cho hình chuyển động|Mặc áo đúng ngày, hết ngày tự về áo thường',
  aoMoi: 'Áo mới', boLam: 'Bỏ áo đang làm', boLamHoi: 'Bỏ hẳn, không giữ lại?', 'buoc.0': '1. Tên và ngày', 'buoc.1': '2. Hình', 'buoc.2': '3. Xem lại', tai3: 'Tải ba ảnh lên', luuPhu: 'Lưu xong vẫn chưa lên App. Chị bấm Đăng cho khách thì khách mới thấy.', quayLai: 'Quay lại', tiep: 'Tiếp', luuVao: 'Lưu vào lịch áo', daLuuVao: 'Đã lưu vào lịch áo', moiTiep: 'Làm tiếp: {ten}', saiLuat: 'Chưa lưu được: đã có một áo giống hệt.',

  chuaDang: '{so} thay đổi chưa đăng', dangLuu: 'Đang lưu nháp…', luuHong: 'Chưa lưu được: {ly}', thuLai: 'Thử lại', daHen: '{so} thay đổi chưa đăng, {hen} đã hẹn {luc}', luuTrung: 'Máy khác vừa sửa cùng chỗ này. Em đã tải bản mới nhất, chị xem rồi sửa lại.', boHen: 'Phần đã hẹn giờ vẫn lên App đúng giờ. Muốn thôi thì huỷ lịch hẹn ở trên trước.', xemDang: 'Đăng cho khách', boHet: 'Bỏ',
  dangHoi: 'Đăng cho khách?', khachThay: 'Khách sẽ thấy:', dangNut: 'Đăng', deSau: 'Để sau', boHoi: 'Bỏ mọi thay đổi về áo chưa đăng?', boNut: 'Bỏ hết', phanKhac: 'Đăng cùng lúc các thay đổi khác của App:', khongQuyen: 'Tài khoản này chưa được đăng nội dung cho khách.',
  'mt.bat': '{ten}: bật', 'mt.tat': '{ten}: tắt', 'mt.dat': '{ten}: {y}', 'mt.goc': 'về như ban đầu', 'mt.uu': 'ưu tiên khi trùng ngày', 'mt.hinh': 'mẫu hình {so}', 'mt.mau': '{ten}: các mẫu hình thêm', 'mt.chuc': '{ten}: lời chúc “{v}”', 'mt.nho': '{ten}: dòng ở Trang chủ “{v}”', 'mt.anh': '{ten}: đổi {hinh}',
  'mt.ngay': 'Mặc ngay áo {ten}', 'mt.lich': 'Về mặc theo lịch', 'mt.them': '{ten}: áo mới, {ngay}', 'mt.xoa': '{ten}: xoá', 'mt.sua': '{ten}: sửa {y}', 'mt.moc': 'mặc {tu} → {den}', 'mt.cd': 'chuyển động {ten}', 'mt.som': 'mặc sớm {so} ngày', 'mt.mauAo': 'màu {ten}',
  'mt.y.ngay': 'ngày', 'mt.y.hinh': 'hình', 'mt.y.chu': 'lời chúc', 'mt.y.bat': 'bật tắt', 'mt.y.ten': 'tên', 'mt.y.khac': 'màu, chuyển động',
  'dip.duongLich': 'Tết Dương lịch', 'dip.tet': 'Tết Nguyên đán', khongTen: 'Áo chưa đặt tên',
};
/** Chữ theo khoá, điền {…}. Khoá lạ → báo lỗi ngay (bài thử quét mọi khoá đang dùng). */
export function qa(khoa, bien) {
  if (!(khoa in CHU)) throw new Error(`aoApp: thiếu chữ "${khoa}"`);
  return CHU[khoa].replace(/\{(\w+)\}/g, (x, t) => (bien && bien[t] != null ? String(bien[t]) : x));
}
/** Chữ nhiều phần ngăn bằng "|". */
export const qaDs = (khoa) => qa(khoa).split('|').filter(Boolean);
export const TAT_CA_CHU = CHU;
export const tenAo = (ao) => (ao.kieu === 'duongLich' || ao.kieu === 'tet' ? qa(`dip.${ao.ma}`) : ao.ten || qa('khongTen'));
