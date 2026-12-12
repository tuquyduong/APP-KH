#!/usr/bin/env node
// THỬ KH-KHOP-2 — 4 chỗ lệch nhỏ App ↔ POS (bản rà soát độc lập 12.12 sáng):
// A NhanMa: nhận điểm THÀNH CÔNG → câu App `nm.diemCong` từ `diem_cong` (POS routes/signup-codes.js trả kèm `message` có SĐT — KHÔNG hiện);
//   lời POS (`message` / `error` của lỗi) chỉ cho LỖI, khoá nm.loi.
// B canTuPos: bỏ `gio_vang_gia` (gia_mon[] — hợp đồng không có), bỏ dòng "Nhiều địa chỉ" chưa có (sổ địa chỉ v48 đã có), thêm GET /ma-san-sale (v53).
// C Báo phí bằng chữ: `dia_chi` gửi POST /giao/bao-phi không bao giờ > 200 (POS utils/giaoHang.js DIA_CHI_TOI_DA.GO) — cắt tên phường sổ (phuongChu)
//   trước; chỉ đường đã quá → nhắc khách rút gọn (gh.diaChi.dai), không gửi.
// D thiet_ke/HOP_DONG_API_ND.md = bản POS (có đoạn 16.11: `nguoi` là chuỗi hoặc null).
// Phần 1 thuần / nguồn / danh mục; phần 2 Chromium (NhanMa thật + POS giả). KHONG_TRINH_DUYET=1 / không Playwright → BỎ QUA phần 2 (không tính hỏng).
// Chạy: node cong_cu/thu_KHKHOP2.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const nap = async (f) => { try { return await import(pathToFileURL(path.join(GOC, f)).href); } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; } };
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
/** Nạp một hàm xuất từ tệp .jsx (esbuild gói vào tệp tạm .mjs; chỉ dùng hàm thuần, không gọi mạng). */
async function napJsx(f, ten) {
  try {
    const out = (await require('esbuild').build({ stdin: { contents: `export { ${ten} } from './${f}';`, resolveDir: GOC, loader: 'jsx' }, bundle: true, write: false, format: 'esm', platform: 'node',
      jsx: 'automatic', logLevel: 'silent', loader: { '.css': 'empty', '.json': 'json' }, define: { 'import.meta.env.VITE_POS_API': '""', 'process.env.NODE_ENV': '"production"' } })).outputFiles[0].text;
    const tam = path.join(require('os').tmpdir(), `thu_KHKHOP2_${process.pid}_${ten}.mjs`);
    fs.writeFileSync(tam, out);
    try { return await import(pathToFileURL(tam).href); } finally { fs.rmSync(tam, { force: true }); }
  } catch (e) { return { loiNap: String(e && e.message).split('\n')[0] }; }
}
const SDT_POS = '0909123456';

(async () => {
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  console.log('Phần 1 — A. Nhận điểm (NhanMa)');
  const NM = await napJsx('src/components/NhanMa.jsx', 'baoNhanDiem');
  const bao = NM.baoNhanDiem;
  k('A1 NhanMa.jsx xuất hàm baoNhanDiem (câu báo nhận điểm thành công — một chỗ)', typeof bao === 'function', NM.loiNap || '');
  if (typeof bao === 'function') {
    const r = bao({ success: true, diem_cong: 5, diem_goc: 5, he_so: 1, don: 'TQD41', message: `Đã cộng 5 điểm cho ${SDT_POS} từ đơn TQD41.` });
    k('A2 POS trả diem_cong + message → câu App nm.diemCong "Đã cộng 5 điểm", khoá nm.diemCong; KHÔNG có SĐT / câu POS', r && r.khoa === 'nm.diemCong' && r.chu === 'Đã cộng 5 điểm' && !r.chu.includes(SDT_POS), JSON.stringify(r));
    const r2 = bao({ success: true, message: `Đã cộng 3 điểm cho ${SDT_POS} từ đơn X.` });
    k('A3 POS chỉ trả message (không số) → câu chung nm.daNhanDiem, không hiện message', r2 && r2.khoa === 'nm.daNhanDiem' && r2.chu === 'Đã nhận điểm.' && !r2.chu.includes(SDT_POS), JSON.stringify(r2));
    k('A4 diem_cong không phải số nguyên dương ("5", 0, null) → nm.daNhanDiem (không hiện số bịa)', ['5', 0, null, 2.5].every((x) => bao({ diem_cong: x, message: 'm' }).khoa === 'nm.daNhanDiem'));
  } else for (let i = 0; i < 3; i++) k(`A${i + 2} (thiếu baoNhanDiem)`, false);
  const nmSrc = docTho('src/components/NhanMa.jsx');
  k('A5 nút Nhận điểm gọi gui(nhanDiem, baoNhanDiem); nguồn không còn đọc r.message cho thành công', /gui\(nhanDiem, baoNhanDiem\)/.test(nmSrc) && !/r\.message/.test(nmSrc));
  k('A6 khoá nm.loi CHỈ gắn ở nhánh lỗi (catch)', (nmSrc.match(/'nm\.loi'/g) || []).length === 1 && /catch \(e\) \{\s*datLoi\(\{ chu: e\.message, khoa: 'nm\.loi' \}\)/.test(nmSrc));

  console.log('Phần 1 — B. canTuPos ↔ hợp đồng');
  const C = await nap('src/kiemKhop/canTuPos.js');
  const ds = C.CAN_TU_POS || [];
  let hd = null;
  try { hd = JSON.parse(/<!-- HOP_DONG_MAY_DOC -->\s*```json\n([\s\S]*?)\n```/.exec(docTho('thiet_ke/HOP_DONG_API_KH.md'))[1]); } catch { /* thiếu */ }
  const traCua = (pt, d) => ((hd && hd.cua.find((c) => c.pt === pt && c.duong === d)) || {}).tra || null;
  k('B1 không dòng nào đòi gia_mon[] (hợp đồng GET /gio-vang không có), không còn mã gio_vang_gia', ds.length > 0 && !ds.some((m) => m.ma === 'gio_vang_gia' || m.truong.some((t) => t.includes('gia_mon'))));
  const gv = ds.find((m) => m.ma === 'gio_vang'), traGv = traCua('GET', '/gio-vang');
  k('B2 dòng gio_vang kiểm đủ 5 trường hợp đồng trả (dang_chay, bat_dau, ket_thuc, phan_tram, mon — App đọc cả bat_dau / ket_thuc ở src/gioVang.js)', !!gv && !!traGv && traGv.every((t) => gv.truong.includes(t)) && gv.truong.every((t) => traGv.includes(t)) && !gv.moi, JSON.stringify(gv && gv.truong));
  k('B3 không còn dòng "Nhiều địa chỉ" chưa có (ho_so_them co:false) — sổ địa chỉ v48 đã có: GET /toi dia_chi_ds + POST / PUT / DELETE /toi/dia-chi co:true',
    !ds.some((m) => m.ma === 'ho_so_them' || (!m.co && /địa chỉ/i.test(m.ten))) && ['GET /toi', 'POST /toi/dia-chi', 'PUT /toi/dia-chi/:id', 'DELETE /toi/dia-chi/:id'].every((c) => ds.some((m) => m.cua === c && m.co && (c !== 'GET /toi' || m.truong.some((t) => t.startsWith('khach.dia_chi_ds[]'))))));
  const ms = ds.find((m) => m.cua === 'GET /ma-san-sale'), traMs = traCua('GET', '/ma-san-sale');
  k('B4 có dòng GET /ma-san-sale (v53) co:true, KHÔNG token, trường đúng bằng "tra" của hợp đồng', !!ms && ms.co === true && ms.token === false && !!traMs && JSON.stringify([...ms.truong].sort()) === JSON.stringify([...traMs].sort()) && !!ms.viec_pos, JSON.stringify(ms));
  const kk = docTho('src/pages/KiemKhop.jsx');
  k("B5 /admin/kiemkhop có hàm gọi 'GET /ma-san-sale': layMaSanSale (hàm có sẵn của api.js)", kk.includes("'GET /ma-san-sale': layMaSanSale") && /import \{[^}]*\blayMaSanSale\b[^}]*\} from '\.\.\/api\.js'/.test(kk) && /export const layMaSanSale = \(\) => goi\('GET', '\/ma-san-sale'\)/.test(docTho('src/api.js')));

  console.log('Phần 1 — C. Báo phí bằng chữ: dia_chi ≤ 200');
  const DC = await nap('src/diaChiGiao.js');
  const g = DC.ghepDiaChi, MA = '7PH7VJ5Q+XW', D120 = ('12 ngõ 74/3 Trường Chinh ' + 'x'.repeat(200)).slice(0, 120);
  k('C1 hằng DIA_CHI_TOI_DA = 200 (trần POS) và hàm diaChiQuaDai có', DC.DIA_CHI_TOI_DA === 200 && typeof DC.diaChiQuaDai === 'function');
  // mã (11) + ", " + đường (120) + ", " + phường + ", Hà Nội" = 143 + phường → phường 57 ký tự = ĐÚNG 200.
  const p57 = 'Phường aaaa bbbb cccc dddd eeee ffff gggg hhhh iiii jjjjj', p58 = p57 + 'q', p60 = p57 + ' kk'; // 57 · 58 · 60 ký tự
  const s200 = g({ duong: D120, phuong: null, phuongChu: p57, ma: MA });
  k('C2 biên 200: mã + đường 120 + phường sổ 57 ký tự = 200 → gửi NGUYÊN, không cắt', p57.length === 57 && p60.length === 60 && s200.length === 200 && s200 === `${MA}, ${D120}, ${p57}, Hà Nội`, `${p57.length} → ${s200.length}`);
  const s201 = g({ duong: D120, phuong: null, phuongChu: p58, ma: MA });
  k('C3 biên 201 → cắt tên phường sổ theo từ, ≤ 200; giữ mã ĐẦU + đường đủ + ", Hà Nội"', s201.length <= 200 && s201.startsWith(`${MA}, ${D120}, `) && s201.endsWith(', Hà Nội') && !s201.includes(p58), `${s201.length}: ${s201}`);
  const s60 = g({ duong: D120, phuong: null, phuongChu: p60, ma: MA });
  const phan60 = s60.slice(`${MA}, ${D120}, `.length, -', Hà Nội'.length);
  k('C4 phường sổ 60 ký tự (trần POS) + mã + đường 120 → ≤ 200, cắt đúng chỗ hết một từ (không gãy giữa từ)', s60.length <= 200 && s60.startsWith(`${MA}, ${D120}, `) && phan60.length > 0 && p60.startsWith(phan60) && p60[phan60.length] === ' ', s60);
  const sMot = g({ duong: D120, phuong: null, phuongChu: 'P'.repeat(60), ma: MA });
  k('C5 phường sổ một từ dài không vừa → bỏ hẳn: "<mã>, <đường>, Hà Nội"', sMot === `${MA}, ${D120}, Hà Nội`, sMot);
  const lang = (await nap('src/duLieu/phuongHaNoi.js')).PHUONG_HN.find((p) => p.ten === 'Văn Miếu - Quốc Tử Giám');
  const sPh = g({ duong: D120, phuong: lang, phuongChu: '', ma: MA });
  k('C6 Phường đã chọn (tên dài nhất 30 ký tự) KHÔNG bao giờ bị cắt; mã + đường 120 + Phường ≤ 200', !!lang && sPh === `${MA}, ${D120}, ${DC.tenDayDu(lang)}, Hà Nội` && sPh.length <= 200, sPh);
  k('C7 địa chỉ ngắn giữ nguyên như cũ (KH-MUA-5): "<mã>, <đường>, <phường sổ>, Hà Nội"', g({ duong: '12 Láng Hạ', phuong: null, phuongChu: 'Phường Cũ', ma: MA }) === `${MA}, 12 Láng Hạ, Phường Cũ, Hà Nội` && g({ duong: '12 Láng Hạ', phuong: null, ma: '' }) === '12 Láng Hạ, Hà Nội');
  const D200 = 'y'.repeat(195);
  k('C8 chỉ đường (chữ sổ ≤ 200) đã quá: diaChiQuaDai true ở 201, false ở 200 (đếm như POS: gộp khoảng trắng, cắt hai đầu)', typeof DC.diaChiQuaDai === 'function'
    && DC.diaChiQuaDai(g({ duong: D200, phuong: null, ma: '' })) === true && DC.diaChiQuaDai('a'.repeat(200)) === false && DC.diaChiQuaDai('a'.repeat(201)) === true && DC.diaChiQuaDai(`  ${'a'.repeat(100)}   ${'b'.repeat(99)}  `) === false);
  const kg = docTho('src/components/KhoiGiao.jsx');
  k('C9 KhoiGiao: kiểm diaChiQuaDai TRƯỚC khi gọi báo phí bằng chữ → nhắc gh.diaChi.dai (khoá gắn data-nd), viec diaChi, KHÔNG gửi', /if \(diaChiQuaDai\(ghepDiaChi\(\{ duong, phuong: o\.phuong, phuongChu: o\.phuongChu, ma: dv && dv\.ma \}\)\)\) \{ datLoi\(\{ chu: nd\('gh\.diaChi\.dai'\), viec: 'diaChi', khoa: 'gh\.diaChi\.dai' \}\); return; \}\s*(\/\/[^\n]*)?\n\s*goiBaoPhi\(\(\) => baoPhiGiao\(\{ dia_chi: ghepDiaChi/.test(kg) && /ndDau\(loi\.khoa \|\| /.test(kg));
  const ND = await nap('src/noiDung/nd.js'), IDX = await nap('src/noiDung/nd/index.js');
  const muc = (IDX.DANH_MUC || []).find((m) => m.khoa === 'gh.diaChi.dai');
  k('C10 mục danh mục gh.diaChi.dai (chữ, màn Thanh toán — sửa được ở /admin), danh mục hợp lệ', !!muc && muc.loai === 'chu' && muc.man === 'Thanh toán' && /rút gọn/.test(muc.macDinh) && typeof ND.kiemDanhMuc === 'function' && ND.kiemDanhMuc(IDX.DANH_MUC).length === 0, JSON.stringify(muc));

  console.log('Phần 1 — D. Hợp đồng /api/nd (bản chép POS)');
  const nd = fs.existsSync(path.join(GOC, 'thiet_ke/HOP_DONG_API_ND.md')) ? fs.readFileSync(path.join(GOC, 'thiet_ke/HOP_DONG_API_ND.md')) : Buffer.alloc(0);
  const sha = crypto.createHash('sha256').update(nd).digest('hex');
  k('D1 thiet_ke/HOP_DONG_API_ND.md = bản POS origin/main d03494df (sha256 abda50616d03eea3…)', sha.startsWith('abda50616d03eea3'), sha);
  const ndChu = nd.toString('utf8');
  k('D2 có đoạn 16.11: trường `nguoi` là CHUỖI hoặc `null` (không phải object) + dòng lịch sử v1 16.11', /\*\*Trường `nguoi`\*\* \(`nhap\[\]`, bản, `nhat_ky\[\]`\): CHUỖI hoặc `null`/.test(ndChu) && /- v1 · 16\.11\.2026 \(ghi rõ/.test(ndChu));

  console.log('Phần 2 — NhanMa thật trong Chromium + POS giả');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await trinhDuyet(pw);
  }
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const esbuild = require('esbuild');
  const bundle = (await esbuild.build({
    stdin: { contents: "import { createRoot } from 'react-dom/client'; import NhanMa from './components/NhanMa.jsx'; createRoot(document.getElementById('goc')).render(<NhanMa khiXong={() => {}} />);", resolveDir: path.join(GOC, 'src'), loader: 'jsx' },
    bundle: true, write: false, format: 'iife', jsx: 'automatic', logLevel: 'silent',
    loader: { '.css': 'empty', '.json': 'json' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_POS_API': '"http://kh.test"' },
  })).outputFiles[0].text;
  const trinh = await pw.chromium.launch({ args: ['--no-sandbox'] });
  async function ca(ten, traLoi, chay) {
    const ctx = await trinh.newContext({ viewport: { width: 390, height: 844 } });
    const t = await ctx.newPage();
    const loi = [];
    t.on('pageerror', (e) => loi.push(e.message));
    await t.addInitScript(() => { try { localStorage.setItem('kh_token', 'tok-A'); } catch { /* bỏ qua */ } });
    const goi = [];
    await t.route('http://kh.test/**', async (rq) => {
      const u = new URL(rq.request().url());
      if (u.pathname === '/bundle.js') return rq.fulfill({ contentType: 'text/javascript', body: bundle });
      if (!u.pathname.startsWith('/api/kh')) return rq.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head><meta charset="utf-8"></head><body><div id="goc"></div><script src="/bundle.js"></script></body></html>' });
      goi.push(`${rq.request().method()} ${u.pathname.slice(7)}`);
      const [st, than] = traLoi;
      return rq.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(than) });
    });
    t.setDefaultTimeout(4000);
    try {
      await t.goto('http://kh.test/uudai'); await t.waitForSelector('#ma-bill');
      await t.fill('#ma-bill', 'ABC123'); await t.click('button[data-nd="nm.nhanDiem"]'); await t.waitForTimeout(500);
      await chay(t, goi, loi);
    } catch (e) { k(`ca ${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } finally { await ctx.close(); }
  }
  await ca('thanh-cong', [200, { success: true, diem_cong: 7, diem_goc: 7, he_so: 1, het_han: null, da_cong_truoc_do: false, don: 'TQD41', message: `Đã cộng 7 điểm cho ${SDT_POS} từ đơn TQD41.` }], async (t, goi, loi) => {
    const o = t.locator('[role="status"] [data-nd]');
    const chu = (await o.innerText()).trim();
    k('P1 thành công: hiện "Đã cộng 7 điểm" gắn data-nd="nm.diemCong"; KHÔNG hiện SĐT / câu POS; gọi đúng POST /nhan-diem một lần', chu === 'Đã cộng 7 điểm' && (await o.getAttribute('data-nd')) === 'nm.diemCong' && !(await t.content()).includes(SDT_POS) && goi.join() === 'POST /nhan-diem' && loi.length === 0, `${chu} · ${goi.join()} · ${loi.join('|')}`);
  });
  await ca('loi-pos', [409, { success: false, error: 'Mã này đã được dùng để nhận điểm.', code: 'MA_DA_DUNG' }], async (t, goi, loi) => {
    const o = t.locator('[role="alert"] [data-nd]');
    k('P2 lỗi: hiện nguyên lời POS, gắn data-nd="nm.loi" (khoá POS); không có dòng thành công', /đã được dùng để nhận điểm/.test(await o.innerText()) && (await o.getAttribute('data-nd')) === 'nm.loi' && (await t.locator('[role="status"]').count()) === 0 && loi.length === 0, loi.join('|'));
  });
  await trinh.close();
}
