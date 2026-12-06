#!/usr/bin/env node
// Đột biến chạy tay cho KH-IOS-WEB-2 (việc chỉ đổi src/, không có server/ client/src/ → không dot_bien.py — như KH-VC-2): mỗi cái PHẢI làm cong_cu/thu_KHIOSWEB2.js ĐỎ.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (hàm thuần / đọc nguồn / css / bản dựng Vite); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright)
// và chỉ chạy những ca trình duyệt liên quan (biến CHI_CA của bài thử) cho nhanh.
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-IOS-WEB-2/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-ios-web-2-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html', 'vite.config.mjs']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.mkdirSync(path.join(NHAP, 'viec/KH-IOS-WEB-2'), { recursive: true });
fs.copyFileSync(path.join(GOC, 'viec/KH-IOS-WEB-2/chinh_sach_v1.md'), path.join(NHAP, 'viec/KH-IOS-WEB-2/chinh_sach_v1.md'));
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const LD = 'src/luongDangNhap.js', DN = 'src/pages/DangNhap.jsx', CS = 'src/chinhSach.js', A = 'src/App.jsx', MD = 'src/components/ManDongY.jsx', XT = 'src/pages/XoaTaiKhoan.jsx';
const HT = 'src/pages/HoTro.jsx', API = 'src/api.js', CSS = 'src/giaoDien/chinh_sach.css', TEP = 'src/noiDung/coDinh/chinh_sach_v1.md';
const DS = [
  // C1 / C2 — ô đồng ý lúc đăng ký
  ['VS-O-DONG-Y-DANH-SAN', [[DN, 'const [dongY, datDongY] = useState(false);', 'const [dongY, datDongY] = useState(true);']]],
  ['VS-HOAN-TAT-KHONG-CAN-DONG-Y', [[LD, "!!xungHo && dongY === true;", "!!xungHo;"]]],
  ['BV-GUI-DONG-Y-LUON-KE-CA-KHI-KHONG', [[LD, 'if (dongY === true) t.dong_y_chinh_sach = PHIEN_BAN_CHINH_SACH;', 't.dong_y_chinh_sach = dongY === true ? PHIEN_BAN_CHINH_SACH : null;']]],
  ['VS-GUI-DONG-Y-DANG-CHUOI', [[LD, 'if (dongY === true) t.dong_y_chinh_sach = PHIEN_BAN_CHINH_SACH;', 'if (dongY === true) t.dong_y_chinh_sach = String(PHIEN_BAN_CHINH_SACH);']]],
  ['VS-GUI-DONG-Y-CA-O-BUOC-MA', [[DN, "buoc === 'thongtin' ? truongThem(xungHo, diaChi, ndHien('hien.dn.gt') ? maGt : '', dongY) : undefined", "truongThem(xungHo, diaChi, ndHien('hien.dn.gt') ? maGt : '', dongY)"]]],
  // Bản 2 (gộp main: ô Mã giới thiệu KH-GT-1 + ô đồng ý cùng bước; DONG-Y-1 đã ở hợp đồng v39)
  ['VS-DONG-Y-DE-MAT-MA-GIOI-THIEU', [[LD, 'if (gt) t.ma_gioi_thieu = gt;', 'if (gt && dongY !== true) t.ma_gioi_thieu = gt;']]],
  ['BV-DANG-KY-KHONG-TRUYEN-DONG-Y', [[DN, "ndHien('hien.dn.gt') ? maGt : '', dongY)", "ndHien('hien.dn.gt') ? maGt : '')"]]],
  ['VS-DONG-Y-1-VAN-LA-HEN', [['src/kiemKhop/canTuPos.js', "cua: 'POST /toi/dong-y', token: true, truong: [], khi: S, co: true", "cua: 'POST /toi/dong-y', token: true, truong: [], khi: S, co: false"]]],
  // C3 — khi nào hỏi khách cũ
  ['VS-HOI-KHI-VANG-KHOA', [[CS, 'return v === null || (typeof v', 'return v == null || (typeof v']]],
  ['BV-NULL-KHONG-HOI', [[CS, 'return v === null || (typeof v', 'return (typeof v']]],
  ['VS-BAN-HIEN-TAI-HOI-LAI', [[CS, 'v < PHIEN_BAN_CHINH_SACH);', 'v <= PHIEN_BAN_CHINH_SACH);']]],
  ['BV-MAN-DONG-Y-CHE-CA-TRANG-CHINH-SACH', [[A, " && trang !== 'chinhsach' && !coVe()", ' && !coVe()']]],
  // C5 — Để sau / đồng ý
  ['VS-DE-SAU-QUEN-SO-MAY', [[A, 'const deSauDongY = () => { xoaToken(); donPhien(); thay(', 'const deSauDongY = () => { xoaToken(); donPhien(); xoaSdtMay(); thay(']]],
  ['VS-DE-SAU-XOA-DU-LIEU-MAY', [[A, 'const deSauDongY = () => { xoaToken(); donPhien(); thay(', 'const deSauDongY = () => { dangXuat(); thay(']], 'khach-cu-de-sau'],
  ['BV-DONG-Y-KHONG-GHI-VAO-BAN-TOI', [[MD, 'gopToi(cuaToi, {', 'void (cuaToi, {']]],
  ['VS-GUI-DONG-Y-SAI-TEN-TRUONG', [[API, '{ phien_ban: phienBan }', '{ phienBan }']]],
  // B6 — xoá tài khoản xong
  ['BV-XOA-XONG-GIU-SO-MAY', [[A, 'dangXuat(); xoaSdtMay(); datDaXoa(true);', 'dangXuat(); datDaXoa(true);']]],
  ['BV-XOA-XONG-KHONG-DANG-XUAT', [[A, 'dangXuat(); xoaSdtMay(); datDaXoa(true);', 'xoaSdtMay(); datDaXoa(true);']]],
  // A2 / A3 — văn bản chính sách
  ['VS-DOI-MOT-KY-TU-CHINH-SACH', [[TEP, 'Hộ kinh doanh Tứ Quý Đường', 'Hộ kinh doanh Tứ Quý Đương']]],
  ['VS-BO-CHU-NGHIENG', [[CS, 'else nghieng = !nghieng;', 'else nghieng = false;']]],
  ['VS-CSS-KHONG-CAN-DEU', [[CSS, '.csrt-p, .csrt-mo{ margin:0 0 10px; text-align:justify; }', '.csrt-p, .csrt-mo{ margin:0 0 10px; text-align:left; }']]],
  ['VS-CSS-NGAY-HIEU-LUC-CAN-TRAI', [[CSS, '.csrt-hieuLuc{ text-align:right;', '.csrt-hieuLuc{ text-align:left;']]],
  // vòng sửa 1 (/ra-soat): bảng chính sách rời màn, bỏ "Để sau", GET /toi bay trước lệnh ghi, ô đồng ý còn đánh sau khi quay lại
  ['BV-BANG-CHINH-SACH-ROI-MAN-DANG-KY', [[DN, 'onClick={(e) => { e.preventDefault(); datDocCs(true); }}', "onClick={() => window.location.assign('/chinh-sach-rieng-tu')}"]]],
  ['BV-BO-NUT-DE-SAU', [[MD, `<button type="button" className="ghost-btn" disabled={dang} onClick={deSau} {...ndDau('dy.deSau')}>{nd('dy.deSau')}</button>`, '']]],
  ['BV-DONG-Y-KHONG-BO-GET-CU', [[MD, '      cuaToi.layMoi();', '']]],
  ['VS-QUAY-LAI-GIU-O-DONG-Y', [[DN, 'datConLai(0); datDongY(false); };', 'datConLai(0); };']]],
  // A5 — Hỗ trợ
  ['VS-HOTRO-MAT-NHAN-DOC-MAN-HINH', [[HT, 'aria-label={nd(h.ten)}', '']]],
  // C4 — hai nút cùng cỡ
  ['VS-HAI-NUT-DONG-Y-KHAC-CO', [[CSS, 'min-height:48px;', '']]],
];
const TRINH_DUYET = [
  ['VS-XOA-KHONG-GUI-XAC-NHAN-XOA', [[XT, "xac_nhan: 'XOA'", 'xac_nhan: true']], 'xoa-tk-co-mat-khau-390'],
  ['VS-XOA-VAN-CHO-KHI-BI-CHAN', [[XT, 'if (dl.chan) return', 'if (false && dl.chan) return']], 'xoa-tk-chan-'],
  ['BV-XOA-BAM-DUP-GUI-HAI-LAN', [[XT, 'async function lam(viec) {\n    if (ban.current) return;', 'async function lam(viec) {']], 'xoa-tk-bam-dup'],
  ['BV-DONG-Y-BAM-DUP-GUI-HAI-LAN', [[MD, '    if (ban.current) return;\n', '']], 'khach-cu-bam-dup'],
  ['VS-DE-SAU-KHONG-DANG-XUAT', [[A, 'const deSauDongY = () => { xoaToken(); donPhien(); thay(', 'const deSauDongY = () => { thay(']], 'khach-cu-de-sau'],
  ['VS-O-DONG-Y-KHONG-KHOA-NUT', [[DN, 'const hoanTatDuoc = duDieuKienHoanTat({ ten, xungHo, dongY });', 'const hoanTatDuoc = duDieuKienHoanTat({ ten, xungHo });']], 'dang-ky-390'],
  ['BV-BO-KIEM-DA-XOA', [[XT, "if (!r || r.da_xoa !== true) throw new Error(nd('loi.chung'));", '']], 'xoa-tk-pos-thieu-da-xoa'],
  ['VS-NUT-XOA-KHONG-CAN-O-DANH-DAU', [[XT, 'disabled={dang || !hieu || !du} onClick={xoa}', 'disabled={dang || !du} onClick={xoa}']], 'xoa-tk-co-mat-khau-390'],
  ['VS-404-CHI-TINH-JSON', [[XT, 'tamDong: e.status === 404,', "tamDong: e.status === 404 && e.code === 'KHONG_TIM_THAY',"]], 'xoa-tk-404-trang'],
  ['VS-CSS-CANH-GIUA-CAT-MAT-TIEU-DE', [[CSS, '.dy-man::before, .dy-man::after, .xtk-xong::before, .xtk-xong::after{ content:""; margin:auto; }', '.dy-man, .xtk-xong{ justify-content:center; }']], 'man-dong-y-man-thap'],
  ['BV-QUAY-LAI-GIU-O-DONG-Y-TRINH-DUYET', [[DN, 'datConLai(0); datDongY(false); };', 'datConLai(0); };']], 'dang-ky-doi-so'],
  ['BV-DANG-KY-BO-MA-GIOI-THIEU-KHI-DONG-Y', [[LD, 'if (gt) t.ma_gioi_thieu = gt;', '']], 'dang-ky-ma-gioi-thieu-va-dong-y'],
  ['VS-DANG-KY-GUI-KHI-CHUA-DONG-Y', [[DN, 'const hoanTatDuoc = duDieuKienHoanTat({ ten, xungHo, dongY });', 'const hoanTatDuoc = duDieuKienHoanTat({ ten, xungHo });']], 'dang-ky-ma-gioi-thieu-va-dong-y'],
  ['VS-HOTRO-DIA-CHI-KHONG-THANH-LINK-BAN-DO', [[HT, 'linkBanDo(', 'linkBanDoSai(']], 'ho-tro-mac-dinh-390'],
];

function chay(ten, sua, trinhDuyet, chiCa) {
  const goc = new Map();
  for (const [tep, tu, den] of sua) {
    const f = path.join(NHAP, tep);
    const nay = fs.readFileSync(f, 'utf8');
    if (!goc.has(f)) goc.set(f, nay);
    if (!nay.includes(tu)) { console.log(`? ${ten}: KHÔNG tìm thấy chỗ vá trong ${tep}`); for (const [g, v] of goc) fs.writeFileSync(g, v); return false; }
    fs.writeFileSync(f, nay.replace(tu, den));
  }
  const env = { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' };
  if (chiCa) env.CHI_CA = chiCa; else delete env.CHI_CA;
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHIOSWEB2.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env });
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}
let sot = 0;
for (const [ten, sua] of DS) if (!chay(ten, sua, false)) sot++;
if (process.argv.includes('--trinh-duyet')) for (const [ten, sua, ca] of TRINH_DUYET) if (!chay(ten, sua, true, ca)) sot++;
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
