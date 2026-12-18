import * as T from 'three';
import {mat,lens,mesh,ease,keys} from './util.js';
import {createRoller,productPose} from './roller.js';
import {makePortrait} from './portrait.js';
import {makeMacro} from './macro.js';
import {captions} from './captions.js';
function neutralMap(name){
 const data=new Uint8Array(256*256*4);let seed=31;
 for(let i=0;i<256*256;i++){
   seed=seed*16807%2147483647;
   let b=(seed/2147483647-.5)*(name==='tissue'?88:9);
   data.set([213+b,173+b,155+b,255],i*4)
 }
 const map=new T.DataTexture(data,256,256);map.needsUpdate=true;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;return map
}
const proxy=location.search.includes("neutral");
const loader=new T.TextureLoader(),tex={};
await Promise.all(['tissue','neck','cheek','temple','portrait'].map(async name=>{
 const t=proxy?neutralMap(name):await loader.loadAsync('./assets/'+name+'.png');
 if(['cheek','tissue'].includes(name)){t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.anisotropy=4}
 tex[name]={value:t};
}));
const output=document.querySelector('canvas'),ctx=output.getContext('2d',{alpha:false});
const renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
renderer.setSize(464,848,false);renderer.autoClear=false;
const tool=new T.Scene(),camera=lens(2090),roller=createRoller();
tool.add(roller.root);
const portrait=makePortrait(tex),macro=makeMacro(tex);
const buffer=()=>new T.WebGLRenderTarget(464,848,{samples:4});
const faceTex=buffer(),microTex=buffer();
const post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
const overlay=buffer();
const uni={over:{value:overlay.texture},f:{value:0},macro:{value:microTex.texture},product:{value:faceTex.texture},blend:{value:0},blur:{value:0}};
mesh(post,new T.PlaneGeometry(2,2),mat(`
 uniform sampler2D macro,product,over;
 uniform float f,blend,blur;
 varying vec2 U;
 vec3 micro(){
  float radius=blur*abs(U.y-.51)*20.;
  if(radius<.42)return texture2D(macro,U).rgb;
  vec3 c=vec3(0.);
  vec2 spot=vec2(1.,0.);
  for(int i=0;i<24;i++){
   spot=mat2(-.73737,.67549,-.67549,-.73737)*spot;
   c+=texture2D(macro,U+spot*sqrt((float(i)+.25)/24.)*radius/vec2(464.,848.)).rgb;
  }
  return c/24.;
 }
 void main(){
   vec3 col=vec3(0.);
   if(blend<1.){
    col=texture2D(product,U).rgb;
    if(f>760.){
      for(int i=1;i<=3;i++){
       vec2 delta=vec2(.00098,.00115)*float(i);
       col+=texture2D(product,U+delta).rgb+texture2D(product,U-delta).rgb;
      }
      col/=7.;
    }
   }
   if(blend>0.)col=mix(col,micro(),blend);
   if(f>760.){
     vec4 roll=vec4(0.);
     for(int i=-3;i<=3;i++)roll+=texture2D(over,U+vec2(.00062,.00073)*float(i))/7.;
     col=col*(1.-roll.a)+roll.rgb;
   }
   gl_FragColor=vec4(col,1.);
 }`,uni,`varying vec2 U;void main(){U=uv;gl_Position=vec4(position.xy,0.,1.);}`));
function draw(frame,cc=true){
 let f=Math.max(0,Math.min(865,frame));
 let b=ease(171,186,f)*(1-ease(760,805,f));
 if(b<1){
  const anchor=productPose(f,roller,camera);
  portrait.update(f,anchor);
  renderer.setRenderTarget(faceTex);renderer.clear();
  renderer.render(portrait.scene,portrait.camera);renderer.clearDepth();if(f<760)renderer.render(tool,camera)
 }
 if(b>0){
  macro.update(f);renderer.setRenderTarget(microTex);renderer.clear();renderer.render(macro.scene,macro.camera)
 }
 if(f>760){renderer.setRenderTarget(overlay);renderer.setClearColor(0,0);renderer.clear();renderer.render(tool,camera)}
 uni.f.value=f;uni.blend.value=b;uni.blur.value=keys(f,[[170,1.04],[455,1.14],[485,1.06],[509,.53],[535,.16],[580,.05],[623,.12],[660,.30],[700,0]])[0];
 renderer.setRenderTarget(null);renderer.clear();renderer.render(post,ortho);
 
 ctx.drawImage(renderer.domElement,0,0);
 if(cc)captions(ctx,f);
}
const audio=document.querySelector('audio'),cc=document.getElementById('cc');
window.renderFrame=f=>{draw(f);return output.toDataURL('image/jpeg',.98).split(',')[1]};
if(!location.search.includes('offline')){
 let last=-1;
 const tick=()=>{let f=Math.floor(audio.currentTime*30);if(f!==last){draw(f,cc.checked);last=f}requestAnimationFrame(tick)};
 cc.onchange=()=>last=-1;output.onclick=()=>audio.paused?audio.play():audio.pause();tick()
}
