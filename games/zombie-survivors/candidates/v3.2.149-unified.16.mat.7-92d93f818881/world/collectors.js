import {machinery} from './plant.js'
// Drainage system, reached from the live foundation volumes. Only the 20 cm
// perimeter concrete is dressed, never the collision-only earth backing or stairs.
import {DistrictSurface as D} from './homes/src/surfaces.js'
import {rooms} from './sites.js'
import {bake,warm,cool} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/library/light/bounce.js'
import {plate} from './signs.js'
const text={
 C1:'LIFT STATION',C2:'SCREENING',P1:'FLOOD CONTROL',M1:'MAINTENANCE',S1:'INTERCEPTOR',S2:'SETTLING',
 B1:'PRESERVES',B2:'LAUNDRY',B3:'WORKSHOP'
}
export function drains(c,lib){
 const cells=new Map(),r=D.rnd(105),report={}
 const inside=(x,z,o)=>x>=o.r[0]-.09&&x<=o.r[1]+.09&&z>=o.r[2]-.09&&z<=o.r[3]+.09
 const walls=c.host.colliders.flatMap(a=>{
  if(a.kind!=='foundation'||Math.abs(a.minY+3.3)>.002||Math.abs(a.maxY+.25)>.002)return []
  const w=a.maxX-a.minX,d=a.maxZ-a.minZ,s=Math.abs(d-.2)<.001
  if(!s&&Math.abs(w-.2)>.001||Math.max(w,d)<.44)return []
  const x=(a.maxX+a.minX)/2,z=(a.maxZ+a.minZ)/2
  return [{x,z,s,L:s?w:d,room:rooms.find(o=>inside(x,z,o))}]
 }).sort((a,b)=>b.L-a.L)
 for(const {x,z,s,L,room} of walls){
  const key=room?.id||Math.floor(x/20)+','+Math.floor(z/20)
  if(!cells.has(key))cells.set(key,{B:D.batch(lib),lights:[],n:0})
  const cell=cells.get(key),{B,lights}=cell
  const house=room?.house
  const along=s?x:z,plane=s?z:x
  const sign=room?Math.sign((s?(room.r[2]+room.r[3]):(room.r[0]+room.r[1]))/2-plane):0
  const stripe=house?0x875942:key==='S1'||key==='P1'?0xcd8843:0x507c7a
  for(const n of sign?[sign]:[-1,1]){
   const face=(s?3:1)*n
   const put=(u,y,f,W,H,D,k,col,opt={})=>s?B.box(x+u,y,z+f*n,W,H,D,k,col,opt):B.box(x+f*n,y,z+u,D,H,W,k,col,opt)
   put(0,-1.775,.105,L-.009,3.03,.004,house?'course':'lime',house?0xb7a28b:0x858e82,{only:face,step:.61})
   put(0,-2.702,.11,L-.009,1.17,.006,house?'grain':'course',house?0x97745a:0x5b6960,{only:face,step:.55})
   put(0,-2.169,.119,L-.008,.135,.008,'enamel',stripe,{only:face})
   put(0,-2.039,.119,L-.008,.036,.008,'enamel',0xc5c59e,{only:face})
   put(0,-3.162,.127,L-.018,.244,.039,'course',0x444944)
   put(0,-.447,.125,L-.025,.094,.043,'tin',0x4e5553)
   if(L>1.1){
    const count=Math.ceil(L/3.5),span=L/count
    for(let i=0;i<count;i++){
     const u=-L*.5+span*(i+.5)
     put(u,-2.813,.152,span-.02,.921,.003,'tide',0xa1a393,{only:face,fit:true})
     if(r()<.46)put(u,-1.276,.115,span*.76,1.72,.004,'runoff',0x8d8674,{only:face,fit:true})
     if(i>0){
      put(u-span*.5,-1.823,.131,.074,2.823,.042,'tin',0x565d57)
      for(let j=0;j<5;j++)put(u-span*.5,-.619-j*.57,.159,.04,.038,.027,'brass',0x836141)
     }
    }
    if(!room&&L>5){
     for(let j=0;j<Math.floor(L/6);j++){
      const u=-L*.5+3+j*6
      put(u,-.856,.124,.415,.229,.047,'tin',0x45554e)
      put(u,-.851,.169,.33,.107,.046,'bulb',0x8da98d)
      const f=plane+.49*n
      lights.push([s?along+u:f,-.924,s?f:along+u,cool,.173,3.93])
     }
    }
   }
   if(room&&!house&&L>3.52){
    const length=L*.34
    put(length,-2.066,.122,.145,1.915,.021,'tin',0x314345)
    for(let m=0;m<14;m++)put(length,-2.95+.135*m,.136,m%4?.065:.127,.025,.018,'enamel',m%4?0xe2e1d2:0xe69941)
    put(-length*.72,-1.812,.122,1.31,2.106,.008,'damp',0xc7c2a8,{only:face,fit:true})
   }
   if(room&&L>2.15&&!report[key]&&!(key==='M1'&&z>9.32)&&!(key==='B3'&&z<41.99)){
    report[key]=[x,z,face]
    const X=s?x:x+.174*n,Z=s?z+.174*n:z
    const label=house?[text[key],'','#32302b','#daba84']:[key+'   /   '+text[key],'MUNICIPAL   WATER   DEPARTMENT','#1f363a','#e0c99a']
    plate(B,lib,'collector-'+key,X,-1.293,Z,1.661,.47,face,label,.293)
    put(0,-.811,.14,.57,.19,.085,'tin',0x353e3b)
    put(0,-.811,.207,.478,.128,.086,'bulb',house?0xffcc77:0xb0dbbe)
    for(let j=-2;j<=2;j++)put(.083*j,-.811,.263,.012,.159,.021,'tin',0x353e3b)
    const f=plane+.62*n
    lights.push([s?x:f,-1.106,s?f:z,house?warm:cool,.278,4.76])
   }
  }
  cell.n++
 }
 for(const [key,{B,lights}] of cells){
  const room=rooms.find(o=>o.id===key)
  if(room)machinery(B,room,lights)
  const g=B.finish('Collectors • '+key)
  bake(g,lights,[.104,.117,.116]);c.local(g,32)
  // Below grade work is retained along the exits. It is occluded beyond the
  // local cell above ground. Use the receiver's own Three.js LOD traversal.
  const lod=c.groups.at(-1),normal=lod.update
  const b=new lib.T.Box3().setFromObject(lod),pos=new lib.T.Vector3()
  lod.update=function(camera){
   camera.getWorldPosition(pos)
   if(pos.y>-.09&&b.distanceToPoint(pos)>9.5){
    g.visible=false
    return
   }
   normal.call(this,camera)
  }
 }
 c.notes.push(['drainage',walls.length,report])
}
