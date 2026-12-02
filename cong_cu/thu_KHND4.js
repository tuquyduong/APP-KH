#!/usr/bin/env node
// THỬ KH-ND-4 — bỏ "rượu" khỏi lễ vật / cách sắp lễ / lời khấn Văn khấn (App Store xếp tuổi 9+). Chỉ đổi CHỮ mặc định `vkd.*` ở src/noiDung/nd/tienIch.js.
// Thuần (không trình duyệt): chạy giống nhau ở máy và ở GitHub, KHONG_TRINH_DUYET=1 hay không đều như nhau.
// Kiểm: (1) không mặc định `vkd.*` nào còn "rượu"; (2) 12 giá trị mới đúng nguyên chuỗi; (3) cùng 44 khoá, tên dịp giữ nguyên; (4) 11 chuỗi gốc có "rượu" của ảnh chụp
// KH-ND-3d, áp luật của chủ quán (bỏ đúng chữ rượu / "rượu nếp" → "nếp cẩm"), vẫn nằm trong danh mục; (5) lời khuyên TRÁNH rượu ở theo mùa còn nguyên, `tracNghiem.json` không đổi.
// Chạy: node cong_cu/thu_KHND4.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const co = (s) => /rượu/i.test(String(s).normalize('NFC'));

// 12 giá trị mới (bảng A1 của phiếu) — chép nguyên chuỗi, các chữ khác giữ từng ký tự.
const MOI = {
  'vkd.r.le': 'Hương (nhang), nến hoặc đèn\nHoa tươi\nĐĩa hoa quả (ngũ quả)\nTrà, nước sạch\nTrầu cau (tuỳ nhà)\nXôi, chè hoặc mâm cơm chay/mặn tuỳ nhà',
  'vkd.rg.le': 'Hương (nhang), nến hoặc đèn\nHoa tươi\nĐĩa hoa quả (ngũ quả)\nTrà, nước sạch\nTrầu cau (tuỳ nhà)\nChè trôi nước hoặc xôi\nMâm cỗ chay hoặc mặn tuỳ nhà',
  'vkd.tao.le': 'Bộ mũ áo Táo quân (2 mũ ông, 1 mũ bà), hia\nCá chép sống (thả sau lễ)\nHương, hoa, nến\nTrầu cau, trà\nMâm cỗ hoặc xôi, gà luộc\nVàng mã',
  'vkd.tm.le': 'Hương, hoa, nến\nTrầu cau, trà\nHoa quả, bánh\nVàng mã\nDụng cụ dọn mộ: chổi, khăn, cuốc nhỏ',
  'vkd.gt.le': 'Mâm ngoài trời: gà luộc hoặc chân giò, xôi hoặc bánh chưng\nHoa quả, hoa tươi\nHương, nến, trà\nMuối, gạo, nước\nVàng mã, mũ áo quan Hành khiển\nMâm trong nhà: lễ Gia tiên',
  'vkd.tet.le': 'Mâm ngũ quả\nBánh chưng hoặc bánh tét\nMâm cỗ ngày Tết\nHương, hoa, nến, trà\nMứt, kẹo',
  'vkd.tt.le': 'Hoa tươi, hoa quả\nHương, nến, trà\nHeo quay hoặc thịt luộc, xôi\nTôm, cua (tuỳ nơi)\nVàng thỏi tượng trưng (tuỳ ý)',
  'vkd.dn.le': 'Nếp cẩm\nBánh tro (bánh gio)\nHoa quả: mận, vải, dưa hấu\nChè\nHương, hoa, nến',
  'vkd.dn.cach': 'Cúng sáng sớm mùng 5 tháng 5 (giờ Ngọ trở về trước). Theo lệ, ăn nếp cẩm, hoa quả buổi sáng để "giết sâu bọ".',
  'vkd.dn.khan': 'Nam mô A Di Đà Phật! (3 lần)\nCon lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.\nCon kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần.\nCon kính lạy ngài Bản cảnh Thành hoàng, ngài Bản xứ Thổ địa, ngài Bản gia Táo quân cùng chư vị Tôn thần cai quản trong xứ này.\nCon kính lạy các cụ Tổ khảo, Tổ tỷ, Bá thúc, Cô di cùng chư vị Hương linh nội ngoại họ {ho}.\nTín chủ con là {ten}, ngụ tại {dc}.\nHôm nay là ngày mùng Năm tháng Năm năm {ny}, nhân tiết Đoan ngọ, tín chủ con thành tâm sắm sửa hương hoa, nếp cẩm, hoa quả, kính dâng lên trước án.\nCúi xin chư vị Tôn thần, các cụ Tổ tiên phù hộ cho toàn gia chúng con trừ được bệnh tật, mạnh khoẻ, bình an.\nChúng con lễ bạc tâm thành, trước án kính lễ, cúi xin chứng giám.\nNam mô A Di Đà Phật! (3 lần)',
  'vkd.vl.le': 'Lễ Gia tiên: hương, hoa, mâm cỗ, hoa quả, trà\nLễ chúng sinh (ngoài trời, buổi chiều): cháo trắng loãng\nGạo, muối, bỏng ngô, bánh kẹo\nNước, hương, nến\nQuần áo giấy (tuỳ nhà)',
  'vkd.gio.le': 'Mâm cỗ mặn (món người mất thích)\nHương, hoa, nến\nTrà\nHoa quả, bánh\nVàng mã (tuỳ nhà)',
};
const DIP = ['r', 'tao', 'gt', 'tet', 'tt', 'rg', 'tm', 'dn', 'vl', 'ttu', 'gio'];
const SHA_TRAC_NGHIEM = 'c7756a5bc74dd2e3847c8fbe1770f6cf8bbdf02ba7374e8ac5f5702e844c441d'; // main d28d56c
// Luật chủ quán 02.12: bỏ đúng chữ rượu (", rượu" / "rượu, "); riêng "rượu nếp" (Đoan ngọ) → "nếp cẩm".
const ap = (s) => s.replace(/R?r?ượu nếp/g, (m) => (m[0] === 'R' ? 'Nếp cẩm' : 'nếp cẩm')).replace(/, rượu(?=,|\s|$)/g, '').replace(/rượu, /g, '');

(async () => {
  console.log('A1 — chữ mặc định Văn khấn (src/noiDung/nd/tienIch.js)');
  const T = await nap('src/noiDung/nd/tienIch.js');
  const ds = Array.isArray(T.TIEN_ICH) ? T.TIEN_ICH : [];
  const vkd = ds.filter((m) => /^vkd\./.test(m.khoa));
  const theo = new Map(vkd.map((m) => [m.khoa, m]));
  k('tienIch.js nạp được, có đủ 44 khoá vkd.* (11 dịp × tên / lễ vật / cách / khấn)', vkd.length === 44 && DIP.every((d) => ['ten', 'le', 'cach', 'khan'].every((p) => theo.has(`vkd.${d}.${p}`))), T.loiNap || `${vkd.length} khoá`);
  const con = vkd.filter((m) => co(JSON.stringify(m.macDinh))).map((m) => m.khoa);
  k('không mặc định vkd.* nào còn chữ "rượu" (không phân biệt hoa thường)', vkd.length === 44 && con.length === 0, con.join(', '));
  for (const [kh, gt] of Object.entries(MOI)) k(`giá trị ${kh} đúng nguyên chuỗi của bảng A1`, theo.has(kh) && theo.get(kh).macDinh === gt, theo.has(kh) ? JSON.stringify(theo.get(kh).macDinh).slice(0, 90) : 'thiếu khoá');
  k('tên 11 dịp vkd.<dịp>.ten giữ nguyên (không đổi ngoài ý phiếu)', ['Mùng 1 & Rằm hằng tháng', 'Ông Công Ông Táo', 'Giao thừa', 'Mùng 1 Tết · Gia tiên', 'Vía Thần Tài', 'Rằm tháng Giêng', 'Thanh minh · Tảo mộ', 'Tết Đoan ngọ', 'Rằm tháng Bảy · Vu Lan']
    .every((t) => vkd.some((m) => /\.ten$/.test(m.khoa) && m.macDinh === t)));
  k('bài khấn Đoan ngọ vẫn đủ 4 chỗ điền {ho} {ten} {dc} {ny} (không đổi `bien`)', theo.has('vkd.dn.khan') && JSON.stringify(theo.get('vkd.dn.khan').bien) === JSON.stringify(['ho', 'ten', 'dc', 'ny']));

  console.log('A1 — đối chiếu ảnh chụp chữ gốc KH-ND-3d (luật chủ quán áp lên 11 chuỗi gốc có "rượu")');
  let goc = {};
  try { goc = JSON.parse(docTho('viec/KH-ND-3d/chu_goc.json')); } catch { /* thiếu */ }
  const cu = Object.values(goc).flat().filter((s) => co(s) && !/thức khuya/.test(s));
  const phang = vkd.map((m) => String(m.macDinh).replace(/\s+/g, ' '));
  const lech = cu.map((s) => ap(s.replace(/\s+/g, ' '))).filter((e) => !phang.some((p) => p.includes(e)));
  k('ảnh chụp gốc có đúng 11 chuỗi chứa "rượu" (không kể dòng thức khuya)', cu.length === 11, String(cu.length));
  k('mỗi chuỗi gốc đó, sau khi bỏ đúng chữ rượu / "rượu nếp" → "nếp cẩm", còn nguyên trong danh mục (chữ khác giữ từng ký tự)', cu.length === 11 && lech.length === 0, lech.slice(0, 2).join(' | '));

  console.log('A2 — chỗ cần GIỮ');
  const nguon = docTho('src/noiDung/nd/tienIch.js');
  const lanRuou = (nguon.normalize('NFC').match(/rượu/gi) || []).length;
  k('trong tienIch.js chỉ còn ĐÚNG MỘT lần chữ "rượu" (đếm lần, không đếm dòng): lời khuyên theo mùa `han: "Đồ chiên rán, rượu, thức khuya."`', lanRuou === 1 && nguon.includes('han: "Đồ chiên rán, rượu, thức khuya."'), `${lanRuou} lần`);
  const sha = crypto.createHash('sha256').update(fs.readFileSync(path.join(GOC, 'src/noiDung/tracNghiem.json'))).digest('hex');
  k('tracNghiem.json không đổi (sha256 = bản main d28d56c)', sha === SHA_TRAC_NGHIEM, sha.slice(0, 12));

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
