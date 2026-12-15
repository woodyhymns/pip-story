import {createServer} from 'node:http'
import {createReadStream} from 'node:fs'
const file=new URL('../index.html',import.meta.url)
const port=Number(process.env.PORT||8781)
createServer((req,res)=>{
  const path=req.url.split('?')[0]
  if(path==='/favicon.ico'){res.writeHead(204);res.end();return}
  if(!['/','/index.html'].includes(path)){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type','text/html; charset=utf-8')
  res.setHeader('Cache-Control','no-cache')
  createReadStream(file).on('error',()=>{res.writeHead(503);res.end()}).pipe(res)
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'))
