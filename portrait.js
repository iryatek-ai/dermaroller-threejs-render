import * as T from 'three';
import {keys,grid,mesh,mat,lens,rad} from './util.js';
export function makePortrait(tex){
 const scene=new T.Scene(),camera=lens(1450);
 const uni={f:{value:0},roller:{value:new T.Vector3()},...tex};
 // Facial surface in portrait UV coordinates. The z relief lets us dolly past the temple.
 let surface=grid(128,176,(u,v)=>{
   const x=u*1024-280,y=v*1400-260;
   const lob=(a,b,w,h)=>Math.exp(-(((x-a)/w)**2+((y-b)/h)**2));
   let z=47*lob(280,415,230,200)+40*lob(493,407,78,100)-22*lob(374,238,137,69)-85*lob(215,938,490,165)-32*lob(0,177,177,145);
   return [x-232,424-y,z]
 });
 const skin=mat(`
 uniform sampler2D portrait,neck,temple,cheek,tissue;
 uniform float f;
 uniform vec3 roller;
 varying vec3 P;
 float m(float a,float b,float x){return smoothstep(a,b,x);}
 vec3 sampleAt(sampler2D t,vec2 uv){return texture2D(t,vec2(uv.x,1.-uv.y)).rgb;}
 void main(){
 vec2 screen=vec2(gl_FragCoord.x,848.-gl_FragCoord.y);
 vec2 p=vec2(P.x+232.,424.-P.y),uv=p/vec2(464,848);
 vec3 c=sampleAt(portrait,uv);
 vec2 noiseUV=p/vec2(367.,192.);
 vec3 skinSample=sampleAt(cheek,noiseUV);
 vec3 fill=vec3(.864,.58,.464)+.28*(skinSample-vec3(.88,.59,.48));
 fill+=.036*cos((p.x-210.)*.011)+.018*cos(p.y*.026);
 float chin=790.-.00072*(p.x-390.)*(p.x-390.);
 vec3 lower=mix(vec3(.58,.379,.313),vec3(.745,.51,.415),m(700.,890.,p.y));
 lower=mix(lower,vec3(.56,.66,.79),m(308.,318.,p.x));
 fill=mix(fill,lower,m(chin-3.,chin+2.,p.y));
 float mask=m(94.,105.,p.x)*(1.-m(352.,371.,p.x))*m(310.,321.,p.y);
 mask=max(mask,m(86.,100.,p.x)*(1.-m(365.,380.,p.x))*m(619.,631.,p.y)*(1.-m(690.,701.,p.y)));
 c=mix(c,fill,mask);
 if(p.y>832.) c=mix(c,lower,m(832.,848.,p.y));
 vec2 d=(screen-roller.xy)/roller.z;
 c*=1.-vec3(.49,.69,.65)*exp(-dot((d+vec2(.55,.02))*vec2(.74,.87),(d+vec2(.55,.02))*vec2(.74,.87)))*m(101.,133.,f);
 float earX=(f-85.)*29.;
 vec2 ea=(screen+vec2(earX,0.))/vec2(464.,191.);
 c=mix(c,sampleAt(temple,ea),(1.-m(.68,1.,ea.y))*(1.-m(88.,95.,f))*m(79.,85.,f));
 if(f<85.){
  float n=m(1.,53.,f);
  vec2 q=(screen-vec2(230.,424.))/(1.+.17*n)+vec2(230.-134.*n,424.+164.*n);
  q+=vec2(m(53.,82.,f)*502.,-m(57.,78.,f)*165.);
  vec3 bg=sampleAt(neck,q/vec2(464.,540.));
  vec3 sky=mix(vec3(.95,.946,.917),vec3(.445,.565,.741),m(193.,442.,length(screen-vec2(231.,412.))));
  sky=mix(sky,vec3(.891,.645,.53),m(860.,878.,screen.x+screen.y*.62+n*45.+m(52.,84.,f)*900.));
  sky=mix(sky,vec3(.125,.075,.069),(1.-m(140.,330.,screen.y))*m(58.,77.,f));
  bg=mix(bg,sky,max(m(303.,323.,q.y)*(1.-m(401.,419.,q.x)),m(516.,538.,q.y)));
  c=mix(bg,c,m(76.,85.,f));
 }
 if(f>760.){
  vec3 grain=sampleAt(tissue,screen/300.);
  c=mix(vec3(.93,.814,.74),vec3(.941,.938,.91),m(766.,824.,f))+(grain-vec3(.84,.70,.65))*.12;
 }
 gl_FragColor=vec4(c,1.);
 }`,uni);
 mesh(scene,surface,skin);
 return {scene,camera,update(f,anchor){
   uni.f.value=f;uni.roller.value.set(...anchor);
   const [x,y,z,turn]=keys(f,[[0,232,424,1,0],[77,232,424,1,0],[85,91,525,1.8,-10],[96,160,511,2.1,-7],[110,217,485,1.96,-5],[125,247,458,1.56,-3],[145,244,442,1.215,-1],[160,237,432,1.065,0],[170,232,424,1,0],[185,230,417,.98,0],[760,232,424,1,0]]);
   camera.far=4000;camera.updateProjectionMatrix();camera.position.set(x-232,424-y,1450/z+20);
   camera.rotation.y=turn*rad;camera.position.x+=Math.tan(turn*rad)*1450/z;
 }}
}
