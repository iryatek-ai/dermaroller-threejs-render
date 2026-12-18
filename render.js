import {chromium} from 'playwright-core';
import {server} from './serve.js';
import {once} from 'node:events';
import fs from 'node:fs';
const app=server();await once(app,'listening');
const sample=[0,32,55,80,110,145,170,180,190,212,230,300,360,450,485,510,525,555,600,630,640,660,675,700,745,770,785,800,820,860];
const frames=process.argv[2]==='full'?Array.from({length:866},(_,i)=>i):sample;
fs.mkdirSync('frames',{recursive:true});
try{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']});
 try{
 const page=await browser.newPage();let errors=[];
 page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404')){console.log(m.text());errors.push(m.text())}});
 page.on('pageerror',err=>{errors.push(err.message);console.log(err.stack)});
 await page.goto('http://127.0.0.1:'+app.address().port+'/?offline'+(fs.existsSync('assets/portrait.png')?'':'&neutral'));
 await page.waitForFunction(()=>window.renderFrame!==undefined);
 const start=Date.now();
 for(let i=0;i<frames.length;i++){
   const f=frames[i];const data=await page.evaluate(n=>window.renderFrame(n),f);
   if(errors.length)throw Error(errors[0]);
   fs.writeFileSync('frames/'+String(f).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'));
   if(i%20===0||frames.length<50)console.log(f, (Date.now()-start)/1000);
 }
 }finally{await browser.close()}
}finally{app.close()}
