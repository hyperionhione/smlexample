const art={
 add:['#56c6ff','#0078d4','<path d="M22 3h4v19h19v4H26v19h-4V26H3v-4h19z"/>'],
 expense:['#58ccff','#146ac9','<path d="M7 3h24l8 8v34l-5-3-5 3-5-3-5 3-5-3-7 3z"/><path fill="#beeaff" d="M31 3v9h8z"/><path stroke="white" stroke-width="3" d="M13 17h19M13 23h19M13 29h10"/><circle fill="#55d5bb" cx="35" cy="34" r="11"/><text x="29" y="40" fill="white" font-size="17" font-weight="bold">£</text>'],
 workshop:['#54e5fa','#1474d9','<circle cx="24" cy="26" r="20"/><circle cx="24" cy="26" r="15" fill="#effaff"/><path fill="#3f5974" d="M20 1h8v4h-8zm2 13h4v11l8 5-2 3-10-6z"/><path stroke="#fc9c25" stroke-width="4" d="M37 7l5 5"/>'],
 purchase:['#8ceaf3','#008db3','<path fill="#788ba5" d="M5 26h8v15H5zm30 0h8v15h-8z"/><path d="M2 35V22l5-4 5-11h24l5 11 5 4v13z"/><path fill="#203f66" d="M11 19l4-9h18l4 9zM16 29h16v4H16z"/><path fill="white" d="M5 23l8 2v3H5zm38 0l-8 2v3h8z"/>'],
 sale:['#85e275','#169650','<path d="M3 6h22l21 21-19 19L3 23z"/><circle fill="#184f49" cx="12" cy="14" r="4"/><text fill="white" x="20" y="33" font-weight="bold" font-size="21">£</text>'],
 supplier:['#bcabff','#6754cd','<path d="M5 17h38v25H5z"/><path fill="#dee0ff" d="M10 25h12v10H10zm17 0h10v17H27z"/><path fill="#8b70ed" d="M7 6h34l5 11H2z"/><path fill="#e8dcff" d="M14 6h7l-1 11H11zm14 0h7l3 11h-9z"/><path d="M2 17h44q-5 10-11 2-6 8-11 0-6 8-11 0-6 7-11-2"/>'],
 unpaid:['#ffe480','#f59012','<rect x="3" y="8" width="41" height="30" rx="3"/><path fill="#8b551b" d="M3 14h41v6H3z"/><path fill="white" d="M8 25h12v4H8z"/><circle fill="#ffbf30" cx="35" cy="34" r="12"/><path stroke="#754418" stroke-width="3" fill="none" d="M35 26v9l5 3"/>'],
 report:['#5adcd4','#008e95','<rect x="2" y="6" width="44" height="35" rx="2"/><path fill="#c3f6ef" d="M8 27h6v9H8zm12-7h6v16h-6zm12-5h6v21h-6z"/><path stroke="white" stroke-width="2.5" fill="none" d="M6 22l10-8 7 2L36 5"/>'],
 export:['#82caff','#4971dd','<path d="M5 29h6v9h26v-9h6v15H5zM20 3h8v18h10L24 35 10 21h10z"/>']
}
let serial=0
export function icon(name){
 const [a,b,body]=art[name],id='g'+serial++
 return '<svg aria-hidden="true" viewBox="0 0 48 48" fill="url(#'+id+')"><defs><linearGradient id="'+id+'" x2="0.55" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs>'+body+'</svg>'
}
