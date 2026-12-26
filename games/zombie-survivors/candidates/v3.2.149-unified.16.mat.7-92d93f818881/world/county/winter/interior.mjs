import {seed} from './sites.mjs'
import {frame} from './exterior.mjs'

const brass=0xb88b4b,cream=0xeacb93,iron=0x272827,wood=0x704330
const poster={
 diner:['diner','pie'],store:['hammer','trail'],garage:['oil','hammer'],
 market:['fruit','pie','maple'],post:['post','train'],clinic:['eye','view1'],
 townhall:['read','map','clock'],bank:['bank','clock'],tavern:['tavern','view4'],
 fire:['fire','map'],station:['train','clock','map'],chapel:['chapel','view4'],
 flats2:['read','view5'],flats1:['trail','view7'],sugar:['maple','view4'],
 'ridge-shed':['map','trail'],'hemlock-gear':['trail','hammer'],
 'hemlock-cabin':['view6','trail'],'orchard-cabin':['view3','map']
}
function fixture(j,x,top,z,style,lit){
 const length=style==='strip'?.12:style==='globe'?.48:.39
 const y=top-length
 const bulb=lit?0xffdb8a:0x807d72
 if(style==='strip'){
  j.box(iron,x,top-.038,z,1.18,.08,.249)
  j.box(lit?0xffedbf:0x868477,x,top-.092,z,1.1,.052,.175,0,lit?.94:.05)
  for(const a of [-.45,.45])j.box(0x605e50,x+a,top-.103,z,.035,.06,.187)
  return
 }
 j.round(iron,x,top-.026,z,.236,.055,.236)
 j.round(brass,x,top-length*.5,z,.023,length,.023)
 j.round(iron,x,y,z,.11,.095,.11)
 if(style==='globe'){
  j.ball(bulb,x,y-.165,z,.331,.32,.331,0,lit?.94:0)
  j.round(brass,x,y-.32,z,.11,.029,.11)
 }else{
  const col=style==='chrome'?0xa43c2d:style==='cage'?iron:0x42604e
  j.shade(col,x,y-.078,z,.447,.171,.447)
  j.round(brass,x,y-.16,z,.461,.025,.461)
  j.ball(bulb,x,y-.187,z,.217,.149,.217,0,lit?.94:0)
  j.round(bulb,x,y-.179,z,.392,.012,.392,0,lit?.87:0)
 }
}
function framing(j,s,tiles,rng){
 const {h,plan,rooms}=s
 if(!plan)return
 const booked=s.art=[]
 for(const [i,fit] of rooms.entries()){
  const {room,bounds:r}=fit
  const y=room.y+1.64
  if(/stairs|public hall|bathroom|upper landing/.test(room.name))continue
  const chosen=poster[h.id]
  const tile=chosen?.[i%chosen.length]||('view'+(s.i+i*3)%8)
  const map=tile==='map',size=tile==='clock'?.59:map?1.23:s.title?.92:.71
  const height=tile==='clock'?size:map?.802:size*1.194
  const choices=[]
  for(const b of plan.boxes){
   if(b.kind!=='wall'||b.minY>y-height/2||b.maxY<y+height/2)continue
   const sideways=b.maxZ-b.minZ>b.maxX-b.minX
   const mx=(b.minX+b.maxX)/2,mz=(b.minZ+b.maxZ)/2
   const nx=sideways?Math.sign((r.minX+r.maxX)/2-mx):0,nz=sideways?0:Math.sign((r.minZ+r.maxZ)/2-mz)
   const near=sideways?(nx>0?r.minX-mx:mx-r.maxX):(nz>0?r.minZ-mz:mz-r.maxZ)
   if(Math.abs(near)>.26)continue
   const lo=sideways?Math.max(b.minZ,r.minZ):Math.max(b.minX,r.minX)
   const hi=sideways?Math.min(b.maxZ,r.maxZ):Math.min(b.maxX,r.maxX)
   if(hi-lo<size+.45)continue
   const x=sideways?(nx>0?b.maxX:b.minX):(lo+hi)/2,z=sideways?(lo+hi)/2:(nz>0?b.maxZ:b.minZ)
   if(fit.props.some(({bounds:a})=>a&&a.maxY>y-height/2-.03&&x+size*.6>a.minX&&x-size*.6<a.maxX&&z+size*.6>a.minZ&&z-size*.6<a.maxZ))continue
   if(booked.some(o=>Math.hypot(o.x-x,o.y-y,o.z-z)<1.2))continue
   choices.push({x,y,z,nx,nz,score:(hi-lo)*(.62+rng())})
  }
  choices.sort((a,b)=>b.score-a.score)
  if(!choices.length)continue
  const best=choices[0],{x,z,nx,nz}=best
  const f=frame(j,x,y,z,nx,nz)
  f.box(iron,0,0,.032,size+.098,height+.101,.067)
  f.box(brass,0,0,.062,size+.059,height+.06,.023)
  j.print(tiles[tile],...f.at(0,0,.077),size,height,f.yaw,.65)
  booked.push(best)
 }
}

function provisions(j,p,s,rng,tiles){
 const type=p.type,yaw=p.turn*Math.PI/2
 const surface=p.parts.filter(b=>b.w>.32&&b.d>.27&&b.h<.135).sort((a,b)=>b.y+b.h-a.y-a.h)[0]
 if(!surface)return
 const height=p.y+surface.y+surface.h
 const f=frame(j,p.x,height,p.z,Math.sin(yaw),Math.cos(yaw)),{at,box}=f
 const cup=(u,v,col)=>{
  j.round(col,...at(u,.055,v),.102,.11,.102)
  j.round(0x39241b,...at(u,.112,v),.085,.004,.085)
  box(col,u+.057,.056,v,.039,.054,.018)
 }
 const jar=(u,v,col,h=.178)=>{
  j.round(col,...at(u,h/2,v),.087,h,.087)
  j.round(0xe3d3a7,...at(u,h*.51,v),.09,h*.44,.09)
  j.round(iron,...at(u,h+.012,v),.075,.024,.075)
 }
 const books=(u,v)=>{
  for(let k=0;k<3;k++){
   const c=[0x6f3529,0x3d5548,0x425662,0x926137][Math.floor(rng()*4)]
   const a=rng()*.08-.04
   box(c,u,.019+.038*k,v+a,.244,.038,.172)
   box(cream,u,.018+.038*k,v+.002+a,.246,.023,.148)
  }
 }
 const n=surface.w
 if(type==='bedside'){
  // Keep the original shade, put brass feet and a warm silk band around it.
  const lamp=p.parts.at(-1)
  if(lamp.w>=.20&&lamp.y>.7){
   j.shade(rng()>.47?0xffc06d:0xd3a96f,...at(lamp.x,lamp.y-height+p.y+.086,lamp.z),.341,.181,.341,yaw,.465)
   j.round(brass,...at(0,.222,0),.339,.019,.339)
  }
 }
 if(type==='desk'){
  box(0xede2c7,-.23,.024,.07,.24,.007,.196)
  for(let i=0;i<6;i++)box(0x514e45,-.226,.028,.018+i*.019,.18-rng()*.066,.002,.004)
  cup(.04,-.092,cream)
  box(iron,.265,.006,.138,.24,.009,.043)
 }
 if(type==='workbench'||type==='tool bench'){
  j.round(iron,...at(0,.051,.045),.138,.102,.138)
  j.round(brass,...at(0,.07,.045),.144,.045,.144)
  for(let i=0;i<4;i++)box(0x706554,-.26+i*.058,.012,.142,.038,.024,.035)
 }
 if(type==='table'||type==='dinette'){
  cup(-.12,Math.min(.14,surface.d*.28),s.trim)
  if(rng()<.64){
   j.round(0x66422b,...at(.01,.102,-.153),.106,.204,.106)
   for(let i=-1;i<=1;i++){
    j.beam(0x41503e,at(.01,.195,-.153),at(i*.115,.432-Math.abs(i)*.051,-.138),.01)
    j.chip(0xa24431,...at(i*.115,.432-Math.abs(i)*.051,-.138),.105,.081,.103)
   }
  }
 }
 if(type==='counter'||type==='service counter'){
  if(type==='service counter'){
   box(brass,0,.025,.122,.139,.05,.136)
   j.ball(brass,...at(0,.072,.122),.118,.077,.118)
   j.round(iron,...at(0,.112,.122),.045,.015,.045)
   if(n>1.45)books(-.602,.027)
  }else if(s.h.id==='clinic'||s.h.id==='market'||/kitchen|storage/.test(p.room)){
   for(let i=0;i<4;i++)jar((i-1.5)*.107,-.073,i%2?0x987040:0x455547,.14+rng()*.101)
  }else if(n>.65)books(-n*.24,0)
 }
 if(type==='dresser'&&rng()>.12){
  if(rng()>.4){
   box(iron,-.152,.154,0,.259,.308,.055)
   j.print(tiles['view'+Math.floor(rng()*8)],...at(-.152,.154,.029),.221,.267,yaw,.715)
  }else books(-.158,0)
  jar(.209,.014,0x648279,.125)
  jar(.108,-.026,0x735731,.104)
 }
 if(type==='stock shelf'||type==='bookshelf'){
  if(rng()>.4)return
  if(type==='bookshelf')books(.09,0)
  else{
   for(let i=0;i<4;i++)jar(-n*.24+i*.136,0,s.dado,.19+.067*rng())
  }
 }
 if(type==='rug'||type==='mat'){
  const w=surface.w,d=surface.d
  const yy=.007
  for(const a of [-1,1]){
   box(s.trim,0,yy,a*d*.304,w*.83,.002,.018)
   for(let i=0;i<7;i++)box(s.trim,a*(w*.5+.014),-.002,(i-3)*d*.115,.04,.006,.011)
  }
  for(const u of [-.224,0,.224]){
   j.box(cream,...at(u*w,yy,0),d*.20,.002,d*.20,yaw+.785)
   j.box(s.dado,...at(u*w,yy+.0016,0),d*.146,.002,d*.146,yaw+.785)
  }
 }
}
function trusses(j,s){
 const {h,top}=s
 const wide=s.nx?h.d:h.w,deep=s.nx?h.w:h.d
 const f=frame(j,h.x,h.y,h.z,s.nx,s.nz)
 if(!s.plan?.roofs?.length)return
 const count=Math.max(2,Math.floor(deep/3))
 for(let i=0;i<count;i++){
  const u=deep*((i+.5)/count-.5)
  f.box(wood,0,top-.207,u,wide-.142,.214,.171)
  f.box(0x463930,0,top-.307,u,wide-.137,.054,.21)
  for(const a of [-1,1])j.beam(wood,f.at(a*(wide/2-.1),top-.78,u),f.at(a*(wide/2-.76),top-.24,u),.112)
  if(h.id==='chapel'||h.architecture==='cabin'||h.architecture==='shed'||h.id==='sugar')
   fixture(j,...f.at(0,top-.319,u),h.id==='chapel'?'globe':'shade',i%3!==1)
 }
}

// Bespoke pieces are all wall-mounted or supported by existing furniture.
function character(j,s,tiles){
 const {h}=s,y=h.y
 if(h.id==='diner'){
  for(const x of [20.4,23.4]){
   const z=-10.33,H=y+.88
   for(const a of [-1,1]){
    j.round(a>0?0x933122:0xd0a241,x+a*.079,H+.092,z-.229,.105,.184,.105)
    j.cone(cream,x+a*.079,H+.221,z-.229,.067,.084,.067)
   }
   j.box(iron,x+.33,H+.117,z-.24,.234,.234,.099)
   j.box(cream,x+.33,H+.188,z-.24,.184,.175,.059)
   j.box(0xc4bfa9,x+.33,H+.099,z-.184,.201,.118,.021)
   j.round(0x351b14,x-.26,H+.201,z+.08,.18,.004,.18)
  }
  const f=frame(j,28.01,y,-11.75,-1,0)
  f.box(iron,0,1.82,.034,1.65,1.06,.075)
  f.box(0x203632,0,1.82,.071,1.57,.98,.017)
  for(const [i,tile] of ['pie','diner'].entries())j.print(tiles[tile],...f.at((i-.5)*.758,1.82,.088),.706,.89,f.yaw,.78)
 }
 if(h.id==='chapel'){
  const f=frame(j,71,y,-40.475,0,1)
  // Leave the rear door clear.
  f.box(brass,0,3.47,.051,.141,1.53,.134)
  f.box(brass,0,3.73,.051,.98,.136,.134)
  for(const side of [-1,1]){
   const x=71+side*2.81
   for(let n=0;n<9;n++)j.round(n%2?0xa78c59:0xb4b29e,x+(n-4)*.135,y+.933+(1.21+Math.abs(n-4)*.273)*.5,-40.34,.111,1.21+Math.abs(n-4)*.273,.111)
   j.box(wood,x,y+.87,-40.302,1.43,.149,.252)
  }
 }
 if(h.id==='refuge'){
  const f=frame(j,-43.41,y,45.853,-1,0)
  f.box(wood,0,1.669,.036,1.323,.917,.075)
  j.print(tiles.map,...f.at(0,1.669,.081),1.251,.85,f.yaw,.81)
 }
 if(h.id==='lookout'){
  const f=frame(j,44.11,y,-52.932,1,0)
  f.box(iron,0,1.59,.055,1.48,.98,.111)
  j.print(tiles.map,...f.at(0,1.59,.119),1.4,.9,f.yaw,.77)
 }
}
export function furnishings(j,s,tiles){
 const rng=seed(s.i*237+9232)
 if(s.skinId){
  framing(j,s,tiles,rng)
  trusses(j,s)
  for(const f of s.fixtures)fixture(j,f.x,f.top,f.z,f.style,f.lit)
  character(j,s,tiles)
 }
 for(const {room,props} of s.rooms)for(const p of props){
  if(!s.skinId&&!/guest|bedroom|game room/.test(room.name))continue
  if(!s.skinId&&p.type==='rug')continue
  provisions(j,p,s,rng,tiles)
 }
}
