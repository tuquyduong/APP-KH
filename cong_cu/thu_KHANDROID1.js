#!/usr/bin/env node
// KH-ANDROID-1 — tệp liên kết tuquyduong.com ↔ App Android com.tuquyduong.app (Trusted Web Activity, Google Play). Bài tĩnh, không cần trình duyệt.
// Sai khuôn → App Android hiện thanh địa chỉ như trình duyệt (khách thấy "không phải app"). Chạy: node cong_cu/thu_KHANDROID1.js → "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 300) : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };

console.log('KH-ANDROID-1 — assetlinks.json');
const tho = docTho('public/.well-known/assetlinks.json');
let ds = null; try { ds = JSON.parse(tho); } catch { /* hỏng */ }
k('A1 public/.well-known/assetlinks.json có và là JSON mảng', Array.isArray(ds) && ds.length >= 1, tho.slice(0, 120));
const muc = Array.isArray(ds) ? ds.find((x) => x && x.target && x.target.package_name === 'com.tuquyduong.app') : null;
k('A1 có mục cho App com.tuquyduong.app, namespace android_app, relation delegate_permission/common.handle_all_urls',
  !!muc && muc.target.namespace === 'android_app' && Array.isArray(muc.relation) && muc.relation.includes('delegate_permission/common.handle_all_urls'));
const vt = muc && Array.isArray(muc.target.sha256_cert_fingerprints) ? muc.target.sha256_cert_fingerprints : [];
const KHUON = /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/;
k('A1 vân tay SHA-256: ≥ 1, mỗi cái 32 cặp hex IN HOA nối bằng ":", không trùng', vt.length >= 1 && vt.every((x) => KHUON.test(x)) && new Set(vt).size === vt.length, JSON.stringify(vt));
k('A1 có vân tay khoá tải lên (sinh 17.12.2026)', vt.includes('12:5C:98:0D:78:E9:65:37:D7:5E:9C:24:BA:B8:21:C6:E9:C0:95:0D:C2:87:90:D9:72:39:3A:D2:B2:CB:2C:03'));
// KH-AND-LK-1: `use_as_origin` cho App Android nói chuyện với web (nhắc việc trong máy). So BẰNG: thêm quyền khác, hay thêm App khác, phải là việc có phiếu.
k('A3 vân tay so BẰNG cả danh sách: thêm vân tay (vd khoá ký của Google Play, KH-ANDROID-2) thì sửa dòng này trong đúng việc đó', vt.join() === '12:5C:98:0D:78:E9:65:37:D7:5E:9C:24:BA:B8:21:C6:E9:C0:95:0D:C2:87:90:D9:72:39:3A:D2:B2:CB:2C:03', vt.length);
k('A3 com.tuquyduong.app có đúng hai quyền: mở liên kết + nói chuyện với web', !!muc && Array.isArray(muc.relation) && [...muc.relation].sort().join() === 'delegate_permission/common.handle_all_urls,delegate_permission/common.use_as_origin', JSON.stringify(muc && muc.relation));
k('A3 chỉ một App được cấp quyền trong tệp', Array.isArray(ds) && ds.length === 1, ds && ds.length);
k('A2 sw.js vẫn để /.well-known/ đi thẳng mạng (không trả trang App thay tệp)', /if \(p\.startsWith\('\/\.well-known\/'\)\) return null;/.test(docTho('public/sw.js')));

console.log(`\n${dat} đạt · ${hong} hỏng`);
process.exit(hong ? 1 : 0);
