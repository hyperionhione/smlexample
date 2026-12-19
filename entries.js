import {records,commit,day,money,esc} from './store.js'
export const types=['Expense','Workshop','Purchase','Sale']
export const categories=['Parts','Fuel','Valeting','Transport','MOT','Repairs','Tyres','Bodywork','Warranty','Auction fees','Advertising','Rent','Wages','Utilities','Insurance','Equipment','Other']
export const methods=['Card','Bank transfer','Cash','Direct debit','Finance','Other']
export const statuses=['Paid','Unpaid','Unspecified']
export const options=(values,current)=>values.map(v=>'<option '+(v===current?'selected':'')+'>'+esc(v)+'</option>').join('')

export function editor(ui,refresh,x={},duplicate=false){
 const edit=x.id&&!duplicate
 const panel=ui.show(edit?'Edit entry':duplicate?'Duplicate entry':'New entry',`
 <form id="editor">
 <div class="pair"><label>Entry type<select name="kind">${options(types,types[x.k||0])}</select></label>
 <label>Date<input name="date" type="date" max="${day(0)}" value="${duplicate?day(0):x.date||day(0)}" required></label></div>
 <label>Description<input name="description" maxlength="150" required pattern=".*\\S.*" value="${esc(x.d||'')}"></label>
 <div class="pair"><label><span id="vehicle"></span><input name="reg" list="plates" maxlength="12" value="${esc(x.r||'')}" placeholder="e.g. SM19 VWG"></label>
 <label><span id="role"></span><input name="party" list="parties" maxlength="90" value="${esc(x.p||'')}"></label></div>
 <datalist id="plates">${options([...new Set(records.map(y=>y.r).filter(Boolean))])}</datalist>
 <datalist id="parties"></datalist>
 <div id="specific" class="stack"></div>
 <div class="pair"><label>Reference<input name="reference" maxlength="60" value="${esc(duplicate?'':x.ref||'')}"></label>
 <label>Recorded by<input name="employee" maxlength="60" value="${esc(x.employee||'')}"></label></div>
 <label>Notes<textarea name="notes" rows="2" maxlength="1500">${esc(x.notes||'')}</textarea></label>
 <div class="row"><button class="primary">Save entry</button><button type="submit" name="again" class="outline">Save and add another</button></div>
 ${edit?'<div class="row"><button type="button" id="duplicate" class="link">Duplicate entry</button><button type="button" id="delete" class="danger">Delete entry</button></div>':''}
 </form>`)
 const form=panel.querySelector('form'),f=form.elements
 function fields(){
  const k=f.kind.selectedIndex,w=k===1,same=x.k===k
  f.reg.required=k!==0
  f.party.required=w
  panel.querySelector('#vehicle').textContent=k?'Registration':'Registration (optional)'
  panel.querySelector('#role').textContent=['Supplier','Technician','Purchased from','Buyer reference'][k]
  panel.querySelector('#parties').innerHTML=options([...new Set(records.filter(y=>y.k===k&&y.p).map(y=>y.p))])
  panel.querySelector('#specific').innerHTML=w?`
   <div class="pair"><label>Hours<input type="number" name="hours" min="0" max="24" required value="${Math.floor((x.h||0)/60)}"></label><label>Minutes<input type="number" name="minutes" min="0" max="59" required value="${(x.h||0)%60}"></label></div>
   <div class="pair"><label>Hourly cost (£)<input type="number" name="rate" min="0" max="99999" step=".01" required value="${x.rate?x.rate/100:''}"></label><label>Labour cost<output id="cost"></output></label></div>`:`
   ${k===0?'<label>Category<select name="category">'+options(categories,x.c)+'</select></label>':''}
   <label>${['Amount','','Purchase price','Sale price'][k]} (£)<input name="amount" type="number" required step=".01" min=".01" max="99999999" value="${same&&x.v?x.v/100:''}"></label>
   <div class="pair"><label>Payment status<select name="status">${options(statuses,same?x.status:'Paid')}</select></label>
   <label>Payment method<select name="method">${options(['Unspecified',...methods],same?x.method:'')}</select></label></div>`
  if(w){
   function update(){f.hours.setCustomValidity(duration()>0&&duration()<=1440?'':'Enter a duration from 1 minute to 24 hours.');panel.querySelector('#cost').textContent=money(labour())}
   for(const el of [f.hours,f.minutes,f.rate])el.oninput=update
   update()
  }else{
   f.status.onchange=()=>{f.method.disabled=f.status.value==='Unpaid'}
   f.status.onchange()
  }
 }
 const duration=()=>Number(f.hours.value)*60+Number(f.minutes.value)
 const pennies=el=>Math.round(Number(el.value)*100)
 const labour=()=>Math.round(duration()*pennies(f.rate)/60)
 f.kind.onchange=fields
 fields()
 f.description.focus()
 if(edit){
  panel.querySelector('#duplicate').onclick=()=>editor(ui,refresh,x,true)
  panel.querySelector('#delete').onclick=()=>{
   if(confirm('Delete this entry?')&&commit(records.filter(y=>y.id!==x.id))){panel.close();refresh();ui.notify('Entry deleted')}
  }
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const k=f.kind.selectedIndex,w=k===1,r=f.reg.value.trim().toUpperCase(),p=f.party.value.trim()
  if((k&&!r)||(w&&!p))return alert('Complete the registration and any required technician name.')
  const next={id:edit?x.id:crypto.randomUUID(),fav:edit&&!!x.fav||false,k,r,p,date:f.date.value,d:f.description.value.trim(),
   c:k===0?f.category.value:'',v:w?labour():pennies(f.amount),h:w?duration():0,rate:w?pennies(f.rate):0,
   status:w?'Internal':f.status.value,method:w||f.method.disabled?'':f.method.value,ref:f.reference.value.trim(),
   employee:f.employee.value.trim(),notes:f.notes.value.trim()}
  if(!commit([next,...records.filter(y=>y.id!==next.id)]))return
  panel.close()
  refresh(next)
  ui.notify('Entry saved')
  if(e.submitter===f.again)editor(ui,refresh,{k,date:next.date,employee:next.employee})
 }
}
