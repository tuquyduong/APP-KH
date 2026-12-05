#!/usr/bin/env node
// Chụp ảnh 390 BẢNG SỬA của một ô "Báo lỗi từ quầy" ở Chế độ sửa (K3). Trên nhánh này CHƯA có src/noiDung/manNhom.js (KH-ADMIN-2) nên chưa có đường bấm tới ô từ "Chữ của màn này" —
// script làm trong BẢN SAO ở thư mục nháp: mượn bài thử thu_KHADMIN1.js (kho nội dung giả + đăng nhập quản trị sẵn), thêm vài dòng gắn tạm `data-nd="loiQuay.VI_KHONG_DU"` vào một chữ
// trên Trang chủ để hiện bút ✎, mở bảng, chụp. File thật không bị đụng. Chạy: node viec/KH-CHU-MA-1/chup_bang_sua.js → viec/KH-CHU-MA-1/so_anh/bang_sua_loi_quay_390.png
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const DICH = path.join(__dirname, 'so_anh');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'chup-kh-chu-ma-1-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'package.json', 'index.html', 'viec/KH-ADMIN-1/hop_dong_nd_v1.md']) {
  fs.mkdirSync(path.dirname(path.join(NHAP, d)), { recursive: true });
  fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
}
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));
fs.mkdirSync(DICH, { recursive: true });

const f = path.join(NHAP, 'cong_cu/thu_KHADMIN1.js');
let s = fs.readFileSync(f, 'utf8');
const neo1 = "const ANH_DIR = path.join(GOC, 'viec/KH-ADMIN-1/so_anh');";
const neo2 = "    await anh(t, '390_trangchu_dang_sua');\n";
if (!s.includes(neo1) || !s.includes(neo2)) { console.log('Không tìm thấy chỗ neo trong thu_KHADMIN1.js — bài thử đã đổi, sửa script này.'); process.exit(2); }
s = s.replace(neo1, `const ANH_DIR = ${JSON.stringify(DICH)};`);
s = s.replace(neo2, neo2 + `    await t.evaluate(() => { const el = document.querySelector('.today b'); if (el) { el.setAttribute('data-nd', 'loiQuay.VI_KHONG_DU'); el.style.opacity = '1'; } });
    await moBut(t, 'loiQuay.VI_KHONG_DU');
    await anh(t, 'bang_sua_loi_quay_390');
    await t.click('[data-bang-sua="loiQuay.VI_KHONG_DU"] .cs-h button');
    await t.evaluate(() => { const el = document.querySelector('.today b'); if (el) { el.setAttribute('data-nd', 'today.t'); el.style.opacity = ''; } });
`);
fs.writeFileSync(f, s);
const r = spawnSync(process.execPath, ['cong_cu/thu_KHADMIN1.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, LUU_ANH: '1' } });
console.log((r.stdout || '').split('\n').filter((d) => /^\s*✗/.test(d)).map((d) => d.slice(0, 200)).concat((r.stdout || '').trim().split('\n').slice(-1)).join('\n'));
for (const g of fs.readdirSync(DICH)) if (!/^bang_sua_loi_quay_/.test(g) && !/^loi-quay-/.test(g)) fs.rmSync(path.join(DICH, g)); // chỉ giữ ảnh của việc này
fs.rmSync(NHAP, { recursive: true, force: true });
console.log(fs.existsSync(path.join(DICH, 'bang_sua_loi_quay_390.png')) ? 'ĐÃ CHỤP bang_sua_loi_quay_390.png' : 'KHÔNG chụp được');
