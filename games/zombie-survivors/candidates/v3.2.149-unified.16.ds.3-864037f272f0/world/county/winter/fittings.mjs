import {frame} from './exterior.mjs'
import {seed} from './sites.mjs'
const wood=0x774d36,dark=0x362c23,steel=0x504e49,brass=0xc19c56,linen=0xe8dbc3
const colors=[0x787950,0x9f4834,0xcea052,0x607579,0xb99577,0xd3ad87,0x524235,0x58352e]
const choice=(a,r)=>a[Math.floor(r()*a.length)]
function quilt(j,s,b,r,tiles){
 const X=(b.minX+b.maxX)/2,Z=(b.minZ+b.maxZ)/2,Y=b.maxY
 const north=b.maxX-b.minX<1.12
 const reverse=north?Z>s.h.z:X>s.h.x
 const nx=north?0:reverse?-1:1,nz=north?reverse?-1:1:0
 const f=frame(j,X,Y,Z,nx,nz)
 const n=Math.floor(r()*4)
 const c=[0x823528,0x24584b,0x32454b,0x996632][n]
 f.box(c,0,.025,.171,.996,.066,1.247)
 // A plane facing up, aligned with the actual mattress.
 j.print(tiles['wool'+n],...f.at(0,.059,.171),.993,1.24,[-Math.PI/2,f.yaw,0],.71)
 f.box(linen,0,.049,-.425,.999,.065,.133)
 f.box(c,0,.085,-.447,.99,.009,.018)
 f.box(linen,0,.071,-.613,.68,.142,.303)
 j.ball(0xe0cdb0,...f.at(0,.104,-.614),.801,.143,.374,f.yaw)
 f.box(dark,0,-.056,-.811,.999,.503,.043)
 for(const side of [-.44,.44])f.box(wood,side,-.062,-.803,.092,.593,.061)
 f.box(wood,0,.193,-.811,.977,.056,.061)
}
function plumbing(j,b){
 const x=(b.minX+b.maxX)/2,z=(b.minZ+b.maxZ)/2
 const w=b.maxX-b.minX,d=b.maxZ-b.minZ
 if(b.maxY-b.minY<.35){
  j.box(0xf3f1dd,x,b.maxY+.011,z,w+.026,.034,d+.023)
  j.round(brass,x,b.maxY+.035,z,.064,.016,.064)
 }else{
  j.round(0x909588,x,b.maxY+.007,z,w*.8,.014,d*.8)
  j.round(0x293530,x,b.maxY+.015,z,w*.65,.012,d*.66)
 }
}
function vacant(s,fit,width,booked){
 const {bounds:r,room}=fit,y=room.y+1.66
 const offers=[]
 for(const b of s.plan.boxes){
  if(b.kind!=='wall'||b.minY>y-.81||b.maxY<y+.81)continue
  const sideways=b.maxZ-b.minZ>b.maxX-b.minX
  const mx=(b.minX+b.maxX)/2,mz=(b.minZ+b.maxZ)/2
  const nx=sideways?Math.sign((r.minX+r.maxX)/2-mx):0,nz=sideways?0:Math.sign((r.minZ+r.maxZ)/2-mz)
  const gap=sideways?(nx>0?r.minX-mx:mx-r.maxX):(nz>0?r.minZ-mz:mz-r.maxZ)
  if(Math.abs(gap)>.27)continue
  const lo=sideways?Math.max(b.minZ,r.minZ):Math.max(b.minX,r.minX)
  const hi=sideways?Math.min(b.maxZ,r.maxZ):Math.min(b.maxX,r.maxX)
  if(hi-lo<width+.57)continue
  const dist=(hi-lo-width)*.5-.33
  for(const t of [0,-1,1]){
   const center=(lo+hi)/2+t*dist
   const x=sideways?(nx>0?b.maxX:b.minX):center,z=sideways?center:(nz>0?b.maxZ:b.minZ)
   if(booked.some(o=>Math.abs(o.y-y)<1.75&&Math.hypot(o.x-x,o.z-z)<width/2+(o.width||1.45)*.5+.15))continue
   const X=x+.17*nx,Z=z+.17*nz,u=sideways?.171:width/2+.1,v=sideways?width/2+.1:.171
   const overlap=a=>a&&a.maxY>y-.81&&a.minY<y+.84&&a.minX<X+u&&a.maxX>X-u&&a.minZ<Z+v&&a.maxZ>Z-v
   if(fit.obstacles.some(a=>a!==b&&a.kind!=='wall'&&overlap(a))||fit.props.some(p=>overlap(p.bounds)))continue
   if(s.plan.doors.some(d=>Math.abs(d.y-room.y)<.4&&Math.abs(X-d.x)<u+1.23&&Math.abs(Z-d.z)<v+1.23))continue
   offers.push({x,y,z,nx,nz,width,score:(hi-lo)-Math.abs(t)*3})
  }
 }
 return offers.sort((a,b)=>b.score-a.score)[0]
}
function stock(j,f,kind,r,tiles){
 const {box,at,yaw}=f
 const enamel=kind==='care',bar=kind==='bar',books=kind==='books'
 const stain=enamel?0xeae6d6:bar?0x593523:wood
 box(dark,0,0,.019,1.922,1.188,.045)
 if(kind==='pantry')j.print(tiles.cans,...at(0,0,.15),1.866,1.13,yaw,.79)
 for(const a of [-1,1])box(stain,a*.961,0,.099,.061,1.205,.204)
 for(let i=0;i<4;i++){
  const y=i*.386-.579
  box(stain,0,y,.104,1.943,.052,.212)
  box(enamel?0x48847a:brass,0,y,.214,1.934,.01,.011)
  if(i===3||kind==='pantry')continue
  let x=-.92+r()*.09
  while(x<.81){
   const w=books?.055+r()*.047:bar?.079:.112
   x+=w*.5
   const c=choice(colors,r)
   if(r()>(bar?.34:.16)){
    const h=.133+r()*.118
    if(books){
     box(c,x,y+.026+h*.5,.103,w,h,.156)
     box(brass,x,y+.048,.184,w*.86,.009,.01)
     box(linen,x,y+.012+h,.184,w*.77,.017,.01)
    }else{
     const col=enamel?choice([0xdbd8c7,0x906235,0x62705a],r):choice([0x404a27,0x773822,0x203f32],r)
     box(col,x,y+.026+h*.5,.097,w,h,.097)
     box(enamel?0x498d85:c,x,y+.022+h*.53,.148,w*.9,h*.42,.01)
     box(linen,x,y+.021+h*.56,.156,w*.72,h*.123,.009)
     box(enamel?0xe7ded3:col,x,y+.026+h+(bar?.04:.012),.097,bar?.043:.097,bar?.079:.024,bar?.043:.093)
    }
   }
   x+=w*.5+(books?.004:.043)
  }
 }
}
function cubbies(j,f,kind,r){
 const {box}=f,mail=kind==='mail'
 box(dark,0,0,.05,1.923,1.241,.105)
 for(let a=0;a<=7;a++)box(wood,(a-3.5)*.27,0,.08,.03,1.22,.172)
 for(let n=0;n<=5;n++){
  const y=(n-2.5)*.24
  box(wood,0,y,.085,1.94,.037,.176)
  if(n===5)continue
  for(let a=-3;a<=3;a++){
   const x=a*.27
   if(mail&&r()>.61){
    for(let k=0;k<3;k++)box(choice([linen,0xb3a27d],r),x,y+.023+.016*k,.112,.21,.015,.154)
   }else{
    box(mail?0xb3986c:0x476663,x,y+.119,.142,.217,.188,.042)
    box(brass,x,y+.13,.171,.107,.061,.019)
    box(linen,x,y+.133,.183,.083,.035,.011)
   }
  }
 }
}
function hooks(j,f,kind,r){
 const {box,at,yaw}=f,fire=kind==='fire',work=kind==='work'
 box(work?0x6b4733:0x514236,0,.39,.041,1.89,.143,.083)
 if(work){
  box(0x9d7853,0,-.02,.03,1.85,1.1,.066)
  for(let a=-5;a<=5;a++){
   const x=a*.14,h=.24+.54*r()
   box(steel,x,.39-h/2,.112,.033,h,.053)
   box(0x393f41,x,.39-h,.117,.068,.142,.073)
   box(a%2?0x9c4f37:0xc28f37,x,.33,.126,.077,.158,.069)
   box(brass,x,.411,.177,.041,.04,.047)
  }
  box(steel,0,-.542,.12,1.94,.058,.24)
  return
 }
 for(let a=-1;a<=1;a++){
  const x=a*.618
  box(brass,x,.37,.113,.047,.063,.124)
  if(a===0&&r()<.66&&!fire)continue
  const color=fire?0x555446:choice([0x744835,0x425857,0x64452a,0x8b5133],r)
  box(color,x,-.12,.105,.357,.899,.129)
  for(const side of [-1,1]){
   box(color,x+side*.213,-.023,.12,.104,.655,.13)
   box(fire?0xe7b845:0x393837,x+side*.213,-.291,.122,.113,.055,.134)
   box(0x49362a,x+side*.103,-.283,.175,.108,.115,.023)
  }
  box(fire?0xebbf51:0x373432,x,-.47,.11,.372,.059,.139)
  box(steel,x,-.12,.18,.017,.865,.022)
  j.shade(fire?0x9c3a29:color,...at(x,.313,.145),.268,.127,.159,yaw)
 }
}
const business={
 'market':['pantry','pantry','pantry'],bank:['teller','boxes',null,'boxes'],
 post:['mail','mail','boxes'],clinic:['care','care','care','care'],
 fire:['fire','work','fire','hooks'],townhall:['books','catalogue',null,'boxes','books','boxes','catalogue','books'],
 store:['work','pantry','work'],tavern:['bar','bar','bottles','pantry'],
 station:['trainboard','hooks','trainboard','boxes'],garage:['work','hooks'],
 diner:['menu','pantry'],sugar:['pantry'],chapel:['books',null,null,'hooks'],
 'ridge-shed':['work'],'hemlock-gear':['hooks'],'hemlock-cabin':['hooks'],'orchard-cabin':['hooks']
}
export function fittings(j,s,tiles){
 if(!s.plan)return
 const r=seed(138+s.i*17731)
 for(const b of s.plan.boxes){
  if(b.kind!=='prop')continue
  if(b.color==='#aeb7a7')quilt(j,s,b,r,tiles)
  else if(b.color==='#dbded4')plumbing(j,b)
 }
 if(!s.skinId)return
 const booked=s.art||[]
 const log=[]
 for(const [i,fit] of s.rooms.entries()){
  const name=fit.room.name
  const id=s.h.id
  let kind=business[id]?.[i]
  if(!kind){
   if(/shop and sales|stockroom/.test(name))kind=id==='flats1'?'hooks':'books'
   else if(/basement workshop/.test(name))kind='work'
   else if(name==='kitchen'&&s.i%3===0)kind='pantry'
   else if(name==='living room'&&s.i%2===0)kind=s.i%4===0?'hooks':'books'
  }
  if(!kind)continue
  const panel=!!tiles[kind]&&!['work','fire','mail'].includes(kind)
  const slot=vacant(s,fit,panel?1.13:2,booked)
  if(!slot)continue
  const {x,y,z,nx,nz}=slot
  const f=frame(j,x,y,z,nx,nz)
  if(['bar','pantry','care','books'].includes(kind))stock(j,f,kind,r,tiles)
  else if(['work','fire','hooks'].includes(kind))hooks(j,f,kind,r)
  else if(['mail','boxes'].includes(kind))cubbies(j,f,kind,r)
  else{
   f.box(wood,0,0,.044,1.192,1.498,.095)
   j.print(tiles[kind],...f.at(0,0,.096),1.128,1.41,f.yaw,.8)
  }
  booked.push(slot)
  log.push({room:name,kind,x,y,z,nx,nz})
 }
 s.log=log
}
