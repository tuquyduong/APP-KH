#!/usr/bin/env node
// THỬ KH-UUDAI-GON — tab Ưu đãi kiểu Highlands + Tài khoản + Trang chủ bỏ trùng (chủ quán 12.12: 08:41 → 09:36–09:45 → 11:21 → 11:41 → 12:16 → 12:39 → 14:11 BẢN CHỐT → 14:33 / 14:51 lớp ảnh khối Giờ vàng).
// Phần 1 đọc nguồn + danh mục /admin (không trình duyệt) · Phần 2 App thật trong Chromium + POS giả (viec/KH-THU-TONG-1/pos_gia.js) — KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA.
// Chạy: node cong_cu/thu_KHUUDAIGON.js → "n đạt · m hỏng". LUU_ANH_DIR=<thư mục> → lưu ảnh.
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const J = (x) => JSON.stringify(x);
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const thu = (f) => { try { return f(); } catch (e) { return `LỖI ${e && e.message}`; } };
const than = (nguon, ten) => { const i = nguon.indexOf(`function ${ten}(`); if (i < 0) return ''; const j = nguon.indexOf('\nfunction ', i + 10), x = nguon.indexOf('\nexport ', i + 10); return nguon.slice(i, Math.min(...[j, x].filter((n) => n > 0), nguon.length)); };
let PG = null;
try { PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js')); } catch { /* thiếu POS giả */ }

(async () => {
  console.log('Phần 1 — đọc nguồn, danh mục /admin');
  const ud = boCT(docTho('src/pages/UuDai.jsx')), tk = boCT(docTho('src/pages/TaiKhoan.jsx')), lon = boCT(docTho('src/components/TheHangLon.jsx'));
  const app = boCT(docTho('src/App.jsx')), tc = boCT(docTho('src/pages/TrangChu.jsx')), gv = boCT(docTho('src/components/OGioVang.jsx')), bang = boCT(docTho('src/components/BangLoaiThe.jsx'));
  const css = docTho('src/giaoDien/uu_dai_gon.css'), rong = docTho('src/giaoDien/man_rong.css').replace(/\s+/g, ' ');

  // A — Tài khoản: thẻ tên gọn TRƯỚC, thẻ hạng lớn SAU (11:21) + "Xem đặc quyền ›" (12:16)
  k('A1 thẻ hạng lớn ở MỘT chỗ dùng chung: src/components/TheHangLon.jsx xuất TheHang + TheHangToi (trạng thái từ trangThaiTheUuDai, nút → moHang)',
    /export function TheHang\(/.test(lon) && /export function TheHangToi\(/.test(lon) && /trangThaiTheUuDai\(ds, /.test(lon) && /moHang\(h\.id\)/.test(lon));
  k('A1 Tài khoản: thẻ tên GỌN một hàng (avatar · tên · SĐT che · Sửa ›, không 3 ô nhanh) TRƯỚC, thẻ hạng lớn ngay SAU (cột trái màn rộng); App truyền moHang',
    /<div className="tk-cot-trai">\s*<div className="acc-card tk-ten" \{\.\.\.bam\(moHoSo\)\}>[\s\S]*?<small>\{cheSdt\(khach\.sdt\)\}<\/small><\/div>\s*<Chu k="tk\.sua" className="acc-edit" \/>\s*<\/div>\s*<\/div>\s*<TheHangToi moHang=\{moHang\} \/>/.test(tk) && !/acc-q/.test(tk) && /<TaiKhoan moHang=\{moHang\}/.test(app));
  k('A1 Tài khoản giữ lối tới ví / điểm / voucher: dòng "Điểm, ví và voucher" (tk.uuDai) đầu nhóm Của tôi → Ưu đãi, chữ phụ = số POS; chưa có số → tk.uuDai.phu',
    /<div className="menu-item acc-it" \{\.\.\.bam\(moUuDai\)\}>[\s\S]*?<Chu k="tk\.uuDai" \/>\{soTk\.length \? <small \{\.\.\.ndDau\('tk\.khach'\)\}>\{soTk\.join\(' · '\)\}<\/small> : <Chu k="tk\.uuDai\.phu" as="small" \/>\}/.test(tk));
  k('A3 "Xem đặc quyền ›" (12:16): DacQuyen đọc quyen_loi[] của GET /hang qua MỘT hàm quyenLoiHang (giaHang.js); hạng không quyền lợi → không nút; dùng ở thẻ lớn Tài khoản + bảng loại thẻ',
    /export function DacQuyen\(/.test(lon) && /const ds = quyenLoiHang\(h\);/.test(lon) && /if \(!ds\.length\) return null;/.test(lon) && /<DacQuyen h=\{/.test(lon) && /<DacQuyen h=\{h\} k=\{\['ud\.bang\.dq', 'ud\.bang\.dqGap'\]\}/.test(bang)
    && /export const quyenLoiHang = /.test(docTho('src/giaHang.js')));

  // B — đầu Ưu đãi: thẻ hội viên thật + 3 thanh dẹt (12:16, 12:39, 14:11)
  const dai = than(ud, 'DaiHang'), thanh = than(ud, 'Thanh');
  k('B1 đầu Ưu đãi MỘT dòng .ud-dai: trái thẻ hội viên dùng chung (TheHoiVienChung — ảnh thẻ POS + khung −%), phải cột 3 thanh .ud-thanh-cot; công tắc hien.ud.dai',
    /className="ud-dai"/.test(dai) && /<TheHoiVienChung hang=\{\{ id: hang\.id, ten: hang\.ten, phan_tram: pt \}\} \/>/.test(dai) && /className="ud-thanh-cot"/.test(dai) && /if \(!ndHien\('hien\.ud\.dai'\)\) return null;/.test(dai));
  k('B1 hạng quá hạn → như chưa có hạng (CÙNG trangThaiTheUuDai của thẻ lớn); chưa hạng → thẻ "Thẻ hội viên" không số; % POS của /toi, thiếu thì của hạng trong /hang',
    /const tt = hangKhach \? trangThaiTheUuDai\(hangCoGiam\(dsHang\), hangKhach, bayGio\(\)\) : null;/.test(dai) && /const hang = tt && tt\.kieu !== 'chua' \? hangKhach : null;/.test(dai)
    && /className="points-card pc-mini ud-the-chua"/.test(dai) && /coSo\(hang\.phan_tram\) \? hang\.phan_tram : \(hangCoGiam\(dsHang\)\.find\(\(x\) => x\.id === hang\.id\) \|\| \{\}\)\.phan_tram/.test(dai));
  k('B1 ba thanh theo thứ tự Điểm tích lũy · Voucher trong ví · Số dư ví; số chưa về → ẩn thanh (không số bịa); voucher = số mã còn dùng',
    /\{diem\.dl && <Thanh lop="o-diem"[\s\S]*?\{soVc !== null && <Thanh lop="o-vc"[\s\S]*?\{vi && <Thanh lop="o-vi"/.test(dai) && /voucher\.dl \? voucher\.dl\.ma_khach_moi\.length \+ voucher\.dl\.data\.length : null/.test(dai));
  k('B2 CẢ THANH là vùng chạm (12:39): onClick ở khung thanh + nút chữ bên trong + "›"; Điểm → Đổi quà khi bật hien.dq, tắt → cuộn tới Lịch sử điểm; Voucher → cuộn tới Ví voucher',
    /<div className=\{`ud-thanh \$\{lop\}`\} onClick=\{mo \|\| undefined\}>/.test(thanh) && /<button type="button" className="ud-thanh-nut"/.test(thanh) && /ud-thanh-chev/.test(thanh)
    && /mo=\{coDoi \? moDoiQua : moLichSu\}/.test(dai) && /moKho=\{cuonToi\(VE_VOUCHER\)\} moLichSu=\{cuonToi\(VE_LICH_SU\)\}/.test(ud));
  k('B2 nút QR là anh em đè góc thẻ (không lồng nút trong phần tử role=button); chạm thẻ → Tài khoản (chonTab)', /<div className="ud-qr"><NutQR moQR=\{moQR\} \/><\/div>/.test(dai) && /bam\(moTaiKhoan\)/.test(dai) && /moTaiKhoan=\{\(\) => chonTab\('taikhoan'\)\}/.test(app));
  k('B4 nút nạp "+" (14:11): KHÔNG ký tự phông — nút rỗng, dấu cộng là hai vạch CSS ::before / ::after căn giữa tuyệt đối (translate(-50%,-50%), vạch dọc = xoay 90°); chữ đọc vt.ud.nap; mục ud.dai.nap bỏ',
    /<button type="button" className="ud-nap" aria-label=\{nd\('vt\.ud\.nap'\)\} onClick=\{\(e\) => \{ e\.stopPropagation\(\); moNap\(\); \}\} \{\.\.\.ndDau\('vt\.ud\.nap'\)\} \/>/.test(dai)
    && /#rewards \.ud-nap::before, #rewards \.ud-nap::after\{ content:''; position:absolute; left:50%; top:50%;[^}]*transform:translate\(-50%,-50%\); \}/.test(css) && /#rewards \.ud-nap::after\{ transform:translate\(-50%,-50%\) rotate\(90deg\); \}/.test(css)
    && /#rewards \.ud-nap\{ position:relative;[^}]*font-size:0;/.test(css) && !/ud\.dai\.nap/.test(ud + docTho('src/noiDung/nd/taiKhoan.js')));

  // B3 — ảnh thẻ POS vuông có nền kem (14:11): thẻ Vàng thật có MÉP SÁNG (ánh kim, chênh ~60–150 so với nền) — tìm khung phải lấy đúng mép ngoài, không cắt mép thẻ
  const KT = await nap('src/khungThe.js');
  const anhThe = (mep) => { const W = 420, d = new Uint8ClampedArray(W * W * 4), KEM = [247, 241, 229];
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, trong = x >= 14 && x <= 405 && y >= 92 && y <= 339, sang = trong && (x < 14 + mep || y < 92 + mep); const c = !trong ? KEM : sang ? [222, 214, 170] : [200, 150, 70]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }
    return d; };
  k('B3 timKhungThe: thẻ có dải mép sáng 12 px ở mép trái + trên (chênh ~110 < ngưỡng 150) → vẫn lấy mép NGOÀI (14, 92, 392 × 248) — App không cắt mất mép thẻ; mép rõ như cũ',
    J(thu(() => KT.timKhungThe(anhThe(12), 420, 420))) === J({ x0: 14, y0: 92, w: 392, h: 248 }) && J(thu(() => KT.timKhungThe(anhThe(0), 420, 420))) === J({ x0: 14, y0: 92, w: 392, h: 248 }), J([thu(() => KT.timKhungThe(anhThe(12), 420, 420)), KT.loiNap]));

  // C — Giờ vàng + hàng tab (12:39, 14:11)
  const anhGv = than(ud, 'AnhMinhHoaGv'), khoi = than(ud, 'KhoiUuDaiMoi'), tabGv = than(ud, 'NoiDungTabGv'), sap = than(ud, 'MonGvSap');
  k('C1 LUÔN 2 tab (14:11): TAB_UU_DAI = Ưu đãi nhiều nhất · Giờ vàng, chỉ /admin (hien.ud.tab.<ma>) mới ẩn được — không ẩn tab vì trống; còn một tab → tên tab thành tiêu đề',
    /const TAB_UU_DAI = \[\{ ma: 'nhieu', khoa: 'ud\.tab\.nhieu', bat: 'hien\.ud\.tab\.nhieu' \}, \{ ma: 'gv', khoa: 'ud\.tab\.gv', bat: 'hien\.ud\.tab\.gv' \}\];/.test(ud) && /const tab = TAB_UU_DAI\.filter\(\(x\) => ndHien\(x\.bat\)\);/.test(khoi)
    && !/\.length > 0 && ndHien/.test(khoi) && /<Chu k=\{tab\[0\]\.khoa\} as="h2" \/>/.test(khoi));
  k('C1 tab Ưu đãi nhiều nhất = uuDaiNhieuNhat (KH-DOT-CO — App không tự tính giá) vẽ bằng MonO; không món → câu nhẹ ud.tab.nhieu.trong',
    /uuDaiNhieuNhat\(menu, menu\.length, hangToi\)/.test(khoi) && /<MonO key=\{m\.ma\} mon=\{m\} chon=\{chonMon\} \/>/.test(khoi) && /<Chu k="ud\.tab\.nhieu\.trong"/.test(khoi));
  k('C2 tab Giờ vàng: đang chạy (dungCoGioVang) → MonO bấm được như bản 5; chưa tới / chờ POS (pha truoc | cho) → MonGvSap mờ; đã qua (pha sau) → ud.tab.gv.het; không bật → ud.tab.gv.khong',
    /if \(coGv\) return <div className="grid2 ud-luoi">\{mon\.map\(\(m\) => <MonO key=\{m\.ma\} mon=\{m\} chon=\{chonMon\} \/>\)\}<\/div>;/.test(tabGv)
    && /if \(tt && \(tt\.pha === 'truoc' \|\| tt\.pha === 'cho'\) && mon\.length\) return <div className="grid2 ud-luoi ud-luoi-sap">\{mon\.map\(\(m\) => <MonGvSap /.test(tabGv)
    && /<Chu k=\{tt && tt\.pha === 'sau' \? 'ud\.tab\.gv\.het' : 'ud\.tab\.gv\.khong'\}/.test(tabGv));
  k('C2 món chưa tới giờ KHÔNG bấm được: không onClick / chon / tabIndex, aria-disabled; CSS pointer-events:none + mờ; nhãn "Mở lúc {batDau}" (giờ POS qua gioPhut của trangThaiGioVang)',
    /className="prod-card ud-gv-sap" role="button" aria-disabled="true"/.test(sap) && !/onClick|chon|tabIndex|onKeyDown/.test(sap) && /nd\('ud\.gv\.moLuc', \{ batDau: tt\.batDau \}\)/.test(sap)
    && /#rewards \.ud-gv-sap\{ opacity:\.55; pointer-events:none;/.test(css) && /batDau: gioPhut\(gv\.bat_dau\)/.test(docTho('src/gioVang.js')));
  k('C2 giá chỉ từ hàm có sẵn: POS chỉ gửi uu_dai khi Giờ vàng ĐANG chạy (hợp đồng v54) → món chưa tới giờ chỉ "−X% lúc HH:MM", không số tiền, không công thức (không gia / gia_hang / phép nhân %)',
    /nd\('ud\.gv\.ptLuc', \{ phanTram: tt\.phanTram, batDau: tt\.batDau \}\)/.test(sap) && !/dinhDangGia|gia_hang|\.gia\b|phan_tram \*|\* \(1 -|\/ 100/.test(sap + tabGv + khoi));
  const ML = await nap('src/menuLoc.js'), cds = boCT(docTho('src/components/CheDoSua.jsx'));
  k('C3 ảnh khối Giờ vàng (14:11 + 14:51): ảnh /admin (ud.gv.anh, theo thứ tự, tối đa 3) THẮNG; trống → anhMinhHoaGv (ảnh món THẬT nhóm trà / topping / tàu phớ, món Giờ vàng trước); ảnh lỗi tự ẩn (AnhPos); không tranh biểu tượng; không ảnh → không lớp',
    /const tuChon = ndDs\('ud\.gv\.anh'\)\.map\(\(x\) => x && x\.anh\)\.filter\(Boolean\)\.slice\(0, SO_ANH_GV\);/.test(anhGv) && /const tuLay = tuChon\.length \? \[\] : anhMinhHoaGv\(menu, maGv, GOC_POS, SO_ANH_GV\);/.test(anhGv)
    && /<AnhPos key=\{m\.ma\} duong=\{m\.anh\} lop="gv-mh-anh" \/>/.test(anhGv) && !/AnhMon|bieuTuong|<En |duongAnhMon/.test(anhGv) && /if \(!tuChon\.length && !tuLay\.length\) return null;/.test(anhGv)
    && /export const NHOM_MINH_HOA_GV = \{ ma: \['tea', 'topping'\], ten: \['tau hu', 'tau pho'\] \};/.test(docTho('src/menuLoc.js')));
  const MENU_THU = [
    { ma: 'CF', nhom: 'ca-phe', nhom_ten: 'Cà phê', anh: '/a/cf' }, { ma: 'T1', nhom: 'tea', nhom_ten: 'Trà', anh: '/a/t1' }, { ma: 'BM', nhom: 'banh-my', nhom_ten: 'Bánh mỳ', anh: '/a/bm' },
    { ma: 'CH', nhom: 'mon-nong', nhom_ten: 'Canh hầm', anh: '/a/ch' }, { ma: 'NE', nhom: 'juice', nhom_ten: 'Nước ép', anh: '/a/ne' }, { ma: 'AV', nhom: 'an-vat', nhom_ten: 'Ăn vặt', anh: '/a/av' },
    { ma: 'T2', nhom: 'tea', nhom_ten: 'Trà', anh: null }, { ma: 'TP', nhom: 'n7', nhom_ten: 'TÀU PHỚ nóng', anh: '/a/tp' }, { ma: 'TH', nhom: 'n8', nhom_ten: 'Tàu Hũ', anh: '/a/th' },
    { ma: 'TO', nhom: 'Topping', nhom_ten: 'Thêm', anh: '/a/to' }, { ma: 'T3', nhom: 'tea', nhom_ten: 'Trà', anh: '//x/t3' }];
  const chon = (gv, so = 9) => thu(() => ML.anhMinhHoaGv(MENU_THU, new Set(gv), 'https://pos', so).map((x) => x.ma).join(','));
  k('C3 (14:51) chỉ món nhóm trà (mã tea) / topping / tên nhóm chứa "tàu hũ" | "tàu phớ" (không dấu, không hoa thường), có ảnh thật đúng dạng; KHÔNG cà phê, bánh mỳ, canh hầm, nước ép, ăn vặt',
    chon([]) === 'T1,TP,TH,TO' && thu(() => ML.anhMinhHoaGv(MENU_THU, new Set(), 'https://pos/', 1)[0].anh) === 'https://pos/a/t1', chon([]));
  k('C3 (14:51) món Giờ vàng trong các nhóm đó đứng trước (giữ thứ tự menu); Giờ vàng ngoài nhóm (cà phê) không kéo vào; tối đa 3; menu lạ không vỡ',
    chon(['TH', 'CF'], 3) === 'TH,T1,TP' && chon(['TO', 'TP']) === 'TP,TO,T1,TH' && thu(() => ML.anhMinhHoaGv(null, null, '', 3).length) === 0, J([chon(['TH', 'CF'], 3), chon(['TO', 'TP'])]));
  k('C3 lớp ảnh có data-nd-nen + ndDau(ud.gv.anh): Chế độ sửa xét lớp nền theo khối chứa (lớp không nhận chạm vẫn có bút ✎)',
    /<div className="gv-mh" aria-hidden="true" data-nd-nen="" \{\.\.\.ndDau\('ud\.gv\.anh'\)\}>/.test(anhGv)
    && /const vung = el\.hasAttribute\('data-nd-nen'\) \? el\.parentElement : el;/.test(cds) && /if \(!h \|\| !\(vung === h \|\| vung\.contains\(h\) \|\| h\.closest\('\.cms-lop'\)\)\) return;/.test(cds));
  k('C3 CSS (14:51): lớp phủ cả khối, mặt nạ ngang 35% → 60%, mờ .6–.7, nhoè ≤ 1px, không nhận chạm; cụm từ 40% bề ngang tới mép phải; ảnh tròn mép tan mềm (radial, cả -webkit-), món to 1,1–1,3 × cao (cqh) và chồng theo bề ngang (cqw), xoay nhẹ; không .pimg',
    !/pimg/.test(anhGv) && /#rewards \.rw-ban \.gv-mh\{ position:absolute; inset:0; z-index:1; pointer-events:none; opacity:\.6\d?; filter:blur\((0?\.\d+|1)px\);\s*-webkit-mask-image:linear-gradient\(90deg,transparent 35%,#000 60%\); mask-image:linear-gradient\(90deg,transparent 35%,#000 60%\); \}/.test(css)
    && /#rewards \.gv-mh-cum\{ position:absolute; top:0; bottom:0; left:40%; right:0; container-type:size; \}/.test(css)
    && /#rewards \.gv-mh-anh\{ position:absolute;[^}]*border-radius:50%; object-fit:cover;\s*-webkit-mask-image:radial-gradient\(circle,#000 \d+%,transparent \d+%\); mask-image:radial-gradient\(circle,#000 \d+%,transparent \d+%\); \}/.test(css)
    && /#rewards \.gv-mh-anh:nth-child\(1\)\{ height:1[12]\d%; height:max\(1[12]\d+cqh,\d+cqw\);[^}]*rotate\(-?\d+deg\)/.test(css)
    && [2, 3].every((n) => new RegExp(`#rewards \\.gv-mh-anh:nth-child\\(${n}\\)\\{ height:\\d+%; height:max\\(\\d+cqh,\\d+cqw\\);[^}]*rotate\\(-?\\d+deg\\)`).test(css)));
  k('C4 thứ tự Ưu đãi: thanh trên → .ud-tren (khu trên cùng | thẻ mời, khối Giờ vàng hồng) → hàng tab + lưới → .ud-hai-cot (chương trình, mã săn sale, nhập mã | ví voucher + lịch sử / bảng loại thẻ)',
    /<div className="ud-tren">\s*\{dangNhap\s*\? <DaiHang [\s\S]*?: <div className="top-row mot"><TheMoi [\s\S]*?<BannerGioVang mo=\{moGioVang\} menu=\{menu\} \/>\s*<\/div>\s*<KhoiUuDaiMoi menu=\{menu\} chonMon=\{chonMon\} \/>\s*<div className="ud-hai-cot">\s*<div className="ud-cot">\s*<KhoiChuongTrinh [^\n]*\/>\s*\{ndHien\('hien\.uudai\.sanSale'\) && <KhoiSanSale [^\n]*\/>\}\s*\{dangNhap && <UuDaiNhapMa [^\n]*\/>\}\s*<\/div>\s*<div className="ud-cot">\{dangNhap \? <UuDaiVoucherDiem dungVoucher=\{dungVoucher\} \/> : <BangLoaiThe moHang=\{moHang\} \/>\}<\/div>/.test(ud)
    && /<UuDai dangNhap=\{dangNhap\} menu=\{menu\.dl \? menu\.dl\.data : \[\]\} chonMon=\{chonMon\}/.test(app));
  k('C5 màn rộng (12:39): khung 1100 px; hàng trên 4fr / 6fr cùng cao; lưới 4 cột; khối dưới hai cột cân; Tài khoản hai cột (440 px + phần còn lại); máy tính bảng lưới 3 cột',
    /#rewards > \.trong-man, #account > \.trong-man\{ max-width:1100px; \}/.test(rong) && /#rewards \.ud-tren\{ display:grid; grid-template-columns:minmax\(0,4fr\) minmax\(0,6fr\); gap:20px; align-items:stretch;/.test(rong)
    && /#rewards \.ud-luoi\{ grid-template-columns:repeat\(4,1fr\);/.test(rong) && /#rewards \.ud-hai-cot\{ display:flex;/.test(rong) && /#account \.tk-hai-cot\{ display:grid; grid-template-columns:minmax\(0,440px\) minmax\(0,1fr\);/.test(rong)
    && /#rewards \.ud-luoi\{ grid-template-columns:repeat\(3,1fr\); \}/.test(css));

  // D — Trang chủ (11:41: chỉ 2 tab) + Giờ vàng tới / hết giờ
  k('D1 Trang chủ CHỈ 2 tab Bán chạy nhất (đứng đầu) · Món mới (11:41), mỗi tab công tắc /admin hien.home.tab.<ban|moi>; tab không món tự ẩn; không còn tab Ưu đãi nhiều nhất / Hot / Đặc biệt',
    /const seg = \[\['ban', 'home\.seg\.ban', noiBat\.ban\], \['moi', 'home\.seg\.moi', noiBat\.moi\]\]\.filter\(\(x\) => x\[2\]\.length > 0 && ndHien\(`hien\.home\.tab\.\$\{x\[0\]\}`\)\);/.test(tc) && !/'home\.seg\.(uu|hot|db)'|dungUuDai/.test(tc));
  k('D2 chỉ còn MỘT nhóm → tiêu đề khối .sec-head (chữ + data-nd của nhóm đó), không nút tab đơn độc',
    /\{seg\.length === 1 \? <div className="sec-head"><h2 \{\.\.\.ndDau\(seg\[0\]\[1\]\)\}>\{nd\(seg\[0\]\[1\]\)\}<\/h2><\/div> : \(/.test(tc));
  k('D3 ô Giờ vàng Trang chủ chỉ khi Giờ vàng ĐANG chạy và có món (dungCoGioVang); còn một ô → .hb-tiles.mot',
    /export function dungCoGioVang\(\)/.test(gv) && /return !!tt && tt\.pha === 'dang' && !\(coMenu && maGv\.size === 0\);/.test(gv) && /const coGv = dungCoGioVang\(\);/.test(tc)
    && /\{hienGv && <OGioVang mo=\{moGioVang\} \/>\}/.test(tc) && /\.hb-tiles\.mot\{ grid-template-columns:1fr; \}/.test(docTho('src/giaoDien/giaoDien.css')));
  const ht = boCT(docTho('src/heThong.js')), dem = boCT(docTho('src/components/GvDem.jsx')), dm = boCT(docTho('src/dungMenu.js'));
  k('D5 tới giờ mà POS chưa báo (pha cho) → hỏi lại /gio-vang ở MỘT chỗ dungHoiKhiToiGio (heThong.js) — dùng ở GvDem, ô Trang chủ (dungCoGioVang) và khối tab Ưu đãi (tab Giờ vàng đổi ngay khi POS báo)',
    /export function dungHoiKhiToiGio\(\)/.test(ht) && /useEffect\(\(\) => \{ if \(pha === 'cho'\) napGioVang\(\); \}, \[pha, nhip\]\);/.test(ht) && /dungHoiKhiToiGio\(\);/.test(dem) && !/napGioVang/.test(dem) && /dungHoiKhiToiGio\(\);/.test(gv) && /dungHoiKhiToiGio\(\);/.test(khoi));
  k('D6 làm mới menu ngầm cả ở Ưu đãi và Trang chủ (Giờ vàng hết → giá ưu đãi của thẻ món theo POS trong chu kỳ làm mới)', /const TRANG_LAM_MOI = \['menu', 'mon', 'giohang', 'uudai', 'trangchu'\];/.test(dm));

  // E — danh mục /admin (CLAUDE.md §11)
  const IDX = await nap('src/noiDung/nd/index.js'), MN = await nap('src/noiDung/manNhom.js'), ND = await nap('src/noiDung/nd.js');
  const DM = Object.fromEntries((IDX.DANH_MUC || []).map((m) => [m.khoa, m]));
  const CHU_UD = ['ud.dai.kho', 'ud.moi.tieuDe', 'ud.tab.nhieu', 'ud.tab.gv', 'ud.tab.nhieu.trong', 'ud.tab.gv.het', 'ud.tab.gv.khong', 'ud.gv.moLuc', 'ud.gv.ptLuc',
    'ud.bang.tieuDe', 'ud.bang.the', 'ud.bang.giam', 'ud.bang.db', 'ud.bang.gia', 'ud.bang.khongThe', 'ud.bang.dq', 'ud.bang.dqGap', 'ud.the.dq', 'ud.the.dqGap'];
  const BAT = ['hien.ud.dai', 'hien.ud.moi', 'hien.ud.gv.anh', 'hien.ud.tab.nhieu', 'hien.ud.tab.gv', 'hien.ud.bang', 'hien.home.tab.ban', 'hien.home.tab.moi'];
  k('E1 chữ mới là mục SỬA ĐƯỢC (không khoá) nhóm "Ưu đãi": dải, tab, câu nhẹ, nhãn Giờ vàng chưa tới, bảng loại thẻ, đặc quyền', CHU_UD.every((x) => DM[x] && DM[x].man === 'Ưu đãi' && !DM[x].khoaBoi), CHU_UD.filter((x) => !DM[x] || DM[x].man !== 'Ưu đãi' || DM[x].khoaBoi).join(', '));
  k('E1 Tài khoản: tk.uuDai, tk.uuDai.phu (sửa được); ảnh khối Giờ vàng tải lên được ở /admin (ud.gv.anh: danh sách trường ảnh, mặc định trống; tên "Khối Giờ vàng · ảnh minh hoạ 1/2/3 … tự lấy món trà, topping, tàu phớ") + công tắc hien.ud.gv.anh',
    ['tk.uuDai', 'tk.uuDai.phu'].every((x) => DM[x] && DM[x].man === 'Tài khoản' && !DM[x].khoaBoi) && DM['ud.gv.anh'] && DM['ud.gv.anh'].loai === 'danhsach' && J(DM['ud.gv.anh'].truong) === J({ anh: 'anh' }) && J(DM['ud.gv.anh'].macDinh) === '[]'
    && /^Khối Giờ vàng · ảnh minh hoạ 1\/2\/3 .*tự lấy món trà, topping, tàu phớ/.test(DM['ud.gv.anh'].ten) && /^Khối Giờ vàng · /.test((DM['hien.ud.gv.anh'] || {}).ten) && DM['ud.gv.anh'].man === DM['hien.ud.gv.anh'].man);
  k('E1 mọi khối / tab mới có công tắc /admin (battat, mặc định bật)', BAT.every((x) => DM[x] && DM[x].loai === 'battat' && DM[x].macDinh === true), BAT.filter((x) => !DM[x]).join(', '));
  k('E1 kiemDanhMuc sạch; mục bỏ cùng chỗ dùng: home.deal.so, home.seg.hot, home.seg.db, tk.hang, ud.dai.nap', J(thu(() => ND.kiemDanhMuc(IDX.DANH_MUC))) === '[]' && ['home.deal.so', 'home.seg.hot', 'home.seg.db', 'tk.hang', 'ud.dai.nap'].every((x) => !DM[x]), J(thu(() => ND.kiemDanhMuc(IDX.DANH_MUC))).slice(0, 200));
  const nhomTk = thu(() => MN.nhomCuaTrang('taikhoan')), nhomUd = thu(() => MN.nhomCuaTrang('uudai'));
  k('E2 mục mới tới được ở /admin › Đi tới màn → Chữ của màn này: Ưu đãi có "Ưu đãi" + "Menu" (thẻ món của lưới) + "Hạng thành viên" (BangLoaiThe tier.cmp.*); Tài khoản có "Ưu đãi" + "Trang chủ" (thẻ hạng chưa có thẻ: home.logo / home.the.*) + "Thẻ hội viên (khối thẻ dùng chung)" (soát vòng 2)',
    Array.isArray(nhomUd) && nhomUd.includes('Ưu đãi') && nhomUd.includes('Menu') && nhomUd.includes('Hạng thành viên') && Array.isArray(nhomTk) && nhomTk.includes('Ưu đãi') && nhomTk.includes('Trang chủ') && nhomTk.includes('Thẻ hội viên (khối thẻ dùng chung)'), J([nhomUd, nhomTk]));
  const heThong = docTho('src/heThong.js'), hoiKhi = (heThong.split('export function dungHoiKhiToiGio')[1] || '').split('\nexport ')[0];
  k('G1 pha "trước Giờ vàng" (có thể hàng giờ) KHÔNG vẽ lại trang mỗi giây: dungHoiKhiToiGio chỉ tăng nhịp khi pha "cho" hoặc pha vừa đổi (soát vòng 2)',
    /pha === 'cho' \|\| \(n \? n\.pha : ''\) !== pha\) datNhip/.test(hoiKhi) && !/canDem[^;]*\n[^]*setInterval\(\(\) => \{ if \(!document\.hidden\) datNhip/.test(hoiKhi));
  k('G2 nút "Xem đặc quyền" tìm hạng trong MỌI hạng POS (dsHang), không chỉ hạng có giảm — hạng 0% có quyền lợi vẫn có nút (soát vòng 2)',
    /<DacQuyen h=\{dsHang\.find\(/.test(docTho('src/components/TheHangLon.jsx')));
  k('E2 Tìm chữ ở /admin tìm được "Mở lúc" (ud.gv.moLuc), "Hôm nay Giờ vàng đã kết thúc" (ud.tab.gv.het)',
    thu(() => MN.timChu(IDX.DANH_MUC, 'Mở lúc', (m) => m.macDinh).some((m) => m.khoa === 'ud.gv.moLuc') && MN.timChu(IDX.DANH_MUC, 'Giờ vàng đã kết thúc', (m) => m.macDinh).some((m) => m.khoa === 'ud.tab.gv.het')) === true);
  k('E3 mọi thứ mới khách thấy có data-nd: tab (ndDau(x.khoa)), câu nhẹ (<Chu>), nhãn món chưa tới giờ (ud.gv.moLuc / ud.gv.ptLuc), ảnh mờ (ud.gv.anh), thanh (ud.khach + <Chu k>)',
    /\{\.\.\.ndDau\(x\.khoa\)\}/.test(khoi) && /ndDau\('ud\.gv\.moLuc'\)/.test(sap) && /ndDau\('ud\.gv\.ptLuc'\)/.test(sap) && /ndDau\('ud\.gv\.anh'\)/.test(anhGv) && /<b className="n" \{\.\.\.ndDau\('ud\.khach'\)\}>\{so\}<\/b><Chu k=\{k\} className="l" \/>/.test(thanh));
  const anhMau = (f) => { try { return fs.statSync(path.join(GOC, 'viec/KH-THU-TONG-1/anh_mau', f)).size > 3000; } catch { return false; } };
  const MON_MAU = ['mon-tra-chen.jpg', 'mon-tra-am.jpg', 'mon-tra-khay.jpg', 'mon-tau-hu.jpg', 'mon-topping-tao-do.jpg'];
  k('F1 dữ liệu mẫu: ảnh thẻ theo thiết kế 08.12 (tao_anh_the.js: chữ hạng giữa thân thẻ, dòng MEMBER ngay dưới) + ảnh trà / tàu hũ / topping cắt từ banner (14:51; bỏ bánh mỳ / canh hầm) — ở viec/…/anh_mau/, KHÔNG ở public/',
    ['the-vang.jpg', 'the-kc.jpg', 'the-bac.jpg', ...MON_MAU].every(anhMau) && MON_MAU.every((f) => !fs.existsSync(path.join(GOC, 'public', f)) && !fs.existsSync(path.join(GOC, 'public/anh', f)))
    && !anhMau('mon-banh-my.jpg') && !anhMau('mon-canh-ham.jpg')
    && /\.thv\.vang \.thv-ten, \.thv\.kc \.thv-ten\{ margin-top:auto; \}/.test(docTho('viec/KH-THU-TONG-1/anh_mau/tao_anh_the.js')) && /margin-bottom:auto/.test(docTho('viec/KH-THU-TONG-1/anh_mau/tao_anh_the.js')));

  console.log('Phần 2 — App thật trong Chromium');
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else if (!PG) console.log('  BỎ QUA: không có POS giả');
  else {
    let pw = null;
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw).catch((e) => k('Phần 2 chạy không lỗi', false, e && e.stack));
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

// Dữ liệu như ảnh duyệt: khách Linh hạng Vàng −10% còn 2 ngày (ảnh thẻ POS vuông 420 có nền kem), 2 voucher, 4 món có ưu đãi (3 đợt + Cà phê Muối Giờ vàng), CT "Học sinh giỏi", 1 mã săn sale.
const CT_HSG = [{ ma: 'HSG', ten: 'Học sinh giỏi', mo_ta: 'Mang giấy khen: học sinh được miễn 1 đồ uống.', loai: 'hoc_sinh_gioi', dang_bat: true }];
const NHAN = {
  ban_chay: { ma: 'ban_chay', ten: 'Bán chạy', mau: '#8E1B4C', mau_chu: '#FFFFFF' }, hot: { ma: 'hot', ten: 'Hot', mau: '#C0392B', mau_chu: '#FFFFFF' },
  moi: { ma: 'moi', ten: 'Mới', mau: '#2F6B3A', mau_chu: '#FFFFFF' }, dac_biet: { ma: 'dac_biet', ten: 'Đặc biệt', mau: '#B8860B', mau_chu: '#FFFFFF' },
};
const NHAN_DU = { TPN: ['moi'], THH: ['moi'], TLB: ['ban_chay', 'hot'], CFM: ['ban_chay'], NEC: ['dac_biet'] };
const VC = (code, mo_ta, nguon) => ({ code, mo_ta, nguon, kieu: 'tien', min_order: 0, giam_ship: 0, ap_dung: 'tat_ca', chinh_chu: 1, status: 'available', discount_type: 'fixed', discount_value: 10000, expires_at: '2026-12-31T23:59:59' });
const GV_CHUA = { dang_chay: false, bat_dau: '2026-12-09T14:00:00', ket_thuc: '2026-12-09T16:00:00', phan_tram: 30, mon: ['CFM', 'TLB'] }; // BAY_GIO 10:30 → chưa tới (giờ đầy đủ như POS gửi)
const GV_HET = { dang_chay: false, bat_dau: '2026-12-09T08:00:00', ket_thuc: '2026-12-09T09:00:00', phan_tram: 30, mon: ['CFM'] }; // đã qua, hôm nay không lần kế
const VE_SUA = 've-thu-uudai'; // vé kho nội dung giả (Chế độ sửa /admin)
const KHUNG_THE = { x0: 14, y0: 92, w: 392, h: 248 }; // thẻ trong ảnh mẫu vuông 420 (anh_mau/the-vang.jpg)

async function trinhDuyet(pw) {
  const { taoPos, ganVao, URL0 } = PG;
  await PG.dungApp();
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  const luu = process.env.LUU_ANH_DIR;
  if (luu) fs.mkdirSync(luu, { recursive: true });
  const anh = async (t, ten) => { if (luu) await t.screenshot({ path: path.join(luu, ten), fullPage: true }); };
  const HANG_VANG = { id: 2, ten: 'Vàng', phan_tram: 10, phan_tram_nhom_dac_biet: 5, het_han: '2026-12-11T23:59:59' }; // BAY_GIO 09.12 → còn 2 ngày
  async function may(ten, { rong = 390, cao = 844, dpr = 1, dangNhap = true, dotCo = true, gv = 'CFM', sanSale = true, ct = CT_HSG, nhan = NHAN_DU, hang = HANG_VANG, gvTra = null, ban = null, dongHo = false, anhMon = null, anhThe = true, anhMau = false, sua = false } = {}, chay) {
    const pos = taoPos();
    Object.assign(pos.tinh, { dotCo, gv: dotCo ? gv : '', sanSale, anhV43: anhThe });
    pos.maSanSale = pos.maSanSale.slice(0, 1);
    pos.menu.data.forEach((m) => { m.nhan = (nhan[m.ma] || []).map((x) => NHAN[x]); if (anhMon && anhMon[m.ma]) m.anh = PG.ANH_POS(anhMon[m.ma]); });
    if (anhMau) PG.ganAnhMonMau(pos); // 14:51: trà (mã tea) / tàu hũ / topping có ảnh mẫu
    if (sua) pos.nd.ve.set(VE_SUA, 'linh');
    if (ban) { pos.nd.ban.push({ so_ban: 1, gia_tri: ban, ghi_chu: '', nguoi: 'linh', luc: '2026-12-11T09:00:00' }); pos.nd.dangChay = 1; }
    const kh = pos.khach.get('0909123456');
    kh.qua_chao_mung = null;
    kh.hang = hang;
    kh.vc = [VC('VC20K', 'Giảm 20.000đ cho đơn từ 0đ', 'khach_moi'), VC('DD7KQ2', 'Giảm 10.000đ cho đơn từ 0đ', 'doi_diem')];
    const goc = pos.traLoiKh;
    pos.traLoiKh = (pt, duong, tv, th, a) => {
      if (pt === 'GET' && duong === '/chuong-trinh') return { st: 200, o: { success: true, data: ct } };
      if (pt === 'GET' && duong === '/gio-vang' && gvTra) return { st: 200, o: { success: true, ...gvTra() } };
      return goc(pt, duong, tv, th, a);
    };
    const tok = dangNhap ? pos.capToken('0909123456') : '';
    const ctx = await trinh.newContext({ viewport: { width: rong, height: cao }, deviceScaleFactor: dpr, timezoneId: 'Asia/Ho_Chi_Minh' });
    await ctx.addInitScript((t) => {
      localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10));
      if (!sessionStorage.getItem('gieo')) {
        sessionStorage.setItem('gieo', '1'); if (t.tok) localStorage.setItem('kh_token', t.tok);
        if (t.ve) { sessionStorage.setItem('nd_ve', JSON.stringify({ ve: t.ve, het_han: '2026-12-31T23:00:00', quyen: ['nd_xem', 'nd_sua', 'nd_cap_nhat', 'nd_xuat_nhap'], nguoi: { ten_dang_nhap: 'linh', ten_hien: 'Chủ quán Linh' } })); sessionStorage.setItem('nd_sua', '1'); }
      }
    }, { tok, ve: sua ? VE_SUA : '' });
    await ganVao(ctx, pos);
    const t = await ctx.newPage(); t.setDefaultTimeout(8000);
    if (dongHo) await t.clock.install({ time: new Date() });
    const loi = []; t.on('pageerror', (e) => loi.push(e.message));
    try { await chay(t, pos); } catch (e) { k(`[${ten}] chạy hết luồng`, false, String(e && e.message).split('\n')[0]); }
    k(`[${ten}] trang không báo lỗi JS`, loi.length === 0, loi[0]);
    await ctx.close();
  }
  const tranNgang = (t) => t.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  const vaoUuDai = async (t) => { await t.goto(URL0 + '/uudai'); await t.locator('#rewards .ud-moi').first().waitFor(); await t.waitForTimeout(600); };
  const theLuoi = (t) => t.locator('#rewards .ud-moi .prod-card').evaluateAll((es) => es.map((e) => ({
    lop: e.className, ten: ((e.querySelector('.prod-name') || {}).textContent || '').trim(), gia: ((e.querySelector('.prod-price .now') || {}).textContent || '').trim(),
    tag: ((e.querySelector('.prod-tag') || {}).textContent || '').trim(),
  })));
  const soCot = (t, sel) => t.evaluate((x) => { const g = document.querySelector(x); return g ? getComputedStyle(g).gridTemplateColumns.split(' ').length : 0; }, sel);
  const thanhDs = (t) => t.locator('#rewards .ud-thanh').evaluateAll((es) => es.map((e) => [e.className.replace('ud-thanh ', ''), (e.querySelector('.n') || {}).textContent, (e.querySelector('.l') || {}).textContent,
    (e.querySelector('.l') || {}).scrollWidth <= (e.querySelector('.l') || {}).clientWidth + 1]));
  const tabDs = (t) => t.locator('#rewards .ud-moi .hseg button').evaluateAll((es) => es.map((e) => e.textContent + (e.getAttribute('aria-selected') === 'true' ? '*' : '')));
  const conTrong = (t) => t.evaluate(() => [...document.querySelector('#rewards .trong-man').children].map((e) => e.className.split(' ')[0]));
  // "+" của nút nạp: chụp nút (thiết bị ×4), tâm khối điểm trắng (dấu cộng) so với tâm vòng tròn (tâm hộp nút) — đo trên điểm ảnh thật, không tin CSS
  const doCong = async (t) => {
    const nut = t.locator('#rewards .ud-nap'); await nut.scrollIntoViewIfNeeded();
    const hop = await nut.boundingBox(), png = (await nut.screenshot()).toString('base64');
    return t.evaluate(async ({ png, w }) => {
      const b = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
      const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const g = c.getContext('2d'); g.drawImage(b, 0, 0);
      const d = g.getImageData(0, 0, b.width, b.height).data;
      // tâm vòng tròn = giữa hộp bao các điểm HỒNG ĐẬM (bão hoà cao) — không phụ thuộc chỗ cắt ảnh chụp; nền thanh nhạt, dấu cộng trắng đều không bão hoà
      let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
      for (let y = 0; y < b.height; y++) for (let x = 0; x < b.width; x++) { const i = (y * b.width + x) * 4, sat = Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]); if (sat > 90) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
      const cx = (x0 + x1 + 1) / 2, cy = (y0 + y1 + 1) / 2, R = Math.min(x1 - x0, y1 - y0) / 2 * 0.8;
      let sx = 0, sy = 0, n = 0;
      for (let y = 0; y < b.height; y++) for (let x = 0; x < b.width; x++) {
        if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 > R * R) continue;
        const i = (y * b.width + x) * 4, m = Math.min(d[i], d[i + 1], d[i + 2]);
        if (m > 200) { const a = (m - 200) / 55; sx += (x + 0.5) * a; sy += (y + 0.5) * a; n += a; }
      }
      const tl = b.width / w; // điểm ảnh thiết bị trên 1 px CSS
      return n ? { lechX: Math.abs(sx / n - cx) / tl, lechY: Math.abs(sy / n - cy) / tl, diem: Math.round(n), w, tl } : { diem: 0 };
    }, { png, w: hop.width });
  };
  // Ảnh thẻ POS vuông có nền kem: phần THẺ trong ảnh phải phủ kín khung .thv (không lộ nền) và lấn ra ngoài ≤ 1,5 % mỗi mép (thấy trọn thẻ, không cắt chữ); khung đúng tỉ lệ 85,6 × 54
  const doThe = (t, sel) => t.evaluate(({ sel, K }) => {
    const box = document.querySelector(sel); const img = box && box.querySelector('img.thv-anh');
    if (!box || !img || !img.naturalWidth) return { co: false };
    const b = box.getBoundingClientRect(), r = img.getBoundingClientRect(), s = r.width / img.naturalWidth;
    const L = r.left + K.x0 * s, T = r.top + K.y0 * s, R = L + K.w * s, B = T + K.h * s;
    const le = { trai: b.left - L, phai: R - b.right, tren: b.top - T, duoi: B - b.bottom };
    return { co: true, phu: Object.values(le).every((x) => x >= -0.6), lan: Math.max(le.trai / b.width, le.phai / b.width, le.tren / b.height, le.duoi / b.height), tiLe: b.width / b.height, le };
  }, { sel, K: KHUNG_THE });
  const theTot = (d) => d.co && d.phu && d.lan <= 0.015 && Math.abs(d.tiLe - 85.6 / 54) < 0.02;

  for (const rong of [390, 360, 430]) {
    await may(`Ưu đãi đăng nhập ${rong}`, { rong, dpr: rong === 430 ? 1 : 4, ban: rong === 390 ? { 'hien.dq': true } : null }, async (t) => { // 390: quán bật Đổi quà (mặc định tắt) để thử thanh Điểm
      await vaoUuDai(t); await t.locator('#rewards .ud-thanh.o-vi').waitFor(); await t.waitForTimeout(400);
      const th = await thanhDs(t);
      k(`B1 [${rong}] đầu trang MỘT dòng: thẻ hội viên trái + 3 thanh phải theo thứ tự Điểm 120 · Voucher 2 · Số dư ví 50.000đ; nhãn đủ chữ (không cắt)`,
        J(th.map((x) => x.slice(0, 3))) === J([['o-diem', '120', 'Điểm tích lũy'], ['o-vc', '2', 'Voucher trong ví'], ['o-vi', '50.000đ', 'Số dư ví']]) && th.every((x) => x[3]), J(th));
      const hh = await t.evaluate(() => { const a = document.querySelector('#rewards .ud-the-nho').getBoundingClientRect(), c = document.querySelector('#rewards .ud-thanh-cot').getBoundingClientRect();
        const ts = [...document.querySelectorAll('#rewards .ud-thanh')].map((e) => e.getBoundingClientRect()); return { the: [Math.round(a.left), Math.round(a.top), Math.round(a.height), Math.round(a.right)], cot: [Math.round(c.left), Math.round(c.top), Math.round(c.height)], dau: Math.round(ts[0].top), cuoi: Math.round(ts[ts.length - 1].bottom) }; });
      k(`B1 [${rong}] thẻ trái, cột thanh phải cùng hàng; tổng cao 3 thanh (kể khoảng cách) = cao thẻ (±3 px)`, hh.the[3] <= hh.cot[0] && Math.abs(hh.the[1] - hh.cot[1]) <= 2 && Math.abs((hh.cuoi - hh.dau) - hh.the[2]) <= 3, J(hh));
      const dt = await doThe(t, '#rewards .ud-the-nho .thv');
      k(`B3 [${rong}] ảnh thẻ POS vuông 420 (nền kem) trong ô thẻ đầu Ưu đãi: thấy TRỌN thẻ (lấn ≤ 1,5 %), không lộ nền, đúng tỉ lệ (KH-THE-ANH-2 dùng lại)`, theTot(dt), J(dt));
      if (rong !== 430) {
        const c = await doCong(t);
        k(`B4 [${rong}] dấu "+" của nút nạp nằm giữa vòng tròn: lệch tâm ≤ 0,5 px (đo điểm ảnh ×4)`, c.diem > 20 && c.lechX <= 0.5 && c.lechY <= 0.5, J(c));
      }
      const thuTu = await conTrong(t);
      k(`C4 [${rong}] thứ tự: thanh trên → khu trên cùng + Giờ vàng (.ud-tren) → hàng tab + lưới → khối dưới; không thẻ hạng lớn; thanh trên không nút QR thứ hai; không nút lồng nút`,
        J(thuTu.slice(0, 4)) === J(['topbar', 'ud-tren', 'ud-moi', 'ud-hai-cot']) && J(await t.evaluate(() => [...document.querySelector('#rewards .ud-tren').children].map((e) => e.className.split(' ')[0]))) === J(['ud-dai', 'rw-ban'])
        && (await t.locator('#rewards .ud-the, #rewards .the-ud').count()) === 0 && (await t.locator('#rewards .topbar .qr-header-btn').count()) === 0 && (await t.locator('#rewards .ud-dai .qr-header-btn').count()) === 1
        && (await t.evaluate(() => document.querySelectorAll('#rewards [role="button"]:not(.rw-ban) button, #rewards button button').length)) === 0, J(thuTu)); // .rw-ban (khuôn demo, có từ trước) — ## Phát hiện
      const tab = await tabDs(t), ds = await theLuoi(t);
      k(`C1 [${rong}] LUÔN 2 tab "Ưu đãi nhiều nhất"* · "Giờ vàng"; tab đầu: 4 món có ưu đãi (giá của hạng Vàng do POS gửi, nhãn −% như Menu), % lớn trước`, J(tab) === J(['Ưu đãi nhiều nhất*', 'Giờ vàng'])
        && J(ds.map((x) => [x.ten, x.gia, x.tag])) === J([['Cà phê Muối', '26.000đ', '-33%'], ['Trà Lục Bảo', '25.200đ', '-28%'], ['Nước ép Cần tây Táo xanh', '33.750đ', '-25%'], ['Tàu hũ Gừng', '21.250đ', '-15%']]), J([tab, ds]));
      k(`C1 [${rong}] lưới 2 cột; không tràn ngang`, (await soCot(t, '#rewards .ud-luoi')) === 2 && !(await tranNgang(t)));
      k(`C4 [${rong}] khối dưới: Chương trình đặc biệt, Mã săn sale, Nhập mã, Ví voucher (2 thẻ), Lịch sử điểm`, (await t.locator('#rewards .ct-khoi').count()) === 1 && (await t.locator('#rewards .vc-ss-khoi').count()) === 1
        && (await t.locator('#rewards #ud-vi-voucher').count()) === 1 && (await t.locator('#rewards #ud-vi-voucher ~ .voucher, #rewards .ud-cot:nth-child(2) .voucher').count()) === 2 && (await t.locator('#rewards .tx-item').count()) >= 1);
      if (rong === 390) {
        await anh(t, 'uu_dai_390.png');
        await t.locator('#rewards .ud-moi .hseg button', { hasText: 'Giờ vàng' }).click(); await t.waitForTimeout(300);
        const gvDs = await theLuoi(t);
        k('C2 Giờ vàng ĐANG chạy: tab Giờ vàng = món Giờ vàng bấm được (MonO, giá POS) như bản 5', J(gvDs.map((x) => [x.ten, x.gia])) === J([['Cà phê Muối', '26.000đ']]) && !/ud-gv-sap/.test(gvDs[0].lop), J(gvDs));
        await t.locator('#rewards .ud-moi .prod-card').first().click(); await t.waitForTimeout(500);
        k('C2 chạm món Giờ vàng đang chạy → Trang món', /\/mon\/ca-phe-muoi/.test(t.url()), t.url());
        await vaoUuDai(t);
        const vc = await t.locator('#rewards .ud-thanh.o-vc').boundingBox();
        await t.mouse.click(vc.x + vc.width - 6, vc.y + vc.height / 2); await t.waitForTimeout(900); // chạm MÉP PHẢI thanh (chỗ "›"), không vào chữ
        const y = await t.evaluate(() => { const x = document.querySelector('.screens'), r = document.getElementById('ud-vi-voucher').getBoundingClientRect(); return { tren: Math.round(r.top), day: x.scrollTop + x.clientHeight >= x.scrollHeight - 2, cuon: x.scrollTop }; });
        k('B2 chạm thanh Voucher (cả thanh là vùng chạm — chạm mép phải) → cuộn tới tiêu đề "Ví voucher"', y.cuon > 0 && y.tren >= 0 && (y.tren < 300 || (y.day && y.tren < 844 - 120)), J(y));
        await vaoUuDai(t); await t.locator('#rewards .ud-thanh.o-vi .ud-thanh-nut').click(); await t.waitForTimeout(500);
        k('B2 chạm thanh Số dư ví → màn Ví', /\/uudai\/vi/.test(t.url()), t.url());
        await vaoUuDai(t); await t.locator('#rewards .ud-nap').click(); await t.waitForTimeout(500);
        k('B2 chạm "+" → Ví + bảng chọn gói (không lan sang thanh)', /\/uudai\/vi/.test(t.url()) && (await t.locator('.sheet.show, .sheet.open, .sheet .panel').count()) >= 1, t.url());
        await vaoUuDai(t); const d0 = await t.locator('#rewards .ud-thanh.o-diem').boundingBox();
        await t.mouse.click(d0.x + d0.width - 6, d0.y + d0.height / 2); await t.waitForTimeout(500);
        k('B2 chạm thanh Điểm (hien.dq bật) → Đổi quà bằng điểm', /\/uudai\/doi-qua/.test(t.url()), t.url());
        await vaoUuDai(t); await t.locator('#rewards .ud-dai .qr-header-btn').click(); await t.waitForTimeout(400);
        k('B2 chạm nút QR trên thẻ → mã thành viên (không sang Tài khoản)', /\/mathanhvien/.test(t.url()), t.url());
        await vaoUuDai(t); await t.locator('#rewards .ud-the-nho').click({ position: { x: 20, y: 20 } }); await t.waitForTimeout(500);
        k('B2 chạm thẻ → Tài khoản', /\/taikhoan/.test(t.url()), t.url());
      }
      if (rong === 360) {
        await t.locator('#rewards .ud-thanh.o-diem').click({ position: { x: 4, y: 4 } }); await t.waitForTimeout(900);
        const y = await t.evaluate(() => Math.round(document.getElementById('ud-lich-su').getBoundingClientRect().top));
        k('B2 [360] hien.dq tắt (mặc định): chạm thanh Điểm → cuộn tới "Lịch sử điểm" (12:39 — thay "không bấm được")', y >= 0 && y < 780, String(y));
      }
    });
  }

  // 14:11 — Giờ vàng CHƯA tới giờ: tab vẫn có, món sẽ áp dụng mờ + không bấm + "Mở lúc HH:MM"
  for (const dn of [true, false]) {
    await may(`Giờ vàng chưa tới (${dn ? 'đăng nhập' : 'vãng lai'})`, { dangNhap: dn, gvTra: () => GV_CHUA }, async (t) => {
      await vaoUuDai(t);
      k(`C2 [${dn ? 'dn' : 'vl'}] chưa tới giờ: vẫn 2 tab; khối Giờ vàng hồng phía trên giữ như bản 5 ("Mở lúc 14:00")`, J(await tabDs(t)) === J(['Ưu đãi nhiều nhất*', 'Giờ vàng']) && /Mở lúc 14:00/i.test(await t.locator('#rewards .rw-ban').innerText()));
      await t.locator('#rewards .ud-moi .hseg button', { hasText: 'Giờ vàng' }).click(); await t.waitForTimeout(300);
      const sapDs = await t.locator('#rewards .ud-gv-sap').evaluateAll((es) => es.map((e) => ({ ten: e.querySelector('.prod-name').textContent, chu: e.innerText.replace(/\n+/g, ' | '), ad: e.getAttribute('aria-disabled'),
        op: Number(getComputedStyle(e).opacity), pe: getComputedStyle(e).pointerEvents, tab: e.tabIndex })));
      k(`C2 [${dn ? 'dn' : 'vl'}] tab Giờ vàng: đủ món sẽ áp dụng (Trà Lục Bảo, Cà phê Muối — thứ tự menu), MỜ, aria-disabled, không nhận chạm, không vào được bằng Tab`,
        J(sapDs.map((x) => x.ten)) === J(['Trà Lục Bảo', 'Cà phê Muối']) && sapDs.every((x) => x.ad === 'true' && x.op < 0.8 && x.pe === 'none' && x.tab < 0), J(sapDs));
      k(`C2 [${dn ? 'dn' : 'vl'}] nhãn "Mở lúc 14:00" (giờ VN đúng chuỗi POS) + "−30% lúc 14:00"; không số tiền (POS chưa gửi giá Giờ vàng trước giờ — ## Câu hỏi)`,
        sapDs.every((x) => /Mở lúc 14:00/.test(x.chu) && /−30% lúc 14:00/.test(x.chu) && !/\d\.\d{3}đ|\dđ/.test(x.chu)), J(sapDs.map((x) => x.chu)));
      const url0 = t.url(), gio0 = await t.evaluate(() => localStorage.getItem('kh_gio'));
      await t.locator('#rewards .ud-gv-sap').first().click({ force: true }); await t.waitForTimeout(500);
      k(`C2 [${dn ? 'dn' : 'vl'}] chạm món chưa tới giờ → không mở Trang món, không thêm giỏ`, t.url() === url0 && (await t.evaluate(() => localStorage.getItem('kh_gio'))) === gio0, t.url());
      if (dn) await anh(t, 'uu_dai_gv_chua_toi_390.png');
    });
  }
  await may('Giờ vàng đã qua', { gvTra: () => GV_HET }, async (t) => {
    await vaoUuDai(t);
    await t.locator('#rewards .ud-moi .hseg button', { hasText: 'Giờ vàng' }).click(); await t.waitForTimeout(300);
    k('C2 hết Giờ vàng trong ngày, không lần kế: tab vẫn có, câu nhẹ "Hôm nay Giờ vàng đã kết thúc" (data-nd ud.tab.gv.het), không thẻ món',
      (await t.locator('#rewards .ud-moi [data-nd="ud.tab.gv.het"]').innerText()) === 'Hôm nay Giờ vàng đã kết thúc' && (await t.locator('#rewards .ud-moi .prod-card').count()) === 0);
  });
  await may('Giờ vàng tắt, không món giảm', { dotCo: false, sanSale: false, ct: [] }, async (t) => {
    await vaoUuDai(t);
    k('C1 không món đang giảm: vẫn 2 tab; tab đầu là câu nhẹ (ud.tab.nhieu.trong), không thẻ trống', J(await tabDs(t)) === J(['Ưu đãi nhiều nhất*', 'Giờ vàng']) && (await t.locator('#rewards .ud-moi [data-nd="ud.tab.nhieu.trong"]').count()) === 1 && (await t.locator('#rewards .ud-moi .prod-card').count()) === 0);
    await t.locator('#rewards .ud-moi .hseg button', { hasText: 'Giờ vàng' }).click(); await t.waitForTimeout(300);
    k('C2 POS tắt Giờ vàng: tab Giờ vàng câu nhẹ "Hôm nay chưa có Giờ vàng" (ud.tab.gv.khong); không khối Giờ vàng hồng', (await t.locator('#rewards .ud-moi [data-nd="ud.tab.gv.khong"]').count()) === 1 && (await t.locator('#rewards .rw-ban').count()) === 0);
  });
  await may('/admin tắt tab Giờ vàng', { ban: { 'hien.ud.tab.gv': false } }, async (t) => {
    await vaoUuDai(t);
    k('C1 /admin tắt hien.ud.tab.gv → còn MỘT tab → tên tab thành tiêu đề khối "Ưu đãi nhiều nhất" (không nút tab đơn độc)', (await t.locator('#rewards .ud-moi .hseg').count()) === 0 && (await t.locator('#rewards .ud-moi .sec-head h2').innerText()) === 'Ưu đãi nhiều nhất');
  });

  // 14:11 → 14:33 → 14:51 — lớp ảnh khối Giờ vàng: chỉ ảnh món thật nhóm trà / topping / tàu phớ, cụm lớn tràn từ giữa khối, chữ / nút rõ (đo tương phản trên điểm ảnh thật)
  const choAnhGv = (t) => t.waitForFunction(() => { const a = [...document.querySelectorAll('#rewards .gv-mh img')]; return a.length > 0 && a.every((e) => e.complete && e.naturalWidth > 0); }, null, { timeout: 6000 }).catch(() => {});
  const doLopGv = (t) => t.evaluate(() => {
    const b = document.querySelector('#rewards .rw-ban'), m = b && b.querySelector('.gv-mh'); if (!m) return null;
    const rb = b.getBoundingClientRect(), im = [...m.querySelectorAll('img')], r = im.map((e) => e.getBoundingClientRect()), c = getComputedStyle(m);
    return { src: im.map((e) => (e.getAttribute('src') || '').replace(/^.*anh-app\//, '').replace(/\/v1$/, '')), tai: im.every((e) => e.complete && e.naturalWidth > 0),
      phu: (rb.right - Math.min(...r.map((x) => x.left))) / rb.width, to: im[0] ? im[0].offsetHeight / b.clientHeight : 0, op: +c.opacity, pe: c.pointerEvents, mn: c.maskImage || c.webkitMaskImage || '',
      tron: im.every((e) => { const s = getComputedStyle(e); return e.className === 'gv-mh-anh' && s.borderRadius === '50%' && /radial-gradient/.test(s.maskImage || s.webkitMaskImage || '') && s.boxShadow === 'none' && Math.abs(e.offsetWidth - e.offsetHeight) <= 1; }),
      tran: getComputedStyle(b).overflow !== 'hidden' };
  });
  // Tương phản: hộp từng dòng chữ "10:00 – 12:00" / "giảm 30%" (.rw-h) + chữ nút (.rw-b); ẩn màu chữ, chụp, lấy MỌI điểm ảnh nền sau hộp chữ → tỉ lệ nhỏ nhất (WCAG).
  const tuongPhan = async (t) => {
    const hop = await t.evaluate(() => {
      const h = document.querySelector('#rewards .rw-h'), b = document.querySelector('#rewards .rw-b'), r = [];
      const w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; const g = document.createRange(); g.selectNodeContents(n); for (const x of g.getClientRects()) r.push({ ten: n.textContent.trim(), x: x.left, y: x.top, w: x.width, h: x.height, mau: getComputedStyle(n.parentElement).color }); }
      const rb = b.getBoundingClientRect(); r.push({ ten: 'nút', x: rb.left + rb.height / 2, y: rb.top + 3, w: rb.width - rb.height, h: rb.height - 6, mau: getComputedStyle(b).color });
      h.style.color = 'transparent'; b.style.color = 'transparent'; return r;
    });
    await t.waitForTimeout(150);
    const buf = await t.screenshot();
    await t.evaluate(() => { document.querySelector('#rewards .rw-h').style.color = ''; document.querySelector('#rewards .rw-b').style.color = ''; });
    return t.evaluate(async ({ b64, hop }) => {
      const im = new Image(); im.src = `data:image/png;base64,${b64}`; await im.decode();
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const s = im.width / innerWidth;
      const L = (r, gg, bb) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(bb); };
      return hop.map((h) => {
        const m = h.mau.match(/\d+(\.\d+)?/g).map(Number), Lt = L(m[0], m[1], m[2]);
        const d = g.getImageData(Math.round(h.x * s), Math.round(h.y * s), Math.max(1, Math.round(h.w * s)), Math.max(1, Math.round(h.h * s))).data; let min = 99;
        for (let i = 0; i < d.length; i += 4) { const Lb = L(d[i], d[i + 1], d[i + 2]); min = Math.min(min, (Math.max(Lt, Lb) + 0.05) / (Math.min(Lt, Lb) + 0.05)); }
        return { ten: h.ten, min: +min.toFixed(2) };
      });
    }, { b64: buf.toString('base64'), hop });
  };
  for (const [rong, cao] of [[390, 844], [360, 780], [430, 932], [820, 1180], [1280, 900]]) {
    await may(`lớp ảnh Giờ vàng ${rong}`, { rong, cao, anhMau: true, gv: 'TPN', anhMon: { NEC: 'mon-tra-khay', CFM: 'mon-tra-chen' } }, async (t) => {
      await vaoUuDai(t); await choAnhGv(t);
      const a = await doLopGv(t);
      if (rong === 390) {
        k('C3 (14:51) ảnh tự lấy CHỈ nhóm trà / tàu hũ / topping: Giờ vàng Trà Phổ Nhĩ đứng đầu, rồi Trà Lục Bảo, Tàu hũ (3 ảnh); nước ép, cà phê CÓ ảnh vẫn không lấy; ảnh tải được',
          !!a && J(a.src) === J(['mon-tra-am', 'mon-tra-chen', 'mon-tau-hu']) && a.tai, J(a));
        k('C3 (14:33) từng món: ảnh tròn (bo 50%, vuông cạnh), mép tan mềm (mặt nạ toả tròn), không viền / bóng (.pimg)', !!a && a.tron, J(a));
        k('C3 (14:51) lớp mờ .6–.7, mặt nạ ngang, không nhận chạm; không che nút "Xem món Giờ vàng"', !!a && a.op >= 0.6 && a.op <= 0.7 && /linear-gradient/.test(a.mn) && a.pe === 'none'
          && await t.evaluate(() => { const n = document.querySelector('#rewards .rw-b'), r = n.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2).closest('.rw-b') === n; }), J(a));
        await anh(t, 'uu_dai_anh_gv_390.png');
      }
      k(`C3 (14:51) [${rong}] cụm ảnh phủ ≥ 55% bề ngang khối (tràn từ khoảng giữa sang hết mép phải); món to ≥ 1,1 × cao khối; khối cắt mép (overflow hidden), trang không tràn ngang`,
        !!a && a.phu >= 0.55 && a.to >= 1.1 && !a.tran && !(await tranNgang(t)), J(a && { phu: a.phu.toFixed(2), to: a.to.toFixed(2), tran: a.tran }));
      const tp = await tuongPhan(t);
      k(`C3 (14:51) [${rong}] tương phản trên nền thật ≥ 4,5:1: "10:00 – 12:00", "giảm 30%", chữ nút`, tp.length >= 3 && /10:00 – 12:00/.test(tp.map((x) => x.ten).join(' ')) && /giảm 30 ?%/.test(tp.map((x) => x.ten).join(' ')) && tp.some((x) => x.ten === 'nút') && tp.every((x) => x.min >= 4.5), J(tp));
    });
  }
  await may('lớp ảnh Giờ vàng: ảnh /admin thắng', { anhMau: true, gv: 'TPN', ban: { 'ud.gv.anh': [{ anh: '/anh/nhucau-bo.webp' }, { anh: '/anh/nhucau-am.webp' }] } }, async (t) => {
    await vaoUuDai(t); await choAnhGv(t);
    const a = await doLopGv(t);
    k('C3 (14:51) có ảnh ở /admin (ud.gv.anh) → dùng ĐÚNG các ảnh đó theo thứ tự (thắng ảnh tự lấy món trà / tàu hũ)', !!a && J(a.src) === J(['/anh/nhucau-bo.webp', '/anh/nhucau-am.webp']) && a.tai && a.tron, J(a));
  });
  await may('lớp ảnh Giờ vàng: /admin tắt', { anhMau: true, ban: { 'hien.ud.gv.anh': false } }, async (t) => {
    await vaoUuDai(t);
    k('C3 /admin tắt hien.ud.gv.anh → không lớp ảnh (khối Giờ vàng vẫn có)', (await t.locator('#rewards .rw-ban').count()) === 1 && (await t.locator('#rewards .gv-mh').count()) === 0);
  });
  await may('lớp ảnh Giờ vàng: chỉ món ngoài nhóm có ảnh', { anhMon: { NEC: 'mon-tra-khay', CFM: 'mon-tra-chen' } }, async (t) => {
    await vaoUuDai(t);
    k('C3 (14:51) chỉ nước ép / cà phê có ảnh (nhóm trà / tàu hũ / topping không ảnh) → KHÔNG lớp ảnh', (await t.locator('#rewards .rw-ban').count()) === 1 && (await t.locator('#rewards .gv-mh').count()) === 0);
  });
  await may('lớp ảnh Giờ vàng: Chế độ sửa', { anhMau: true, gv: 'TPN', sua: true }, async (t) => {
    await vaoUuDai(t); await t.locator('.phone.cms-on').waitFor(); await choAnhGv(t); await t.waitForTimeout(600);
    k('E3 Chế độ sửa: bút ✎ "ud.gv.anh" hiện trên khối Giờ vàng (lớp ảnh không nhận chạm vẫn sửa được)', (await t.locator('.cms-lop .cms-pen[data-but="ud.gv.anh"]').count()) === 1);
    await t.locator('.cms-lop .cms-pen[data-but="ud.gv.anh"]').click();
    await t.locator('#sheetCms').waitFor().catch(() => {});
    const bang = await t.locator('#sheetCms').innerText().catch(() => '');
    k('E3 chạm ✎ → bảng sửa mục ảnh khối Giờ vàng', /Khối Giờ vàng · ảnh minh hoạ/.test(bang), bang.slice(0, 200));
    await anh(t, 'uu_dai_anh_gv_che_do_sua_390.png');
  });
  await may('ảnh mờ: không món nào có ảnh', {}, async (t) => {
    await vaoUuDai(t);
    k('C3 không món nào có ảnh thật → KHÔNG có lớp ảnh mờ (không tranh tròn thay)', (await t.locator('#rewards .rw-ban').count()) === 1 && (await t.locator('#rewards .gv-mh').count()) === 0);
  });

  await may('Tài khoản 390', { dpr: 2 }, async (t) => {
    await t.goto(URL0 + '/taikhoan'); await t.locator('#account .acc-card').waitFor(); await t.locator('#account .ud-the').waitFor(); await t.waitForTimeout(500);
    const thuTu = await t.evaluate(() => [...document.querySelector('#account .tk-cot-trai').children].map((e) => e.className.split(' ')[0]).slice(0, 2));
    k('A1 Tài khoản: thẻ tên trước, thẻ hạng lớn ngay sau (góp ý 11:21)', J(thuTu) === J(['acc-card', 'ud-the']), J(thuTu));
    const ten = await t.locator('#account .acc-card').innerText(), cao = await t.locator('#account .acc-card').evaluate((e) => Math.round(e.getBoundingClientRect().height));
    k('A1 thẻ tên gọn một hàng: tên, SĐT che, "Sửa ›"; không 3 ô nhanh; cao ≤ 90 px', /Linh/.test(ten) && /090 xxx 3456/.test(ten) && /Sửa ›/.test(ten) && (await t.locator('#account .acc-q').count()) === 0 && cao <= 90, J({ ten, cao }));
    const dong = await t.locator('#account .menu-item', { hasText: 'Điểm, ví và voucher' }).innerText();
    k('A1 dòng "Điểm, ví và voucher" đầu nhóm Của tôi: Ví 50.000đ · Điểm 120 · Voucher 2', /Ví 50\.000đ · Điểm 120 · Voucher 2/.test(dong), dong);
    const the = await t.locator('#account .ud-the').innerText();
    k('A1 thẻ lớn còn đủ: chip "Giảm 10% mọi đơn hàng", "Còn 2 ngày", lời nhắc, nút "Gia hạn ngay ›"', /Giảm 10% mọi đơn hàng/.test(the) && /Còn 2 ngày/.test(the) && /Gia hạn trước 11\/12/.test(the) && /Gia hạn ngay ›/.test(the), the.replace(/\n/g, ' | '));
    const dt = await doThe(t, '#account .ud-the .thv');
    k('B3 thẻ lớn Tài khoản: ảnh thẻ POS vuông thấy TRỌN thẻ, không lộ nền kem, đúng tỉ lệ', theTot(dt), J(dt));
    await t.locator('#account .ud-the .ud-dq').click(); await t.waitForTimeout(300);
    k('A3 "Xem đặc quyền ›" → mở danh sách quyen_loi[] của hạng (chữ POS, 🔒 data-nd-khoa)', /Giảm 10% mọi món/.test(await t.locator('#account .ud-the .ud-ql').innerText()) && (await t.locator('#account .ud-the .ud-ql [data-nd-khoa], #account .ud-the .ud-ql[data-nd-khoa]').count()) >= 1);
    k('A1 không tràn ngang', !(await tranNgang(t)));
    await anh(t, 'tai_khoan_390.png');
    await t.locator('#account .menu-item', { hasText: 'Điểm, ví và voucher' }).click(); await t.waitForTimeout(500);
    k('A1 chạm "Điểm, ví và voucher" → Ưu đãi (khu Điểm · Voucher · Ví)', /\/uudai$/.test(new URL(t.url()).pathname) && (await t.locator('#rewards .ud-dai .ud-thanh').count()) === 3, t.url());
    await t.goto(URL0 + '/taikhoan'); await t.locator('#account .ud-the .ud-nut').click(); await t.waitForTimeout(500);
    k('A1 nút "Gia hạn ngay" → màn Hạng thành viên của hạng khách', /\/hang/.test(t.url()), t.url());
  });

  await may('Ưu đãi vãng lai 390', { dangNhap: false }, async (t) => {
    await vaoUuDai(t); await t.locator('#rewards .ud-bang').waitFor();
    const thuTu = await conTrong(t);
    k('A2 vãng lai: khối đầu là thẻ mời đăng nhập (trong .ud-tren), không khu Điểm / Ví / voucher; nút QR ở thanh trên', (await t.locator('#rewards .ud-tren > .top-row .the-moi').count()) === 1
      && (await t.locator('#rewards .ud-dai, #rewards #ud-vi-voucher').count()) === 0 && (await t.locator('#rewards .topbar .qr-header-btn').count()) === 1, J(thuTu));
    const ds = await theLuoi(t);
    k('C1 vãng lai: vẫn 2 tab; giá vãng lai (uu_dai.gia) — Trà Lục Bảo 28.000đ −20%', J(await tabDs(t)) === J(['Ưu đãi nhiều nhất*', 'Giờ vàng']) && ds.some((x) => x.ten === 'Trà Lục Bảo' && x.gia === '28.000đ' && x.tag === '-20%'), J(ds));
    const bangChu = await t.locator('#rewards .ud-bang').innerText();
    k('A2 vãng lai: bảng các loại thẻ (Không thẻ + từng hạng của GET /hang) cuối trang, nút "Xem & mua thẻ ›"', /Không thẻ/i.test(bangChu) && /Bạc/.test(bangChu) && /Vàng/.test(bangChu) && /Xem & mua thẻ ›/.test(bangChu) && thuTu.indexOf('ud-hai-cot') > thuTu.indexOf('ud-moi'), bangChu.replace(/\n/g, ' | '));
    const nutDq = t.locator('#rewards .ud-bang .ud-bang-dq.ud-dq').first();
    await nutDq.click(); await t.waitForTimeout(300);
    k('A3 bảng: hàng có quyen_loi[] có "Đặc quyền ›" → mở danh sách chữ POS ngay dưới hàng', /Giảm 5% mọi món/.test(await t.locator('#rewards .ud-bang .ud-ql').first().innerText()));
    await anh(t, 'uu_dai_vang_lai_390.png');
  });

  await may('Ưu đãi khách chưa có hạng', { hang: null }, async (t) => {
    await vaoUuDai(t); await t.locator('#rewards .ud-thanh').first().waitFor();
    const gon = await t.locator('#rewards .ud-the-nho').innerText();
    k('B1 khách chưa có hạng: thẻ "Thẻ hội viên" không ghi hạng / −% (không số bịa); thanh Điểm vẫn có', (await t.locator('#rewards .ud-the-chua').count()) === 1 && !/Vàng|Bạc|%/i.test(gon) && (await thanhDs(t))[0][1] === '120', gon.replace(/\n/g, ' | '));
    await t.goto(URL0 + '/taikhoan'); await t.locator('#account .tier-card').waitFor();
    k('A1 Tài khoản khách chưa có hạng: thẻ mời mua thẻ (.tier-card "Xem & mua thẻ") ngay sau thẻ tên', /Xem & mua thẻ/.test(await t.locator('#account .tier-card').innerText())
      && J(await t.evaluate(() => [...document.querySelector('#account .tk-cot-trai').children].map((e) => e.className.split(' ')[0]).slice(0, 2))) === J(['acc-card', 'tier-card']));
  });
  await may('Ưu đãi hạng quá hạn', { hang: { ...HANG_VANG, het_han: '2026-12-01T23:59:59' } }, async (t) => {
    await vaoUuDai(t); await t.locator('#rewards .ud-the-nho').waitFor();
    k('B1 hạng đã quá hạn (theo giờ POS) → thẻ như chưa có hạng (cùng hàm kiểm hạn của thẻ lớn)', (await t.locator('#rewards .ud-the-chua').count()) === 1 && !/Vàng/i.test(await t.locator('#rewards .ud-the-nho').innerText()));
  });
  await may('Ưu đãi hạng 0%', { hang: { ...HANG_VANG, phan_tram: 0 }, anhThe: false }, async (t) => {
    await vaoUuDai(t); await t.locator('#rewards .ud-the-nho .thv').waitFor();
    const gon = await t.locator('#rewards .ud-the-nho').innerText();
    k('B1 hạng có phan_tram 0 → thẻ ghi hạng Vàng, không "−0%" (khung −% chỉ khi > 0)', /Vàng/i.test(gon) && !/−0%|-0%/.test(gon) && (await t.locator('#rewards .ud-the-nho .thv-giam').count()) === 0, gon);
  });

  await may('Ưu đãi máy tính bảng 820', { rong: 820, cao: 1180 }, async (t) => {
    await vaoUuDai(t);
    k('C5 máy tính bảng 820: theo điện thoại (thẻ + 3 thanh một dòng), lưới 3 cột; không tràn ngang', (await soCot(t, '#rewards .ud-luoi')) === 3 && !(await tranNgang(t))
      && await t.evaluate(() => document.querySelector('#rewards .ud-the-nho').getBoundingClientRect().right <= document.querySelector('#rewards .ud-thanh-cot').getBoundingClientRect().left));
    await anh(t, 'uu_dai_820.png');
  });
  await may('màn rộng 1280', { rong: 1280, cao: 900, dpr: 4 }, async (t) => {
    await vaoUuDai(t); await t.locator('#rewards .ud-thanh.o-vi').waitFor(); await t.waitForTimeout(300);
    const r = await t.evaluate(() => { const q = (x) => { const e = document.querySelector('#rewards ' + x); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
      const cot = [...document.querySelectorAll('#rewards .ud-hai-cot > .ud-cot')].map((e) => { const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.width), Math.round(b.height)]; });
      return { tren: q('.ud-tren'), dai: q('.ud-dai'), gv: q('.ud-tren > .rw-ban'), moi: q('.ud-moi'), cot }; });
    k('C5 1280: khung ≤ 1100 căn giữa; hàng trên = [thẻ + 3 thanh | Giờ vàng] cùng cao; tab + lưới cùng bề rộng khung; khối dưới HAI cột cân, cột nào cũng có nội dung (không trống cột)',
      r.tren[2] <= 1100 && Math.abs(r.tren[0] - (1280 - r.tren[2]) / 2) <= 40 && r.dai[0] + r.dai[2] <= r.gv[0] && Math.abs(r.dai[3] - r.gv[3]) <= 2 && Math.abs(r.moi[2] - r.tren[2]) <= 2
      && r.cot.length === 2 && r.cot.every((c) => c[2] > 60) && Math.abs(r.cot[0][1] - r.cot[1][1]) <= 4, J(r));
    k('C5 1280: lưới 4 cột', (await soCot(t, '#rewards .ud-luoi')) === 4);
    const c = await doCong(t);
    k('B4 [1280] dấu "+" của nút nạp nằm giữa vòng tròn: lệch tâm ≤ 0,5 px (đo điểm ảnh ×4)', c.diem > 20 && c.lechX <= 0.5 && c.lechY <= 0.5, J(c));
    await anh(t, 'uu_dai_1280.png');
    await t.goto(URL0 + '/taikhoan'); await t.locator('#account .ud-the').waitFor(); await t.waitForTimeout(400);
    const a = await t.evaluate(() => { const q = (x) => document.querySelector('#account ' + x).getBoundingClientRect(); const a = q('.tk-cot-trai'), b = q('.tk-cot-phai'); return { trai: [Math.round(a.left), Math.round(a.width)], phai: [Math.round(b.left), Math.round(b.width), Math.round(b.height)] }; });
    k('A1 1280 Tài khoản: hai cột cân trong khung (trái thẻ tên + thẻ hạng ≤ 440 px, phải các nhóm dòng) — không trống cột phải', a.trai[1] <= 440 && a.trai[0] + a.trai[1] < a.phai[0] && a.phai[2] > 200, J(a));
  });

  // Riêng tư: vãng lai / đăng xuất / 401 không còn dải của khách trước
  await may('riêng tư: đăng xuất', {}, async (t) => {
    await vaoUuDai(t); await t.locator('#rewards .ud-thanh.o-vi').waitFor();
    await t.goto(URL0 + '/taikhoan'); await t.locator('#account .acc-out').click(); await t.waitForTimeout(600);
    await t.locator('.tabbar .tab', { hasText: 'Ưu đãi' }).click(); await t.locator('#rewards .the-moi').waitFor(); await t.waitForTimeout(400);
    const chu = await t.locator('.screen.active#rewards, #rewards.active').first().innerText().catch(() => t.locator('#rewards').innerText());
    const soR = await t.evaluate(() => [document.querySelectorAll('#rewards').length, document.querySelectorAll('#rewards .ud-dai, #rewards .ud-thanh, #rewards #ud-vi-voucher').length, document.querySelectorAll('#rewards .the-moi').length]);
    k('R1 đăng xuất → Ưu đãi bản vãng lai: không thẻ / thanh của khách trước (Điểm tích lũy · Voucher trong ví · Số dư ví)', (await t.locator('#rewards .ud-dai, #rewards .ud-thanh, #rewards #ud-vi-voucher').count()) === 0 && !/Số dư ví|Voucher trong ví|Điểm tích lũy/.test(chu), J([soR, chu.slice(0, 160)])); // (mã săn sale mẫu có chữ "50.000đ" — không dùng số ví để soi)
  });
  await may('riêng tư: hết phiên 401', {}, async (t, pos) => {
    await vaoUuDai(t); await t.locator('#rewards .ud-thanh.o-vi').waitFor();
    pos.tinh.hetPhien = true;
    await t.reload(); await t.locator('#rewards .the-moi').waitFor({ timeout: 10000 }); await t.waitForTimeout(500);
    const so4 = await t.evaluate(() => [location.pathname, document.querySelectorAll('#rewards').length, document.querySelectorAll('#rewards .ud-dai, #rewards .ud-thanh').length, document.querySelectorAll('#rewards .the-moi').length]);
    k('R1 hết phiên (401) → Ưu đãi không còn dải của khách (bản vãng lai)', (await t.locator('#rewards .ud-dai, #rewards .ud-thanh').count()) === 0 && !/Số dư ví|Điểm tích lũy/.test(await t.locator('#rewards').innerText()), J(so4));
  });

  // Trang chủ (11:41: chỉ 2 tab) + Giờ vàng
  const tabs = (t) => t.locator('#home .hseg button').allInnerTexts();
  await may('Trang chủ Giờ vàng đang chạy', {}, async (t) => {
    await t.goto(URL0 + '/trangchu'); await t.locator('#home .grid2 .prod-card').first().waitFor(); await t.waitForTimeout(600);
    k('D3 Giờ vàng đang chạy → hai ô (Giờ vàng + Trắc nghiệm) một hàng', (await t.locator('#home .hb-tiles .hb-t-flash').count()) === 1 && (await t.locator('#home .hb-tiles.mot').count()) === 0);
    const ds = await tabs(t);
    k('D1 Trang chủ CHỈ 2 tab: Bán chạy nhất (đứng đầu, chọn sẵn) · Món mới — không Ưu đãi nhiều nhất / Hot / Đặc biệt', J(ds) === J(['Bán chạy nhất', 'Món mới']) && (await t.locator('#home .hseg button.on').innerText()) === 'Bán chạy nhất', J(ds));
  });
  await may('Trang chủ tắt tab Bán chạy ở /admin', { ban: { 'hien.home.tab.ban': false } }, async (t) => {
    await t.goto(URL0 + '/trangchu'); await t.locator('#home .grid2 .prod-card').first().waitFor(); await t.waitForTimeout(600);
    k('D4 /admin tắt hien.home.tab.ban → chỉ còn Món mới → tiêu đề khối "Món mới", không hàng tab', (await t.locator('#home .hseg').count()) === 0 && (await t.locator('#home .sec-head h2[data-nd="home.seg.moi"]').innerText()) === 'Món mới');
  });
  await may('Trang chủ không Giờ vàng', { gv: '' }, async (t) => {
    await t.goto(URL0 + '/trangchu'); await t.locator('#home .grid2 .prod-card').first().waitFor(); await t.waitForTimeout(600);
    k('D3 không Giờ vàng → không ô Giờ vàng (không "Hiện chưa có"); ô Trắc nghiệm chiếm cả hàng', (await t.locator('#home .hb-t-flash').count()) === 0 && (await t.locator('#home .hb-tiles.mot .hb-t-quiz').count()) === 1
      && !/Hiện chưa có/.test(await t.locator('#home .hb-tiles').innerText()));
  });
  await may('Trang chủ chỉ nhãn Mới', { gv: '', nhan: { TPN: ['moi'], THH: ['moi'] } }, async (t) => {
    await t.goto(URL0 + '/trangchu'); await t.locator('#home .grid2 .prod-card').first().waitFor(); await t.waitForTimeout(600);
    k('D2 chỉ một nhóm (Món mới) → tiêu đề khối "Món mới" (data-nd home.seg.moi), không hàng tab', (await t.locator('#home .sec-head h2[data-nd="home.seg.moi"]').count()) === 1 && (await t.locator('#home .hseg').count()) === 0
      && (await t.locator('#home .grid2 .prod-card').count()) === 2);
  });
  // Giờ vàng tới giờ mà POS báo "đang chạy" trễ ~6 s → Trang chủ / tab Ưu đãi tự hỏi lại, đổi nhanh (không chờ nhịp mỗi phút)
  let posBao = false;
  const gvToi = () => ({ dang_chay: posBao, bat_dau: '2026-12-09T10:30:03', ket_thuc: '2026-12-09T12:00:00', phan_tram: 30, mon: ['CFM'] });
  await may('Trang chủ Giờ vàng chưa tới → đang chạy', { gvTra: gvToi }, async (t) => {
    posBao = false;
    await t.goto(URL0 + '/trangchu'); await t.locator('#home .hb-tiles').waitFor(); await t.waitForTimeout(800);
    k('D5 trước giờ: chưa có ô Giờ vàng (PA-A)', (await t.locator('#home .hb-t-flash').count()) === 0);
    const t0 = Date.now();
    await t.waitForTimeout(6000); posBao = true;
    let hien = false;
    while (Date.now() - t0 < 15000 && !hien) { hien = (await t.locator('#home .hb-t-flash').count()) === 1; if (!hien) await t.waitForTimeout(250); }
    k('D5 tới giờ, POS báo "đang chạy" trễ ~6 s → ô Giờ vàng Trang chủ hiện trong ≤ 15 s', hien, `${Date.now() - t0} ms`);
  });
  await may('Ưu đãi Giờ vàng chưa tới → đang chạy', { gvTra: gvToi }, async (t) => {
    posBao = false;
    await vaoUuDai(t); await t.locator('#rewards .ud-moi .hseg button', { hasText: 'Giờ vàng' }).click(); await t.waitForTimeout(300);
    const coSap = (await t.locator('#rewards .ud-gv-sap').count()) === 1;
    const t0 = Date.now();
    await t.waitForTimeout(6000); posBao = true;
    let bam = false;
    while (Date.now() - t0 < 15000 && !bam) { bam = (await t.locator('#rewards .ud-moi .prod-card:not(.ud-gv-sap)').count()) === 1; if (!bam) await t.waitForTimeout(250); }
    k('D5 tab Giờ vàng đang mở: món mờ "Mở lúc" → tới giờ, POS báo trễ ~6 s → món bấm được trong ≤ 15 s', coSap && bam, `${Date.now() - t0} ms`);
  });
  // Giờ vàng hết khi khách đang ở Ưu đãi → thẻ món bỏ giá Giờ vàng sau một chu kỳ làm mới menu (đồng hồ giả)
  let gvHet = false;
  await may('Ưu đãi Giờ vàng hết', { dongHo: true, gvTra: () => (gvHet ? { dang_chay: false, bat_dau: null, ket_thuc: null, phan_tram: 0, mon: [] } : { dang_chay: true, bat_dau: '10:00', ket_thuc: '12:00', phan_tram: 30, mon: ['CFM'] }) }, async (t, pos) => {
    gvHet = false;
    await vaoUuDai(t);
    const truoc = (await theLuoi(t)).find((x) => x.ten === 'Cà phê Muối');
    gvHet = true; pos.tinh.gv = ''; // POS: Giờ vàng kết thúc — /menu không còn uu_dai Giờ vàng của Cà phê Muối
    await t.clock.fastForward('01:05'); await t.waitForTimeout(1500);
    const sau = (await theLuoi(t)).find((x) => x.ten === 'Cà phê Muối');
    k('D6 đang ở Ưu đãi, Giờ vàng hết → sau ≤ một chu kỳ làm mới menu (60 s) thẻ Cà phê Muối không còn giá / nhãn Giờ vàng ở tab Ưu đãi nhiều nhất', !!truoc && truoc.tag === '-33%' && !sau, J({ truoc, sau }));
  });
  await trinh.close();
}
