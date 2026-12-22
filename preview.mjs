// Dependency-free loopback preview of the project site, including its base path.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';

const types = {html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',
  svg:'image/svg+xml',woff:'font/woff',jpg:'image/jpeg',pdf:'application/pdf',txt:'text/plain'};
const origin = 'http://127.0.0.1:4173';
createServer(async (req,res) => {
  if (!['GET','HEAD'].includes(req.method)) return res.writeHead(405).end();
  try {
    const {pathname} = new URL(req.url,origin);
    if (pathname==='/' || pathname==='/portfolio') return res.writeHead(302,{Location:'/portfolio/'}).end();
    const name = pathname==='/portfolio/' ? 'index.html' : pathname.replace(/^\/portfolio\//,'');
    const ext = name.split('.').pop();
    if (!/^[a-zA-Z0-9_-]+\.[a-z]+$/.test(name) || !Object.hasOwn(types,ext)) return res.writeHead(404).end();
    const body = await readFile(new URL(name,import.meta.url));
    res.writeHead(200,{'Content-Type':types[ext],'Cache-Control':'no-store'});
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
}).listen(4173,'127.0.0.1',()=>console.log(origin+'/portfolio/'));
