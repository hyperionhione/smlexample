export const day=n=>{let d=new Date();d.setDate(d.getDate()-n);return d.toLocaleDateString('sv-SE')},date=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'}),money=v=>'£'+(v/100).toLocaleString('en-GB',{minimumFractionDigits:2}),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const cars=['SM19 VWG','SM17 AUD','SM20 BMW','SM18 FRD']
function seed(){
let a=[],add=(n,k,d,r,v,c='',h=0,p='')=>a.push({date:day(n),k,d,r:cars[r]||'',v:v*100,c,h,p,rate:h?1800:0})
add(0,0,'Front brake discs & pads',0,186.5,'Parts',0,'Euro Car Parts')
add(0,1,'Full service & inspection',1,45,'',150,'Alex')
add(0,0,'Diesel top-up',2,45,'Fuel',0,'Shell')
add(1,3,'Ford Fiesta',3,6250)
add(1,0,'Vehicle collection',2,320,'Transport')
add(1,0,'Mini valet',0,60,'Valeting')
add(2,0,'Oil and filters',1,143,'Parts')
add(3,0,'Workshop supplies',9,125,'Other')
add(3,0,'Tyre replacement',2,420,'Parts')
add(4,0,'Full valet',1,155,'Valeting')
add(5,0,'Auction transport',0,280,'Transport')
add(6,0,'Fuel cards',9,190,'Fuel')
for(let i=0;i<4;i++){add(i+3,2,['Volkswagen Golf','Audi A3','BMW 320d','Ford Fiesta'][i],i,[4300,5200,8200,4700][i]);add(i+2,1,'Pre-sale preparation',i,72,'',240,'Sam')}
return a.map((x,i)=>({...x,status:x.k===1?"Internal":i===4||i===7?"Unpaid":"Paid",method:x.k===1||i===4||i===7?"":i%2?"Bank transfer":"Card"}))}

const key='smDemo1'
export let records=(JSON.parse(localStorage.getItem(key)||'null')??seed()).map(x=>({id:crypto.randomUUID(),status:x.k===1?'Internal':'Unspecified',...x}))
export function commit(next){
  try { localStorage.setItem(key, JSON.stringify(next)) }
  catch { alert('Storage unavailable. Your changes could not be saved.'); return false }
  records=next
  return true
}
export function reset(){return commit(seed().map(x=>({...x,id:crypto.randomUUID()})))}
export function csv(rows){
  const escape=value=>'"'+String(value??'').replace(/^(\s*[=+@-])/,"'$1").replaceAll('"','""')+'"'
  const data=rows.map(row=>row.map(escape).join(',')).join('\r\n')
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+data],{type:'text/csv;charset=utf-8'}))
  a.download='Shotts-Motorz-'+day(0)+'.csv'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
