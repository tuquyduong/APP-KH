#!/usr/bin/env node
// Đột biến chạy tay cho KH-CHU-MA-1 (việc chỉ đổi src/, không có dot_bien.py — như KH-ADMIN-1): mỗi cái PHẢI làm bài thử thu_KHCHUMA1.js ĐỎ.
// Chạy trong thư mục nháp (bản sao), file thật không bị đụng. Phần 1 của bài đủ bắt mọi đột biến → chạy KHONG_TRINH_DUYET=1 cho nhanh; --trinh-duyet chạy thêm Chromium.
// Chạy: node viec/KH-CHU-MA-1/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-chu-ma-1-')); // thư mục nháp mới mỗi lần chạy
for (const d of ['src', 'cong_cu', 'thiet_ke', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const DD = 'src/dinhDang.js', IDX = 'src/noiDung/nd/index.js', LQ = 'src/noiDung/nd/loiQuay.js';
const CHUQUAN = "  const chuQuan = MA_LOI_QUAY.has(code) ? nd(`loiQuay.${code}`).trim() : '';\n  if (chuQuan) return chuQuan;\n";
const LOI = "  if (typeof error === 'string' && error.trim()) return error;\n";
const DOT_BIEN = [
  // vá sai: làm đúng ý nhưng sai cách
  ['VS-DOI-THU-TU-O-VA-LOI-QUAY', DD, CHUQUAN + LOI, LOI + CHUQUAN],
  ['VS-KHONG-TRIM-O', DD, "nd(`loiQuay.${code}`).trim()", 'nd(`loiQuay.${code}`)'],
  ['VS-TRA-O-CHO-MOI-MA', DD, "MA_LOI_QUAY.has(code) ? nd(`loiQuay.${code}`)", 'true ? nd(`loiQuay.${code}`)'],
  ['VS-KHONG-CODE-DUNG-LOI-CHUNG', DD, "if (!code) return nd('loi.LOI_MAY_CHU');", "if (!code) return nd('loi.chung');"],
  ['VS-TEN-MUC-MAT-CHU-TRONG', LQ, '— trống = dùng lời của quầy', '— mặc định'],
  ['VS-MUC-CO-CHO-DIEN', LQ, "loai: 'chu', macDinh: '', toiDa: 200,", "loai: 'chu', macDinh: '', toiDa: 200, bien: ['so'],"],
  // bỏ vá: gỡ chỗ vá
  ['BV-BO-NHANH-KHONG-CODE', DD, "  if (!code) return nd('loi.LOI_MAY_CHU');\n", ''],
  ['BV-BO-NHOM-KHOI-DANH-MUC', IDX, '...GIAO_HANG, ...LOI_QUAY]', '...GIAO_HANG]'],
  ['BV-BO-MA-VI-KHONG-DU', LQ, "  VI_KHONG_DU: 'Ví không đủ tiền',\n", ''],
];

function chay(ten, tep, tu, den, trinhDuyet) {
  const f = path.join(NHAP, tep), goc = fs.readFileSync(f, 'utf8');
  if (!goc.includes(tu)) { console.log(`? ${ten}: KHÔNG tìm thấy chỗ vá trong ${tep}`); return false; }
  fs.writeFileSync(f, goc.replace(tu, den));
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHCHUMA1.js'], { cwd: NHAP, encoding: 'utf8', timeout: 300000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  fs.writeFileSync(f, goc);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}

// Đối chứng: chưa đột biến thì bài thử phải XANH (đỏ sẵn thì "bắt được" vô nghĩa).
const dc = spawnSync(process.execPath, ['cong_cu/thu_KHCHUMA1.js'], { cwd: NHAP, encoding: 'utf8', timeout: 300000, env: { ...process.env, KHONG_TRINH_DUYET: '1' } });
console.log(`ĐỐI CHỨNG (không đột biến): ${dc.status === 0 ? 'XANH' : 'ĐỎ'} — ${(dc.stdout || '').trim().split('\n').pop()}`);
let sot = dc.status === 0 ? 0 : 99;
if (!sot) for (const [ten, tep, tu, den] of DOT_BIEN) if (!chay(ten, tep, tu, den, false)) sot++;
if (!sot && process.argv.includes('--trinh-duyet')) {
  // Chromium: ca "gõ đè" phải đỏ khi loiTheoCode không tra ô
  if (!chay('VS-O-KHONG-DEN-MAN-HINH', DD, '  if (chuQuan) return chuQuan;\n', '', true)) sot++;
}
fs.rmSync(NHAP, { recursive: true, force: true });
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
