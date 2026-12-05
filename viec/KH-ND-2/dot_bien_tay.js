#!/usr/bin/env node
// Đột biến chạy tay cho KH-ND-2 (việc chỉ đổi src/ — không server/ client/src/ → không dot_bien.py, như KH-TOPPING-1): mỗi cái PHẢI làm
// cong_cu/thu_KHND2.js ĐỎ; bản không đột biến (ĐỐI CHỨNG) phải XANH. Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1; nhóm TRINH_DUYET chỉ chạy kèm --trinh-duyet.
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …], bài?] — `bài` (mặc định cong_cu/thu_KHND2.js) cho chỗ vá do bài khác canh. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-ND-2/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-nd-2-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const NM = 'src/noiDung/nd/menu.js', TC = 'src/pages/TrangChu.jsx', CS = 'src/components/CheDoSuaBang.jsx', VC = 'src/giaoDien/video.css';
const YT = 'src/youTube.js', MP = 'src/monPos.js', MO = 'src/components/MonO.jsx', VY = 'src/components/VideoYT.jsx', TM = 'src/pages/TrangMon.jsx', HD = 'src/components/TheHuongDan.jsx';
const DS = [
  ['VS-NHUNG-YOUTUBE-KHONG-NOCOOKIE', [[YT, 'https://www.youtube-nocookie.com/embed/', 'https://www.youtube.com/embed/']]],
  ['BV-BO-PLAYSINLINE', [[YT, '?playsinline=1&rel=0', '?rel=0']]],
  ['VS-LINK-SAI-VAN-VE', [[YT, "return m ? m[1] : '';", "return m ? m[1] : (typeof link === 'string' ? link.trim().slice(-11) : '');"]]],
  ['VS-CHU-MAU-KHI-POS-THIEU', [[MP, "return typeof v === 'string' ? v.trim() : '';", "return typeof v === 'string' && v.trim() ? v.trim() : 'Quán đang cập nhật.';"]]],
  ['BV-CON-DOC-MON-JS', [[MO, "import { nhuCauMon } from '../monPos.js';", "import { nhuCauMon } from '../monPos.js';\nimport { MON } from '../noiDung/mon.js';"]]],
  ['VS-BIA-GIA-UU-DAI', [[MP, 'giaUuDai: re.gia,', 'giaUuDai: Math.round(m.gia * 0.9),']]],
  ['VS-MA-LA-KHONG-BO', [[MP, "filter((m) => typeof m === 'string' && coKhoa(bang, m))", "filter((m) => typeof m === 'string')"]]],
  ['VS-BAN-CHAY-THEO-THU-TU-MENU', [[MP, 'return mang(dsMa).map((x) => mang(menu).find((m) => x && m.ma === x.ma)).filter(Boolean);', 'return mang(menu).filter((m) => mang(dsMa).some((x) => x && x.ma === m.ma));']]],
  ['VS-UU-DAI-BO-QUA-GIO-VANG', [[MP, '!boMa.has(m.ma) && ', '']]],
  ['BV-O-GIOI-THIEU-MOT-DONG', [[NM, "gioi_thieu: 'doan'", "gioi_thieu: 'chu'"]]],
  ['VS-O-NHIEU-DONG-SAI-LOP', [[CS, '<textarea className="cs-ta" rows={4}', '<textarea className="cs-in" rows={4}']]],
  ['BV-YOUTUBE-BO-LIVE-EMBED', [[YT, '|shorts\\/|live\\/|embed\\/)', '|shorts\\/)']]],
];
const TRINH_DUYET = [
  ['VS-NAP-IFRAME-TRUOC-KHI-BAM', [[VY, 'useState(phat)', 'useState(true)']]],
  ['BV-TRANG-MON-BO-VIDEO', [[TM, '{ct && <VideoYT key={mon.ma} link={ct.youtube} ten={mon.ten} khoa="mon.chiTiet" />}', '']]],
  ['BV-AN-THE-KHONG-NHO', [[HD, "localStorage.setItem(KHOA_AN, '1');", '']]],
  ['VS-TRANG-CHU-BO-QUA-GIO-VANG', [[TC, "uuDaiNhieuNhat(ds, dsHang, tt && tt.pha === 'dang' ? maGv : new Set())", 'uuDaiNhieuNhat(ds, dsHang)']]],
  ['BV-CMS-HIEN-NUT-X', [[VC, '.cms-on .gc-x{ display:none; }', '']]],
  ['BV-KHONG-NHO-TAB', [[TC, 'localStorage.setItem(KHOA_SEG, ma);', '']]],
  ['VS-O-NHIEU-DONG-KHONG-VE', [[CS, "m.truong[t] === 'doan' && !kc.includes(t)", "m.truong[t] === 'doan' && false"]], 'cong_cu/thu_KHADMIN1.js'],
  ['VS-THE-HIEN-KHI-KHONG-LINK', [[HD, "ndDs('guide.ds').filter((v) => maYouTube(v.youtube))", "ndDs('guide.ds')"]]],
];

function chay(ten, sua, trinhDuyet, bai = 'cong_cu/thu_KHND2.js') {
  const goc = new Map();
  for (const [tep, tu, den] of sua) {
    const f = path.join(NHAP, tep), cu = goc.get(f) ?? fs.readFileSync(f, 'utf8');
    if (!goc.has(f)) goc.set(f, cu);
    const nay = fs.readFileSync(f, 'utf8');
    if (!nay.includes(tu)) { console.log(`? ${ten}: KHÔNG tìm thấy chỗ vá trong ${tep}`); for (const [g, v] of goc) fs.writeFileSync(g, v); return false; }
    fs.writeFileSync(f, nay.replace(tu, den));
  }
  const r = spawnSync(process.execPath, [bai], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  return { hong: r.status !== 0, dong };
}
const td = process.argv.includes('--trinh-duyet');
const doiChung = chay('ĐỐI CHỨNG', [], td);
console.log(`${doiChung.hong ? '✗ ĐỐI CHỨNG ĐỎ' : '✓ ĐỐI CHỨNG XANH'}  (${doiChung.dong})`);
let sot = doiChung.hong ? 1 : 0;
for (const [ten, sua, bai] of [...DS, ...(td ? TRINH_DUYET : [])]) {
  const r = chay(ten, sua, td && TRINH_DUYET.some((x) => x[0] === ten), bai);
  console.log(`${r.hong ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${r.dong})`);
  if (!r.hong) sot++;
}
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
