const http = require('node:http')
const fs = require('node:fs')
const assets = ['index.html','portal.css','app.js','store.js','icons.js','expenses.js','entries.js']
const types = {html:'text/html', js:'text/javascript', css:'text/css'}
http.createServer((req,res)=>{
  const path = req.url.split('?')[0]
  const file = path==='/'?'index.html':path.slice(1)
  if (!assets.includes(file)) {res.writeHead(404); return res.end()}
  fs.readFile(__dirname+'/'+file,(err,content)=>{
    if(err){res.writeHead(500);return res.end('Asset unavailable')}
    res.setHeader('Content-Type',types[file.split('.').pop()]+'; charset=utf-8')
    res.setHeader('Cache-Control','no-store')
    res.end(content)
  })
}).listen(5173,'127.0.0.1',()=>console.log('Shotts Motorz • http://localhost:5173/'))
