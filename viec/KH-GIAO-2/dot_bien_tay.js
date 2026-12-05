#!/usr/bin/env node
// Đột biến chạy tay cho KH-GIAO-2 (việc chỉ đổi src/, không có server/ client/src/ → không dot_bien.py — như KH-VC-2): mỗi cái PHẢI làm cong_cu/thu_KHGIAO2.js ĐỎ.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (hàm thuần / đọc nguồn); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright).
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục nháp; kho không bị sửa.
// Chạy: node viec/KH-GIAO-2/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
// Đột biến "không có nút Nhận tại quầy" (K2 thứ 4 của phiếu) = BV-KHOA-SAI-KHONG-VE-QUAY (bản 3: giaoHang.js, KhoiGiao.jsx đã vào phạm vi).
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-giao-2-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const D = 'src/datDon.js', G = 'src/pages/GioHang.jsx', H = 'src/hoaDon.js', HK = 'src/components/HoaDonKhach.jsx', GJ = 'src/giaoHang.js', KG = 'src/components/KhoiGiao.jsx', TT = 'src/pages/ThanhToan.jsx';
// Bản 2 (POS đính chính 05.12): báo giá có giam[]; đơn đã đặt chỉ có tờ hoá đơn hoa_don[] (loai "ma_ahamove") → đột biến cho cả hai đường.
const DS = [
  ['BV-KHONG-NHAN-MA-AHAMOVE', [[D, "if (loai === 'ma_ahamove') return nd('giam.maAhamove');", '']]],
  // đảo thứ tự dòng: mọi dòng giảm vẽ TRƯỚC Phí giao (voucher ship / mã Ahamove không còn đứng sau)
  ['VS-DAO-THU-TU-DONG', [[G, 'bg.giam.filter((g) => !laGiamPhiGiao(g)).map(', 'bg.giam.map('], [G, 'bg.giam.filter(laGiamPhiGiao).map(', '[].map(']]],
  // hiện mã (POS lỡ gửi `ma`) cạnh tên dòng
  ['VS-HIEN-MA', [[D, "return nd('giam.maAhamove');", "return nd('giam.maAhamove') + (chu(g.ma) ? ` ${chu(g.ma)}` : '');"]]],
  // App tự trừ lại `tong` của báo giá
  ['VS-TRU-LAI-TONG', [[D, '    tong: r.tong,', '    tong: r.tong - docGiam(r.giam).filter(laGiamPhiGiao).reduce((a, x) => a + x.soTien, 0),']]],
  ['VS-VE-MA-0-DONG', [[D, " && !(g.loai === 'ma_ahamove' && g.so_tien <= 0)", '']]],
  ['VS-VOUCHER-SHIP-KHONG-SAU-PHI', [[D, " || g.loai === 'voucher_ship')", ')']]],
  // bản 2: App đọc giam[] của GET /don/:ma (POS KHÔNG gửi — code chết / đoán trường)
  ['VS-DOC-GIAM-CUA-DON', [[D, '    giao: docGiao(d.giao), // v23: null = nhận tại quán', '    giam: docGiam(d.giam),\n    giao: docGiao(d.giao), // v23: null = nhận tại quán']]],
  // tờ hoá đơn: dòng ma_ahamove không còn thuộc nhóm tiền; không tô GIẢM; tô cả Phí giao
  ['BV-HOADON-KHONG-NHOM-TIEN', [[H, "'giam_ma', 'ma_ahamove', 'phi_giao'", "'giam_ma', 'phi_giao'"]]],
  ['VS-LA-DONG-GIAM-THIEU-MA-AHAMOVE', [[H, " || loai === 'ma_ahamove');", ');']]],
  ['VS-LA-DONG-GIAM-CA-PHI-GIAO', [[H, " || loai === 'ma_ahamove');", " || loai === 'ma_ahamove' || loai === 'phi_giao');"]]],
  ['BV-HOADON-KHACH-KHONG-GOI-LA-DONG-GIAM', [[HK, 'const giam = laDongGiam(d.loai);', "const giam = d.loai.startsWith('giam_');"]]],
  // Bản 3 (phiếu thêm giaoHang.js, KhoiGiao.jsx): AHAMOVE_KHOA_SAI + dòng nhỏ giam_ma_ahamove ở báo phí
  ['BV-KHOA-SAI-KHONG-VE-QUAY', [[GJ, "AHAMOVE_KHOA_SAI: 'quay', // v28: khoá Ahamove của quán sai — khách bấm lại không được", '']]],
  ['VS-KHOA-SAI-HIEN-CHU-POS', [[KG, "{ chu: nd('loi.AHAMOVE_KHOA_SAI'), viec, khoa: 'loi.AHAMOVE_KHOA_SAI' }", '{ chu: e.message, viec }']]],
  ['BV-BAO-PHI-KHONG-DOC-GIAM-MA', [[GJ, '...(so(r.giam_ma_ahamove) && r.giam_ma_ahamove > 0 ? { giamMaAhamove: r.giam_ma_ahamove } : {}),', '']]],
  ['VS-BAO-PHI-GIAM-MA-0-HOAC-AM', [[GJ, ' && r.giam_ma_ahamove > 0 ?', ' ?']]],
  ['BV-DONG-NHO-KHONG-DATA-ND', [[KG, " {...ndDau('gh.phi.giamMa')}", '']]],
];
const TRINH_DUYET = [
  ['BV-MA-AHAMOVE-KHONG-SUA-DUOC', [[G, "g.loai === 'ma_ahamove' ? ndDau('giam.maAhamove') : {}", '{}']]],
  ['BV-HOADON-KHACH-KHONG-TO-DISCOUNT', [[HK, "${giam ? ' discount' : ''}", '']]],
  ['VS-TRU-PHI-BAO-PHI', [[KG, 'dinhDangGia(bp.phi) })}</b>', 'dinhDangGia(bp.phi - (bp.giamMaAhamove || 0)) })}</b>']]],
  ['VS-KHOA-SAI-KHONG-DATA-ND', [[KG, "ndDau(loi.khoa || 'tt.thongBao')", "ndDau('tt.thongBao')"]]],
  ['VS-DONG-NHO-HIEN-KHI-KHONG-CO-MA', [[KG, '{bp.giamMaAhamove && <small', '{true && <small']]],
  // soát vòng 3: bấm "Nhận tại quầy" phải xoá lỗi cũ (chọn lại Giao không còn câu "tạm ngưng")
  ['BV-VE-QUAY-KHONG-XOA-LOI', [[TT, 'veQuay={() => { kg.sua(); datChonGiao(false); }}', 'veQuay={() => datChonGiao(false)}']]],
];

function chay(ten, sua, trinhDuyet) {
  const goc = new Map();
  for (const [tep, tu, den] of sua) {
    const f = path.join(NHAP, tep), cu = goc.get(f) ?? fs.readFileSync(f, 'utf8');
    if (!goc.has(f)) goc.set(f, cu);
    const nay = fs.readFileSync(f, 'utf8');
    if (!nay.includes(tu)) { console.log(`? ${ten}: KHÔNG tìm thấy chỗ vá trong ${tep}`); for (const [g, v] of goc) fs.writeFileSync(g, v); return false; }
    fs.writeFileSync(f, nay.replace(tu, den));
  }
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHGIAO2.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}
let sot = 0;
// Đối chứng: bản chưa vá đột biến phải XANH.
{
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHGIAO2.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: process.argv.includes('--trinh-duyet') ? '' : '1' } });
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  console.log(`${r.status === 0 ? '✓ ĐỐI CHỨNG XANH' : '✗ ĐỐI CHỨNG ĐỎ'}  (${dong})`);
  if (r.status !== 0) sot++;
}
for (const [ten, sua] of DS) if (!chay(ten, sua, false)) sot++;
if (process.argv.includes('--trinh-duyet')) for (const [ten, sua] of TRINH_DUYET) if (!chay(ten, sua, true)) sot++;
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
