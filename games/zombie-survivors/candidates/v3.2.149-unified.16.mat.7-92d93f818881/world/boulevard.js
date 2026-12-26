import {nightRoute} from './night-route.js'
// Bounds of the actual receiver asphalt rectangles. Raw XYZ dimensions in metres.
// A long road may be made of several meshes. No collision with the street kit.
import {DistrictSurface as D} from './homes/src/surfaces.js'
import {bake} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/library/light/bounce.js'
const avenues=[[-6,6,-70,48],[31,41,-48,36],[67,77,-20,40],[-60,-52,-44,-12]]
const streets=[[-22,96,0,12],[-44,60,27,37],[-68,48,-29,-19],[-40,48,-53,-43],[-40,48,-70,-58]]
const within=(r,x,z,p=0)=>x>r[0]-p&&x<r[1]+p&&z>r[2]-p&&z<r[3]+p
const road=(x,z,p=0)=>avenues.find(r=>within(r,x,z,p))||streets.find(r=>within(r,x,z,p))
// A few walk rectangles pass straight through the tarmac, especially under
// crossings. Reveal the original road plane only inside its measured bounds.
export const cutWalk=[...streets,...avenues].map(([x,X,z,Z])=>
 'if(vD12.x>'+x+'.01&&vD12.x<'+X+'.0&&vD12.z>'+z+'.01&&vD12.z<'+Z+'.0&&vD12.y<.116&&vD12.y>.02)discard;'
).join('\n')
function cut(ranges,lo,hi){
 const out=[]
 for(const [a,b] of ranges){
  if(hi<=a||lo>=b)out.push([a,b])
  else {if(lo-a>.069)out.push([a,lo]);if(b-hi>.069)out.push([hi,b])}
 }
 return out
}
function cutKerb({x,z,w,d}){
 const along=w>d,mid=along?x:z,len=Math.max(w,d)
 let intervals=[[mid-len/2,mid+len/2]]
 for(const [x0,x1,z0,z1] of along?avenues:streets){
  if(along&&z>z0-.178&&z<z1+.178)intervals=cut(intervals,x0-.053,x1+.053)
  if(!along&&x>x0-.178&&x<x1+.178)intervals=cut(intervals,z0-.053,z1+.053)
 }
 // Original forecourts, including the garage threshold and filling station.
 if(along&&Math.abs(z+29.05)<.22)intervals=cut(intervals,-21.43,-12.49)
 if(along&&Math.abs(z)<.24)intervals=cut(intervals,7.01,27.84)
 return intervals
}
export function boulevard(c,lib,batch){
 const B=D.batch(lib),stats={curbs:0,cuts:0,paint:0,grates:0}
 const white=lib.get('traffic')
 white.side=lib.T.DoubleSide;white.polygonOffset=true;white.polygonOffsetFactor=-2;white.polygonOffsetUnits=-3
 white.emissive.setHex(0x0c0c0b)
 white.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 stripe;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n stripe=position.xz;')
  s.fragmentShader='uniform sampler2D tPave;varying vec2 stripe;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 wear=texture2D(tPave,stripe/6.2).rgb;
   float grit=texture2D(tPave,stripe/1.64).g;
   diffuseColor.rgb*=.43+min(.72,wear.g*1.34+grit*.64);
   // Tyre tracks polish out the chalk along both Broadway wheel paths.
   float lane=abs(abs(stripe.x)-2.86);
   float wheels=1.-smoothstep(.12,.38,abs(lane-.74));
   diffuseColor.rgb*=(.42+.58*smoothstep(.08,.32,wear.g+grit*.23))*(1.-.34*wheels);`)
  s.uniforms.tPave={value:lib.roadGrit}
 }
 const cuts=batch.highway.filter(o=>o.kind==='stripe')
 const painted=new Set()
 for(const a of batch.highway){
  const {x,z,w,d,kind}=a,along=w>d
  if(kind==='kerb'){
   let parts=cutKerb(a)
   if(parts.length!==1||parts[0][1]-parts[0][0]<Math.max(w,d)-.03)stats.cuts++
   for(const [lo,hi] of parts){
    const n=Math.max(1,Math.round((hi-lo)/1.64)),step=(hi-lo)/n
    const t=Math.min(w,d)
    for(let i=0;i<n;i++){
     const p=lo+step*(i+.5),v=step-.012
     const X=along?p:x,Z=along?z:p
     B.box(X,.081,Z,along?v:t,.086,along?t:v,'course',i%4===1?0x797974:0x888880)
     if(i%9===3&&i<n-1&&step>1.23){
      // Grates within the adjacent gutter, on the road side only.
      for(const s of [-1,1]){
       const xx=along?X:X+s*.307,zz=along?Z+s*.307:Z
       if(!road(xx,zz))continue
       const y=avenues.some(r=>within(r,xx,zz))?.079:.076
       B.box(xx,y,zz,along?.716:.318,.009,along?.318:.716,'coach',0x25292a,{only:2})
       for(let j=-5;j<=5;j++){
        B.box(xx+(along?j*.061:0),y+.008,zz+(along?0:j*.061),along?.027:.298,.01,along?.298:.027,'tin',0x59605d,{only:2})
       }
       stats.grates++
      }
     }
    }
    stats.curbs++
   }
   continue
  }
  const key=[x,z,w,d].map(t=>t.toFixed(2)).join('/')
  if(painted.has(key))continue
  painted.add(key)
  if(kind==='dash'&&cuts.some(s=>Math.abs(x-s.x)<(w+s.w)*.5+.12&&Math.abs(z-s.z)<(d+s.d)*.5+.12))continue
  const r=road(x,z,.008)
  const W=kind==='stripe'?w*.962:w,L=kind==='stripe'?d*.962:d
  if(kind==='stripe'&&!r)continue
  let x0=x-W/2,x1=x+W/2,z0=z-L/2,z1=z+L/2
  if(r&&kind==='stripe'){
   x0=Math.max(x0,r[0]+.096);x1=Math.min(x1,r[1]-.096)
   z0=Math.max(z0,r[2]+.096);z1=Math.min(z1,r[3]-.096)
  }
  if(x1-x0<.045||z1-z0<.045)continue
  const y=avenues.some(a=>within(a,x,z,.03))?.098:.094
  B.box((x0+x1)/2,y,(z0+z1)/2,x1-x0,.007,z1-z0,'traffic',kind==='stripe'?0x848277:0x969689,{only:2,step:1.11})
  stats.paint++
 }
 if(batch.highway.length){
  const g=B.finish('Storm drains • curb and road paint')
  bake(g,[],[.147,.159,.177]);c.add(g)
 }
 nightRoute(c,lib,batch)
 c.notes.push(['street kit',batch.highway.length,stats])
}
