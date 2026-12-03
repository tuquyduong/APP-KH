#!/usr/bin/env node
// THỬ KH-THU-2 — bài thử không phụ thuộc lịch sử git + khung thử chung nạp đủ CSS như App thật. Thuần: không trình duyệt, không mạng.
// (a) cong_cu/thu_*.js và tệp chúng nạp: 0 lời gọi git, 0 đọc .git · (b) thu_KHND3e chạy xanh trong bản sao KHÔNG có .git (như cây gốc `git archive` của cổng)
// · (c) CSS khung thử ⊇ mọi `import '….css'` của src/ (esbuild tự gom), dungMay dùng nó · (d) tệp mẫu A1 có đủ hai bản datDon.
// Chạy: node cong_cu/thu_KHTHU2.js → dòng cuối "n đạt · m hỏng".
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
// Bỏ dòng chú thích nguyên dòng (// … hoặc * …). KHÔNG gỡ /* … */ bằng regex: gặp `/*` trong chuỗi (vd 'viec/*/…') nó xoá nhầm cả vạt mã thật → vùng mù khi quét.
const boDongChuThich = (s) => s.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');

// Lời gọi git: spawn / exec... ('git …', '/usr/bin/git', 'cd x && git …') hoặc đường dẫn có `.git` (không tính .github, .gitignore).
const GOI_GIT = /(?:spawn|exec)\w*\(\s*['"`][^'"`]*\bgit\b/;
const DOC_GIT = /\.git(?![\w])/;
// Tệp đã nạp child_process thì cấm cả chữ `git` trong mã: lách bằng biến, mảng args…
const coGit = (nguon) => { const s = boDongChuThich(nguon); return GOI_GIT.test(s) || DOC_GIT.test(s) || (/child_process/.test(s) && /\bgit\b/.test(s)); };

// Tệp bài thử + mọi tệp trợ giúp chúng nạp (require './x' hoặc path.join(GOC, 'cong_cu/x.js')), đóng kín theo vòng lặp.
function tepCanQuet() {
  const ds = new Set(fs.readdirSync(path.join(GOC, 'cong_cu')).filter((f) => /^thu_.*\.js$/.test(f)).map((f) => `cong_cu/${f}`));
  for (let doi = true; doi;) {
    doi = false;
    for (const f of [...ds]) {
      const s = docTho(f);
      const them = [...s.matchAll(/require\(['"]\.\/([\w.]+?)(?:\.js)?['"]\)/g)].map((m) => `cong_cu/${m[1]}.js`)
        .concat([...s.matchAll(/path\.join\(GOC, ['"](cong_cu\/[\w.]+\.js)['"]\)/g)].map((m) => m[1]));
      for (const t of them) if (!ds.has(t) && fs.existsSync(path.join(GOC, t))) { ds.add(t); doi = true; }
    }
  }
  return [...ds].sort();
}

// Bản sao kho KHÔNG có .git (giống cây gốc cổng dựng bằng `git archive`): chép cây bằng fs, bỏ .git / node_modules / viec / dist, nối node_modules bằng symlink.
function banSaoKhongGit() {
  const dich = fs.mkdtempSync(path.join(os.tmpdir(), 'khthu2-'));
  const BO = new Set(['.git', 'node_modules', 'viec', 'dist', '.claude']);
  fs.cpSync(GOC, dich, { recursive: true, filter: (s) => !BO.has(path.relative(GOC, s).split(path.sep)[0]) });
  fs.symlinkSync(path.join(GOC, 'node_modules'), path.join(dich, 'node_modules'), 'junction');
  return dich;
}

function importCssTrongSrc() {
  const ra = [];
  const di = (d) => {
    for (const e of fs.readdirSync(path.join(GOC, d), { withFileTypes: true })) {
      const rel = `${d}/${e.name}`;
      if (e.isDirectory()) di(rel);
      else if (/\.jsx?$/.test(e.name)) {
        for (const m of boDongChuThich(docTho(rel)).matchAll(/^\s*import\s*['"]([^'"]+\.css)['"]/gm)) ra.push(path.posix.normalize(path.posix.join(d, m[1])));
      }
    }
  };
  di('src');
  return [...new Set(ra)].sort();
}

(async () => {
  console.log('A. Không đọc lịch sử git');
  const tep = tepCanQuet().filter((f) => f !== 'cong_cu/thu_KHTHU2.js'); // chính bài này nhắc `.git` (chuỗi để dựng bản sao) nên không tự quét
  const co = tep.filter((f) => coGit(docTho(f)));
  k('A2 cong_cu/thu_*.js + tệp chúng nạp: 0 lời gọi git, 0 đọc .git', tep.length >= 40 && co.length === 0, `quét ${tep.length} tệp · còn: ${co.join(', ')}`);
  const NAP = "const { spawnSync } = require('child_process');\n";
  const LACH = ["const g = 'git'; spawnSync(g, ['log']);", "spawnSync('/usr/bin/git', ['log'])", "execSync('cd x && git log')", "spawnSync('npx', ['git', 'log'])", "spawnSync('git', ['log'])", "x.existsSync('.git/HEAD')"];
  k('A2 bộ quét bắt được 6 dạng gọi git (qua biến, đường dẫn tuyệt đối, chuỗi shell, mảng args, gọi thẳng, đọc .git) và không bắt chữ git trong chú thích',
    LACH.every((d) => coGit(`${NAP}${d}\n`)) && !coGit(`${NAP}// dùng git ở đây\n`) && !coGit(`${NAP}/* x */ const s = 'viec/*/y'; spawnSync('node', ['a']);\n`));
  const tm = docTho('cong_cu/thu_KHND3e.js');
  k('A1 thu_KHND3e.js không còn nạp child_process', !/child_process/.test(tm), 'còn require child_process');

  const ban = banSaoKhongGit();
  try {
    const r = spawnSync(process.execPath, ['cong_cu/thu_KHND3e.js'], { cwd: ban, encoding: 'utf8', env: { ...process.env, KHONG_TRINH_DUYET: '1' }, timeout: 100000 });
    const dong = (r.stdout || '').trim().split('\n').pop();
    const m = /^(\d+) đạt · (\d+) hỏng$/.exec(dong);
    k('A1 thu_KHND3e (KHONG_TRINH_DUYET=1) trong bản sao KHÔNG có .git: thoát 0, không ca hỏng, số ca không giảm (≥ 24)', !fs.existsSync(path.join(ban, '.git')) && r.status === 0 && !!m && m[2] === '0' && Number(m[1]) >= 24,
      `thoát ${r.status} · ${dong} · ${((r.stdout || '').match(/✗[^\n]*/g) || []).slice(0, 2).join(' ¦ ')}`);
  } finally { fs.rmSync(ban, { recursive: true, force: true }); }

  const goc = docTho('cong_cu/mau/KHND3e_datDon_goc.js.txt'), cuoi = docTho('cong_cu/mau/KHND3e_datDon_cuoi.js.txt');
  k('A1 tệp mẫu datDon: bản gốc còn CHU_CHUA_MO / CHU_CHUA_RO, bản cuối đã chuyển sang nd(); cả hai ≥ 200 dòng, cùng bộ tên hàm xuất',
    goc.split('\n').length >= 200 && cuoi.split('\n').length >= 200 && /export const CHU_CHUA_MO/.test(goc) && !/export const CHU_CHUA_MO/.test(cuoi) && /nd\('loi\.CHUA_RO'\)/.test(cuoi) && /export function tenGiam/.test(goc) && /export function tenGiam/.test(cuoi));

  console.log('B. Khung thử nạp CSS như App thật');
  const M = require('./thu_KHMUA1b.js');
  const kq = typeof M.cssNhuApp === 'function' ? await M.cssNhuApp() : null;
  k('A3 thu_KHMUA1b xuất cssNhuApp() trả { css, tep } — css không rỗng, tep là danh sách tệp CSS esbuild đi qua', !!kq && kq.css.length > 100000 && Array.isArray(kq.tep) && kq.tep.length >= 30, kq ? `${kq.tep.length} tệp` : 'chưa có cssNhuApp');
  const can = importCssTrongSrc(), nap = new Set(kq ? kq.tep : []);
  const thieu = can.filter((f) => !nap.has(f));
  k('A3 CSS khung ⊇ mọi `import \'….css\'` trong src/**/*.{js,jsx} (main.jsx + trang + thành phần)', can.length >= 20 && !!kq && thieu.length === 0, `${can.length} tệp cần · thiếu: ${thieu.join(', ') || '(chưa có khung)'}`);
  const loiCss = [];
  for (const f of (kq ? kq.tep : [])) { const ten = /^\.([a-z][\w-]+)\s*[{,:.\s]/m.exec(docTho(f)); if (ten && !kq.css.includes('.' + ten[1])) loiCss.push(`${f} (.${ten[1]})`); }
  k('A3 NỘI DUNG css khung đủ: lớp đầu tiên của MỌI tệp trong tep có mặt trong css (tep đủ mà css cắt ngắn thì đỏ)', !!kq && kq.tep.length >= 30 && loiCss.length === 0, loiCss.slice(0, 4).join(', '));
  const mua = docTho('cong_cu/thu_KHMUA1b.js'), dm = /async function dungMay[\s\S]*$/.exec(mua);
  k('A3 dungMay lấy CSS từ cssNhuApp(), không đọc tay main.jsx / cssTron', !!dm && /cssNhuApp\(/.test(dm[0]) && !/cssTron/.test(mua) && !/matchAll\(\/import '\\\.\\\/\(giaoDien/.test(dm[0]));

  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
