// Dựng ẢNH THẺ MẪU "như POS gửi" theo thiết kế thẻ chủ quán duyệt 08.12: ảnh VUÔNG 420 nền kem, thẻ đặt giữa (14,92)–(405,339) như ảnh thật (KH-THE-ANH-2);
// Vàng = chữ VÀNG khắc + dòng GOLD MEMBER; Kim cương = dòng DIAMOND MEMBER + chân "◆ KHÁCH HÀNG ĐẶC BIỆT ◆"; hạng thử (Bạc) = thẻ hồng của quán, ảnh đúng khung thẻ (không nền kem). Không ô −%, không dòng giá.
// Góp ý 14:11: chữ hạng (VÀNG / KIM CƯƠNG) nằm khoảng GIỮA thân thẻ, dòng ... MEMBER ngay dưới (trước: chữ hạng bị đẩy lên sát logo vì thêm dòng phụ làm flex chia 4 khoảng).
// Chỉ là DỮ LIỆU THỬ (pos_gia) — App thật hiện ảnh POS. Dựng lại: node viec/KH-THU-TONG-1/anh_mau/tao_anh_the.js .  (tự ghép vuông 420: nền kem 247,240,229; thẻ 392×248 tại 14,92; JPEG vào anh_mau/).
const path = require('path');
const GOC = path.resolve(process.argv[2] || '.');
const PG = require(path.join(GOC, 'viec/KH-THU-TONG-1/pos_gia.js'));
const { chromium } = require('playwright');
(async () => {
  await PG.dungApp();
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 392, height: 900 }, deviceScaleFactor: 3, timezoneId: 'Asia/Ho_Chi_Minh' });
  const pos = PG.taoPos();
  await PG.ganVao(ctx, pos);
  await ctx.addInitScript(() => { localStorage.setItem('kh_ngay_man_dau', new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)); });
  const t = await ctx.newPage();
  await t.goto(PG.URL0 + '/menu'); await t.waitForTimeout(2500);
  await t.addStyleTag({ content: `.the-luoi{ display:block !important; } .the-luoi > *{ width:392px !important; margin:0 0 20px !important; }
    .tabbar, .gio-noi, .fab{ display:none !important; } .thv{ width:392px !important; border-radius:0 !important; box-shadow:none !important; } .thv.vang .thv-ten span, .thv.kc .thv-ten span{ text-transform:uppercase; } .thv .thv-giam, .thv .thv-chan > *{ visibility:hidden !important; }
    .thv.vang .thv-than, .thv.kc .thv-than{ justify-content:flex-start; } .thv.vang .thv-ten, .thv.kc .thv-ten{ margin-top:auto; }
    .mau-phu{ display:block; font-size:3.3cqw; font-weight:700; letter-spacing:.42em; margin-top:2.2cqw; margin-bottom:auto; }
    .thv.vang .mau-phu{ color:rgba(74,36,16,.72); } .thv.kc .mau-phu{ color:#DCE6F3; }
    .mau-chan{ position:absolute; left:0; right:0; bottom:6.5cqw; text-align:center; font-size:3.1cqw; font-weight:700; letter-spacing:.3em; color:#DCE6F3; z-index:5; }` });
  const lop = await t.$$eval('.the-luoi .thv', (ds) => ds.map((d) => {
    const ten = d.querySelector('.thv-ten');
    if (d.classList.contains('vang')) ten.insertAdjacentHTML('afterend', '<span class="mau-phu">GOLD MEMBER</span>');
    if (d.classList.contains('kc')) { ten.insertAdjacentHTML('afterend', '<span class="mau-phu">DIAMOND MEMBER</span>'); d.insertAdjacentHTML('beforeend', '<div class="mau-chan">◆ KHÁCH HÀNG ĐẶC BIỆT ◆</div>'); }
    return d.className;
  }));
  console.log('lớp thẻ:', lop);
  const the = await t.$$('.the-luoi .thv');
  const ten = ['the-bac', 'the-vang', 'the-kc'];
  const tho = [];
  for (let i = 0; i < the.length; i++) { await the[i].scrollIntoViewIfNeeded(); await t.waitForTimeout(300); tho.push((await the[i].screenshot()).toString('base64')); }
  // ghép vuông 420 như ảnh POS thật (ô bán hàng POS cắt vuông): nền kem, thẻ 392×248 tại (14,92)
  const g = await (await b.newContext({ viewport: { width: 420, height: 420 }, deviceScaleFactor: 1 })).newPage();
  // Bạc (hạng thử) giữ dạng ảnh ĐÃ ĐÚNG KHUNG THẺ (không viền nền) — POS có thể gửi cả hai dạng; bài thu_KHTHEANH2 B4 cần một ảnh như vậy (App không cắt).
  for (let i = 0; i < tho.length; i++) {
    const vuong = ten[i] !== 'the-bac';
    await g.setViewportSize(vuong ? { width: 420, height: 420 } : { width: 392, height: 248 });
    await g.setContent(vuong ? `<body style="margin:0;width:420px;height:420px;background:rgb(247,240,229)"><img src="data:image/png;base64,${tho[i]}" style="position:absolute;left:14px;top:92px;width:392px;height:248px"></body>`
      : `<body style="margin:0"><img src="data:image/png;base64,${tho[i]}" style="position:absolute;left:0;top:0;width:392px;height:248px"></body>`);
    await g.waitForTimeout(200);
    await g.screenshot({ path: path.join(__dirname, `${ten[i]}.jpg`), type: 'jpeg', quality: 88 });
  }
  await b.close(); process.exit(0);
})();
