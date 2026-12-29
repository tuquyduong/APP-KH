#!/usr/bin/env node
// THỬ KH-IOS-WEB-4 — chừa vùng "tai thỏ" phía trên trong App iPhone: MỘT biến CSS `--an-tren: env(safe-area-inset-top, 0px)` ở :root; chữ + nút đầu mọi màn
// (`.screen`), dải báo đơn / nhắc việc (`.bao-don`), dải quảng cáo (`.dai-qc`), hàng ô nhỏ dính của Menu (`.cat-mini`) cộng nó vào khoảng đệm trên — ĐÚNG MỘT LẦN.
// Trên Safari / Chrome thường biến = 0 → web không đổi một điểm ảnh.
// Phần 1 (luôn chạy, kể cả KHONG_TRINH_DUYET=1): đọc nguồn CSS · Phần 2: App thật trong Chromium 390×844, tiêm `:root{--an-tren:47px}` giả iPhone (khuôn thu_KHNAP2 / thu_KHMUA1b).
// Chạy: node cong_cu/thu_KHIOSWEB4.js → dòng cuối "n đạt · m hỏng". Không có Playwright / KHONG_TRINH_DUYET=1 → phần 2 "BỎ QUA" (không tính ca).
// LUU_ANH_DIR=<thư mục> → lưu ảnh 5 màn có / không 47px.
'use strict';
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const docTho = (f) => { try { return fs.readFileSync(path.join(GOC, f), 'utf8'); } catch { return ''; } };
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
const css = (f) => boChuThich(docTho(f));
const thu = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} dừng giữa chừng`, false, String(e && e.message).split('\n')[0]); } };
const AN = 47; // giả Dynamic Island iPhone 17 Pro

// Mọi luật CSS đơn (khối trong cùng, kể cả bên trong @media) của một tệp: [{ sel, body }].
const luat = (txt) => [...txt.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim().replace(/\s+/g, ' '), body: m[2].replace(/\s+/g, ' ') }));
const tepCss = (thuMuc) => fs.readdirSync(path.join(GOC, thuMuc), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? tepCss(path.join(thuMuc, e.name)) : /\.css$/.test(e.name) ? [path.join(thuMuc, e.name)] : []);
const cotGoc = (r, ten) => (r.body.match(new RegExp(`(?:^|[; ])${ten}\\s*:\\s*([^;]+)`)) || [])[1];

(async () => {
  console.log('Phần 1 — đọc nguồn CSS');
  const giaoDien = css('src/giaoDien/giaoDien.css'), baoDon = css('src/giaoDien/bao_don.css'), daiQc = css('src/giaoDien/dai_quang_cao.css');
  const moiCss = tepCss('src');

  await thu('A1', async () => {
    const khai = moiCss.flatMap((f) => luat(css(f)).filter((r) => /--an-tren\s*:/.test(r.body)).map((r) => ({ f, sel: r.sel, v: cotGoc(r, '--an-tren') })));
    const goc = khai.filter((x) => x.sel === ':root');
    k('A1 `--an-tren` khai ĐÚNG MỘT lần ở :root, trong giaoDien.css', goc.length === 1 && goc[0].f.endsWith('giaoDien.css'), JSON.stringify(khai));
    k('A1 giá trị đúng `env(safe-area-inset-top, 0px)` (web thường = 0)', goc.length === 1 && goc[0].v.trim() === 'env(safe-area-inset-top, 0px)', goc[0] && goc[0].v);
    const them = khai.filter((x) => x.sel !== ':root');
    k('A1 chỗ gán lại duy nhất: `.phone:has(> .bao-don) .screens{ --an-tren:0px }` (có dải báo đơn trên cùng → thứ nằm dưới nó không cộng lần hai)', them.length === 1 && them[0].f.endsWith('bao_don.css') && them[0].sel === '.phone:has(> .bao-don) .screens' && them[0].v.trim() === '0px', JSON.stringify(them));
    const goiThang = moiCss.flatMap((f) => (css(f).match(/env\(safe-area-inset-top/g) || []).map(() => f));
    const la = goiThang.filter((f) => !f.endsWith('giaoDien.css') && !f.endsWith('demo_1.css') && !f.endsWith('man_rong.css'));
    k('A1 không tệp CSS nào khác gọi thẳng env(safe-area-inset-top (chỉ --an-tren + 2 lớp màn chào .e3-skip / .e3-snd của demo_1.css)', la.length === 0 && goiThang.filter((f) => f.endsWith('demo_1.css')).length === 2 && goiThang.filter((f) => f.endsWith('giaoDien.css')).length === 1, goiThang.join(', '));
  });

  await thu('A2', async () => {
    const man = luat(giaoDien).filter((r) => r.sel === '.screen');
    k('A2 giaoDien.css: `.screen{ padding-top: calc(44px + var(--an-tren)) }` (giữ 44px gốc)', man.some((r) => /padding-top\s*:\s*calc\(\s*44px\s*\+\s*var\(--an-tren\)\s*\)/.test(r.body)));
    const bao = luat(baoDon).find((r) => r.sel === '.phone .bao-don');
    k('A2 bao_don.css: `.phone .bao-don` cộng var(--an-tren) vào lề TRÊN (margin: calc(8px + var(--an-tren)) 12px 0)', !!bao && /margin\s*:\s*calc\(\s*8px\s*\+\s*var\(--an-tren\)\s*\)\s+12px\s+0/.test(bao.body));
    const qc = luat(daiQc).filter((r) => r.sel === '.dai-qc');
    k('A2 dai_quang_cao.css: `.dai-qc{ margin-top: calc(12px + var(--an-tren)) }` cộng var(--an-tren) vào lề TRÊN (dòng `margin:12px 18px 0` cũ giữ nguyên)', qc.some((r) => /^margin-top\s*:\s*calc\(\s*12px\s*\+\s*var\(--an-tren\)\s*\)/.test(r.body.trim())));
    const nQc = luat(daiQc).find((r) => r.sel === '.dai-qc ~ .screen');
    k('A2 `.dai-qc ~ .screen{ padding-top:14px }` GIỮ NGUYÊN — dải quảng cáo đã gánh --an-tren, màn dưới không cộng lần hai', !!nQc && /padding-top\s*:\s*14px/.test(nQc.body) && !/an-tren/.test(nQc.body));
    const tren = (txt, sel) => luat(txt).filter((r) => r.sel.includes(sel));
    k('A2 hai dải bao-don (báo đơn + nhắc việc) cùng hiện: dải thứ hai không cộng lại (`.bao-don ~ .bao-don{ margin-top:8px }`)', tren(baoDon, '.bao-don ~ .bao-don').some((r) => /margin-top\s*:\s*8px/.test(r.body)));
  });

  await thu('A2-man', async () => {
    const dung = (d) => fs.readdirSync(path.join(GOC, d), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? dung(path.join(d, e.name)) : /\.jsx?$/.test(e.name) ? [path.join(d, e.name)] : []);
    const tao = dung('src').filter((f) => /className=(\{`|["'])screen[ `"'$]/.test(docTho(f)));
    k('A2 mọi màn khách đi qua MỘT chỗ tạo `.screen` (components/Man.jsx) — hưởng luật chung, không màn nào tự đặt khung riêng', tao.length === 1 && tao[0].endsWith('Man.jsx'), tao.join(', '));
    const rieng = moiCss.flatMap((f) => luat(css(f)).filter((r) => /(^|[ ,>~+])\.screen(\.active)?$/.test(r.sel) && /padding(-top)?\s*:/.test(r.body) && !f.endsWith('demo_1.css') && !f.endsWith('man_rong.css')).map((r) => `${path.basename(f)}: ${r.sel}`));
    k('A2 ngoài demo_1.css chỉ có đúng 2 luật đặt đệm trên của .screen: `.screen` (giaoDien.css) và `.dai-qc ~ .screen` (dai_quang_cao.css)', JSON.stringify(rieng.sort()) === JSON.stringify(['dai_quang_cao.css: .dai-qc ~ .screen', 'giaoDien.css: .screen']), rieng.join(' | '));
    const lop = (css('src/giaoDien/che_do_sua.css').match(/\.cms-(bar|lop)\{[^}]*\}/g) || []).join(' ') + css('src/giaoDien/demo_tracnghiem.css');
    k('A3 thông báo nổi `.toast` và thanh Chế độ sửa `.cms-bar` neo ĐÁY (bottom), không neo mép trên', /\.toast\{[^}]*bottom:/.test(lop) && /\.cms-bar\{[^}]*bottom:/.test(lop) && !/\.(toast|cms-bar)\{[^}]*[; ]top:/.test(lop));
  });

  await thu('A3', async () => {
    const hang = moiCss.flatMap((f) => luat(css(f)).map((r) => ({ ...r, f })));
    const codinh = hang.filter((r) => !r.f.endsWith('quan_tri_ao.css') && /position\s*:\s*fixed/.test(r.body) && /(^|[; ])(top|inset)\s*:/.test(r.body));
    k('A3 không luật `position:fixed` nào neo mép trên (top / inset) — thêm lớp cố định mép trên phải xét --an-tren rồi mới cập nhật bài này', codinh.length === 0, codinh.map((r) => r.sel).join(' · '));
    const dinh = hang.filter((r) => /position\s*:\s*sticky/.test(r.body) && !r.f.endsWith('che_do_sua.css') && !r.f.endsWith('quan_tri_ao.css') && !r.f.endsWith('man_rong.css')).map((r) => r.sel); // man_rong.css = màn ≥ 1024 px (KH-UI-4), iPhone không tới cỡ đó; che_do_sua.css = bảng /admin (KH-ADMIN-2 `.cs-dau` dính trong bảng cuộn, không phải mép màn; /admin không mở trong App iPhone); quan_tri_ao.css = trang /admin/ao (KH-DIP-4), cùng lý do, tự chừa --an-tren
    k('A3 chỉ `.cat-mini-wrap` (Menu hiện tại) và `.hl-dinh` (Menu kiểu Highlands — KH-MENU-HL, dính dưới vùng tai thỏ: top:var(--an-tren)) và nút to `.nv-luu` (dính ĐÁY trong bảng Đặt việc nhắc, KH-NHAC-4) là `position:sticky`', JSON.stringify(dinh) === JSON.stringify(['.nv-luu', '.cat-mini-wrap', '.hl-dinh']) && hang.some((r) => r.sel === '.hl-dinh' && /top\s*:\s*var\(--an-tren/.test(r.body)), dinh.join(' · '));
    const ao = hang.filter((r) => r.f.endsWith('quan_tri_ao.css')), neo = ao.filter((r) => /position\s*:\s*(fixed|sticky)/.test(r.body) && /(^|[; ])(top|inset)\s*:/.test(r.body)).map((r) => r.sel);
    k('A3 trang /admin/ao (KH-DIP-4, thay cho việc bỏ qua quan_tri_ao.css ở hai ca trên): chỉ đúng 4 lớp neo mép trên, và thanh đầu tự chừa --an-tren', JSON.stringify(neo.sort()) === JSON.stringify(['.aq', '.aq .aq-cthai>.x', '.aq .aq-phu', '.aq .aq-top']) && ao.some((r) => r.sel === '.aq .aq-top' && /padding\s*:[^;]*var\(--an-tren\)/.test(r.body)), neo.join(' · '));
    const mini = hang.filter((r) => r.sel === '.cat-mini' && r.f.endsWith('giaoDien.css'));
    k('A3 giaoDien.css: `.cat-mini{ padding-top: calc(8px + var(--an-tren)) }` (nền vẫn kéo tới mép trên, chỉ ô nhỏ xuống)', mini.some((r) => /padding-top\s*:\s*calc\(\s*8px\s*\+\s*var\(--an-tren\)\s*\)/.test(r.body)));
    const tabbar = hang.filter((r) => /(^|,\s*)\.(tabbar|sheet)(\s|,|$)/.test(r.sel) && /an-tren/.test(r.body));
    k('A3 `.tabbar` và bảng trượt từ DƯỚI (`.sheet`) KHÔNG dùng --an-tren', tabbar.length === 0);
  });

  await thu('A5', async () => {
    const goc = ['src/giaoDien/demo_1.css', 'src/giaoDien/demo_2.css'].map((f) => docTho(f));
    k('A5 demo_1.css / demo_2.css (chép từ demo) không có --an-tren', goc.every((t) => !/--an-tren/.test(t)));
    const dong = [giaoDien, baoDon, daiQc].flatMap((t) => t.split('\n')).filter((d) => /an-tren/.test(d));
    k('A5 các dòng mới (có --an-tren) không thêm màu nào (#… / rgb / hsl)', dong.length >= 6 && dong.every((d) => !/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/.test(d)), String(dong.length));
  });

  console.log('Phần 2 — App thật trong Chromium');
  let pw = null;
  if (process.env.KHONG_TRINH_DUYET === '1') console.log('  BỎ QUA: KHONG_TRINH_DUYET=1 — các ca trong trình duyệt không chạy ở đây');
  else {
    try { pw = require('playwright'); } catch { /* không có */ }
    if (!pw) console.log('  BỎ QUA: không có Playwright ở máy này — các ca trong trình duyệt CHƯA chạy');
    else await thu('Chromium', () => trinhDuyet(pw));
  }
  console.log(`  (chạy hết ${Math.round(process.uptime())} giây — bộ kiểm cắt ở 120 giây)`);
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.error(e); console.log(`\n${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });

// Số đo trên GỐC (--an-tren = 0, 390×844), chép từ bản khảo sát trước khi sửa: đỉnh khối đầu (.trong-man > :first-child), h1, nút ← (.back-btn), nút QR.
const MAN = [
  { ten: 'Trang chủ', duong: '/trangchu', goc: { dau: 44, h1: 44, qr: 55 } },
  { ten: 'Menu', duong: '/menu', goc: { dau: 44, h1: 44, qr: 46.5 } },
  { ten: 'Kế hoạch', duong: '/kehoach', goc: { dau: 44, h1: 44, back: 66 } }, // back 54 → 66: main đổi trước khi gộp WEB-4 (đo trên main + WEB-4, 05.12); +47 vẫn đúng
  { ten: 'Mã thành viên', duong: '/mathanhvien', goc: { dau: 44, h1: 50, back: 44 } },
  { ten: 'Chi tiết món', duong: '/mon/tra-luc-bao', goc: { dau: 44, back: 44, qr: 44 } },
  { ten: 'Đăng nhập', duong: '/dangnhap', dn: false, goc: { dau: 44 } },
];

async function trinhDuyet(pw) {
  const { dungMay } = require('./thu_KHMUA1b.js');
  const { may, doi } = await dungMay(pw, k);
  const anhDir = process.env.LUU_ANH_DIR || '';
  const cssDai = docTho('src/giaoDien/bao_don.css') + '\n' + docTho('src/giaoDien/dai_quang_cao.css'); // do component nạp → đứng SAU giaoDien.css như bản dựng thật
  const dat47 = (t) => t.addStyleTag({ content: `:root{--an-tren:${AN}px}` });
  const tops = (t) => t.evaluate(() => {
    const s = document.querySelector('.screen.active'); if (!s) return null;
    const y = (sel, goc = s) => { const e = goc.querySelector(sel); return e ? Math.round(e.getBoundingClientRect().top * 10) / 10 : null; };
    const cs = getComputedStyle(s);
    return { dau: y('.trong-man > :first-child'), h1: y('h1'), back: y('.back-btn'), qr: y('.qr-header-btn'), pt: parseFloat(cs.paddingTop), pb: cs.paddingBottom, pl: cs.paddingLeft, pr: cs.paddingRight };
  });
  const vao = async (t, duong) => { await t.goto('http://kh.test' + duong); await t.waitForSelector('.screen.active .trong-man > :first-child'); await t.addStyleTag({ content: cssDai }); await t.waitForTimeout(650); };
  const gt = (t, ten) => t.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), ten);
  // Màu một lưới điểm ảnh trong dải 0–40px (cột × hàng) — giải mã ảnh chụp bằng canvas của chính trang.
  const diemAnh = async (t) => {
    const png = await t.screenshot({ clip: { x: 0, y: 0, width: 390, height: 41 }, animations: 'disabled' });
    return t.evaluate(async (b64) => {
      const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0);
      const ra = []; for (const x of [4, 60, 130, 195, 260, 330, 385]) for (const yy of [0, 8, 16, 24, 32, 40]) ra.push(Array.from(g.getImageData(x, yy, 1, 1).data.slice(0, 3)));
      return ra;
    }, png.toString('base64'));
  };
  const gan = (a, b, dung = 2) => a.length === b.length && a.every((p, i) => p.every((v, j) => Math.abs(v - b[i][j]) <= dung));
  const CA = [];
  const them = (ten, opt, f) => CA.push(() => may(ten, { dn: opt.dn !== false, gio: [] }, f));

  // ca 1–6: mỗi màn — số đo 0px = số đo gốc; 47px → mỗi chỗ dịch ĐÚNG +47 và ≥ 47
  for (const m of MAN) {
    them(`man ${m.ten}`, { dn: m.dn }, async ({ t }) => {
      await vao(t, m.duong);
      k(`A1 [${m.ten}] --an-tren = 0px khi không có tai thỏ (đã khai, không rỗng)`, parseFloat(await gt(t, '--an-tren')) === 0 && /px$/.test(await gt(t, '--an-tren')), await gt(t, '--an-tren'));
      const a0 = await tops(t), p0 = await diemAnh(t);
      if (anhDir && m.ten !== 'Đăng nhập') await t.screenshot({ path: path.join(anhDir, `${m.duong.replace(/\W+/g, '_').replace(/^_/, '')}_0px.png`) });
      const goc = Object.entries(m.goc).filter(([, v]) => v !== undefined);
      k(`K1a [${m.ten}] --an-tren = 0 → toạ độ BẰNG đúng số đo trên gốc ${JSON.stringify(m.goc)}`, !!a0 && goc.every(([n, v]) => a0[n] === v), JSON.stringify(a0));
      await dat47(t); await t.waitForTimeout(150);
      const a1 = await tops(t), p1 = await diemAnh(t);
      if (anhDir && m.ten !== 'Đăng nhập') await t.screenshot({ path: path.join(anhDir, `${m.duong.replace(/\W+/g, '_').replace(/^_/, '')}_47px.png`) });
      k(`A1 [${m.ten}] --an-tren = 47px đọc ra 47px`, parseFloat(await gt(t, '--an-tren')) === AN, await gt(t, '--an-tren'));
      k(`K1b [${m.ten}] 47px → khối đầu + mọi nút / tiêu đề đầu màn dịch ĐÚNG +47 và nằm ≥ 47`, !!a1 && goc.every(([n, v]) => a1[n] === v + AN && a1[n] >= AN), JSON.stringify(a1));
      k(`A2 [${m.ten}] 47px: chỉ đệm TRÊN đổi (+47); đệm dưới / trái / phải của .screen GIỮ NGUYÊN (không cộng nhầm vào padding-bottom)`, !!a1 && a1.pt === a0.pt + AN && a1.pb === a0.pb && a1.pl === a0.pl && a1.pr === a0.pr, JSON.stringify([a0, a1]));
      k(`A4 [${m.ten}] dải 0–40px trên đầu màn GIỮ NGUYÊN điểm ảnh (nền liền lên tới mép trên, không dải trắng / khác màu)`, gan(p0, p1), JSON.stringify([p0[0], p1[0]]));
    });
  }

  // ca 7: Menu — hàng ô nhỏ dính (.cat-mini) + thanh dưới + bảng trượt từ dưới không đổi
  them('menu dinh', {}, async ({ t }) => {
    await vao(t, '/menu');
    await t.evaluate(() => {
      const man = document.querySelector('.screen.active .trong-man'); const d = document.createElement('div'); d.style.height = '2400px'; man.appendChild(d);
      document.querySelector('.screens').scrollTop = 700; document.querySelector('.cat-mini').classList.add('show');
    });
    await t.waitForTimeout(400);
    const dem = () => t.evaluate(() => {
      const r = (sel) => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top * 10) / 10, cao: Math.round(b.height * 10) / 10 }; };
      return { mini: r('.cat-mini'), o: r('.cat-mini .cm'), tab: r('.tabbar'), sheet: document.querySelector('.sheet') ? getComputedStyle(document.querySelector('.sheet')).paddingTop : '-' };
    });
    const a = await dem();
    k('A3 [Menu cuộn] --an-tren = 0: .cat-mini nằm ở 0, ô nhỏ đầu cách 8px (số đo gốc)', !!a.mini && a.mini.top === 0 && !!a.o && a.o.top === 8, JSON.stringify(a));
    const p0 = await diemAnh(t);
    await dat47(t); await t.waitForTimeout(200);
    const b = await dem();
    k('A3/A4 [Menu cuộn] 47px: nền .cat-mini vẫn bắt đầu ở 0, ô nhỏ xuống 55 (= 8 + 47) — chữ không dưới tai thỏ', !!b.mini && b.mini.top === 0 && b.mini.cao === a.mini.cao + AN && b.o.top === 8 + AN, JSON.stringify(b));
    k('A3 [Menu cuộn] 47px: thanh dưới `.tabbar` và `.sheet` KHÔNG đổi (cùng vị trí, cùng đệm)', JSON.stringify(a.tab) === JSON.stringify(b.tab) && a.sheet === b.sheet, JSON.stringify([a.tab, b.tab, a.sheet, b.sheet]));
    const p1 = await diemAnh(t);
    const kem = [255, 246, 243]; // --cream của demo; nền .cat-mini là rgba(255,250,247,.94) phủ lên nền kem → mọi điểm trong dải 0–40px ở 47px phải sát màu kem (không dải trắng tinh / khác màu, không lộ nội dung)
    k('A4 [Menu cuộn] 47px: cả dải 0–40px là nền .cat-mini liền một màu sát --cream (lệch ≤ 8/255 mỗi kênh — trắng tinh 255,255,255 lệch 12 ở kênh xanh nên BỊ loại)', p1.every((p) => p.every((v, j) => Math.abs(v - kem[j]) <= 8)), JSON.stringify([p0[0], p1[0], p1[20]]));
  });

  // ca 7b: Menu cuộn + dải báo đơn đang hiện → ô nhỏ KHÔNG cộng thêm (dải đã gánh --an-tren)
  them('menu dinh bao', {}, async ({ t }) => {
    await vao(t, '/menu');
    await t.evaluate(() => {
      const d = document.createElement('div'); d.style.height = '2400px'; document.querySelector('.screen.active .trong-man').appendChild(d);
      const b = document.createElement('div'); b.className = 'nt-state on bao-don'; b.textContent = 'Đơn xong'; document.querySelector('.phone').appendChild(b);
      document.querySelector('.screens').scrollTop = 700; document.querySelector('.cat-mini').classList.add('show');
    });
    await t.waitForTimeout(400);
    const dem = () => t.evaluate(() => { const m = document.querySelector('.cat-mini').getBoundingClientRect(), o = document.querySelector('.cat-mini .cm').getBoundingClientRect(), b = document.querySelector('.bao-don').getBoundingClientRect(); return { bao: Math.round(b.top), mini: Math.round(m.top - b.bottom), o: Math.round(o.top - m.top) }; });
    const a = await dem(); await dat47(t); await t.waitForTimeout(200); const b = await dem();
    k('A2/A3 [Menu cuộn + dải báo đơn] 47px: dải xuống +47, hàng ô nhỏ vẫn dính sát đáy dải và ô cách 8px (không cộng hai lần)', b.bao === a.bao + AN && b.mini === a.mini && b.o === 8 && a.o === 8, JSON.stringify({ a, b }));
  });

  // ca 8–10: dải trên cùng — chỉ MỘT lần --an-tren dù có mấy dải
  const thaHtml = (t, kieu) => t.evaluate((kieu) => {
    const phone = document.querySelector('.phone'), screens = document.querySelector('.screens');
    const bao = (x) => { const d = document.createElement('div'); d.className = 'nt-state on bao-don' + (x ? ' dai-nhac' : ''); d.innerHTML = '<span>Đơn xong</span>'; phone.appendChild(d); };
    const qc = () => { const d = document.createElement('div'); d.className = 'dai-qc'; d.innerHTML = '<span class="dai-qc-chu">Quảng cáo</span>'; screens.insertBefore(d, screens.firstChild); };
    if (kieu === 'bao') bao(false);
    if (kieu === 'bao2') { bao(false); bao(true); }
    if (kieu === 'qc') qc();
    if (kieu === 'bao+qc') { bao(false); qc(); }
  }, kieu);
  const dai = (t) => t.evaluate(() => {
    const y = (e) => (e ? e.getBoundingClientRect() : null);
    const baos = [...document.querySelectorAll('.phone > .bao-don')].map(y), qc = y(document.querySelector('.dai-qc')), dau = y(document.querySelector('.screen.active .trong-man > :first-child'));
    const r = (n) => (n === null ? null : Math.round(n * 10) / 10);
    return { bao: baos.map((b) => ({ top: r(b.top), duoi: r(b.bottom) })), qc: qc && { top: r(qc.top), duoi: r(qc.bottom) }, dau: dau && r(dau.top) };
  });
  const KIEU = [
    ['bao', 'một dải báo đơn', (o) => o.bao.length === 1 ? { bao0: o.bao[0].top, dau: o.dau - o.bao[0].duoi } : null],
    ['bao2', 'dải báo đơn + dải nhắc việc (cùng hiện)', (o) => o.bao.length === 2 ? { bao0: o.bao[0].top, giua: o.bao[1].top - o.bao[0].duoi, dau: o.dau - o.bao[1].duoi } : null],
    ['qc', 'dải quảng cáo', (o) => o.qc ? { qc: o.qc.top, dau: o.dau - o.qc.duoi } : null],
    ['bao+qc', 'dải báo đơn + dải quảng cáo', (o) => o.bao.length === 1 && o.qc ? { bao0: o.bao[0].top, qc: o.qc.top - o.bao[0].duoi, dau: o.dau - o.qc.duoi } : null],
  ];
  for (const [kieu, ten, rut] of KIEU) {
    them(`dai ${kieu}`, {}, async ({ t }) => {
      await vao(t, '/trangchu'); await thaHtml(t, kieu); await t.waitForTimeout(250);
      const a = rut(await dai(t)); await dat47(t); await t.waitForTimeout(250); const b = rut(await dai(t));
      const khoa = a && Object.keys(a);
      // Đỉnh dải trên cùng dịch +47; khoảng cách dải ↔ dải ↔ chữ KHÔNG đổi (không cộng lần hai)
      const dich = a && b && khoa.every((n) => (n === 'bao0' || (n === 'qc' && kieu === 'qc') ? b[n] === a[n] + AN : b[n] === a[n]));
      k(`A2 [${ten}] 47px: dải trên cùng dịch +47, khoảng cách các lớp bên dưới nó GIỮ NGUYÊN (chỉ cộng MỘT lần)`, !!dich, JSON.stringify({ a, b }));
      if (kieu === 'bao' || kieu === 'qc') k(`K1a [${ten}] 0px: đỉnh dải đúng số đo gốc (${kieu === 'qc' ? '12' : '8'}px)`, a && (a.bao0 === 8 || a.qc === 12), JSON.stringify(a));
    });
  }

  for (const ca of CA) await ca();
}
