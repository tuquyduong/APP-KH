import fs from 'fs';import {DIP_SAN} from '/home/claude/app-kh/src/noiDung/nd/dipCoSan.js';
const doc=f=>fs.readFileSync(f,'utf8'),K='/home/claude/app-kh/src/',b=(f,t='webp')=>`data:image/${t};base64,`+fs.readFileSync(f).toString('base64');
const mod=f=>doc(K+f).replace(/^export /gm,'');
const DS=[{ma:'duongLich',anh:'duong_lich',ten:'Tết Dương lịch',ngay:'30/12 → 02/01',mau:'do',chuc:'Chúc Mừng Năm Mới',nho:'Bình an, khoẻ mạnh'},...DIP_SAN.map(({ma,anh,ten,ngay,mau,toi,chuc,nho,tat})=>({ma,anh,ten,ngay,mau,toi,chuc:chuc.replace('{so}','3.3'),nho,tat}))];
const font=b('/home/claude/app-kh/public/fonts/eb-garamond-600-vietnamese.woff2','x').replace('image/x','font/woff2'),font2=b('/home/claude/app-kh/public/fonts/eb-garamond-600-latin.woff2','x').replace('image/x','font/woff2');
let h=doc('mau.html');
h=h.replace('/*FONT*/',()=>`@font-face{font-family:EBG;font-weight:600;src:url(${font2}) format("woff2")}@font-face{font-family:EBGV;font-weight:600;src:url(${font}) format("woff2")}`)
 .replace('/*MOD*/',()=>mod('noiDung/cauLenhVe.js')+'\n'+mod('tachHinh.js')).replace('/*DS*/[]',()=>JSON.stringify(DS)).replace('/*MAU*/{}',()=>JSON.stringify({mo:b('m_mo.webp'),ngang:b('m_ngang.webp'),to:b('m_to.webp')}));
h=h.replace('/*ANH*/{}',()=>JSON.stringify(Object.fromEntries(fs.readdirSync('trang/a').map(f=>[f.slice(0,-5),b('trang/a/'+f)]))));
fs.writeFileSync('trang/index.html',h);console.log(h.length)
