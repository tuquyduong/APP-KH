#!/usr/bin/env node
// Đột biến chạy tay cho KH-NHAC-2 (việc chỉ đổi src/, không có server/ client/src/ → không dot_bien.py): mỗi cái PHẢI làm cong_cu/thu_KHNHAC2.js ĐỎ.
// Nhóm DS bị bắt cả khi KHONG_TRINH_DUYET=1; nhóm TRINH_DUYET chỉ chạy khi gọi kèm --trinh-duyet (cần Playwright, micro giả).
// Một đột biến có thể sửa nhiều chỗ: [tên, [[tệp, từ, thành], …]]. Bản sao trong thư mục nháp; kho không bị sửa.
// Đối chứng: "DOI-CHUNG-KHONG-DOI" (không sửa gì) PHẢI XANH.
// Chạy: node viec/KH-NHAC-2/dot_bien_tay.js [--trinh-duyet] → mỗi dòng "✓ BẮT ĐƯỢC <tên>"; dòng cuối "TẤT CẢ ĐỘT BIẾN BỊ BẮT" hoặc "SÓT n".
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..', '..');
const NHAP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'dot-bien-kh-nhac-2-'));
for (const d of ['src', 'cong_cu', 'thiet_ke', 'public', 'package.json', 'index.html']) fs.cpSync(path.join(GOC, d), path.join(NHAP, d), { recursive: true });
fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(NHAP, 'node_modules'));

const TN = 'src/tiengNhac.js', LM = 'src/luuMay.js', KHP = 'src/kehoach.js', DNV = 'src/components/DaiNhacViec.jsx', TJ = 'src/components/TiengNhac.jsx', DKH = 'src/components/dungKeHoach.js', APP = 'src/App.jsx';
const DS = [
  // ----- 6 đột biến của phiếu (K2) -----
  ['VS-LUU-TIENG-O-LOCALSTORAGE', [[TN, "export async function luuTieng({ ten, blob, giay }, idb = khoMay()) {\n  try {", "export async function luuTieng({ ten, blob, giay }, idb = khoMay()) {\n  try {\n    localStorage.setItem('kh_tieng_' + ten, 'x');"]]],
  ['BV-DANG-XUAT-KHONG-XOA-KHO-TIENG', [[LM, '  xoaKhoTieng(); // tiếng nhắc', '  // tiếng nhắc']]],
  ['VS-XOA-KHO-TIENG-KHI-401', [[APP, 'useEffect(() => { datKhiHetPhien(donPhien); });', "useEffect(() => { datKhiHetPhien(() => { donPhien(); import('./tiengNhac.js').then((m) => m.xoaKhoTieng()); }); });"]]],
  ['VS-LAP-QUA-3-LAN', [[TN, 'export const LAP_TOI_DA = 3;', 'export const LAP_TOI_DA = 5;']]],
  ['BV-TAT-KHONG-DUNG-TIENG', [[DNV, '<button type="button" className="bao-don-tat" aria-label={nd(\'dnv.tat\')} {...ndDau(\'dnv.tat\')} onClick={() => { dungTieng(); datDai(null); }}>', '<button type="button" className="bao-don-tat" aria-label={nd(\'dnv.tat\')} {...ndDau(\'dnv.tat\')} onClick={() => { datDai(null); }}>']]],
  ['VS-XIN-MIC-LUC-MO-APP', [[TJ, '    daGo.current = false;\n', "    daGo.current = false;\n    navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => {});\n"]]],
  // ----- thêm -----
  ['VS-KHONG-KEP-25-GIAY', [[TN, 'export const TIENG_TOI_DA_GIAY = 25;', 'export const TIENG_TOI_DA_GIAY = 250;']]],
  ['VS-LAP-CACH-10-GIAY', [[TN, 'export const LAP_GIAY = 30;', 'export const LAP_GIAY = 10;']]],
  ['VS-BAO-DA-LUU-KHI-KHO-CHAN', [[TN, "  } catch { return { loi: 'KHONG_LUU' }; }", "  } catch { return { id: 'gia' }; }"]]],
  ['VS-IPHONE-KHONG-AN-GHI-AM', [[TN, 'return !iphone && !!coMediaRecorder', 'return !!coMediaRecorder']]],
  ['VS-GHI-AM-KHONG-CAN-MEDIARECORDER', [[TN, 'return !iphone && !!coMediaRecorder && !!coMic;', 'return !iphone && !!coMic;']]],
  ['BV-VIEC-KHONG-GIU-TIENG-KHI-DOC', [[KHP, '  if (tieng) ra.tieng = tieng;', '']]],
  ['VS-GIU-TIENG-KHI-KHONG-NHAC', [[KHP, 'const tieng = ra.nhac === null ? null : tiengDoc(v.tieng);', 'const tieng = tiengDoc(v.tieng);']]],
  ['VS-TIENG-DOC-GIU-AM-THANH', [[TN, "return ten ? { id: t.id, ten, lan: soLanLap(t.lan) } : null;", "return ten ? { id: t.id, ten, lan: soLanLap(t.lan), blob: t.blob } : null;"]]],
  ['BV-XOA-KE-HOACH-KHONG-XOA-KHO-TIENG', [[DKH, ' if (ok) xoaKhoTieng();', '']]],
  ['VS-THIEU-TEP-PHAT-BAO-LOI-IM', [[TN, "return dsId.includes(tieng.id) ? { phat: true, thieu: '' } : { phat: false, thieu: tieng.ten };", "return { phat: true, thieu: '' };"]]],
  ['VS-GETUSERMEDIA-NGOAI-TIENGNHAC', [[TJ, '  const bao = (chu, loi = false)', "  const xinMic = () => navigator.mediaDevices.getUserMedia({ audio: true });\n  const bao = (chu, loi = false)"]]],
];
const TRINH_DUYET = [
  ['BV-TAT-KHONG-DUNG-TIENG-CHO-TRINH-DUYET', [[DNV, "dungTieng(); datDai(null); }}><Ico ten=\"close\"", "datDai(null); }}><Ico ten=\"close\""], [DNV, "dungTieng(); datDai(null); }} {...ndDau('dnv.xem')}", "datDai(null); }} {...ndDau('dnv.xem')}"]]],
  ['VS-KHONG-BAO-THIEU-TIENG-O-DAI', [[DNV, "datDai((d) => d && { ...d, thieu: co.thieu });", ';']]],
  ['VS-KHONG-HUY-LAN-LAP-KHI-GO-DAI', [[DNV, "document.removeEventListener('visibilitychange', hoi); dungTieng(); };", "document.removeEventListener('visibilitychange', hoi); };"], [DNV, "datDai(null); }} {...ndDau('dnv.xem')}", "datDai(null); }} {...ndDau('dnv.xem')}"], [DNV, "onClick={() => { dungTieng(); datDai(null); }}><Ico", "onClick={() => { datDai(null); }}><Ico"]]],
  // soát vòng 1: rò micro / bấm đúp / xoá qua giao diện
  ['VS-KHONG-CHONG-BAM-DUP-GHI-AM', [[TJ, '    if (dangXin.current || ghi.current) return; // đang chờ', '    // đang chờ']]],
  ['VS-KHONG-NHA-MIC-KHI-GO-LUC-CHO-QUYEN', [[TJ, '    if (daGo.current) { r.huy(); return; }', '']]],
  ['BV-GO-KHUNG-KHONG-HUY-BAN-GHI', [[TJ, 'daGo.current = true; if (ghi.current) ghi.current.huy();', 'daGo.current = true;']]],
  ['VS-XOA-TIENG-KHONG-HOI-LAI', [[TJ, "    if (!hoiXoa) { datHoiXoa(true); return; }\n", '']]],
  ['VS-PHAT-1-LAN-DU-LAN-2', [[TN, "const lich = lichLap(lan);", "const lich = lichLap(1);"]]],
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
  const r = spawnSync(process.execPath, ['cong_cu/thu_KHNHAC2.js'], { cwd: NHAP, encoding: 'utf8', timeout: 500000, env: { ...process.env, KHONG_TRINH_DUYET: trinhDuyet ? '' : '1' } });
  for (const [g, v] of goc) fs.writeFileSync(g, v);
  const dong = (r.stdout || '').trim().split('\n').pop() || '';
  const bat = r.status !== 0;
  console.log(`${bat ? '✓ BẮT ĐƯỢC' : '✗ SÓT    '} ${ten}  (${dong})`);
  return bat;
}
let sot = 0;
const doiChung = (td) => { const xanh = !chay(`DOI-CHUNG-KHONG-DOI${td ? '-TRINH-DUYET' : ''}`, [], td); if (!xanh) sot++; console.log(xanh ? '  (đối chứng XANH — đúng)' : '  (đối chứng ĐỎ — bài thử hỏng)'); };
doiChung(false);
for (const [ten, sua] of DS) if (!chay(ten, sua, false)) sot++;
if (process.argv.includes('--trinh-duyet')) { doiChung(true); for (const [ten, sua] of TRINH_DUYET) if (!chay(ten, sua, true)) sot++; }
console.log(sot ? `SÓT ${sot}` : 'TẤT CẢ ĐỘT BIẾN BỊ BẮT');
process.exit(sot ? 1 : 0);
