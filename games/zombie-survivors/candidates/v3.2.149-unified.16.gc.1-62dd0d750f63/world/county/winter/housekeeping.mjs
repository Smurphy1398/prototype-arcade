import {frame} from './exterior.mjs'
import {seed} from './sites.mjs'
const gold=0xc49751,cloth=0xd9c6a2,dark=0x3b3027,green=0x304c43

function carpet(j,tiles,kind,x,y,z,w,d,angle=0,exposure=.47){
 const col=kind==='runner'?0x51271d:dark
 j.box(col,x,y+.004,z,w,.009,d,angle)
 j.print(tiles[kind],x,y+.0105,z,w-.012,d-.012,[-Math.PI/2,angle,0],exposure)
}
function candles(j,x,y,z,lit){
 j.round(gold,x,y+.018,z,.117,.036,.117)
 j.round(0xf8daa5,x,y+.112,z,.057,.167,.057)
 j.round(dark,x,y+.203,z,.008,.016,.008)
 if(lit)j.cone(0xffcf72,x,y+.229,z,.024,.061,.023,0,1)
}

function dressing(j,p,s,t,r){
 const f=frame(j,p.x,p.y,p.z,Math.sin(p.turn*Math.PI/2),Math.cos(p.turn*Math.PI/2))
 const {at,box,yaw}=f
 const type=p.type
 if(type==='boots'&&r()>.35){
  for(const side of [-.17,.17]){
   box(cloth,side,.376,-.07,.226,.047,.25)
   box(dark,side,.403,-.07,.18,.01,.201)
   for(let n=0;n<3;n++)box(0xba9662,side,.176+n*.051,.055,.137,.012,.018)
  }
 }
 if(type==='coats'&&r()>.41){
  const swatch=r()<.5?0x92382e:0xb98e56
  box(swatch,.119,1.641,.083,.15,.127,.177)
  box(swatch,.128,1.379,.141,.122,.49,.046)
  for(let n=0;n<4;n++)box(cloth,.128,1.149+n*.047,.166,.122,.014,.008)
 }
 if(type==='fridge'){
  const plate=p.parts.filter(o=>o.w>.4&&o.h>.39).sort((a,b)=>b.z+b.d*.5-a.z-a.d*.5)[0]
  if(!plate)return
  const z=plate.z+plate.d/2
  const y=plate.y+plate.h*.53
  box(0xeadec4,-.056,y,z+.006,.147,.221,.011)
  j.print(t['view'+s.i%8],...at(-.056,y+.025,z+.013),.126,.151,yaw,.59)
  box(0x974635,-.056,y+.099,z+.023,.038,.031,.019)
  box(green,.085,y+.076,z+.014,.057,.041,.027)
 }
 if(type==='sofa'||type==='armchair'){
  const x=type==='sofa'?(r()>.47?.355:-.355):0
  const w=type==='sofa'?.371:.265
  box(s.dado,x,.833,-.049,w,.31,.164,-.163)
  j.print(t['wool'+(s.i+1)%4],...at(x,.833,.035),w*.956,.299,[-.163,yaw,0],.57)
 }
 if(type==='crate'){
  const top=Math.max(...p.parts.map(a=>a.y+a.h))
  for(const u of [-.196,.196])box(0x665344,u,top+.004,0,.049,.01,.343)
  if(s.title&&r()<.7){
   box(cloth,0,top+.012,0,.181,.008,.142)
   for(let n=0;n<4;n++)box(0x564435,-.017,top+.0165,-.037+n*.019,.108,.002,.006)
  }
 }
 if(type==='exam table'){
  const bed=p.parts.filter(a=>a.w>.43&&a.d>.45).sort((a,b)=>b.y+b.h-a.y-a.h)[0]
  if(!bed)return
  box(0x8fada9,0,bed.y+bed.h+.013,0,bed.w*.91,.027,bed.d*.96)
  box(0xd4dfd2,bed.w*.316,bed.y+bed.h+.071,0,bed.w*.276,.097,bed.d*.68)
 }
 if(type==='vanity'||type==='sink'){
  const side=type==='sink'?.462:-.261
  const y=type==='sink'?.929:.853
  j.round(r()>.5?green:0x9b7956,...at(side,y+.062,-.095),.069,.124,.069)
  box(0xe8e1c9,side,y+.088,-.058,.05,.045,.01)
  j.round(0xddd6b9,...at(side,y+.133,-.095),.036,.021,.036)
 }
}
function roomRug(j,s,fit,t,r){
 const {bounds:b,room,props}=fit
 if(!/library|reading room|council|meeting room|taproom|dining room|banking hall|warming room|evaporator|sales floor|shop and sales|waiting room|fellowship hall|postal counter/.test(room.name))return
 const civic=/library|reading room|council|meeting room|taproom|dining room|banking hall|fellowship hall/.test(room.name)
 const w=civic?2.3:1.64,d=civic?3.24:1.24
 const X=(b.minX+b.maxX)*.5,Z=(b.minZ+b.maxZ)*.5,Y=room.y
 for(const [dx,dz] of [[0,0],[0,-1.52],[0,1.52],[1.61,0],[-1.61,0]]){
  const x=X+dx,z=Z+dz
  const overlap=a=>a&&a.maxX>x-w*.5-.03&&a.minX<x+w*.5+.03&&a.maxZ>z-d*.5-.03&&a.minZ<z+d*.5+.03
  if(x-w*.5<b.minX+.26||x+w*.5>b.maxX-.26||z-d*.5<b.minZ+.26||z+d*.5>b.maxZ-.26)continue
  if(!fit.support.some(a=>x-w*.5>a.minX&&x+w*.5<a.maxX&&z-d*.5>a.minZ&&z+d*.5<a.maxZ))continue
  if(props.some(p=>overlap(p.bounds))||fit.obstacles.some(a=>a.maxY>Y+.04&&a.minY<Y+.4&&overlap(a)))continue
  carpet(j,t,civic?'runner':'coir',x,Y+.004,z,w,d,0,.47+r()*.14)
  return
 }
}
export function housekeeping(j,s,t){
 if(!s.skinId)return
 const r=seed(9717+s.i*913),{h}=s
 for(const fit of s.rooms){
  for(const p of fit.props)dressing(j,p,s,t,r)
  roomRug(j,s,fit,t,r)
 }
 if(h.id==='chapel'){
  for(let i=0;i<4;i++)carpet(j,t,'runner',71,h.y+.003,-30.904+i*1.895,1.215,1.89,0,.48)
  // A valance on the native altar. Avoid the existing bell and organ.
  for(const a of [-1,1]){
   const x=71+a*2.81
   j.box(dark,x,h.y+.491,-40.34,1.363,.814,.21)
   for(let k=-1;k<=1;k++)j.box(gold,x+k*.507,h.y+.477,-40.224,.029,.716,.024)
   for(const q of [-.38,.38])candles(j,x+q,h.y+.948,-40.219,q*a<0)
  }
 }
 if(h.id==='diner'){
  for(const x of [20.4,23.4]){
   const z=-10.33
   for(const side of [-1,1]){
    j.round(0xe0d3b9,x+.393*side,h.y+.891,z+.194,.259,.021,.259)
    j.round(0x486b67,x+.393*side,h.y+.903,z+.194,.218,.006,.218)
    j.round(0xdac59e,x+.393*side,h.y+.908,z+.194,.204,.007,.204)
   }
  }
 }
}
