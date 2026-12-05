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
  ['bỏ hẹn giờ của chiChoDen (nút vị trí treo khi plugin im)', 'src/iphone.js', "const hen = setTimeout(() => xong({ loi: 'HET_GIO' }), ms);", 'const hen = 0;', ''],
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
  ['hẹn giờ 16 s bao cả hộp thoại xin quyền vị trí (vòng soát 1)', 'src/iphone.js', 'const v = await chiChoDen(goi(() => khung().Plugins.Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: VI_TRI_PLUGIN_MS, maximumAge: 0 }), maLoiViTri), HEN_VI_TRI_MS);', 'const v = await Promise.race([goi(() => khung().Plugins.Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: VI_TRI_PLUGIN_MS, maximumAge: 0 }), maLoiViTri), new Promise((x) => setTimeout(() => x({ loi: "HET_GIO" }), 1))]);', ''],
  ['checkPermissions lỗi vị trí đọc thành LOI (bỏ bảng mã ở lời gọi quyền)', 'src/iphone.js', 'const q = await goi(() => khung().Plugins.Geolocation.checkPermissions(), maLoiViTri);', 'const q = await goi(() => khung().Plugins.Geolocation.checkPermissions());', ''],
  ['hàng đợi đồng bộ nhắc không có hẹn giờ (một lời gọi treo chặn đăng xuất)', 'src/iphone.js', 'hang.then(() => chiChoDen(dongBo(ds, tu), HEN_DONG_BO_MS))', 'hang.then(() => dongBo(ds, tu))', ''],
  ['lần đồng bộ cũ trả lời muộn vẫn đặt lại nhắc (bỏ kiểm thứ tự trước getPending / schedule) — vòng 2', 'src/iphone.js', 'const hetHan = () => tu !== thuTu;', 'const hetHan = () => false;', ''],
  ['bỏ chốt hetHan() sau getPending (lần cũ muộn huỷ nhắc của lần mới) — vòng 3', 'src/iphone.js', '  if (hetHan()) return BO_QUA;\n  const cu =', '  const cu =', ''],
  ['bỏ chốt hetHan() trước schedule (lần cũ kẹt ở cancel đặt lại nhắc người trước) — vòng 3', 'src/iphone.js', '  if (hetHan()) return BO_QUA;\n  const d = await', '  const d = await', ''],
  ['kiểm quyền trước khi huỷ (lần mới thoát sớm bỏ sót nhắc người trước) — vòng 3', 'src/iphone.js', '  // HUỶ HẾT trước, kiểm quyền sau', "  if (moi.length) { const q0 = await quyenNhacMay(); if (q0.loi) return q0; if (q0.quyen !== 'cho_phep') return { loi: 'TU_CHOI' }; }\n  // HUỶ HẾT trước, kiểm quyền sau", ''],
  ['khiBam không dự phòng khi khung không mở được link', 'src/iphone.js', 'if (r && r.loi) window.location.href = a.href;', 'if (r && r.loi) { /* bỏ */ }', ''],
  ['khiBam không preventDefault (link ngoài vẫn đi trong khung)', 'src/iphone.js', '  e.preventDefault();\n  // Khung', '  // Khung', ''],
  ['moDuongKhung mở /admin trong khung (bỏ nhánh quanTri)', 'src/App.jsx', 'if (dich.quanTri) { di(taoDuongDan(\'trangchu\')); return; }', '', 'mo-tu-link'],
  ['moDuongKhung bỏ tham số truy vấn của trang (chỉ pathname)', 'src/App.jsx', 'di(dich.chuan);', 'di(u.pathname);', 'mo-tu-link'],
  ['moDuongKhung bỏ nhánh ?ma= (mã nhận điểm rơi mất)', 'src/App.jsx', 'if (ma) { datMaCho(ma); di(taoDuongDan(\'uudai\')); return; }', '', 'mo-tu-link'],
  ['lưu Kế hoạch không đồng bộ nhắc (bỏ dongBoNhac trong luu)', 'src/components/dungKeHoach.js', 'if (ok) dongBoNhac(moi);', '', 'tick-xoa-het'],
  ['đồng bộ nhắc khi chưa biết khách (bỏ điều kiện daBiet — nhắc của người trước)', 'src/App.jsx', 'else if (daBiet) dongBoNhac(); }, [dangNhap, daBiet]);', 'else dongBoNhac(); }, [dangNhap, daBiet]);', 'khach-khac'],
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
