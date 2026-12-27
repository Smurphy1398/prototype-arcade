import {DistrictSurface as D} from './homes/src/surfaces.js'
import {bake} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.sm2.1-bc805b890d9e/library/light/bounce.js'
const lead=0x69757c,galv=0x859393,dark=0x2c363e
// Match the as-built roof equipment by footprint, including retained merge
// sources. No broad plane across a ladder, stair opening or roof hatch.
export function roofs(c,lib){
 const batches=new Map(),used=new Set(),types={}
 const T=lib.T,bb=new T.Box3()
 c.host.root.updateMatrixWorld(true)
 c.host.root.traverse(o=>{
  if(!o.isMesh||!o.geometry?.parameters||o.isInstancedMesh)return
  const geom=o.geometry
  if(!geom.boundingBox)geom.computeBoundingBox()
  bb.copy(geom.boundingBox).applyMatrix4(o.matrixWorld)
  if(bb.min.y<11.51||bb.max.y>15.3||bb.min.x<54||bb.max.x>96.5||bb.min.z<15||bb.max.z>30)return
  const X=(bb.min.x+bb.max.x)/2,Z=(bb.min.z+bb.max.z)/2,Y=(bb.min.y+bb.max.y)/2,
    w=bb.max.x-bb.min.x,d=bb.max.z-bb.min.z,h=bb.max.y-bb.min.y,hi=bb.max.y
  const kind=Math.abs(w-1.5)<.01&&Math.abs(h-1.05)<.01?'fan':
    Math.abs(h-2.35)<.01&&w>1.83?'tower':
    Math.abs(h-.55)<.01&&Math.abs(w-4.32)<.01?'skylight':
    Math.abs(h-.75)<.01&&Math.abs(w-3.48)<.01?'duct':null
  if(!kind)return
  const key=[X,Y,Z].map(t=>t.toFixed(2)).join('/')
  if(used.has(key))return
  used.add(key);types[kind]=(types[kind]||0)+1
  const place=X<70?'Commerce':'Eastview'
  if(!batches.has(place))batches.set(place,D.batch(lib))
  const B=batches.get(place)
  for(const s of [-1,1]){
   for(const k of [-1,1])B.box(X+s*(w/2-.02),Y,Z+k*(d/2-.021),.069,h+.027,.069,'tin',lead)
   B.box(X,hi-.037,Z+s*d*.5,w+.068,.091,.052,'tin',galv)
   B.box(X+s*w*.5,hi-.037,Z,.052,.091,d+.05,'tin',galv)
  }
  if(kind==='tower'){
   for(let i=-2;i<=2;i++){
    B.box(X,Y+i*.428,Z,w+.089,.063,d+.089,'tin',lead)
   }
   for(let j=0;j<=7;j++){
    const a=j*Math.PI*.25
    B.box(X+Math.cos(a)*(w/2+.028),Y,Z+Math.sin(a)*(d/2+.028),.051,h+.03,.051,'tin',dark)
   }
  }else if(kind==='skylight'){
   B.box(X,hi+.011,Z,w,.021,d,'felt',0x425765)
   for(let i=0;i<=5;i++)B.box(X-w/2+i*w/5,hi+.039,Z,.061,.055,d+.052,'tin',lead)
   for(let i=0;i<=4;i++)B.box(X,hi+.042,Z-d/2+i*d/4,w+.056,.061,.065,'tin',lead)
  }else{
   for(const s of [-1,1]){
    B.box(X,Y,Z+s*(d/2+.018),w-.141,h-.161,.031,'coach',dark)
    for(let j=-3;j<=3;j++)B.box(X,Y+j*(h-.16)/7.6,Z+s*(d/2+.042),w-.201,.034,.041,'tin',galv,{rot:[.296*s,0,0]})
   }
   if(kind==='fan'){
    B.rod([X,hi,Z],[X,hi+.033,Z],1.317,'coach',dark,26)
    for(let j=-7;j<=7;j++)B.box(X+j*.081,hi+.061,Z,.023,.029,2*Math.sqrt(.393-(j*.081)**2),'tin',lead)
    for(let j=0;j<4;j++)B.box(X,hi+.074,Z,.023,.033,1.315,'tin',galv,{rot:[0,j*Math.PI/4,0]})
   }else{
    for(let j=0;j<6;j++)B.box(X,hi+.015,Z+(j/5-.5)*d,w,.037,.043,'tin',lead)
   }
  }
 })
 for(const [place,B] of batches){
  const g=B.finish('Rooftop • '+place);bake(g,[],[.118,.14,.156]);c.local(g,48)
 }
 c.notes.push(['rooftops',types])
}

