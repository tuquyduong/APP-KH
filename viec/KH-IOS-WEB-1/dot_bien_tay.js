#!/usr/bin/env node
// Đột biến tay KH-IOS-WEB-1 (phiếu D2): mỗi đột biến sửa MỘT chỗ ở src/, chạy bài thử cong_cu/thu_KHIOSWEB1.js, và bài thử PHẢI ĐỎ (thoát ≠ 0).
// Trước hết chạy bản KHÔNG đột biến — phải XANH (đối chứng, ca K5: đường hợp lệ không bị chặn oan). Tệp luôn được trả lại nguyên trạng.
// `ca` = lọc ca trình duyệt (biến CHI_CA của bài thử); rỗng = chỉ phần 1 (không cần trình duyệt).
// Chạy: node viec/KH-IOS-WEB-1/dot_bien_tay.js → mỗi dòng "ĐỎ (đúng) / XANH (SAI — đột biến sống)", dòng cuối "n/m đột biến bị bắt".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const DOT_BIEN = [
  ['trongAppIphone dò user-agent (không theo isNativePlatform / getPlatform)', 'src/iphone.js', "return c?.isNativePlatform?.() === true && c.getPlatform() === 'ios';", "return /iPhone|iPad/.test((typeof navigator !== 'undefined' && navigator.userAgent) || '');", ''],
  ['ngoài khung ném lỗi thay vì { bo_qua: true }', 'src/iphone.js', 'Promise.resolve(BO_QUA));', "Promise.reject(new Error('ngoài khung')));", ''],
  ['goiSanSang gọi 2 lần (bỏ cờ đã báo)', 'src/iphone.js', '  if (daBaoSanSang) return BO_QUA;\n', '', ''],
  ['bỏ hẹn giờ 16 giây của layViTri (nút treo khi plugin im)', 'src/iphone.js', "const hen = setTimeout(() => xong({ loi: 'HET_GIO' }), HEN_VI_TRI_MS);", 'const hen = 0;', ''],
  ['nhắc > 60 (trần TOI_DA_NHAC_MAY nới ra 200)', 'src/nhacMay.js', 'TOI_DA_NHAC_MAY = 60;', 'TOI_DA_NHAC_MAY = 200;', ''],
  ['không huỷ nhắc khi đăng xuất / hết phiên', 'src/App.jsx', 'if (!dangNhap) dongBoNhacMay([]); else if', 'if (!dangNhap) { /* bỏ */ } else if', 'dang-xuat'],
  ['bộ nghe bấm chặn cả link tuquyduong.com và link nội bộ', 'src/iphone.js', "(u.protocol === 'https:' && u.host !== window.location.host && u.hostname !== HOST_APP && u.hostname !== `www.${HOST_APP}`)", "(u.protocol === 'https:')", 'link-ngoai'],
  ['đăng ký sw.js trong khung', 'src/dangKySW.js', 'if (trongAppIphone()) { // trong khung', 'if (false) { // trong khung', 'sw-trong-khung'],
  ['/admin mở trong khung', 'src/pages/QuanTri.jsx', 'return trongAppIphone() ? <VeTrangChu />', 'return false ? <VeTrangChu />', 'admin-trong-khung-admin'],
  ['appUrlOpen nhận cả host lạ', 'src/iphone.js', 'u.hostname === HOST_APP &&', 'true &&', ''],
  ['đường dẫn "//…" lọt qua (duongNoiBo chỉ kiểm "/")', 'src/iphone.js', '/^\\/(?![/\\\\])/.test(d)', '/^\\//.test(d)', ''],
  ['đồng bộ không huỷ nhắc cũ trước khi đặt', 'src/iphone.js', 'if (cu.length) { const h', 'if (false) { const h', ''],
  ['xin quyền ngay trong dongBoNhacMay thay vì TU_CHOI', 'src/iphone.js', "if (q.quyen !== 'cho_phep') return { loi: 'TU_CHOI' };", "if (q.quyen !== 'cho_phep') { const x = await xinQuyenNhacMay(); if (x.quyen !== 'cho_phep') return { loi: 'TU_CHOI' }; }", ''],
  ['quay lại App luôn phát thêm visibilitychange (không gom 1 giây)', 'src/App.jsx', 'if (thuCuoi < luc - GOM_QUAY_LAI_MS) document', 'if (true) document', 'quay-lai-app'],
  ['nhắc quá khứ vẫn được đặt (bỏ lọc moc > bây giờ)', 'src/iphone.js', 'return at && at.getTime() > Date.now() ?', 'return at ?', ''],
];

const chay = (ca) => {
  const r = spawnSync('node', ['cong_cu/thu_KHIOSWEB1.js'], { cwd: GOC, encoding: 'utf8', timeout: 540000, env: { ...process.env, CHI_CA: ca, KHONG_TRINH_DUYET: ca ? '' : '1' } });
  const dong = (r.stdout || '').trim().split('\n').pop();
  return { ma: r.status, dong };
};

const doiChung = chay('');
console.log(`Đối chứng (không đột biến, phần 1): ${doiChung.ma === 0 ? 'XANH (đúng)' : 'ĐỎ (SAI — dừng)'}  ${doiChung.dong}`);
if (doiChung.ma !== 0) process.exit(1);
let bat = 0;
for (const [ten, tep, tim, thay, ca] of DOT_BIEN) {
  const duong = path.join(GOC, tep), goc = fs.readFileSync(duong, 'utf8');
  if (!goc.includes(tim)) { console.log(`KHÔNG ÁP DỤNG ĐƯỢC — ${ten} (không thấy đoạn cần sửa ở ${tep})`); continue; }
  let kq;
  try { fs.writeFileSync(duong, goc.replace(tim, thay)); kq = chay(ca); } finally { fs.writeFileSync(duong, goc); }
  const do_ = kq.ma !== 0;
  if (do_) bat++;
  console.log(`${do_ ? 'ĐỎ (đúng)' : 'XANH (SAI — đột biến sống)'} — ${ten}  [${tep}${ca ? ', ca ' + ca : ''}]  ${kq.dong}`);
}
console.log(`\n${bat}/${DOT_BIEN.length} đột biến bị bắt`);
process.exit(bat === DOT_BIEN.length ? 0 : 1);
