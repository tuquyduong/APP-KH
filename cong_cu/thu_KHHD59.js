#!/usr/bin/env node
// KH-HD59 — chép hợp đồng /api/kh v59 (POS #242 LAM-TRON-1a: làm tròn tiền mặt tới 1.000đ — tiền lẻ vào ví, dòng hoá đơn mới). Bài tĩnh + hàm thuần, không cần trình duyệt.
// Chạy: node cong_cu/thu_KHHD59.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch { return null; } };
const DONG_MOI = ['lam_tron', 'phai_tra', 'tien_le_vi', 'so_du_vi', 'tien_thua'];

(async () => {
  console.log('KH-HD59 — hợp đồng v59');
  const hd = docTho('thiet_ke/HOP_DONG_API_KH.md');
  k('A1 bản chép v59 còn nguyên; thiet_ke/HOP_DONG_API_KH.md PHIEN_BAN ≥ 61 (bản mới nhất từ KH-NHAP-MA-2), có "Ghi chú v59"',
    !!hd && /^PHIEN_BAN: 59$/m.test(docTho('viec/KH-HD59/hop_dong_v59.md')) && +((/^PHIEN_BAN: (\d+)$/m.exec(hd) || [])[1]) >= 61 && /### Ghi chú v59/.test(hd));
  let mayDoc = null; try { mayDoc = JSON.parse(/<!-- HOP_DONG_MAY_DOC -->\s*```json\n([\s\S]*?)\n```/.exec(hd)[1]); } catch { /* thiếu */ }
  k('A1 khối máy đọc phien_ban ≥ 61 (từ KH-NHAP-MA-2); Ghi chú v59 nêu loai tien_le + đủ 5 dòng hoá đơn mới; còn Ghi chú v57, v58', !!mayDoc && mayDoc.phien_ban >= 61
    && /`loai` thêm `tien_le`/.test(hd) && DONG_MOI.every((x) => hd.includes('`' + x + '`')) && /### Ghi chú v57/.test(hd) && /Ghi chú v58/.test(hd));

  const VT = await nap('src/viTien.js'), HD = await nap('src/hoaDon.js'), DM = await nap('src/noiDung/nd/index.js');
  k('A2 lịch sử ví: loai tien_le → khoá vt.loai.tien_le (trước: dòng lạ, hiện nguyên ghi_chu POS)', !!VT && VT.nhanLoaiVi('tien_le') === 'vt.loai.tien_le');
  const ds = DM ? (DM.DANH_MUC || []) : [];
  const m = ds.find((x) => x.khoa === 'vt.loai.tien_le');
  k('A2 danh mục: vt.loai.tien_le (chữ, nhóm như các tên dòng ví khác, mặc định "Tiền lẻ làm tròn") — sửa được ở /admin',
    !!m && m.loai === 'chu' && m.macDinh === 'Tiền lẻ làm tròn' && m.man === (ds.find((x) => x.khoa === 'vt.loai.qua_het_han') || {}).man);
  k('A2 dòng ví tien_le (cả số âm khi quán huỷ đơn thử) đọc được, không bị bỏ', !!VT && !!VT.dongVi({ ngay: '2026-12-17T10:00:00', loai: 'tien_le', so_tien: 300, ma_don: 'HD0001', ghi_chu: 'Tiền lẻ làm tròn đơn tiền mặt' })
    && !!VT.dongVi({ ngay: '2026-12-17T10:05:00', loai: 'tien_le', so_tien: -300, ghi_chu: 'Thu hồi tiền lẻ đơn thử' }));
  const nhom = (l) => (HD ? HD.nhomHoaDon(l) : undefined);
  k('A3 hoá đơn: lam_tron / phai_tra nhóm tiền; tien_le_vi / so_du_vi / tien_thua nhóm trả (không còn "lạ")',
    nhom('lam_tron') === 'tien' && nhom('phai_tra') === 'tien' && ['tien_le_vi', 'so_du_vi', 'tien_thua'].every((x) => nhom(x) === 'tra'), DONG_MOI.map((x) => `${x}=${nhom(x)}`).join(','));
  const to = HD ? HD.docHoaDon({ hoa_don: [{ loai: 'tong', trai: 'TỔNG', phai: '45.300 đ' }, { loai: 'lam_tron', trai: 'Làm tròn (tiền mặt)', phai: '+700 đ' },
    { loai: 'phai_tra', trai: 'THANH TOÁN', phai: '46.000 đ', dam: true }, { loai: 'tien_thua', trai: 'Nhận tiền thừa: quét mã ở bill', phai: '' }] }) : [];
  k('A3 docHoaDon giữ NGUYÊN thứ tự + chữ POS, phai_tra đậm, tien_thua phải rỗng vẫn giữ dòng', to.length === 4 && to[1].phai === '+700 đ' && to[2].dam === true && to[3].trai === 'Nhận tiền thừa: quét mã ở bill' && to[3].phai === '');
  k('A3 không phải dòng giảm (không tô màu giảm): lam_tron +/−', !!HD && !HD.laDongGiam('lam_tron'));

  const ck = docTho('src/kiemKhop/canTuPos.js');
  const d1 = (/^\s*\{ ma: 'vi_tien_le_v59'[^\n]*$/m.exec(ck) || [''])[0], d2 = (/^\s*\{ ma: 'hd_lam_tron_v59'[^\n]*$/m.exec(ck) || [''])[0];
  k('A4 Kiểm khớp: vi_tien_le_v59 (GET /vi) + hd_lam_tron_v59 (GET /don/:ma), việc POS LAM-TRON-1a',
    /cua: 'GET \/vi'/.test(d1) && /viec_pos: 'LAM-TRON-1a'/.test(d1) && /cua: 'GET \/don\/:ma'/.test(d2) && /viec_pos: 'LAM-TRON-1a'/.test(d2));

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})();
