const http=require('http'),fs=require('fs'),path=require('path'),url=require('url');
const root=path.resolve(__dirname,'..');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8'};
http.createServer((req,res)=>{
 let pathname=decodeURIComponent(url.parse(req.url).pathname);
 if(pathname==='/')pathname='/index.html';
 const file=path.join(root,pathname);
 if(!file.startsWith(root)){res.writeHead(403);return res.end('Forbidden')}
 fs.readFile(file,(err,data)=>{
  if(err){res.writeHead(404);return res.end('Not found')}
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
  res.end(data);
 });
}).listen(3000,()=>console.log('BarangayInfra running at http://localhost:3000'));
