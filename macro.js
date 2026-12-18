import * as T from 'three';
import {keys,grid,mesh,mat,lens,rad,ease} from './util.js';
import {solve} from './track.js';
import {createRoller} from './roller.js';
const path=[
 [172,104,.402,-55,.48,3.2],...solve,
 [501,266,.825,87,.005,1.98],[505,294,.90,89,.01,2],[510,320,.94,90,0,2],[518,343,.978,90,0,2],[530,353,.985,90,0,2],[553,358,.99,90,0,2],[580,363,.98,90,0,2],[608,367,.975,90,0,2],[615,362,.97,91,0,2],[625,323,.967,97,0,2],[630,297,.96,104,0,2],[640,225,.945,122,0,2],[650,178,.95,137,0,2],[655,166,.957,137,0,2],[660,146,.96,135,0,2],[665,123,.96,129,0,2],[670,102,.965,117,0,2],[675,89,.966,107,0,2],[685,73,.968,98,0,2],[700,60,.975,92,0,2],[715,54,.981,90,0,2],[750,46,.99,90,0,2],[800,39,.995,90,0,2]
];
const surfaceFS=`
 uniform sampler2D tissue;
 uniform float f,front;
 varying vec3 P;
 void main(){
 vec2 p=vec2(P.x,-P.y);
 vec2 d=p-floor(p+.5);
 float r=length(d),z=P.z;
 float treatment=(1.-smoothstep(4.22,4.52,abs(p.x)))*smoothstep(front-.3,front+.18,p.y);
 float openH=1.-smoothstep(547.,582.,f);
 float hot=smoothstep(341.,446.,f)*(1.-smoothstep(453.,473.,f));
 float red=treatment*(hot+.45*exp(-abs(p.y-front)*.56));
 vec2 uv=p*.168;
 vec3 n=texture2D(tissue,uv).rgb*.66+texture2D(tissue,uv.yx*2.7+.23).rgb*.34;
 float noise=n.g-.68;
 float high=texture2D(tissue,uv*3.1).g-.68;
 vec3 c=vec3(.817,.646,.579)+vec3(.88,.96,1.)*noise+high*(.21+.53*smoothstep(650.,716.,f));
 c+=.12*smoothstep(.19,.42,noise+.6*high);
 c+=vec3(.011,.005,.006)*smoothstep(630.,700.,f);
 c+=vec3(.107,-.048,-.035)*red+vec3(.046,-.057,-.012)*exp(-abs(p.y-front)*.32);
 float lip=exp(-pow(abs(r-.242)/.059,2.))*openH*treatment;
 c+=vec3(.153,.201,.198)*lip;
 if(z<-.001){
    float depth=1.-exp((8.+6.*hot)*z);
    vec3 inner=mix(vec3(.12,.03,.025),vec3(.26,.018,.033),smoothstep(.10,.31,-z));
    inner+=vec3(.67,.185,.217)*hot+vec3(.20,.155,.137)*smoothstep(504.,536.,f);
    c=mix(c,inner,depth);
 }
 float shade=(1.-smoothstep(224.,236.,f))*exp(-pow(abs(p.y-front)/1.53,2.))*(1.-smoothstep(4.1,5.1,abs(p.x)));
 c*=1.-shade*vec3(.46,.69,.67);
 float ao=exp(-dot(d+vec2(.05,.022),d+vec2(.05,.022))*11.);
 c*=1.-.28*ao*treatment*smoothstep(530.,568.,f)*(1.-smoothstep(741.,777.,f));
 float dist=length(P.xy);
 c=mix(c,vec3(.897,.746,.669),smoothstep(11.,45.,dist));
 c=mix(c,vec3(.58,.68,.817),smoothstep(125.,149.,dist));
 gl_FragColor=vec4(c,1.);
 }`;
const patchVS=`
 uniform float f,front; varying vec3 P;
 void main(){
 vec3 center=instanceMatrix[3].xyz;
 float openH=(1.-smoothstep(539.,566.,f))*smoothstep(front-.1,front+.12,-center.y);
 vec3 a=position;
 if(length(a.xy)<.47)a.xy*=openH;
 a.z*=openH;
 P=a+center;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
 }`;
const beadsVS=`
 attribute vec3 center,axis;
 uniform float f;
 varying vec2 coord;
 varying float shade;
 void main(){
 float wave=f-center.x*8.;
 float start=smoothstep(621.,635.,wave-(1.-axis.z)*8.);
 float finish=1.-smoothstep(736.,774.,f+center.x*2.+6.*sin(dot(center.xy,vec2(4.7,1.74))));
 float size=finish*(.92+.08*start);
 vec3 anchor=center+vec3(0,0,.24*finish)+axis*.251*size;
 vec4 mv=modelViewMatrix*vec4(anchor,1.);
 coord=position.xy;
 shade=(.50+.5*dot(axis,vec3(-.72,.24,.63)));
 mv.xy+=coord*.042*size*start;
 gl_Position=projectionMatrix*mv;
 }`;
function cells(scene,uni,locations){
 const seed=new T.InstancedMesh(new T.SphereGeometry(1,36,24),mat(`
 varying vec3 N,P,V;
 uniform float f;
 void main(){
 vec3 n=normalize(N),v=normalize(V);
 float diff=.5+.5*dot(n,normalize(vec3(-.5,.67,.5)));
 float glint=pow(max(0.,dot(n,normalize(vec3(-.28,.25,1.)))),62.)+.55*pow(max(0.,dot(n,normalize(vec3(.34,.64,.78)))),27.);
 vec3 c=mix(vec3(.93,.675,.175),vec3(1.,.992,.48),diff);
 c+=vec3(.2,.22,.52)*glint+.06*pow(1.-abs(dot(n,v)),2.);
 c*=.43+.57*smoothstep(-.30,.07,P.z);
 gl_FragColor=vec4(c,1.);
 }`,uni,`
 varying vec3 P,N,V;
 uniform float f;
 void main(){
 vec3 center=instanceMatrix[3].xyz;
 float wave=f-center.x*8.;
 float radius=(.162+.09*smoothstep(532.,578.,f))*(1.-smoothstep(629.,643.,wave));
 float h=-.55+.79*smoothstep(498.,562.,f);
 vec3 a=position;
 a*=1.+.031*sin(6.*a.x+f*.08)*cos(5.*a.y)*sin(3.*a.z+f*.04);
 P=center+vec3(0.,0.,h)+a*radius;
 N=normalMatrix*normal;
 vec4 mv=modelViewMatrix*vec4(P,1.);V=-mv.xyz;
 gl_Position=projectionMatrix*mv;
 }`),locations.length);
 locations.forEach(([x,y],i)=>seed.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,0)));
 scene.add(seed);
 // Fibonacci distribution of spherical surface granules in object space.
 const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2));
 let points=[],axes=[];
 for(const [x,y] of locations)for(let k=0;k<166;k++){
   let z=1-(2*k+1)/166,phi=2.39996323*k+x*3.48+y*17.6,q=Math.sqrt(1-z*z);
   points.push(x,y,0);axes.push(q*Math.cos(phi),q*Math.sin(phi),z);
 }
 g.instanceCount=axes.length/3;
 g.setAttribute('center',new T.InstancedBufferAttribute(new Float32Array(points),3));
 g.setAttribute('axis',new T.InstancedBufferAttribute(new Float32Array(axes),3));
 const beads=mesh(scene,g,mat(`
 varying vec2 coord;varying float shade;
 void main(){
 float r=dot(coord,coord);if(r>1.) discard;
 vec3 normal=vec3(coord,sqrt(1.-r));
 float glint=pow(max(dot(normal,normalize(vec3(-.3,.44,1.))),0.),14.);
 vec3 col=mix(vec3(.675,.244,.16),vec3(1.,.644,.46),shade);
 col*=.83+.18*normal.z+.121*normal.y;
 col+=vec3(.23,.32,.28)*glint;
 gl_FragColor=vec4(col,1.);
 }`,uni,beadsVS));beads.frustumCulled=false;
 return f=>{seed.visible=f>487&&f<678;beads.visible=f>=590&&f<790}
}
export function makeMacro(tex){
 const scene=new T.Scene(),camera=lens(1100);
 scene.background=new T.Color(.50,.61,.77);
 const uni={tissue:tex.tissue,f:{value:0},front:{value:0}};
 const ground=mat(surfaceFS,uni);
 for(const [x,y,w,h] of [[-54.5,0,100,210],[54.5,0,100,210],[0,62.25,9,85.5],[0,-64.25,9,81.5]]){
   mesh(scene,new T.PlaneGeometry(w,h).translate(x,y,0),ground)
 }
 // Each square has a bevel and a deep, closed shaft. Its inner rings collapse as the tissue closes.
 let rings=[[0,-.55],[.192,-.55],[.192,-.16],[.197,-.072],[.204,-.033],[.217,-.01],[.236,.003],[.268,.008],[.31,0],[.5,0]];
 let tile=grid(40,rings.length-1,(u,v,j)=>{
   let a=u*2*Math.PI,x=Math.cos(a),y=Math.sin(a),[r,z]=rings[j];
   if(j===rings.length-1)r/=(Math.max(Math.abs(x),Math.abs(y)));
   return [x*r,y*r,z]
 });
 const locations=[];for(let i=-4;i<=4;i++)for(let j=-19;j<=23;j++)locations.push([i,-j]);
 const shafts=new T.InstancedMesh(tile,mat(surfaceFS,uni,patchVS),locations.length);
 locations.forEach(([x,y],i)=>shafts.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,0)));
 scene.add(shafts);
 const anim=cells(scene,uni,locations);
 const roll=createRoller(false);scene.add(roll.root);roll.root.scale.setScalar(4.5);
 return {scene,camera,update(f){
   const [scale,sine,angle,x,y]=keys(f,path);
   const elev=Math.acos(sine),focal=1100+144*ease(343,417,f)*(1-ease(460,490,f)); camera.fov=2*Math.atan(424/focal)/rad;camera.updateProjectionMatrix();
   camera.rotation.set(elev,0,angle*rad,'ZXY');
   camera.position.set(0,0,focal/scale).applyQuaternion(camera.quaternion).add(new T.Vector3(x,-y,0));
   anim(f);
   const front=keys(f,[[171,-.75],[185,-1.92],[195,-3.92],[210,-8.4],[218,-12],[225,-18],[250,-35],[310,-55]])[0];
   uni.f.value=f;uni.front.value=front;
   roll.root.visible=f<255;roll.root.position.set(0,-front,4.53);roll.drum.rotation.x=front/4.5;
 }}
}
