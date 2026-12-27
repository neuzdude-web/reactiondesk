import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const command=promisify(execFile)
const port=47831,origin='http://127.0.0.1:'+port
if(process.platform==='win32'){
 globalThis.fetch=async(url)=>{
  const {stdout}=await command('curl.exe',['-q','--proto','=https','--max-time','12','--max-filesize','7500000','-sS','-w','%{http_code}',url],{maxBuffer:8000000})
  return new Response(stdout.slice(0,-3),{status:Number(stdout.slice(-3))})
 }
}
let worker,body
http.createServer(async(req,res)=>{
 try {
  if(req.headers.host!=='127.0.0.1:'+port||req.method!=='GET'){res.writeHead(403);res.end();return}
  const src=await readFile(new URL('./index.js',import.meta.url),'utf8')
  if(body!==src){worker=(await import('./index.js?'+Date.now())).default;body=src}
  const reply=await worker.fetch(new Request(origin+req.url),process.env)
  res.writeHead(reply.status,Object.fromEntries(reply.headers))
  res.end(Buffer.from(await reply.arrayBuffer()))
 }catch(e){res.writeHead(500);res.end('Server error');console.error(e.message)}
}).listen(port,'127.0.0.1',()=>console.log(origin))
