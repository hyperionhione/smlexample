import {records,commit,day,date,esc,money,csv} from './store.js'
import {editor,types,categories,methods,statuses,options} from './entries.js'
import {icon} from './icons.js'

const icons=['expense','workshop','purchase','sale']
const shortcuts=['New expense','Workshop time','Vehicle purchase','Record sale','Suppliers','Unpaid bills','Breakdown','Export CSV']
const tabs=['All entries','Expenses','Workshop','Purchases','Sales','Vehicles','Favourites']
const periods=['All time','Today','Last 7 days','This month','Last month']
const sum=rows=>rows.reduce((n,x)=>n+x.v,0)
const clean=s=>s.toLowerCase().replace(/\s+/g,'')
const typeLabel=x=>x.c||types[x.k]
const hours=h=>Math.floor(h/60)+'h '+h%60+'m'
function download(rows){
 csv([['Date','Description','Type','Category','Registration','Supplier or contact','Minutes','Hourly cost GBP','Amount GBP','Status','Method','Reference','Recorded by','Notes'],
 ...rows.map(x=>[x.date,x.d,types[x.k],x.c,x.r,x.p,x.h,x.rate/100,x.v/100,x.status,x.method,x.ref,x.employee,x.notes])])
}
let ui,state,filtered,limit,sort,desc
const get=id=>document.getElementById(id)
function defaults(){return {tab:0,period:0,status:'',category:'',method:'',party:'',from:'',to:'',bills:false}}
function clear(){
 state=defaults()
 ui.search.value=''
 sort='date';desc=true;limit=8
}
function refresh(saved){
 if(saved&&!matches(saved))clear()
 if(saved){sort='date';desc=true;limit=records.filter(y=>matches(y)&&y.date>saved.date).length>=8?Infinity:8}
 draw()
}
function create(k=0){editor(ui,refresh,{k})}
function mount(context){
 ui=context
 clear()
 ui.root.innerHTML=`
 <div class="row"><h1>Expenses</h1><select aria-label="Reporting period" id="period">${options(periods)}</select></div>
 <div class="actions">${shortcuts.map((name,i)=>'<button>'+icon(['add','workshop','purchase','sale','supplier','unpaid','report','export'][i])+name+'</button>').join('')}</div>
 <div class="row"><h2>Transaction register</h2><button class="filter" id="filter"><svg viewBox="0 0 24 24"><path d="M2 4h20l-8 9v6l-4 2v-8z"/></svg>Filters</button></div>
 <div class="tabs">${tabs.map(t=>'<button>'+t+'</button>').join('')}</div>
 <div id="results"></div>
 <section class="summary"><h2>Financial overview</h2><div class="numbers"></div></section>`
 ui.root.querySelectorAll('.actions button').forEach((b,i)=>b.onclick=()=>i<4?create(i):[suppliers,unpaid,report,()=>download(filtered)][i-4]())
 ui.root.querySelectorAll('.tabs button').forEach((b,i)=>b.onclick=()=>{state.tab=i;limit=8;draw()})
 ui.search.oninput=()=>{limit=8;draw()}
 get('period').onchange=e=>{state.period=e.target.selectedIndex;state.from=state.to='';draw()}
 get('filter').onclick=filters
 draw()
}
function matches(x){
 const {tab,period,status,category,method,party,from,to,bills}=state
 if(tab===6?!x.fav:tab===5?!x.r:tab&&x.k!==tab-1)return false
 const today=day(0),start=today.slice(0,7),last=new Date(today+'T12:00')
 last.setDate(0)
 if(![true,x.date===today,x.date>=day(6)&&x.date<=today,x.date.startsWith(start),x.date.startsWith(last.toLocaleDateString('sv-SE').slice(0,7))][period])return false
 if((from&&x.date<from)||(to&&x.date>to)||(bills&&![0,2].includes(x.k)))return false
 if((status&&status!==x.status)||(category&&category!==x.c)||(method&&method!==x.method)||(party&&party!==x.p))return false
 return clean([x.d,x.r,x.c,x.p,x.ref,x.employee,x.notes,x.status,x.method,types[x.k],x.date,x.v/100].join(' ')).includes(clean(ui.search.value))
}
function draw(){
 filtered=records.filter(matches).sort((a,b)=>(desc?-1:1)*(sort==='k'?typeLabel(a).localeCompare(typeLabel(b)):sort==='v'?a.v-b.v:a[sort].localeCompare(b[sort])))
 get('period').selectedIndex=state.period
 ui.root.querySelectorAll('.tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',state.tab===i))
 const active=state.status||state.category||state.from||state.to||state.party||state.method||state.bills
 get('filter').classList.toggle('on',!!active)
 const labels=[state.bills&&state.status?'Unpaid bills':state.status,state.category,state.from&&'From '+state.from,state.to&&'To '+state.to,state.party,state.method].filter(Boolean)
 const rows=filtered.slice(0,limit)
 get('results').innerHTML=`
 ${active?'<div class="row"><small>'+esc(labels.join(' · '))+'</small><button class="link" id="clear">Clear filters</button></div>':''}
 <div class="scroll"><table><thead><tr><th aria-label="Favourite"></th>
 ${[['d','Description'],['date','Date'],['k','Type'],['r','Vehicle'],['status','Status'],['v','Amount']].map(([key,title])=>'<th><button data-sort="'+key+'">'+title+(sort===key?(desc?' ↓':' ↑'):'')+'</button></th>').join('')}
 </tr></thead><tbody>${rows.map((x,i)=>`<tr data-index="${i}">
 <td><button class="star ${x.fav?'gold':''}" aria-label="Favourite ${esc(x.d)}" aria-pressed="${!!x.fav}">${x.fav?'★':'☆'}</button></td>
 <td><button class="entry">${icon(icons[x.k])}${esc(x.d)}</button></td>
 <td>${date(x.date)} ${x.date.slice(0,4)}</td><td>${esc(x.c||types[x.k])}${x.k===1?' · '+hours(x.h):''}</td>
 <td>${esc(x.r||'—')}</td><td class="${x.status==='Paid'?'status':x.status==='Unpaid'?'due':''}">${esc(x.status)}</td>
 <td>${money(x.v)}</td></tr>`).join('')}</tbody></table></div>
 <footer><span>${rows.length?'Showing '+rows.length+' of '+filtered.length+' entries':'No matching entries'}</span>
 ${filtered.length>8?'<button class="link" id="more">'+(limit===8?'View all':'Show fewer')+'</button>':''}
 ${!active&&(state.period||state.tab||ui.search.value)?'<button class="link" id="clear">Clear filters</button>':''}</footer>`
 if(get('clear'))get('clear').onclick=()=>{clear();draw()}
 if(get('more'))get('more').onclick=()=>{limit=limit===8?Infinity:8;draw()}
 ui.root.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{desc=b.dataset.sort===sort?!desc:false;sort=b.dataset.sort;draw()})
 ui.root.querySelectorAll('tbody tr').forEach((tr,i)=>tr.onclick=e=>{
  const x=rows[i]
  if(e.target.closest('.star')){if(commit(records.map(y=>y===x?{...x,fav:!x.fav}:y)))draw()}
  else editor(ui,refresh,x)
 })
 const groups=types.map((_,i)=>filtered.filter(x=>x.k===i))
 const metrics=['Expenses','Workshop time','Vehicle purchases','Sales revenue']
 const numbers=ui.root.querySelector('.numbers')
 numbers.innerHTML=groups.map((g,i)=>'<button>'+icon(icons[i])+'<span><small>'+metrics[i]+'</small><b>'+(i===1?hours(g.reduce((n,x)=>n+x.h,0)):money(sum(g)))+'</b>'+(i===1?'<small>'+money(sum(g))+' labour</small>':'')+'</span></button>').join('')
 numbers.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{state.tab=i+1;draw()})
}
function unpaid(){clear();state.bills=true;state.status='Unpaid';draw()}
function filters(){
 const f=ui.show('Filter entries',`<form>
 <div class="pair"><label>From<input type="date" name="from" value="${state.from}"></label><label>To<input type="date" name="to" value="${state.to}"></label></div>
 ${[['status','Status',[...statuses,'Internal']],['method','Payment method',methods],['category','Expense category',categories],['party','Supplier or contact',[...new Set(records.map(x=>x.p).filter(Boolean))]]].map(([k,title,values])=>'<label>'+title+'<select name="'+k+'"><option value="">All</option>'+options(values,state[k])+'</select></label>').join('')}
 <div class="row"><button class="primary">Apply filters</button><button type="button" id="resetFilters" class="link">Clear filters</button></div></form>`)
 get('resetFilters').onclick=()=>{clear();f.close();draw()}
 f.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  const values=Object.fromEntries(new FormData(e.target))
  if(values.from&&values.to&&values.from>values.to)return alert('End date must follow the start date.')
  Object.assign(state,values,{bills:false})
  if(state.from||state.to)state.period=0
  f.close();draw()
 }
}
function suppliers(){
 const names=[...new Set(records.filter(x=>[0,2].includes(x.k)&&x.p).map(x=>x.p))]
 const p=ui.show('Suppliers','<p>All recorded suppliers across expenses and purchases. Select one to see its entries.</p>'+names.map(n=>'<button class="row line link"><span>'+esc(n)+'</span><span>'+records.filter(x=>[0,2].includes(x.k)&&x.p===n).length+' entries</span></button>').join('')+(names.length?'':'Add a supplier to an expense to see it here.'))
 p.querySelectorAll('.line').forEach((b,i)=>b.onclick=()=>{clear();state.party=names[i];state.bills=true;p.close();draw()})
}
function report(){
 const entries=filtered.filter(x=>!x.k),total=sum(entries)
 const bars=groups=>groups.map(([name,v])=>'<div class="row"><span>'+esc(name)+'</span><b>'+money(v)+'</b></div><div class="meter"><i style="width:'+100*v/(total||1)+'%"></i></div>').join('')
 const days=[...new Set(entries.map(x=>x.date))].sort().reverse()
 ui.show('Expense breakdown','<p>Operating expenses in the filtered register</p><h2>'+money(total)+'</h2><p>Paid '+money(sum(entries.filter(x=>x.status==='Paid')))+' · Unpaid '+money(sum(entries.filter(x=>x.status==='Unpaid')))+'</p>'+(entries.length?
 '<h3>By category</h3>'+bars(categories.map(c=>[c,sum(entries.filter(x=>x.c===c))]).filter(g=>g[1]).sort((a,b)=>b[1]-a[1]))+'<h3>Daily expenses</h3>'+bars(days.map(d=>[date(d)+' '+d.slice(0,4),sum(entries.filter(x=>x.date===d))])):'No operating expenses in this view.'))
}
export const expenses={name:'Expenses',mount,create,exportAll:()=>download(records)}
