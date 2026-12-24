#!/usr/bin/env node
// Chụp 3 màn thiết kế (viec/KH-CT-DON/thiet_ke/*.html, chép từ bản chủ quán duyệt 20.12) ở 390×844 → so_anh/thiet_ke_*.png.
// Ảnh App: LUU_ANH_DIR=viec/KH-CT-DON/so_anh node cong_cu/thu_KHCTDON.js. Ghép cặp + ảnh tô chỗ lệch: python3 viec/KH-CT-DON/ghep_doi_chieu.py
'use strict';
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const goc = __dirname;
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const t = await b.newPage({ viewport: { width: 390, height: 844 } });
  for (const ten of ['1_don_quay', '2_don_app_giao', '3_don_hoan']) {
    await t.goto('file://' + path.join(goc, 'thiet_ke', ten + '.html'));
    await t.screenshot({ path: path.join(goc, 'so_anh', `thiet_ke_${ten}.png`) });
  }
  await b.close();
})();
