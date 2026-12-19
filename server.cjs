const http = require('node:http')
const fs = require('node:fs')
const html = fs.readFileSync(__dirname+'/index.html')
const js = fs.readFileSync(__dirname+'/app.js')
http.createServer((req,res)=>{
  const path=req.url.split('?')[0]
  if(!['/','/index.html','/app.js'].includes(path)){res.writeHead(404);return res.end()}
  const script=path==='/app.js'
  res.setHeader('Content-Type',(script?'text/javascript':'text/html')+'; charset=utf-8')
  res.end(script?js:html)
}).listen(5173,'127.0.0.1',()=>console.log('Shotts Motorz • http://localhost:5173/'))
