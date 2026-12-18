import * as T from 'three';
import {keys,grid,mesh,mat,rad,ease} from './util.js';

function finish(type){
 return mat(`varying vec3 N,P,V;
 float stripe(float x,float w){return exp(-x*x/(w*w));}
 void main(){
 vec3 n=normalize(N),v=normalize(V);if(dot(n,v)<0.)n=-n;
 vec3 r=reflect(-v,n);
 float edge=pow(1.-abs(dot(n,v)),3.);
 float light=stripe(r.x+.7,.15)*stripe(r.y-.3,.6)+stripe(r.x-.78,.18)*stripe(r.y-.05,.65);
 float rim=stripe(r.z+.72,.14);
 vec3 c=vec3(.087,.083,.101)+vec3(.46,.45,.5)*(.62*light+.60*rim+.32*stripe(r.y-.74,.2)*stripe(r.x,.8)+.22*edge+.7*stripe(r.y+.85,.15)*stripe(r.x,.6));
 c+=.07*max(n.y,0.);
 if(${type}==0 && abs(n.x)>.84 && abs(n.y)<.22) c*=.35;
 if(${type}==0 && abs(P.x)>1.24 && abs(P.y)<1.02){
    c += vec3(.32,.315,.35)*stripe(P.z-.59,.20)*stripe(P.y,.96);
  }
  if(${type}==1){
 float h=n.y-.17*v.y;
 float s=stripe(h-.052,.094);
 float b=stripe(h-.58,.117);
 float k=.31+.55*s+.52*b+.20*stripe(h-.25,.28)+.18*stripe(h+.16,.17);
 c=vec3(.91,.001,.63)*k+vec3(.07,.24,.14)*s+vec3(.10,.08,.105)*b;
 c+=stripe(h-.055,.035)*vec3(.21,.31,.26);
 c*=.93+.07*cos(28.274*P.x);
 c=mix(c,vec3(.26,.005,.16),smoothstep(.77,1.,abs(n.x))*.52);
 c+=vec3(.21,.11,.21)*light;
 c*=1.-.4*stripe(h+.61,.36);
 }
 if(${type}==2)c=vec3(.20,.005,.115)+vec3(.31,.14,.29)*(light+rim*.38);
 if(${type}==3)c*=.48;
 gl_FragColor=vec4(c,1.);
 }`)
}
export function createRoller(full=true){
 let root=new T.Group(),drum=new T.Group();root.add(drum);
 const black=finish(0),pink=finish(1),steel=finish(2),ebony=finish(3);
 function lathe(profile,material,group=drum){
  return mesh(group,grid(112,profile.length-1,(u,v,j)=>{
   const [x,r]=profile[j];return [x,r*Math.sin(u*6.2831853),r*Math.cos(u*6.2831853)]
  }),material)
 }
 for(let i=-4;i<=4;i++){
 let x=i*2/9;
 lathe([[-.111,.965],[-.108,.99],[-.1,.999],[-.089,1],[.089,1],[.10,.999],[.108,.99],[.111,.965]].map(([a,b])=>[a+x,b]),pink)
 }
 lathe([[-1,.967],[1,.967]],steel);
 for(let s of [-1,1]){
 lathe([[1,.003],[1,.92],[1.01,.98],[1.04,1],[1.19,1],[1.23,.99],[1.26,.96],[1.27,.91],[1.28,.6],[1.28,.15],[1.29,.135],[1.29,.001]].map(([x,r])=>[s*x,r]),black)
 lathe([[s*1.28,.113],[s*1.48,.113],[s*1.48,.001]],ebony)
 }
 const spikes=new T.InstancedMesh(new T.ConeGeometry(.014,.104,7),steel,540);
 const tmp=new T.Object3D();
 for(let i=0;i<9;i++)for(let j=0;j<60;j++){
   let a=j*Math.PI/30;
   tmp.position.set((i-4)*2/9,1.049*Math.cos(a),1.049*Math.sin(a));
   tmp.rotation.x=a;tmp.updateMatrix();spikes.setMatrixAt(i*60+j,tmp.matrix)
 }
 drum.add(spikes);
 if(!full)return {root,drum};
 // Moulded yoke, tapered grip, recessed circular thumb rest.
 const widths=[[1.24,1.42,.09],[1.37,1.53,.21],[1.7,1.49,.295],[2.2,1.3,.334],[2.68,1.12,.33],[3.25,.91,.30],[4,.723,.262],[5.3,.575,.23],[8.4,.51,.21],[11.3,.535,.24],[13,.58,.25],[13.46,.555,.24],[13.72,.47,.21],[13.88,.29,.145],[13.96,.004,.002]];
 function section(t,h){
   let [w,d]=keys(h,widths),x=w*Math.sin(t),z=d*Math.sign(Math.cos(t))*Math.pow(Math.abs(Math.cos(t)),.62);
   const r=Math.hypot(x,h-2.51);
   if(z>0)z+=.042*Math.exp(-(((r-1.11)/.145)**2))-.113*ease(1.11,.86,r);
   return [x,-h-.07*ease(1.72,1.24,h)+.13*Math.exp(-((x/.66)**2))*ease(1.74,1.24,h),z];
 }
 const grip=grid(144,300,(u,v)=>section(u*2*Math.PI,1.24+12.72*(.26*v+.74*v**3)));
 mesh(root,grip,black);
 mesh(root,grid(112,16,(u,v)=>{
   const t=Math.asin(2*u-1),[x,y,z]=section(t,1.24);
   return [x,y+.055*Math.sin(Math.PI*v),z*(2*v-1)]
 }),black);
 for(let s of [-1,1]){
  const rail=new T.CatmullRomCurve3([[1.46,.24,0],[1.52,-.03,0],[1.575,-.49,0],[1.579,-1.23,0],[1.515,-1.7,0],[1.335,-2.16,0],[1.02,-2.84,0]].map(([x,y,z])=>new T.Vector3(s*x,y,z)));
  mesh(root,grid(32,85,(u,v)=>{
    const p=rail.getPoint(v),q=rail.getTangent(v),a=u*2*Math.PI;
    const r=(.156+.026*Math.sin(Math.PI*v)-.103*ease(.62,1,v))*Math.sqrt(1-(1-Math.min(1,v*10))**2);
    return [p.x-r*q.y*Math.cos(a),p.y+r*q.x*Math.cos(a),r*Math.sin(a)*1.12]
  }),black)
 }
 for(let j=0;j<4;j++)for(let i=0;i<6-j;i++){
   const h=2.49+.202*j,x=(i-(5-j)/2)*.22;
   let dot=mesh(root,new T.SphereGeometry(.052,12,10),ebony);
   dot.scale.set(.82,1,.65);dot.position.set(x,-h,section(Math.asin(x/keys(h,widths)[0]),h)[2]);
 }
 return {root,drum}
}
// Screen-space anchor, local projected radius, three Euler angles
const poses=[
 [0,241,426,83,-1,-1,0],[8,239,420,87,0,-6,0],[15,235,414,100,1,-10,0],[20,230,411,116,1,-13,0],[25,220,413,136,1,-14,0],[30,209,419,163,1,-15,0],[35,197,421,195,0,-16,0],[40,185,426,225,0,-19,0],[45,174,435,254,0,-21,0],[50,141,441,280,0,-28,0],[55,128,443,292,0,-30,0],[63,133,441,287,0,-30,0],[70,151,437,269,0,-28,0],[75,166,435,249,0,-28,0],[85,201,432,207,1,-26,0],[95,215,428,162,3,-27,0],[110,227,423,116,6,-27,1],[125,233,419,87,8,-27,1],[145,238,417,66,9,-26,1],[160,240,416,58.4,8,-25,1],[173,240,415,54.8,6,-24,1],[185,240,414,53,5,-24,1]
];
export function productPose(f,model,camera){
 let [x,y,r,roll,yaw,pitch]=keys(f,poses);
 if(f>760){
   [x,y,r,roll]=keys(f,[[760,-107,1062,81,-21],[775,10,825,81,-21],[790,128,576,81,-21.6],[800,207,424,82,-22],[810,285,267,82,-22],[820,367,102,83,-22],[830,449,-72,84,-22],[840,533,-243,85,-22],[850,619,-425,86,-22],[865,749,-685,88,-22]]);
   yaw=4;pitch=0;
 }
 const F=f>760?5800:2090;
 camera.fov=2*Math.atan(424/F)/rad;camera.position.set((232-x)/r,(y-424)/r,F/r);
 camera.updateProjectionMatrix();model.root.rotation.set(pitch*rad,yaw*rad,roll*rad,'ZYX');
 model.drum.rotation.x=f<760?-.027*f:-(f-760)*.19;
 return [x,y,r]
}
