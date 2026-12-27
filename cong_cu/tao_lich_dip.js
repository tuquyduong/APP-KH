#!/usr/bin/env node
// Tạo `public/dip-le.json` — lịch áo dịp lễ cho màn khách ở quầy (máy chủ POS đọc; KH-DIP-3). Chạy lại mỗi khi sửa src/noiDung/nd/dipCoSan.js:  node cong_cu/tao_lich_dip.js
// Chỉ chữ + ảnh MẶC ĐỊNH của App: chữ, ảnh, bật tắt chủ quán sửa ở /admin nằm trong kho nội dung /api/nd (cùng khoá `dip.<ma>.*`, `hien.dip.<ma>`).
'use strict';
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const GOC = path.join(__dirname, '..'), TEP = path.join(GOC, 'public/dip-le.json');
const NAM = [2027, 2028, 2029];

async function taoLich() {
  const nap = (f) => import(pathToFileURL(path.join(GOC, f)).href);
  const D = await nap('src/dipLe.js'), { HO_GUOM } = await nap('src/noiDung/nd/dipCoSan.js'), { DANH_MUC } = await nap('src/noiDung/nd/index.js');
  const md = (k) => DANH_MUC.find((m) => m.khoa === k).macDinh;
  const khoang = (d) => { // các khoảng ngày [từ, đến] trong NAM
    const ra = [];
    for (let t = Date.UTC(NAM[0] - 1, 11, 25); t < Date.UTC(NAM[NAM.length - 1] + 1, 0, 10); t += 864e5) {
      const x = new Date(t).toISOString().slice(0, 10), cuoi = ra[ra.length - 1];
      if (!D.trongDip(d, x)) continue;
      if (cuoi && Date.parse(cuoi[1]) === t - 864e5) cuoi[1] = x; else ra.push([x, x]);
    }
    return ra;
  };
  const mot = (d, chuc, nho, ngay, bat) => ({ ma: d.ma, ten: d.ten, bat, ngay: khoang(ngay), mau: d.mau, nen_sang: !d.toi, chu_giua: !!d.giua, chuyen_dong: d.cd, chuc, nho,
    anh_nen: `/anh/dip/${d.anh}_ngang.webp`, anh_goc: `/anh/dip/${d.anh}_goc.webp`, anh_roi: d.roi.startsWith('/') ? d.roi : `/anh/dip/${d.anh}_${d.roi}.webp` });
  const tet = { mau: 'do', nen_sang: false, chu_giua: true, chuyen_dong: 'roi', anh_nen: md('dip.tet.anhNgang'), anh_goc: md('dip.tet.anhGoc'), anh_roi: md('dip.tet.anhCanh') };
  return { phien_ban: 1, goc_anh: 'https://tuquyduong.com', luat: 'Trùng ngày: khoảng ngắn ngày hơn được hiện. Ngoài mọi khoảng: không áo. {so} = ngày.tháng (3.3).',
    dip: [...D.DIP_SAN.map((d) => mot(d, d.chuc, d.nho, d, !d.tat)),
      { ma: 'duongLich', ten: 'Tết Dương lịch', bat: true, ngay: khoang(D.DUONG_LICH), ...tet, chuc: md('dip.duongLich.chuc'), nho: '', ho_guom: mot({ ...HO_GUOM, ten: 'Tết Dương lịch' }, md('dip.duongLich.chuc'), '', D.DUONG_LICH, false) },
      { ma: 'tet', ten: 'Tết Nguyên đán', bat: true, ngay: khoang({ ma: 'tet' }), ...tet, chuc: md('dip.tet.chuc'), nho: '' }] };
}
const chu = (l) => JSON.stringify(l, null, 1) + '\n';
module.exports = { taoLich, chu, TEP };
if (require.main === module) taoLich().then((l) => { fs.writeFileSync(TEP, chu(l)); console.log(`${l.dip.length} dịp → public/dip-le.json`); });
