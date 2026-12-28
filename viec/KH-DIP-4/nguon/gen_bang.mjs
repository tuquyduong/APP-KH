import {createRequire} from 'module';import fs from 'fs';import {DIP_SAN} from '/home/claude/app-kh/src/noiDung/nd/dipCoSan.js';
const doc=f=>fs.readFileSync(f,'utf8'),K='/home/claude/app-kh/src/',b=(f,t='webp')=>`data:image/${t};base64,`+fs.readFileSync(f).toString('base64');
const mod=f=>doc(K+f).replace(/^export /gm,'');
const LICH=(x)=>({lap:x.lap,cd:x.cd,tu:x.tu,den:x.den,thang:x.thang,thu:x.thu});
const DS=[{ma:'khaiTruong',anh:'g2',ten:'Khai trương',ngay:'',lap:'1',tu:'',den:'',mau:'do',chuc:'Mừng khai trương',nho:'Mời cả nhà ghé uống trà'},{ma:'nguyenDan',anh:'tet',ten:'Tết Nguyên đán',ngay:'',lap:'a',tu:'2027-01-30',den:'2027-02-15',mau:'do',toi:true,chuc:'Chúc Mừng Năm Mới',nho:''},{ma:'duongLich',lap:'d',tu:'2026-12-30',den:'2027-01-02',anh:'duong_lich',ten:'Tết Dương lịch',ngay:'30/12 → 02/01',mau:'do',chuc:'Chúc Mừng Năm Mới',nho:'Bình an, khoẻ mạnh'},...DIP_SAN.map((x)=>({ma:x.ma,anh:x.anh,ten:x.ten,ngay:x.ngay,mau:x.mau,toi:x.toi,chuc:x.chuc.replace('{so}','3.3'),nho:x.nho,...LICH(x),...(x.tat?{che:'tat'}:{})}))];
const font=b('/home/claude/app-kh/public/fonts/eb-garamond-600-vietnamese.woff2','x').replace('image/x','font/woff2'),font2=b('/home/claude/app-kh/public/fonts/eb-garamond-600-latin.woff2','x').replace('image/x','font/woff2');
const {buildSync}=createRequire('/home/claude/app-kh/package.json')('esbuild');
const dl=buildSync({stdin:{contents:"export {trongDip} from './dipLe.js'",resolveDir:'/home/claude/app-kh/src'},bundle:true,format:'iife',globalName:'DL',write:false,minify:true}).outputFiles[0].text;
const KT='';
let h=doc('bang.html').replace('/*KT*/',()=>KT).replace('<script>{',()=>'<script>'+dl.replace(/<\/script/g,'<\\/script')+'</script><script>{');
h=h.replace('/*FONT*/',()=>`@font-face{font-family:EBG;font-weight:600;src:url(${font2}) format("woff2")}@font-face{font-family:EBGV;font-weight:600;src:url(${font}) format("woff2")}`)
 .replace('/*MOD*/',()=>mod('noiDung/cauLenhVe.js')+'\n'+mod('tachHinh.js')).replace('/*DS*/[]',()=>JSON.stringify(DS)).replace('/*MAU*/{}',()=>JSON.stringify({mo:b('m_mo.webp'),ngang:b('m_ngang.webp'),to:b('m_to.webp')}));
h=h.replace('/*ANH*/{}',()=>JSON.stringify(Object.fromEntries(fs.readdirSync('trang/a').map(f=>[f.slice(0,-5),b('trang/a/'+f)]))));
fs.writeFileSync('trang/index.html',h);console.log(h.length)
