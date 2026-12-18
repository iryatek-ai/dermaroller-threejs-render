import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
export function server(port=0){
 const root=process.cwd();
 return http.createServer((req,res)=>{
   const url=new URL(req.url,'http://localhost').pathname;
   let file=path.resolve(root,'.'+(url==='/'?'/index.html':url));
   if(!file.startsWith(root+path.sep)|| !fs.existsSync(file)|| !fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
   res.setHeader('content-type',({'.m4a':'audio/mp4','.png':'image/png','.html':'text/html','.js':'text/javascript'})[path.extname(file)]||'application/octet-stream');
   const size=fs.statSync(file).size;
   res.setHeader('Accept-Ranges','bytes');
   if(req.headers.range){
    const [,a,b]=req.headers.range.match(/bytes=(\d+)-(\d*)/);
    let start=+a,end=b?+b:size-1;
    res.writeHead(206,{'Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':end-start+1});
    fs.createReadStream(file,{start,end}).pipe(res);
   }else{res.setHeader('Content-Length',size);fs.createReadStream(file).pipe(res)}
 }).listen(port,'127.0.0.1')
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){server(8017);console.log('http://127.0.0.1:8017')}
