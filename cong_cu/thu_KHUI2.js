#!/usr/bin/env node
// THỬ KH-UI-2 — hàm thuần (dinhDang.js, maBill.js, menuLoc.js), nội dung, PWA. Không mạng, không DOM.
// Chạy: node cong_cu/thu_KHUI2.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const doc = (f) => fs.readFileSync(path.join(GOC, f), 'utf8');
const lietKe = (thuMuc, re) => fs.readdirSync(path.join(GOC, thuMuc)).filter((f) => re.test(f)).sort().map((f) => `${thuMuc}/${f}`);
const cssTatCa = () => lietKe('src/giaoDien', /\.css$/).map(doc).join('\n'); // demo_*.css (bản chép demo) + giaoDien.css (phần riêng)

// Kích thước PNG đọc từ phần đầu file (IHDR: byte 16–23).
function kichThuocPng(f) {
  const b = fs.readFileSync(path.join(GOC, f));
  if (b.length < 24 || b.toString('latin1', 1, 4) !== 'PNG') return null;
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

(async () => {
  const d = await nap('src/dinhDang.js');
  const m = await nap('src/maBill.js');
  const l = await nap('src/menuLoc.js');

  console.log('— A1 ghép địa chỉ POS');
  k('gốc đặt, bỏ / thừa cuối', d.ghepDiaChi('https://pos-tuquyduong.io.vn/', '/menu') === 'https://pos-tuquyduong.io.vn/api/kh/menu');
  k('gốc nhiều / cuối', d.ghepDiaChi('https://pos.example///', '/toi') === 'https://pos.example/api/kh/toi');
  k('gốc không đặt → cùng gốc', d.ghepDiaChi(undefined, '/toi') === '/api/kh/toi' && d.ghepDiaChi('', '/toi') === '/api/kh/toi');
  k('gốc có khoảng trắng', d.ghepDiaChi('  https://pos.example/ ', '/diem') === 'https://pos.example/api/kh/diem');

  console.log('— A2 chọn lời lỗi');
  k('có code + error → nguyên lời POS', d.loiTheoCode('MA_SAI', 'Mã không đúng') === 'Mã không đúng');
  k('500 chỉ có error (không code) → lời chung, KHÔNG lời máy', d.loiTheoCode(undefined, 'SQLITE_ERROR: no such table') === d.loiTheoCode('LOI_MAY_CHU') && !/SQLITE/.test(d.loiTheoCode(undefined, 'SQLITE_ERROR')));
  k('không code, không error → lời chung', /Máy chủ/.test(d.loiTheoCode(undefined, undefined)));
  k('mất mạng → lời dự phòng', /mạng/.test(d.loiTheoCode('MANG_LOI')));
  k('code lạ không có error → lời chung', d.loiTheoCode('MA_LA', '') === 'Có lỗi xảy ra. Thử lại sau.');

  console.log('— C3 đọc / chuẩn hoá mã');
  k('mã đúng', m.chuanHoaMa('AB12CD') === 'AB12CD');
  k('chữ thường → hoa', m.chuanHoaMa('ab12cd') === 'AB12CD');
  k('cắt khoảng trắng', m.chuanHoaMa('  ab12cd \n') === 'AB12CD');
  k('dấu cách ở giữa → bỏ', m.chuanHoaMa('AB 12') === '');
  k('ký tự lạ / có dấu → bỏ', m.chuanHoaMa('AB-12') === '' && m.chuanHoaMa('ÁB12') === '' && m.chuanHoaMa('AB12<script>') === '');
  k('rỗng / null → rỗng', m.chuanHoaMa('') === '' && m.chuanHoaMa(null) === '' && m.chuanHoaMa(undefined) === '');
  k('32 ký tự nhận, 33 bỏ', m.chuanHoaMa('A'.repeat(32)) === 'A'.repeat(32) && m.chuanHoaMa('A'.repeat(33)) === '');
  k('địa chỉ ?ma=', m.docMaTuDiaChi('?ma=ab12cd') === 'AB12CD');
  k('địa chỉ có tham số khác', m.docMaTuDiaChi('?utm=x&ma=ab12cd&fbclid=1') === 'AB12CD');
  k('địa chỉ không có ma / ma rỗng / ma sai dạng', m.docMaTuDiaChi('') === '' && m.docMaTuDiaChi('?x=1') === '' && m.docMaTuDiaChi('?ma=') === '' && m.docMaTuDiaChi('?ma=a%20b') === '');
  k('bỏ ma, giữ tham số khác', m.boMaKhoiDiaChi('?utm=x&ma=ab12cd') === '?utm=x' && m.boMaKhoiDiaChi('?ma=ab12cd') === '');

  k('điểm 1250 → 1.250, không phải số → rỗng', d.dinhDangSo(1250) === '1.250' && d.dinhDangSo(0) === '0' && d.dinhDangSo(undefined) === '');
  console.log('— Che SĐT, lời chào');
  k('che giữa', d.cheSdt('0901234567') === '090 xxx 4567');
  k('SĐT có dấu cách / +84 vẫn che', d.cheSdt('090 123 4567') === '090 xxx 4567');
  k('SĐT thiếu → rỗng (không bịa)', d.cheSdt('') === '' && d.cheSdt(null) === '' && d.cheSdt('123') === '');
  k('chào theo (giờ, xưng hô, tên) — KH-UI-3b; chi tiết ở thu_KHUI3b.js', d.loiChao('', null, 'Nguyễn Linh') === 'Chào Nguyễn Linh!' && d.loiChao('', '', '') === 'Chào bạn!' && d.loiChao(null, null, null) === 'Chào bạn!');

  console.log('— B6 tìm món');
  const ds = [
    { ma: 'A1', ten: 'Trà Đông Y', nhom: 'Trà' },
    { ma: 'A2', ten: 'Cà phê sữa', nhom: 'Cà phê' },
    { ma: 'A3', ten: 'Nước sâm Đậu', nhom: 'Khác' },
  ];
  k('bỏ dấu', l.boDau('Đông Ý Ấm') === 'dong y am');
  k('tìm không dấu ra món có dấu', l.timMon(ds, 'tra dong').map((x) => x.ma).join() === 'A1');
  k('tìm có dấu', l.timMon(ds, 'Cà phê').map((x) => x.ma).join() === 'A2');
  k('tìm "d" ra Đ', l.timMon(ds, 'dau').map((x) => x.ma).join() === 'A3');
  k('ô trống → giữ nguyên', l.timMon(ds, '  ').length === 3);
  k('không thấy → rỗng', l.timMon(ds, 'xyz').length === 0);
  k('nhóm theo nhom, thiếu → Khác', JSON.stringify(l.nhomTheoTen([...ds, { ma: 'A4', ten: 'X' }]).map(([t, v]) => [t, v.length])) === '[["Trà",1],["Cà phê",1],["Khác",2]]');

  console.log('— D2 lọc theo nhu cầu');
  // KH-ND-2: nhu cầu từng món đọc từ `nhu_cau[]` của POS (bỏ bảng tạm noiDung/mon.js) — chi tiết ở thu_KHND2.js.
  const nc = (await nap('src/noiDung/nhuCau.js')).NHU_CAU;
  const dsNc = [{ ...ds[0], nhu_cau: ['ngu_ngon', 'am_bung'] }, { ...ds[1], nhu_cau: ['tinh_tao', 'constructor'] }, ds[2]];
  k('bản tạm noiDung/mon.js đã bỏ (KH-ND-2)', !fs.existsSync(path.join(GOC, 'src/noiDung/mon.js')));
  k('menu không món nào có nhu_cau → không món nào, mọi ô nhu cầu ẩn', l.locTheoNhuCau(ds, 'ngu_ngon').length === 0 && l.nhuCauCoMon(nc, ds).length === 0);
  k('món có nhu_cau → lọc đúng', l.locTheoNhuCau(dsNc, 'ngu_ngon').map((x) => x.ma).join() === 'A1' && l.locTheoNhuCau(dsNc, 'tinh_tao').map((x) => x.ma).join() === 'A2');
  k('chỉ giữ ô có món', l.nhuCauCoMon(nc, dsNc).map((x) => x.ten).join() === 'Ngủ ngon,Ấm bụng,Tỉnh táo');
  k('mã POS lạ "constructor" không thuộc danh sách nhu cầu → bỏ, không nổ (nhuCauMon tra bằng Map)', (await nap('src/monPos.js')).nhuCauMon(dsNc[1], nc).map((x) => x.ten).join() === 'Tỉnh táo');
  k('6 nhóm nhu cầu như demo', nc.length === 6 && nc.every((n) => n.ten && fs.existsSync(path.join(GOC, 'public', n.anh))));
  const lh = (await nap('src/noiDung/lienHe.js')).LIEN_HE;
  k('liên hệ để trống (chưa có số thật)', !lh.dienThoai && !lh.zalo && !lh.email);
  k('không chữ mẫu của demo (1900 xxxx, support@) trong src/', !/1900\s*x|support@/i.test(['src/App.jsx', 'src/pages/TaiKhoan.jsx', 'src/noiDung/lienHe.js'].map(doc).join('\n')));

  console.log('— E PWA');
  for (const [f, n] of [['bieu-tuong-192.png', 192], ['bieu-tuong-512.png', 512], ['bieu-tuong-180.png', 180]]) {
    const kt = kichThuocPng(`public/anh/${f}`);
    k(`${f} đúng ${n}×${n}`, !!kt && kt[0] === n && kt[1] === n, JSON.stringify(kt));
  }
  let mf = null;
  try { mf = JSON.parse(doc('public/manifest.webmanifest')); } catch { /* hỏng */ }
  k('manifest đọc được', !!mf);
  if (mf) {
    k('manifest: tên, lang, start_url, display', mf.name === 'Tứ Quý Đường' && mf.short_name === 'Tứ Quý Đường' && mf.lang === 'vi' && mf.start_url === '/' && mf.display === 'standalone');
    // Màu cuối cùng (sau cascade) của demo: --pink-dark (nút, tab) và nền thân trang. Biến cuối cùng trong demo_*.css thắng.
    const cssDemo = cssTatCa();
    const bien = (t) => [...cssDemo.matchAll(new RegExp(`--${t}:\\s*(#[0-9a-fA-F]{6})`, 'g'))].pop()?.[1];
    const nenThan = (/body, \.phone\{\s*background:\s*(#[0-9a-fA-F]{6})/.exec(cssDemo) || [])[1];
    k('manifest: theme_color / background_color theo màu của demo', mf.theme_color.toLowerCase() === (bien('pink-dark') || '').toLowerCase() && mf.background_color.toLowerCase() === (nenThan || '').toLowerCase(), `${bien('pink-dark')} ${nenThan}`);
    const bieuTuong = mf.icons || [];
    k('manifest: biểu tượng 192 và 512 có file thật đúng cỡ', [192, 512].every((n) => {
      const i = bieuTuong.find((x) => x.sizes === `${n}x${n}`);
      const kt = i && kichThuocPng(i.src.replace(/^\//, 'public/'));
      return kt && kt[0] === n && kt[1] === n;
    }));
  }
  const html = doc('index.html');
  k('index.html: link manifest', /<link rel="manifest" href="\/manifest\.webmanifest"/.test(html));
  k('index.html: apple-touch-icon 180', /rel="apple-touch-icon"[^>]*180x180[^>]*bieu-tuong-180\.png/.test(html));
  k('index.html: theme-color + viewport-fit=cover', /name="theme-color"/.test(html) && /viewport-fit=cover/.test(html));
  k('index.html: chỉ phông Inter (display=swap) ngoài app', (html.match(/https:\/\/[^"'\s)]+/g) || []).every((u) => /^https:\/\/fonts\.(googleapis|gstatic)\.com/.test(u)) && /family=Inter[^"]*display=swap/.test(html));
  k('E2 service worker chỉ đăng ký qua src/dangKySW.js', fs.existsSync(path.join(GOC, 'public', 'sw.js')) && fs.existsSync(path.join(GOC, 'src', 'dangKySW.js'))
    && /serviceWorker\.register\(/.test(doc('src/dangKySW.js')) && !/serviceWorker/.test(['src/App.jsx', 'index.html', 'src/main.jsx'].map(doc).join('\n')));

  console.log('— D1 ảnh');
  const tepAnh = fs.readdirSync(path.join(GOC, 'public', 'anh'));
  const tong = tepAnh.reduce((s, f) => s + fs.statSync(path.join(GOC, 'public', 'anh', f)).size, 0);
  k(`tổng ảnh ≤ 2 MB (${Math.round(tong / 1024)} KB)`, tong <= 2 * 1024 * 1024);
  const tepSrc = ['src/App.jsx', 'src/dinhDang.js', ...lietKe('src/pages', /\.jsx$/), ...lietKe('src/components', /\.jsx$/)];
  k('không base64 ảnh trong src/', !/data:image\//.test([...tepSrc, 'src/giaoDien/giaoDien.css'].map(doc).join('\n')));
  k('ảnh lớn trong CSS đã tách ra file (không base64 trong demo_*.css)', !/base64/.test(cssTatCa()));

  console.log('— B / F quy ước giao diện (đọc mã nguồn)');
  const css = cssTatCa();
  const riengApp = doc('src/giaoDien/giaoDien.css');
  k('F1 khung giữa tối đa 720px, nền thương hiệu từ 600px', /--khung-rong:\s*720px/.test(riengApp) && /\.phone\{\s*max-width:var\(--khung-rong\)/.test(riengApp) && /@media \(min-width:600px\)\{\s*body\{\s*background:var\(--pink-deep\)/.test(riengApp));
  k('F2 ảnh có aspect-ratio + object-fit: cover', /aspect-ratio/.test(css) && /object-fit:\s*cover/.test(css));
  k('F2 banner có chữ + nút (hero-banner) không thấp hơn 10,5rem dù khoá tỉ lệ', /\.hb-one \.hero-banner\{\s*min-height:10\.5rem/.test(riengApp));
  k('F3 nút chạm ≥ 44px (nới vùng bấm nút tròn 36px) + safe-area', /\.back-btn::after[^{]*\{[^}]*inset:-4px/.test(riengApp) && /env\(safe-area-inset-bottom/.test(css));
  k('F4 100dvh có dự phòng 100vh', /height:\s*100vh;\s*height:\s*100dvh/.test(css));
  k('B1 tôn trọng prefers-reduced-motion', /prefers-reduced-motion:\s*reduce/.test(css));
  k('B3 thanh tab 5 mục như demo, có Giỏ hàng (KH-MUA-1)', (() => { const t = doc('src/components/ThanhTab.jsx'); return (t.match(/\['[a-z]+', 'nhA-/g) || []).length === 5 && /chu\('tab\.giohang', [^,]+, 'Giỏ hàng'\)/.test(doc('src/noiDung/nd/khungChung.js')); })()); // KH-ND-3a: tên tab ở danh mục nội dung
  k('B11 không new Date(chuỗi giờ POS) trong src/', !/new Date\(/.test(tepSrc.map(doc).join('\n')));
  k('C1 mã ?ma= xoá khỏi địa chỉ, không lưu localStorage', /replaceState/.test(doc('src/App.jsx')) && !/localStorage[^\n]*(ma|MA)\b/.test(doc('src/App.jsx')));

  console.log('— V4 không chữ "nợ"');
  const moi = [...tepSrc, ...lietKe('src/noiDung', /\.js$/), 'src/menuLoc.js', 'index.html'].map(doc).join('\n');
  k('không chữ "nợ" / "Còn nợ" trong src/ và index.html', !/(^|[^\p{L}])nợ([^\p{L}]|$)/iu.test(moi));

  console.log('— V5 âm thanh màn mở');
  const mp3 = path.join(GOC, 'public', 'am_thanh', 'man_dau.mp3');
  k('file âm thanh có và ≤ 150 KB', fs.existsSync(mp3) && fs.statSync(mp3).size > 10 * 1024 && fs.statSync(mp3).size <= 150 * 1024);
  const manDau = doc('src/components/ManDau.jsx');
  k('âm thanh mặc định TẮT, nhớ trong phiên (sessionStorage)', /useState\(\(\) => doc\(KHOA_AM_THANH\) !== 'on'\)/.test(manDau) && /sessionStorage/.test(manDau) && !/localStorage/.test(manDau));

  console.log('— V6 Menu giữ trạng thái');
  const dh = await nap('src/dieuHuong.js');
  k('quay lại Menu từ màn con → vị trí đã lưu', dh.viTriCuonKhiDoiMan({ tab: 'menu', coManCon: false, quayLaiMenu: true, daLuu: 700 }) === 700);
  k('đổi tab / mở màn con / vào Menu bằng tab → về đầu', dh.viTriCuonKhiDoiMan({ tab: 'menu', coManCon: true, quayLaiMenu: true, daLuu: 700 }) === 0
    && dh.viTriCuonKhiDoiMan({ tab: 'uudai', coManCon: false, quayLaiMenu: true, daLuu: 700 }) === 0
    && dh.viTriCuonKhiDoiMan({ tab: 'menu', coManCon: false, quayLaiMenu: false, daLuu: 700 }) === 0);
  const app = doc('src/App.jsx');
  k('Menu giữ trong cây (daVaoMenu), chỉ ẩn khi sang màn con', /daVaoMenu && <Menu hien=\{taiTab\('menu'\)\}/.test(app));

  console.log('— Nút giả trên div (bam): Enter + Space, không nổi bọt lên thẻ cha');
  const { bam } = await nap('src/components/bam.js');
  const gia = (key) => { const s = { goi: 0, chan: 0, boMacDinh: 0, key, preventDefault() { this.boMacDinh++; }, stopPropagation() { this.chan++; } }; return s; };
  let goi = 0; const b = bam(() => { goi++; });
  const e1 = gia('Enter'); b.onKeyDown(e1); const e2 = gia(' '); b.onKeyDown(e2); const e3 = gia('a'); b.onKeyDown(e3);
  k('Enter và Space bấm được, chặn nổi bọt; phím khác bỏ qua', goi === 2 && e1.chan === 1 && e2.chan === 1 && e2.boMacDinh === 1 && e3.chan === 0 && b.role === 'button' && b.tabIndex === 0);
  const tk = doc('src/pages/TaiKhoan.jsx');
  k('số Voucher không dựa trường `status` ngoài hợp đồng', !/status/.test(tk) && !/status === 'available'/.test(doc('src/pages/UuDai.jsx')));
  k('Menu tự làm mới khi bấm tab (lanVao), không khi quay lại từ màn con', /lanTruoc\.current !== lanVao/.test(doc('src/pages/Menu.jsx')) && /datLanVaoMenu/.test(app));
  k('đăng xuất và 401 dùng chung donPhien (401 qua hetPhien — KH-SUA-TONG-1 T-02: báo rồi gọi donPhien)', /datKhiHetPhien\(hetPhien\)/.test(app) && /const hetPhien = \(\) => \{[^\n]*donPhien\(\); \};/.test(app) && /donPhien\(\);\s*\};/.test(app.replace(/\n/g, ' ')));

  console.log('— V9 biểu tượng, nhóm món');
  k('nhóm món theo tên: Trà / Ép / Cà phê / Dưỡng sinh / Hoa quả → biểu tượng demo', [['Trà Đông Y', 'gaiwan'], ['Nước ép Rau Củ Quả Thực Dưỡng', 'drop'], ['Cà phê', 'phin'], ['Dưỡng Sinh – Dưỡng Thể', 'jar'], ['Hoa quả', 'fruit']].every(([n, ic]) => l.bieuTuongNhom(n).ic === ic));
  k('nhóm lạ / thiếu → mặc định (không bịa)', l.bieuTuongNhom('Combo').ic === 'cabinet' && l.bieuTuongNhom(undefined).ic === 'cabinet' && l.bieuTuongNhom('Trạm').ic === 'cabinet');
  const lienHe = await nap('src/noiDung/lienHe.js');
  k('mục Hỗ trợ ẩn khi liên hệ trống, hiện khi có', lienHe.coLienHe({ dienThoai: '', zalo: '', email: '' }) === false && lienHe.coLienHe({ dienThoai: '', zalo: '0900', email: '' }) === true);
  // mọi biểu tượng app gọi đều có trong sprite của index.html hoặc bộ sprite mua hàng src/noiDung/bieuTuongMua.js (cả hai chép từ demo)
  const spriteMua = fs.existsSync(path.join(GOC, 'src/noiDung/bieuTuongMua.js')) ? doc('src/noiDung/bieuTuongMua.js').replace(/\\"/g, '"') : '';
  const sprite = doc('index.html') + spriteMua;
  const id = [...sprite.matchAll(/<symbol\b[^>]*\bid="([^"]+)"/g)].map((m) => m[1]);
  const can = new Set();
  for (const m of tepSrc.map(doc).join('\n').matchAll(/<(Ico|Med|En)\b[^>]*\bten="([^"]+)"/g)) can.add(`${{ Ico: 'i', Med: 'm', En: 'p' }[m[1]]}-${m[2]}`);
  for (const m of doc('src/components/ThanhTab.jsx').matchAll(/'(nhA-[a-z]+)'/g)) can.add(m[1]);
  for (const n of (await nap('src/noiDung/nhuCau.js')).NHU_CAU) can.add(`i-${n.bieuTuong}`);
  for (const m of doc('src/menuLoc.js').matchAll(/ic: '([a-z-]+)'/g)) can.add(`p-${m[1]}`);
  for (const m of doc('src/pages/Menu.jsx').matchAll(/ic: '([a-z-]+)'|ic: NHOM_MAC_DINH/g)) if (m[1]) can.add(`p-${m[1]}`);
  const thieu = [...can].filter((x) => !id.includes(x));
  k(`sprite index.html đủ ${can.size} biểu tượng app dùng`, can.size > 20 && thieu.length === 0, thieu.join(', '));

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.log('✗ ' + e.message); console.log('\n0 đạt · 1 hỏng'); process.exit(1); });
