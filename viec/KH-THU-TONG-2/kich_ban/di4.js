const{k,chu,mo,j,sql,B,khoiSo}=require('./di.js');khoiSo(50);
(async()=>{const nv=(await j('POST','/api/pos/auth/login',{username:'admin',password:'admin123'})).token;
{const{b,t,loi,chup}=await mo(390,844,{the:'the.json'});
 await t.goto(B+'/taikhoan/donhang');await t.waitForTimeout(1200);await chup('lich_su',true);console.log('  lịch sử:',(await chu(t)).replace(/\n/g,' / ').slice(0,700));
 const d=(await sql("SELECT ma FROM pos_don_app ORDER BY rowid DESC LIMIT 1"))[0].ma;await t.goto(B+'/don/'+d);await t.waitForTimeout(1500);let x=await chu(t);console.log('  sau khi quầy nhận + gọi xe:',x.replace(/\n/g,' / ').slice(0,200));
 await sql("UPDATE pos_giao_chuyen SET trang_thai='da_giao' WHERE id=(SELECT MAX(id) FROM pos_giao_chuyen)");const id=(await j('GET','/api/pos/kh/don-app',null,nv)).data.find(y=>y.ma===d);if(id)await j('POST',`/api/pos/kh/don-app/${id.id}/xong`,{},nv);
 await t.goto(B+'/taikhoan/donhang/'+d);await t.waitForTimeout(1500);x=await chu(t);await chup('ct_giao',true);console.log('  chi tiết giao:',x.replace(/\n/g,' / '));k('Giao tới: Lan · số đã che',/Lan · 091\*+678/.test(x)&&!/0912345678/.test(x));
 k('Không lỗi trình duyệt',loi.length===0,JSON.stringify(loi));await b.close();}
// Quản trị
{const{b,c,t,loi,chup}=await mo(390,844);await t.addInitScript(()=>{});await t.goto(B+'/admin');await t.waitForTimeout(1500);await chup('admin_dn');console.log('  /admin:',(await t.locator('body').innerText()).replace(/\n/g,' / ').slice(0,300));
 const o=await t.locator('input:visible').evaluateAll(a=>a.map(e=>[e.id,e.type,e.placeholder].join('|')));console.log('  ô:',o);
 await t.locator('input:visible').nth(0).fill('admin');await t.locator('input[type=password]:visible').first().fill('admin123');await t.locator('button[type=submit]:visible').first().click();await t.waitForTimeout(1800);await chup('admin_vao');console.log('  sau đăng nhập:',t.url(),(await t.locator('body').innerText()).replace(/\n/g,' / ').slice(0,600));
 await c.storageState({path:'ad.json'});console.log('LỖI:',JSON.stringify([...new Set(loi)]));await b.close();}
})();
