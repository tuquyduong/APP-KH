#!/usr/bin/env node
/**
 * THỬ KH-THU-VIEN-1 — khoá thư viện không lùi về bản có lỗ hổng đã công bố; tự hỏi npm xem có lỗ hổng mới không.
 * Phần A chỉ đọc package-lock.json (không cần mạng). Phần B chạy khi HOI_LO_HONG=1 (bộ kiểm --day-du).
 * B chỉ ĐỎ khi thư viện CHẠY THẬT có lỗ hổng cao / nghiêm trọng VÀ đã có bản vá không phải bản lớn. Thư viện lúc dựng, mất mạng, chưa có bản vá → chỉ nhắc.
 * Đỏ thì: `npm audit fix` (KHÔNG --force), dựng lại, chạy hết bài thử — bản vá cũng đổi hành vi. Mẫu: cong_cu/thu_THUVIEN1.js kho POS.
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); } };
const so = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };

// thấp nhất KHÔNG còn lỗ hổng (GHSA-p4f5-76q4-ffq7, GHSA-rfgr-cjwv-66j6)
const MUC = { vite: '7.3.8', semver: '6.3.2' };
const goi = JSON.parse(fs.readFileSync(path.join(GOC, 'package-lock.json'), 'utf8')).packages;
for (const [ten, thap] of Object.entries(MUC)) {
  const co = Object.entries(goi).filter(([p]) => p.endsWith('node_modules/' + ten)).map(([, g]) => g.version); // mọi bản, kể cả bản lồng trong thư viện khác
  k(`${ten} ≥ ${thap} ở mọi chỗ`, co.length > 0 && co.every((v) => so(v, thap) >= 0), co.join(', ') || 'không thấy');
}

/** Đọc báo cáo `npm audit --json`: { chan: [phải nâng ngay], nhac: [chưa có bản vá an toàn] }, hoặc null khi npm không trả báo cáo. */
function docBaoCao(chu) {
  let b; try { b = JSON.parse(chu); } catch { return null; }
  if (!b || !b.vulnerabilities || !b.metadata) return null;
  const nang = Object.values(b.vulnerabilities).filter((v) => v.severity === 'high' || v.severity === 'critical');
  const vaDuoc = (v) => v.fixAvailable === true || (!!v.fixAvailable && !v.fixAvailable.isSemVerMajor);
  return { chan: nang.filter(vaDuoc).map((v) => v.name), nhac: nang.filter((v) => !vaDuoc(v)).map((v) => v.name) };
}
const mau = (severity, fixAvailable) => JSON.stringify({ metadata: {}, vulnerabilities: { x: { name: 'x', severity, fixAvailable } } });
const la = (chu, chan, nhac) => { const r = docBaoCao(chu); return !!r && r.chan.length === chan && r.nhac.length === nhac; };
k('đọc báo cáo npm: cao / nghiêm trọng có bản vá → chặn', la(mau('critical', true), 1, 0) && la(mau('high', { isSemVerMajor: false }), 1, 0));
k('đọc báo cáo npm: chưa có bản vá, hoặc phải nâng bản lớn → chỉ nhắc', la(mau('critical', false), 0, 1) && la(mau('high', { isSemVerMajor: true }), 0, 1));
k('đọc báo cáo npm: mức vừa / thấp → không chặn; npm lỗi mạng → không kết luận', la(mau('moderate', true), 0, 0) && docBaoCao('{"error":{}}') === null && docBaoCao('') === null);

if (process.env.HOI_LO_HONG === '1') {
  const hoi = (them) => docBaoCao(spawnSync('npm', ['audit', ...them, '--package-lock-only', '--json', '--fetch-retries=1', '--fetch-timeout=15000'], { cwd: GOC, encoding: 'utf8', timeout: 40000 }).stdout || '');
  const that = hoi(['--omit=dev']), dung = hoi([]);
  if (!that) console.log('  – chưa hỏi được npm (mất mạng?) — không kết luận');
  else {
    k('hỏi npm hôm nay: thư viện khách tải về không còn lỗ hổng cao / nghiêm trọng đã có bản vá', !that.chan.length, that.chan.join(', '));
    const nhac = [...that.nhac, ...(dung ? [...dung.chan, ...dung.nhac].filter((t) => !that.chan.includes(t) && !that.nhac.includes(t)) : [])];
    if (nhac.length) console.log(`  – theo dõi (chỉ lúc dựng, hoặc chưa có bản vá an toàn): ${nhac.join(', ')}`);
  }
}
console.log(`\n${dat} đạt · ${hong} hỏng`);
process.exit(hong || !dat ? 1 : 0);
