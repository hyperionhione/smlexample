const dateField=document.getElementById('when')
const pages=['Overview','All entries','Expenses','Workshop','Vehicles'],types=['Expense','Workshop','Purchase','Sale'],cats=['Parts','Transport','Fuel','Valeting','Other'],colors=['#ed4047','#303b54','#5088ef','#ffa750','#acb6c7'],tints=['#dc3038','#7650ce','#296ace','#07845b']
const paths=['M3 3h18v18l-3-2-3 2-3-2-3 2-3-2-3 2z M8 8h8M8 13h5','M21 7a6 6 0 0 1-8 6L5 21a2 2 0 0 1-3-3l8-8a6 6 0 0 1 7-8l-4 4 4 4 4-4z','M3 10l3-6h12l3 6v9h-3v-2H6v2H3z M3 10h18M6 13h2m8 0h2','M3 5h18v14H3z M3 9h18M7 14h4','M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6']
const icon=i=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[i]+'"/></svg>'
exportBtn.insertAdjacentHTML('afterbegin',icon(4))
const day=n=>{let d=new Date();d.setDate(d.getDate()-n);return d.toLocaleDateString('sv-SE')},date=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'}),money=v=>'£'+(v/100).toLocaleString('en-GB',{minimumFractionDigits:v%100?2:0}),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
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
return a}
let data=JSON.parse(localStorage.getItem('smDemo1')||'null')||seed(),page=0,visible=[],idx=-1
function save(next){try{localStorage.setItem('smDemo1',JSON.stringify(next))}catch{alert('Storage unavailable. Changes were not saved.');return}data=next;modal.close();render()}
function resetDemo(){if(confirm('Replace all entries in this browser with sample data?')){go(0);save(seed())}}
function go(i){page=i;query.value='';render()}
const sum=a=>a.reduce((s,x)=>s+x.v,0)
function render(){
nav.innerHTML=pages.map((p,i)=>'<button class="'+(page===i?'active':'')+'" onclick="go('+i+')">'+p+'</button>').join('')
document.getElementById('title').textContent=page?pages[page]:'Operations overview'
let t=day(0),start=t.slice(0,8)+'01',prev=new Date(start+'T12:00');prev.setDate(0)
let n=period.selectedIndex,from=[start,day(6),t,prev.toLocaleDateString('sv-SE').slice(0,8)+'01','0000'][n],to=n===3?prev.toLocaleDateString('sv-SE'):t
let a=data.filter(x=>x.date>=from&&x.date<=to),e=a.filter(x=>!x.k),w=a.filter(x=>x.k===1),s=a.filter(x=>x.k===3),b=a.filter(x=>x.k===2)
let vals=[money(sum(e)),+(w.reduce((s,x)=>s+x.h,0)/60).toFixed(2)+' hrs',b.length,money(sum(s))]
let days=Array.from({length:7},(_,i)=>{let d=new Date(to+'T12:00');d.setDate(d.getDate()-6+i);return d.toLocaleDateString('sv-SE')}).filter(d=>d>=from)
let amounts=days.map(d=>sum(e.filter(x=>x.date===d))),step=Math.max(5000,Math.ceil(Math.max(...amounts)/20000)*5000)
let stop=0,parts=cats.map((c,i)=>({c,i,v:sum(e.filter(x=>x.c===c))})).sort((x,y)=>y.v-x.v)
let gradient=parts.filter(x=>x.v).map(x=>{let old=stop;stop+=100*x.v/sum(e);return colors[x.i]+' '+old+'% '+(stop-.25)+'%, white '+(stop-.25)+'% '+stop+'%'}).join(',')
overview.innerHTML=page?'':'<div class=grid>'+['Total expenses','Workshop hours','Vehicles bought','Sales revenue'].map((p,i)=>'<section><div class="row muted">'+p+'<span class=icon style="background:'+tints[i]+'12;color:'+tints[i]+'">'+icon(i)+'</span></div><div class=metric>'+vals[i]+'</div></section>').join('')+'</div><div class="grid charts"><section><div class=row><h2>Daily expenses</h2><small>'+date(days[0])+' – '+date(to)+'</small></div><div class=chart>'+[0,1,2,3,4].map(i=>'<div class=axis style="bottom:'+25*i+'%"><small>'+money(i*step)+'</small></div>').join('')+'<div class=bars>'+days.map((d,i)=>'<div class=bar data-val="'+money(amounts[i])+'" style="height:'+amounts[i]*25/step+'%"><small>'+date(d)+'</small></div>').join('')+'</div></div></section><section><h2>Expense breakdown</h2><div class="flex breakdown"><div class=ring style="background:'+(gradient?'conic-gradient('+gradient+')':'#eee')+'"><div><small>Total</small><b>'+money(sum(e))+'</b></div></div><div class=legend>'+parts.map(x=>'<div class=row><span><i class=dot style="background:'+colors[x.i]+'"></i>'+x.c+'</span><b>'+money(x.v)+'</b></div>').join('')+'</div></section></div></div>'
visible=a.filter(x=>(page<2||page===2&&!x.k||page===3&&x.k===1||page===4&&x.r)&&[x.d,x.p,x.r,x.c,types[x.k]].join(' ').toLowerCase().replaceAll(' ','').includes(query.value.toLowerCase().replaceAll(' ',''))).sort((x,y)=>y.date.localeCompare(x.date))
heading.textContent=page?['','Entries','Expenses · '+money(sum(visible)),'Labour cost · '+money(sum(visible)),'Vehicle activity'][page]:'Recent entries'
all.style.display=page?'none':''
ledger.innerHTML='<table><thead><tr><th>Date</th><th>Description</th><th>Type</th><th>Vehicle</th><th>Hours</th><th>Amount</th></tr></thead><tbody>'+visible.slice(0,page?undefined:6).map(x=>'<tr tabindex=0 onkeydown="if(event.key===\'Enter\')this.click()" onclick="edit('+data.indexOf(x)+')"><td>'+date(x.date)+' '+x.date.slice(0,4)+'</td><td><b>'+esc(x.d)+'</b><br><small>'+esc(x.p||x.c)+'</small></td><td><span class=badge style="color:'+tints[x.k]+';background:'+tints[x.k]+'10">'+types[x.k]+'</span></td><td>'+(x.r?'<span class=plate>'+esc(x.r)+'</span>':'—')+'</td><td>'+(x.h?+(x.h/60).toFixed(2):'—')+'</td><td><b>'+money(x.v)+'</b></td></tr>').join('')+'</tbody></table>'+(visible.length?'':'<div class=pad>No matching entries in this period.</div>')
}
period.onchange=query.oninput=render
kind.innerHTML=types.map(t=>'<option>'+t+'</option>').join('')
function extra(x={}){
let k=kind.selectedIndex;reg.required=k!==0
fields.innerHTML=(k===0?'<label>Category<select id=cat>'+cats.map(c=>'<option>'+c+'</option>').join('')+'</select></label>':'')+'<label>'+['Supplier','Technician','Purchased from','Sale reference'][k]+'<input id=party '+(k===1?'required':'')+'></label>'+(k===1?'<label>Hours<input required type=number min=0.01 step=0.01 max=24 id=hours></label>':'')+'<label>'+(k===1?'Internal hourly cost':'Amount')+' (£)<input id=amount type=number min=0.01 step=0.01 max=99999999 required></label>'
party.value=x.p||'';if(k===0)cat.value=x.c||cats[0];if(x.v!==undefined)amount.value=(k===1?x.rate:x.v)/100;if(x.h)hours.value=+(x.h/60).toFixed(2)
}
kind.onchange=()=>extra()
function edit(i=-1){
idx=i;let x=data[i]||{};formTitle.textContent=i<0?'New entry':'Edit entry';removeBtn.style.display=i<0?'none':'';kind.selectedIndex=x.k??(page===3?1:page===4?2:0);dateField.value=x.date||day(0);dateField.max=day(0);descr.value=x.d||'';reg.value=x.r||'';plates.innerHTML=[...new Set(data.map(x=>x.r))].map(r=>'<option value="'+esc(r)+'">').join('');extra(x);modal.showModal()
}
removeBtn.onclick=()=>{if(confirm('Delete this entry?'))save(data.filter((_,i)=>i!==idx))}
form.onsubmit=ev=>{ev.preventDefault();let k=kind.selectedIndex,h=k===1?Math.round(hours.value*60):0,v=Math.round(amount.value*100),r=reg.value.trim().toUpperCase(),p=party.value.trim(),d=descr.value.trim()
if(!d||k&&!r||k===1&&!p)return alert('Complete all required fields.')
let x={k,h,r,p,d,date:dateField.value,c:k===0?cat.value:'',rate:h?v:0,v:h?Math.round(v*h/60):v},next=data.slice();if(idx<0)next.unshift(x);else next[idx]=x
if(idx<0){query.value='';if(page>1)page=1;period.selectedIndex=4}save(next)}
exportBtn.onclick=()=>{let rows=[['Date','Type','Description','Registration','Category','Supplier / technician / reference','Minutes','Hourly cost GBP','Amount GBP'],...visible.map(x=>[x.date,types[x.k],x.d,x.r,x.c,x.p,x.h,x.rate/100,x.v/100])];let csv=rows.map(row=>row.map(v=>'"'+String(v).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n');let link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv'}));link.download='Shotts-Motorz.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)}
render()
