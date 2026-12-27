#!/usr/bin/env node
// THỬ KH-HOAN-NGOAI — khoản quán hoàn NGOÀI tài khoản (tiền mặt / chuyển khoản) ở Lịch sử đơn + Chi tiết đơn (POS HOAN-TIEN-2, tên trường chốt 17.12).
// Phần 1 (luôn chạy): hàm thuần src/hoaDon.js + đọc nguồn + danh mục. Phần 2: App thật trong Chromium (không có / KHONG_TRINH_DUYET=1 → "BỎ QUA").
// Chạy: node cong_cu/thu_KHHOANNGOAI.js → dòng cuối "n đạt · m hỏng".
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
const HOAN = [{ so_tien: 25000, cach: 'tien_mat', luc: '2026-12-17T15:20:00' }, { so_tien: 10000, cach: 'chuyen_khoan', luc: '2026-12-17T16:05:00' }];

(async () => {
  console.log('A — hàm thuần src/hoaDon.js');
  const H0 = await nap('src/hoaDon.js');
  const H = H0 && typeof H0.hoanNgoai === 'function' ? H0 : null;
  k('A0 src/hoaDon.js có hoanNgoai', !!H);
  const hn = (d) => (H ? H.hoanNgoai(d) : undefined);
  const a = hn({ hoan_ngoai: HOAN });
  k('A1 đọc đủ 2 khoản, đúng thứ tự POS: { soTien, cach, luc }', !!a && a.length === 2 && a[0].soTien === 25000 && a[0].cach === 'tien_mat' && a[0].luc === '2026-12-17T15:20:00' && a[1].cach === 'chuyen_khoan', JSON.stringify(a));
  k('A1 POS chưa có trường / [] / null / không phải mảng → [] (App không hiện gì)', [{}, { hoan_ngoai: [] }, { hoan_ngoai: null }, { hoan_ngoai: 'x' }, null, undefined].every((d) => Array.isArray(hn(d)) && hn(d).length === 0));
  const bo = hn({ hoan_ngoai: [{ so_tien: 0, cach: 'tien_mat' }, { so_tien: -5000, cach: 'tien_mat' }, { so_tien: 1500.5, cach: 'tien_mat' }, { so_tien: '25000', cach: 'tien_mat' },
    { so_tien: 25000, cach: 'vi' }, { so_tien: 25000 }, null, 7, { so_tien: 5000, cach: 'chuyen_khoan' }] });
  k('A2 bỏ khoản hỏng (số 0 / âm / lẻ / chuỗi, cách lạ / thiếu, phần tử rác) — giữ khoản đúng', !!bo && bo.length === 1 && bo[0].soTien === 5000 && bo[0].luc === '', JSON.stringify(bo));

  console.log('B — nguồn + danh mục');
  const don = docTho('src/pages/Don.jsx');
  k('B1 Chi tiết đơn vẽ khối "Quán đã hoàn" (KH-CT-DON) khi có khoản — mọi trạng thái, không bọc điều kiện da_huy; công tắc hien.don.hoanNgoai', /const coHoan = hoan\.length > 0 \|\| /.test(don) && /\{coHoan && <Khoi k="dh\.ct\.hoan" hien="hien\.don\.hoanNgoai"/.test(don) && /const hoan = khoanQuanTra\(don\);/.test(don));
  k('B1 Lịch sử đơn vẽ <DongHoanNgoai don={d} /> (không giờ) trong thẻ đơn', /<DongHoanNgoai don=\{d\} \/>/.test(don));
  const ham = (/function DongHoanNgoai\(\{ don \}\) \{[\s\S]*?\n\}/.exec(don) || [''])[0];
  k('B2 (KH-HD75: khoản lấy từ khoanQuanTra, thêm vào tài khoản + đền) DongHoanNgoai: không có khoản hoặc tắt hien.don.hoanNgoai → null; mỗi dòng gắn data-nd đúng khoá (tien_mat / chuyen_khoan); số tiền qua dinhDangGia', /if \(ds\.length === 0 \|\| !ndHien\('hien\.don\.hoanNgoai'\)\) return null;/.test(ham)
    && /ndDau\(KHOA_HOAN\[k\.cach\]\)/.test(ham) && /nd\(KHOA_HOAN\[k\.cach\], \{ so: dinhDangGia\(k\.soTien\) \}\)/.test(ham)
    && /const KHOA_HOAN = \{ tien_mat: 'dh\.hoanNgoai\.tien_mat', chuyen_khoan: 'dh\.hoanNgoai\.chuyen_khoan', tai_khoan: 'dh\.hoanNgoai\.tai_khoan', den: 'dh\.hoanNgoai\.den' \};/.test(don) && /const ds = khoanQuanTra\(don\);/.test(ham), ham.slice(0, 200));
  const ND = await nap('src/noiDung/nd.js'), DM = await nap('src/noiDung/nd/index.js');
  const ds = DM ? (DM.DANH_MUC || []) : [];
  const m1 = ds.find((x) => x.khoa === 'dh.hoanNgoai.tien_mat'), m2 = ds.find((x) => x.khoa === 'dh.hoanNgoai.chuyen_khoan'), m3 = ds.find((x) => x.khoa === 'hien.don.hoanNgoai');
  k('B3 danh mục nhóm "Đơn hàng": 2 câu có {so} + công tắc bật sẵn; kiemDanhMuc sạch', !!m1 && !!m2 && !!m3 && [m1, m2, m3].every((x) => x.man === 'Đơn hàng')
    && m1.macDinh === 'Quán đã hoàn {so} tiền mặt' && m2.macDinh === 'Quán đã hoàn {so} chuyển khoản' && m3.loai === 'battat' && m3.macDinh === true && !!ND && ND.kiemDanhMuc(ds).length === 0);

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET !== '1') { try { pw = require('playwright'); } catch { /* không có */ } }
  if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này (hoặc KHONG_TRINH_DUYET=1) — các ca trình duyệt CHƯA chạy');
  else await trinhDuyet(pw);

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

async function trinhDuyet(pw) {
  const { dungMay } = require('./thu_KHMUA1b.js');
  const { may, mo, chu, doi, chup, tranNgang } = await dungMay(pw, k);
  const V7 = (them) => ({ cach_tra: null, giu_vi: null, con_lai: null, ...them });
  const DON = (ma, tt, them = {}) => ({ ma, tong: 35000, tt, qr: null, giu: 0, cach: 'qr', mon: [], soHd: 'APP0016', ...them });
  for (const rong of [360, 390, 430]) {
    await may(`hoan-ngoai-${rong}`, { rong, gio: [], S0: { v7: true, don: new Map(), donCu: [DON('TQD70', 'xong', { soHd: '015', v7: V7({ hoan_ngoai: HOAN }) }), DON('TQD71', 'xong', { soHd: '016', v7: V7({ hoan_ngoai: [] }) })] } }, async ({ t }) => {
      await mo(t, '/taikhoan/donhang');
      await doi(t, async () => (await t.locator('.order-card .code').count()) === 2);
      const the1 = await chu(t, '.order-card:nth-of-type(1)'), tatCa = await chu(t, '#orderhistory');
      k(`C1 [${rong}] Lịch sử: đơn "Hoàn thành" có 2 dòng "Quán đã hoàn 25.000đ tiền mặt" + "Quán đã hoàn 10.000đ chuyển khoản", không giờ`,
        /Quán đã hoàn 25\.000\s?đ tiền mặt/.test(tatCa) && /Quán đã hoàn 10\.000\s?đ chuyển khoản/.test(tatCa) && !/15:20/.test(tatCa), the1.slice(0, 200));
      k(`C1 [${rong}] đơn không có khoản (hoan_ngoai: []) không có dòng nào`, (tatCa.match(/Quán đã hoàn/g) || []).length === 2);
      k(`C1 [${rong}] không tràn ngang`, !(await tranNgang(t)));
      await chup(t, `hoan-ngoai-lichsu_${rong}`);
      await t.locator('.order-card').first().click();
      await doi(t, async () => /Quán đã hoàn/.test(await chu(t, '#orderdetail')));
      const ct = await chu(t, '#orderdetail');
      k(`C2 [${rong}] Chi tiết đơn: khối "Quán đã hoàn" (KH-CT-DON) — 2 lần hoàn kèm giờ POS (15:20, 16:05) + số tiền`, /Hoàn tiền mặt\s+[^\n]*15:20\s+−25\.000\s?đ/.test(ct) && /Hoàn chuyển khoản\s+[^\n]*16:05\s+−10\.000\s?đ/.test(ct), ct.slice(0, 300));
      await chup(t, `hoan-ngoai-chitiet_${rong}`);
    });
  }
}
