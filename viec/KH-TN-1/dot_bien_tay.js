#!/usr/bin/env node
// Đột biến chạy tay cho KH-TN-1 (việc chỉ đổi src/, không có server/ client/src/ → không dot_bien.py — như KH-HUY-1): mỗi cái PHẢI làm cong_cu/thu_KHTN1.js ĐỎ.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1 (hàm thuần / kết xuất / đọc nguồn); nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright).
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục nháp; kho không bị sửa.
// Đối chứng: chạy KHÔNG đột biến phải XANH (dòng "ĐỐI CHỨNG" đầu tiên).
// Chạy: node viec/KH-TN-1/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-tn-1-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const L = 'src/tracNghiemLuu.js', H = 'src/dungTracNghiem.js', M = 'src/pages/TracNghiemKetQua.jsx', T = 'src/components/KhoiTheChat.jsx';
const TN = 'src/tracNghiem.js', LAM = 'src/pages/TracNghiemLam.jsx', TK = 'src/noiDung/nd/taiKhoan.js', MENU = 'src/noiDung/tracNghiemMenu.json';
// Bản 2: đưa ketLuan nhận / trả lại `anToan` — nền cho các đột biến "phần an toàn còn sống" (ketLuan phải mang nó thì khung vàng / gợi ý an toàn mới có chỗ dựa).
const KL_NHAN_AN_TOAN = [[TN, 'export function ketLuan(DL, t, { gioiTinh, khiHau }) {', 'export function ketLuan(DL, t, { gioiTinh, khiHau, anToan = [] }) {'], [TN, 'many: main.length >= 3, khiHau, gioiTinh,', 'many: main.length >= 3, khiHau, anToan: anToan.slice(), gioiTinh,']];
const DS = [
  // Gợi ý hiện sai lúc
  ['VS-GOI-Y-HIEN-KHI-DUOI80', [[L, "hienGoiYTheChat = (phuHop) => phuHop === 'tren80'", "hienGoiYTheChat = (phuHop) => phuHop === 'tren80' || phuHop === 'duoi80'"]]],
  ['VS-GOI-Y-HIEN-KHI-CHUA-TRA-LOI', [[L, "hienGoiYTheChat = (phuHop) => phuHop === 'tren80'", "hienGoiYTheChat = (phuHop) => phuHop !== 'duoi80'"]]],
  ['VS-LUOI-MON-LUON-HIEN', [[M, '{coGoiY && dsMenu && (', '{dsMenu && (']]],
  ['BV-NEN-CHON-LUON-HIEN', [[M, '{coGoiY && <div className="card tcr-sec" style={{ marginTop: 12 }}>', '{<div className="card tcr-sec" style={{ marginTop: 12 }}>']]],
  // Một điều kiện `goiY` che cả "Gợi ý chăm sóc" lẫn "Thức uống gợi ý" (cùng khối) → một đột biến phủ cả hai.
  ['BV-GOI-Y-CHAM-SOC-LUON-HIEN', [[T, '        goiY && (\n          <>\n            <div className="tt">{CHU.chamSoc}</div>', '        true && (\n          <>\n            <div className="tt">{CHU.chamSoc}</div>']]],
  ['VS-GHI-DE-BAN-TAB-KHAC', [[H, 'const l = { ...may, phuHop: gt };', 'const l = { ...luu, phuHop: gt };']]],
  ['BV-CAU-MUC-NHE-LUON-HIEN', [[T, 'goiY && <div className="tx">{CHU.mucNhe}', '<div className="tx">{CHU.mucNhe}']]],
  ['VS-CONG-TAT-KHONG-CHAN-GOI-Y', [[M, "ndHien('hien.tnk.phuHop') && hienGoiYTheChat(hien.phuHop)", 'hienGoiYTheChat(hien.phuHop)']]],
  // BẢN 2 (chủ quán 05.12): không còn cảnh báo mang thai / dị ứng, không còn câu hỏi "tình trạng đặc biệt"
  ['VS-KHUNG-VANG-CON-HIEN', [...KL_NHAN_AN_TOAN, [M, '<div><Chu k="tnk.nhieuThe" />{lienKet}</div></div>}\n', '<div><Chu k="tnk.nhieuThe" />{lienKet}</div></div>}\n      {kl.anToan && kl.anToan.length > 0 && <div className="tc-note warn"><div>Bạn đã chọn: {kl.anToan.join(\'; \')}. Gợi ý chỉ nên dùng thức uống tính bình; tránh sơn tra, hoa hồng, quế. Hỏi ý kiến bác sĩ.</div></div>}\n']]],
  ['VS-GOI-Y-DOI-THEO-TINH-TRANG', [...KL_NHAN_AN_TOAN, [TN, '  const nen = [], tranh = [];', '  if (kl.anToan && kl.anToan.length) return { nen: DL.safeSolution.nen, tranh: DL.safeSolution.tranh, mon: [], an: true };\n  const nen = [], tranh = [];']]],
  ['BV-CAU-HOI-TINH-TRANG-CON', [[LAM, "import { useEffect, useRef, useState } from 'react';", "import { useEffect, useRef, useState } from 'react';\nimport { DL } from '../noiDung/theChat.js';"], [LAM, '            <button type="button" className="checkout-btn giua" onClick={() => { tn.xong();', '            {DL.safetyChecklist[b.gioiTinh].map((t) => <button type="button" key={t} className="tc-opt chkopt"><span>{t}</span></button>)}\n            <button type="button" className="checkout-btn giua" onClick={() => { tn.xong();']]],
  ['VS-BAN-LUU-CON-GHI-ANTOAN', [[L, 'khiHau: kl.khiHau, chinh:', 'khiHau: kl.khiHau, anToan: [], chinh:']]],
  ['VS-DOC-BAN-CU-TRA-ANTOAN', [[L, 'khiHau: o.khiHau, phuHop: hopLe(o.phuHop) }', 'khiHau: o.khiHau, anToan: o.anToan || [], phuHop: hopLe(o.phuHop) }']]],
  ['VS-SAO-CHEP-CON-DONG-TINH-TRANG', [[TN, "    'Chịu nóng/lạnh: '", "    'Tình trạng đặc biệt: không',\n    'Chịu nóng/lạnh: '"]]],
  ['VS-DANH-MUC-CON-KHUNG-VANG', [[TK, "  cN('tnk.nenHanChe',", "  cN('tnk.anToanTruoc', 'Kết quả: ghi chú an toàn', 'Bạn đã chọn:'),\n  cN('tnk.nenHanChe',"]]],
  ['VS-MENU-CON-DANH-SACH-AN-TOAN', [[MENU, '{\n "nhom": {', '{\n "anToan": {},\n "nhom": {']]],
  ['VS-CAU-CUOI-VAN-GHI-HAI-CAU', [[TK, "'Câu cuối'),", "'Hai câu cuối'),"]]],
  ['VS-NHAN-GOI-Y-TAM-CU', [[TK, "'Thể tham khảo'),", "'Gợi ý tạm thời'),"]]],
  // Lưu
  ['VS-LUU-LAI-STATE-PHUHOP-NULL', [[H, 'khiHau: ban.khiHau, phuHop: ban.phuHop ?? null', 'khiHau: ban.khiHau, phuHop: null']]],
  ['VS-HIEN-TU-BAN-LUU-ROI-PHUHOP', [[H, 'daLuu: true, phuHop: luu.phuHop }', 'daLuu: true }']]],
  ['VS-GHI-NHAN-GIA-TRI-LA', [[L, 'hopLe(phuHop) ? { ...con, phuHop } : con', 'phuHop !== undefined ? { ...con, phuHop } : con']]],
  ['VS-DOC-NHAN-GIA-TRI-LA', [[L, 'phuHop: hopLe(o.phuHop) }', 'phuHop: o.phuHop ?? null }']]],
  ['BV-KHONG-XOA-PHUHOP-KHI-XOA-KET-QUA', [[L, "(typeof k === 'function' ? k() : k).removeItem(KHOA); } catch { /* không có gì để xoá */ }", "(typeof k === 'function' ? k() : k).setItem(KHOA, JSON.stringify({ phuHop: 'tren80' })); } catch { /* không có gì để xoá */ }"]]],
  ['BV-LUU-LAI-ROI-PHUHOP', [[H, 'rutGon(moi.kl, moi.ngay, moi.phuHop)', 'rutGon(moi.kl, moi.ngay)']]],
  ['BV-RUT-GON-ROI-PHUHOP', [[L, 'phu: kl.picks[1] || null, phuHop,', 'phu: kl.picks[1] || null,']]],
  ['BV-KHONG-GHI-NGAY-KHI-DA-LUU', [[H, 'return ghiKetQua(l);', 'return true;']]],
  // Làm lại phải hỏi lại
  ['VS-LAM-LAI-GIU-PHUHOP-CU', [[H, 'ds: bai.ds, tra: bai.tra, ngay: bayGio(), daLuu: false })', 'ds: bai.ds, tra: bai.tra, ngay: bayGio(), daLuu: false, phuHop: luu ? luu.phuHop : undefined })']]],
  // Gửi mạng
  ['VS-GUI-MANG-PHUHOP', [[H, 'if (!PHU_HOP.includes(gt)) return false;', "if (!PHU_HOP.includes(gt)) return false;\n    fetch('/api/kh/trac-nghiem', { method: 'POST', body: JSON.stringify({ phuHop: gt }) });"]]],
  ['VS-GUI-MANG-PHUHOP-O-MAN', [[M, 'const chonPhuHop = (gt) => {', "const chonPhuHop = (gt) => { navigator.sendBeacon('/api/kh/trac-nghiem', gt);"]]],
  // Danh mục /admin
  ['BV-BO-MUC-CONG-TAC-HIEN', [['src/noiDung/nd/tienIch.js', "{ khoa: 'hien.tnk.phuHop', man: 'Trắc nghiệm'", "{ khoa: 'hien.tnk.phuHopX', man: 'Trắc nghiệm'"]]],
  ['VS-MUC-PHU-HOP-SAI-NHOM-MAN', [['src/noiDung/nd/tienIch.js', "const tn = (khoa, ten, macDinh, bien, loai = 'chu') => ({ khoa, man: 'Trắc nghiệm'", "const tn = (khoa, ten, macDinh, bien, loai = 'chu') => ({ khoa, man: 'Trắc nghiệm kết quả'"]]],
];
const TRINH_DUYET = [
  ['BV-CHUA-GHI-KHI-CHON-SAU-KHI-LUU-O-CHROMIUM', [[H, 'datLuu(l);\n    return ghiKetQua(l);', 'return true;']]],
  ['VS-GHI-LAI-KET-QUA-DA-XOA', [[H, 'if (!may || may.ngay !== luu.ngay)', 'if (may && may.ngay !== luu.ngay)'], [H, 'const l = { ...may, phuHop: gt };', 'const l = { ...(may || luu), phuHop: gt };']]],
  ['VS-GAN-NHAM-KET-QUA-MOI-TAB-KHAC', [[H, 'if (!may || may.ngay !== luu.ngay)', 'if (!may)']]],
  ['VS-LAM-LAI-CHUA-LUU-GHI-DE-BAN-CU', [[H, 'if ((moi && !moi.daLuu) || !luu) return true;', 'if (!luu) return true;']]],
  ['VS-GHI-LAI-GIU-ANTOAN-CU', [[H, 'const l = { ...may, phuHop: gt };', "const l = { ...may, anToan: ['Đang mang thai'], phuHop: gt };"]]],
  ['VS-DOI-KHONG-MO-LAI-NUT', [[M, 'onClick={() => datDoi(true)}', 'onClick={() => {}}']]],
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
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHTN1.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}
// Đối chứng: không đột biến → phải xanh (nếu đỏ thì các dòng "BẮT ĐƯỢC" bên dưới không có giá trị).
{
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHTN1.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: '1' } });
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  console.log(`${r.status === 0 ? '✓' : '✗'} ĐỐI CHỨNG không đột biến: ${dong}`);
  if (r.status !== 0) process.exit(1);
}
let sot = 0;
for (const [ten, sua] of DS) if (!chay(ten, sua, false)) sot++;
if (process.argv.includes('--trinh-duyet')) for (const [ten, sua] of TRINH_DUYET) if (!chay(ten, sua, true)) sot++;
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
