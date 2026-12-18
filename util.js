import * as T from 'three';
export const rad=Math.PI/180,clamp=x=>Math.min(1,Math.max(0,x));
export function ease(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export function keys(t,k){
 let i=k.findIndex(v=>v[0]>=t);
 if(i<=0)return k[i<0?k.length-1:0].slice(1);
 const a=k[i-1],b=k[i],c=k[Math.max(0,i-2)],d=k[Math.min(k.length-1,i+1)],dt=b[0]-a[0],x=(t-a[0])/dt;
 return a.slice(1).map((v,j)=>{j++;return v+(b[j]-v)*x*x*(3-2*x)+dt*x*(1-x)*((1-x)*(b[j]-c[j])/(b[0]-c[0])-x*(d[j]-v)/(d[0]-a[0]))})
}
export function geometry(pos,idx){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
export function mesh(parent,g,m){let a=new T.Mesh(g,m);parent.add(a);return a}
export function grid(n,m,fn){
 const p=[],idx=[];
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  p.push(...fn(i/n,j/m,j));let k=j*(n+1)+i;
  if(i<n&&j<m)idx.push(k,k+1,k+n+1,k+n+1,k+1,k+n+2)
 }
 return geometry(p,idx)
}
export const commonVS=`varying vec3 N,P,V;
void main(){
 vec3 p=position;
 vec3 n=normal;
 #ifdef USE_INSTANCING
 p=(instanceMatrix*vec4(p,1.)).xyz;n=normalize(mat3(instanceMatrix)*normal);
 #endif
 P=p;N=normalMatrix*n; vec4 mv=modelViewMatrix*vec4(p,1.);V=-mv.xyz;
 gl_Position=projectionMatrix*mv;
}`;
export function mat(fragmentShader,uniforms={},vertexShader=commonVS){return new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,side:T.DoubleSide})}
export function lens(f){return new T.PerspectiveCamera(2*Math.atan(424/f)/rad,464/848,.03,250)}

