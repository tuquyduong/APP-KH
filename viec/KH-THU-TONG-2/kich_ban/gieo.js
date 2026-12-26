const B='http://127.0.0.1:8900';const j=async(m,u,b,t)=>{const r=await fetch(B+u,{method:m,headers:{...(b?{'Content-Type':'application/json'}:{}),...(t?{Authorization:'Bearer '+t}:{})},body:b?JSON.stringify(b):undefined});const x=await r.text();try{return{st:r.status,...JSON.parse(x)}}catch{return{st:r.status,x}}};
const sql=async(s,p)=>{const r=await fetch(B+'/__/sql',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sql:s,p})});const x=await r.json();if(x.loi)throw Error(x.loi+' '+s);return x;};
module.exports={B,j,sql};
if(require.main===module)(async()=>{
 const l=await j('POST','/api/pos/auth/login',{username:'admin',password:'admin123'});console.log('login',l.st,Object.keys(l));
 console.log((await sql('SELECT id,name,price,category,sx_product_type,sx_product_id,is_active FROM pos_products LIMIT 20')).map(x=>Object.values(x).join('|')).join('\n'));
 console.log(await sql("SELECT key,value FROM pos_settings WHERE key LIKE '%gio%' OR key LIKE 'loyalty%' OR key LIKE 'flash%' OR key LIKE 'giao%' OR key LIKE 'dong_y%' OR key LIKE 'app%'"));
})();
