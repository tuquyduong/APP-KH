const{chromium}=require('playwright');const{j,sql,B}=require('./gieo.js');
const kq=[];let n=0;const k=(t,d,x='')=>{kq.push(d);console.log(`${d?'✓':'✗'} ${t}${x!==''?'  — '+String(x).replace(/\n/g,' / ').slice(0,900):''}`);};
const chu=async t=>(await t.locator('.screen.active').last().innerText().catch(()=>''))||'';
async function mo(w=390,h=844,{the=null}={}){const b=await chromium.launch({args:['--no-sandbox']});const c=await b.newContext({viewport:{width:w,height:h},timezoneId:'Asia/Ho_Chi_Minh',locale:'vi-VN',...(the?{storageState:the}:{})});
 const t=await c.newPage();const loi=[];t.on('pageerror',e=>loi.push(e.message.split('\n')[0]));t.on('response',r=>{if(r.status()>=400&&r.url().includes('/api/'))loi.push(r.status()+' '+r.request().method()+' '+r.url().replace(B,''));});t.setDefaultTimeout(6000);
 const chup=async(x,full)=>t.screenshot({path:`anh/${String(++n).padStart(2,'0')}_${x}_${w}.png`,fullPage:!!full});return{b,c,t,loi,chup};}
const khoiSo=n0=>{n=n0;};
module.exports={k,kq,chu,mo,j,sql,B,khoiSo};
