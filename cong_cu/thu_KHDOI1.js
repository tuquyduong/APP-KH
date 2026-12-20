#!/usr/bin/env node
// THỬ KH-DOI-1 — phần CÒN ĐÚNG sau KH-DOI-2 (cửa thật v31): công tắc `hien.dq`, tuyến, danh mục, CSS (K9), taoCua.layMoi, bộ kiểm K8 (cửa đã hẹn).
// Hợp đồng hẹn cũ (/kho-qua, /doi-diem có PIN, /qua-cua-toi QR) đã bỏ — đổi quà theo v31 + MỌI ca trong trình duyệt ở cong_cu/thu_KHDOI2.js (KH-DOI-2 việc 7:
// bài này không còn phần Chromium ~100 giây). Chạy: node cong_cu/thu_KHDOI1.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const doc = (f) => boChuThich(docTho(f));
const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } };
const bang = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Hàm đọc màu của K9 (chép từ kiem_tra_truoc_khi_giao.js).
const docMau = (txt) => {
  const ra = new Set();
  for (const m of txt.matchAll(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/g)) {
    let h = m[1].toLowerCase();
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    ra.add([parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length === 8 ? Math.round(parseInt(h.slice(6, 8), 16) / 255 * 1000) / 1000 : 1].join(','));
  }
  for (const m of txt.matchAll(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)/g)) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    ra.add([+m[1], +m[2], +m[3], Math.round(a * 1000) / 1000].join(','));
  }
  return ra;
};

(async () => {
  console.log('Phần 1 — hàm thuần, đọc nguồn');
  await thu('A3 taoCua.layMoi', async () => {
    const K = await nap('src/duLieuKhach.js');
    // Vòng sửa 4: GET đang bay từ TRƯỚC lệnh ghi về muộn không được đè bản lấy sau lệnh ghi.
    let traCu, goiThu = 0;
    const cuaThu = K.taoCua(() => (++goiThu === 1 ? new Promise((v) => { traCu = () => v({ ban: 'cu' }); }) : Promise.resolve({ ban: 'moi' })));
    cuaThu.lay();
    if (typeof cuaThu.layMoi === 'function') await cuaThu.layMoi();
    if (traCu) traCu();
    await new Promise((v) => setTimeout(v, 0));
    k('A3 taoCua.layMoi: lệnh GET cũ về SAU không đè bản mới', goiThu === 2 && cuaThu.kho.lay().dl && cuaThu.kho.lay().dl.ban === 'moi', JSON.stringify(cuaThu.kho.lay().dl));
  });

  await thu('B danh mục + nguồn', async () => {
    const ND = await nap('src/noiDung/nd.js'), IDX = await nap('src/noiDung/nd/index.js');
    let DQ = null; try { DQ = (await nap('src/noiDung/nd/doiQua.js')).DOI_QUA; } catch { /* chưa có */ }
    k('B8 nd/doiQua.js xuất DOI_QUA, đăng ký ở nd/index.js', Array.isArray(DQ) && DQ.length > 20 && DQ.every((x) => IDX.DANH_MUC.includes(x)));
    const tat = IDX.DANH_MUC.find((x) => x.khoa === 'hien.dq');
    k('B8 công tắc hien.dq: battat, macDinh TRUE (KH-DQ-LOI 12.12: lối Đổi quà theo quà đang bật ở POS; công tắc chỉ để ẩn khẩn cấp) → ndHien bật', !!tat && tat.loai === 'battat' && tat.macDinh === true && ND.ndHien('hien.dq') === true);
    k('B8 kiemDanhMuc(danh mục) không lỗi', ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, ND.kiemDanhMuc(IDX.DANH_MUC).slice(0, 3).join(' · '));
    const pos = IDX.DANH_MUC.find((x) => x.khoa === 'dq.pos');
    k('B8 chữ POS (tên, mô tả, ảnh, điểm) = mục khoá pos "POS › Cài đặt › Kho quà"', !!pos && pos.khoaBoi === 'pos' && /POS › Cài đặt › Kho quà/.test(pos.chiDuong));
    const duong = await nap('src/duongDan.js');
    const a = duong.docDuongDan('/uudai/doi-qua'), b = duong.docDuongDan('/uudai/qua'), c = duong.docDuongDan('/uudai/qua/PQ7K2QX9');
    k('B2 /uudai/doi-qua: trang doiqua, tab uudai, canDN, cha /uudai', a.trang === 'doiqua' && a.tab === 'uudai' && a.canDN && a.cha === '/uudai', JSON.stringify(a));
    k('B6 /uudai/qua: trang quatoi, canDN; B5 /uudai/qua/<ma>: trang phieuqua, giữ mã nguyên', b.trang === 'quatoi' && b.canDN && c.trang === 'phieuqua' && c.canDN && c.tham.ma === 'PQ7K2QX9' && duong.taoDuongDan('phieuqua', { ma: 'PQ7K2QX9' }) === '/uudai/qua/PQ7K2QX9', JSON.stringify(c));
    k('B2 tên tab trình duyệt có tên màn mới', /Đổi quà/.test(duong.tieuDeTrang('doiqua')) && /Quà đã đổi/.test(duong.tieuDeTrang('quatoi')) && /Phiếu quà/.test(duong.tieuDeTrang('phieuqua')));
    const html = docTho('index.html'), sym = docTho('viec/KH-DOI-1/sym.txt').trim();
    k('B2 index.html chép NGUYÊN 3 <symbol> m-gift / m-coffee / m-bag của demo (sym.txt)', sym.length > 500 && html.includes(sym));
    const css = docTho('src/giaoDien/doi_qua.css'), demo = docTho('thiet_ke/app_kh_demo.html').replace(/data:[^"')\s]{100,}/g, '');
    const demoMau = docMau(demo), la = [...docMau(css)].filter((x) => !demoMau.has(x));
    k('B doi_qua.css có, 0 màu ngoài demo (thuật toán K9)', css.length > 300 && la.length === 0, la.join(' · '));
    const lop = [...new Set([...boChuThich(css).matchAll(/(?<![\w-])\.([a-z][\w-]*)/g)].map((x) => x[1]))];
    const KHUON = /^(dq-|wallet-box|vt-o|cm-dau|ic$|info$|t$|m$|d$|pts$|amt$|lbl$|mo$|tat$|vien$|so$|mui$|ten$|tru$|nhac$|cu$|cho$|med$|ico$|khung-qr|qr-chu$|ok$)/;
    k('B lớp MỚI trong doi_qua.css đều tiền tố dq- (lớp khác chỉ làm ngữ cảnh)', lop.some((x) => x.startsWith('dq-')) && lop.every((x) => KHUON.test(x)), lop.filter((x) => !KHUON.test(x)).join(', '));
    const ud = doc('src/pages/UuDai.jsx');
    // KH-HD64 (v63 TANG-TAY-1): dòng quán tặng (type quan_tang) hiện chữ /admin "Quán tặng" — các loại khác (redeem / hoan_qua…) vẫn hiện nguyên reason POS.
    k("B7 Lịch sử điểm: dòng hiện nguyên reason POS (redeem / hoan_qua); CHỈ quan_tang (v63) → chữ /admin ud.loai.quan_tang", /const LOAI_DIEM_CHU_APP = new Set\(\['quan_tang'\]\);/.test(ud)
      && /const chuApp = LOAI_DIEM_CHU_APP\.has\(h\.type\) \|\| !h\.reason;/.test(ud) && /\{chuApp \? nd\(khoa\) : h\.reason\}/.test(ud) && /quan_tang: 'ud\.loai\.quan_tang'/.test(ud));
    k("B1 Ưu đãi đọc công tắc ndHien('hien.dq')", /ndHien\('hien\.dq'\)/.test(ud));
    const app = doc('src/App.jsx');
    k("B1 App: công tắc tắt mà mở thẳng màn đổi quà → về /uudai", /ndHien\('hien\.dq'\)/.test(app));
  });

  await thu('K8 đã hẹn', async () => {
    // Chủ quán 27.11 (Q1, chọn C có sửa): bộ kiểm K8 nhận cửa ĐÃ HẸN viết thẳng trong hằng DA_HEN_POS; K8d đỏ khi cửa đã hẹn đã vào hợp đồng (nhắc gỡ).
    // KH-DOI-2: 3 cửa hẹn DOI-DIEM-1 GỠ (POS thật v31 đặt tên khác) — còn XOA-TK-1 + DONG-Y-1; tên cũ quay lại api.js phải ĐỎ K8.
    // Chạy BỘ KIỂM THẬT trên bản sao tạm KHÔNG có cong_cu/thu_*.js (chỉ phần tĩnh chạy — không đệ quy), đọc dòng K8 / K8d.
    const kt = docTho('kiem_tra_truoc_khi_giao.js');
    const hang = /const DA_HEN_POS = \[([^\]]*)\]/.exec(kt);
    k("K8 DA_HEN_POS viết thẳng, RỖNG (GET /quan vào v43 — KH-HD-43; XOA-TK-1 2 cửa đã gỡ — hợp đồng v40, KH-HD-40; DONG-Y-1 đã gỡ — hợp đồng v39, KH-HD-39; 3 cửa QUA-TANG-1 đã gỡ — hợp đồng v35, KH-HD-35; 3 cửa hẹn DOI-DIEM-1 đã gỡ — KH-DOI-2) (không đọc canTuPos.js)",
      !!hang && bang([...hang[1].matchAll(/'([^']*)'/g)].map((m) => m[1]), []) && !/canTuPos/.test(boChuThich(kt)), hang && hang[1]);
    const { spawnSync } = require('child_process');
    const os = require('os');
    const chayKiem = (sua = []) => {
      const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'k8-kh-doi-1-'));
      try {
        for (const d of ['kiem_tra_truoc_khi_giao.js', 'package.json', 'package-lock.json', 'index.html', 'src', 'thiet_ke', 'public', 'cong_cu']) if (fs.existsSync(path.join(GOC, d))) fs.cpSync(path.join(GOC, d), path.join(tam, d), { recursive: true });
        for (const f of fs.readdirSync(path.join(tam, 'cong_cu'))) if (/^thu_.*\.js$/.test(f)) fs.rmSync(path.join(tam, 'cong_cu', f));
        fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(tam, 'node_modules'));
        for (const [tep, tu, den] of sua) { const f = path.join(tam, tep), s = fs.readFileSync(f, 'utf8'); if (!s.includes(tu)) return `KHÔNG thấy chỗ sửa trong ${tep}`; fs.writeFileSync(f, s.replace(tu, den)); }
        return spawnSync(process.execPath, ['kiem_tra_truoc_khi_giao.js'], { cwd: tam, encoding: 'utf8', timeout: 100000 }).stdout || '';
      } finally { fs.rmSync(tam, { recursive: true, force: true }); }
    };
    const dong = (ra, ma) => ra.split('\n').find((d) => new RegExp(`[✓✗] ${ma} `).test(d)) || '';
    const r0 = chayKiem();
    k('K8 cây hiện tại: ✓ K8 (cửa đổi quà thật v31 có trong hợp đồng)', /✓ K8 mọi lời gọi/.test(dong(r0, 'K8')), dong(r0, 'K8'));
    k('K8d cây hiện tại: ✓ K8d (chưa cửa đã hẹn nào vào hợp đồng)', /^\s*✓ K8d /.test(dong(r0, 'K8d')), dong(r0, 'K8d') || 'không có dòng K8d');
    const r1 = chayKiem([['src/api.js', "export const layKhoQua = () => goi('GET', '/qua');", "export const layKhoQua = () => goi('GET', '/qua');\nexport const layCuaLa = () => goi('GET', '/cua-la');"]]);
    k('K8 cửa lạ trong api.js (không hợp đồng, không DA_HEN_POS) → vẫn ✗ K8, nêu tên cửa; cửa đổi quà thật không bị nêu', /✗ K8 mọi lời gọi.*GET \/cua-la/.test(dong(r1, 'K8')) && !/\/qua\b/.test(dong(r1, 'K8')), dong(r1, 'K8'));
    const r3 = chayKiem([['src/api.js', "export const layKhoQua = () => goi('GET', '/qua');", "export const layKhoQua = () => goi('GET', '/kho-qua');"]]);
    k('K8 tên cửa hẹn CŨ (/kho-qua) quay lại api.js → ✗ K8 (không còn được nhận)', /✗ K8 mọi lời gọi.*GET \/kho-qua/.test(dong(r3, 'K8')), dong(r3, 'K8'));
    const r2 = chayKiem([['kiem_tra_truoc_khi_giao.js', 'const DA_HEN_POS = [];', "const DA_HEN_POS = ['GET /quan'];"]]); // KH-HD-43: GET /quan đã vào hợp đồng v43 mà còn ghi đã hẹn → K8d phải đỏ
    k('K8d cửa đã hẹn đã vào hợp đồng → ✗ K8d nhắc gỡ khỏi DA_HEN_POS', /✗ K8d .*GET \/quan/.test(dong(r2, 'K8d')), dong(r2, 'K8d') || r2.split('\n').find((d) => /KHÔNG thấy/.test(d)) || 'không có dòng K8d');
  });

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
