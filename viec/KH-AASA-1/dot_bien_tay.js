#!/usr/bin/env node
// Đột biến chạy tay cho KH-AASA-1 (việc chỉ thêm tệp tĩnh ở public/, không có server/ client/src/ → không dot_bien.py — như KH-VC-2): mỗi cái PHẢI làm cong_cu/thu_KHAASA1.js ĐỎ.
// Dòng đầu "GOC-CHUA-VA" là bằng chứng ĐỎ trên code chưa vá (gỡ cả hai tệp của việc). Bản sao ở thư mục nháp của hệ điều hành; kho không bị sửa.
// Chạy: node viec/KH-AASA-1/dot_bien_tay.js → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(os.tmpdir(), 'dot-bien-kh-aasa-1-'));
const AASA = 'public/.well-known/apple-app-site-association';
const HDR = 'public/_headers';
const BAI = 'cong_cu/thu_KHAASA1.js';
const KHOI_HDR = '/.well-known/apple-app-site-association\n  Content-Type: application/json\n';
const THANH_PHAN = '          { "/": "/admin*", "exclude": true, "comment": "trang quản trị không mở trong App" },\n          { "/": "/*" }\n';

const doc = (f) => fs.readFileSync(path.join(NHAP, f), 'utf8');
const ghi = (f, s) => fs.writeFileSync(path.join(NHAP, f), s);
function thay(f, tu, den) {
  const s = doc(f);
  if (!s.includes(tu)) throw new Error(`KHÔNG tìm thấy chỗ vá trong ${f}: ${tu.slice(0, 40)}`);
  ghi(f, s.replace(tu, den));
}
// Dựng lại bản sao sạch (hai tệp việc + bài thử) trước mỗi đột biến.
function lamSach() {
  fs.rmSync(path.join(NHAP, 'public'), { recursive: true, force: true });
  fs.mkdirSync(path.join(NHAP, 'public/.well-known'), { recursive: true });
  fs.mkdirSync(path.join(NHAP, 'cong_cu'), { recursive: true });
  for (const f of [AASA, HDR, BAI]) fs.copyFileSync(path.join(GOC, f), path.join(NHAP, f));
}

const DOT_BIEN = [
  ['GOC-CHUA-VA (gỡ cả tệp AASA lẫn khối _headers)', () => { fs.rmSync(path.join(NHAP, AASA)); thay(HDR, KHOI_HDR, ''); }],
  ['VS-SAI-TEAM-ID', () => thay(AASA, 'H63NR49G2U', 'H63NR49G2V')],
  ['VS-SAI-BUNDLE', () => thay(AASA, 'com.tuquyduong.app', 'com.tuquyduong.web')],
  ['BV-BO-EXCLUDE-ADMIN', () => thay(AASA, '"exclude": true, ', '')],
  ['VS-DAO-THU-TU-ADMIN-SAU-TAT-CA', () => thay(AASA, THANH_PHAN, '          { "/": "/*" },\n          { "/": "/admin*", "exclude": true, "comment": "trang quản trị không mở trong App" }\n')],
  ['VS-DUOI-JSON', () => fs.renameSync(path.join(NHAP, AASA), path.join(NHAP, AASA + '.json'))],
  ['BV-BO-CONTENT-TYPE', () => thay(HDR, '  Content-Type: application/json\n', '')],
  ['VS-CONTENT-TYPE-SAI', () => thay(HDR, 'Content-Type: application/json', 'Content-Type: application/octet-stream')],
  ['VS-HEADERS-SAI-DUONG', () => thay(HDR, '/.well-known/apple-app-site-association\n', '/.well-known/apple-app-site-association.json\n')],
  ['VS-HEADERS-DOI-THU-TU-KHOI-CU', () => thay(HDR, '/sw.js\n  Cache-Control: no-cache\n/index.html', '/index.html\n  Cache-Control: no-cache\n/sw.js')],
  ['VS-THEM-WEBCREDENTIALS', () => thay(AASA, '  "applinks": {', '  "webcredentials": { "apps": ["H63NR49G2U.com.tuquyduong.app"] },\n  "applinks": {')],
  ['VS-JSON-HONG', () => thay(AASA, '          { "/": "/*" }\n', '          { "/": "/*" },\n')],
];

let sot = 0;
for (const [ten, sua] of DOT_BIEN) {
  lamSach();
  try { sua(); } catch (e) { console.log(`? ${ten}: ${e.message}`); sot++; continue; }
  const r = spawnSync(process.execPath, [BAI], { cwd: NHAP, encoding: 'utf8', timeout: 60000, env: { ...process.env, KHONG_TRINH_DUYET: '1' } });
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  if (!bat) sot++;
}
// Đối chứng: bản KHÔNG đột biến phải xanh (đường hợp lệ không bị chặn oan).
lamSach();
const dc = spawnSync(process.execPath, [BAI], { cwd: NHAP, encoding: 'utf8', timeout: 60000, env: { ...process.env, KHONG_TRINH_DUYET: '1' } });
const dongDc = (dc.stdout || '').trim().split('\n').pop() || '';
console.log(`${dc.status === 0 ? '✓ ĐỐI CHỨNG XANH' : '✗ ĐỐI CHỨNG ĐỎ  '} bản không đột biến  (${dongDc})`);
if (dc.status !== 0) sot++;
fs.rmSync(NHAP, { recursive: true, force: true });
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
