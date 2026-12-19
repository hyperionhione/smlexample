import {expenses} from './expenses.js'
import {reset} from './store.js'

const modules=[expenses]
const get=id=>document.getElementById(id)
const panel=get('panel'),search=get('search')
let timer,active
function notify(message){
 clearTimeout(timer)
 get('notice').textContent=message
 timer=setTimeout(()=>get('notice').textContent='',3000)
}
function show(title,body){
 panel.innerHTML='<div class="row"><h2 id="panelTitle">'+title+'</h2><button aria-label="Close" id="close">✕</button></div>'+body
 panel.setAttribute('aria-labelledby','panelTitle')
 get('close').onclick=()=>panel.close()
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
 panel.querySelector('input')?.focus()
 return panel
}
function openModule(module){
 active=module
 search.value=''
 panel.close()
 get('workspace').replaceChildren()
 module.mount({root:get('workspace'),search,show,notify})
}
get('menu').onclick=()=>{
 show('Dealership modules',modules.map(m=>'<button class="line link">'+m.name+'</button>').join(''))
 panel.querySelectorAll('.line').forEach((el,i)=>el.onclick=()=>openModule(modules[i]))
}
get('settings').onclick=()=>{
 show('Workspace settings','<h3>Demo workspace</h3><p>Records are stored only in this browser at this web address. Clearing site data removes them. Use Export CSV to keep a copy.</p><button class="outline" id="download">Export all entries</button><p>Reset replaces your changes with fictional example entries.</p><button class="danger outline" id="reset">Reset demo data</button>')
 get('download').onclick=()=>active.exportAll()
 get('reset').onclick=()=>{if(confirm('Replace every entry with demo data?')&&reset())openModule(active)}
}
get('help').onclick=()=>show('Using the portal','<h3>Expenses</h3><p>Pick a shortcut to enter a cost, workshop job, purchase or sale. Select a row to edit or duplicate it. Use the star to save a favourite.</p><p>Ctrl + K searches all entry fields within the current filters. Ctrl + N opens a new expense when your browser allows it. Escape closes a panel.</p><p>Workshop cost is time multiplied by the hourly rate. It is shown separately from cash expenses. Sales show the recorded sale price, including amounts still due.</p>')
document.addEventListener('keydown',e=>{
 if(panel.open||!(e.ctrlKey||e.metaKey))return
 if(e.key==='k'){e.preventDefault();search.focus()}
 if(e.key==='n'){e.preventDefault();active.create()}
})
openModule(expenses)
