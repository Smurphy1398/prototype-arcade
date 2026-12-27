import {frame,lantern} from './exterior.mjs'

const iron=0x303c3d,brass=0xc39553,cream=0xf2d7a6,snow=0xd4dfdd,red=0x943c2e
import {signShift} from './sites.mjs'

// Three R1 labels overhang their narrow buildings. Move their original
// label quads in the same direction as our timber backing, including at LOD.
// Reuse all sign UVs, the single draw, and the original mesh on teardown.
export function labels(c,sites){
 const {root,kit}=c.host.county
 const signs=kit.signData
 const o=root.children.find(o=>o.material?.map?.image===kit.signCanvas)
 if(!o||o.geometry.attributes.position.count!==signs.length*4)return
 const old=o.geometry,g=old.clone(),p=g.attributes.position,log=[]
 for(let i=0;i<signs.length;i++){
  const a=signs[i]
  for(const s of sites){
   const shift=signShift(s.h.id)
   if(!shift||a.w<2.57||Math.abs(a.x-s.entry.x)>.1||Math.abs(a.z-s.entry.z)>.32||Math.abs(a.y-s.entry.y-2.55)>.43)continue
   for(let n=i*4;n<i*4+4;n++)p.setX(n,p.getX(n)+shift)
   log.push(s.h.id)
  }
 }
 if(log.length){
  g.computeBoundingSphere();o.geometry=g
  c.own(()=>{o.geometry=old;g.dispose()})
 }else g.dispose()
 c.notes.push(['Recentered sign faces',log])
}
function awning(j,f,u,width,height,base,accent){
 const {at,box,yaw}=f
 const n=Math.ceil(width/.292),step=width/n
 for(let k=0;k<n;k++){
  const dx=u+(k-(n-1)*.5)*step
  box(k%3?base:accent,dx,height+.19,.59,step+.002,.056,1.054,.31)
  box(k%3?base:accent,dx,height-.058,1.086,step+.002,.188,.05)
 }
 box(iron,u,height+.025,1.063,width+.065,.037,.088)
 box(snow,u,height+.245,.56,width+.031,.059,.964,.31)
 for(const a of [-1,1])j.beam(iron,at(u+a*(width*.5-.052),height-.428,.139),at(u+a*(width*.5-.052),height+.046,1.026),.04)
}
export function facades(j,s,tiles,rng){
 if(!s.title)return
 const {entry:e,nx,nz,h,trim,top}=s,id=h.id
 const f=frame(j,e.x,e.y,e.z,nx,nz),{box,at,yaw}=f
 function board(u,v,tile,w=.871,height=1.033,lit=.76){
  box(iron,u,v,.182,w+.128,height+.128,.125)
  box(brass,u,v,.244,w+.066,height+.066,.028)
  j.print(tile,...at(u,v,.262),w,height,yaw,lit)
  box(snow,u,v+.086+height*.5,.213,w+.152,.071,.218)
 }
 function pier(u,H,stone){
  box(stone,u,H*.5,.15,.38,H,.278)
  box(iron,u,.26,.187,.537,.52,.357)
  for(const y of [.55,H-.154,H-.045])box(trim,u,y,.22,.536,.086,.365)
  for(let i=-1;i<=1;i++)box(0x826e53,u+.096*i,H*.5+.197,.293,.028,H-.921,.027)
 }
 if(id==='market'){
  for(const a of [-1,1]){
   awning(j,f,a*4.929,2.805,2.60,0x35594a,0xe6cc92)
   board(a*4.926,1.514,a>0?tiles.pie:tiles.fruit,1.063,1.29)
   for(const i of [-1,1])box(s.dado,a*4.926+i*.748,1.45,.137,.074,1.664,.079)
  }
 }
 if(id==='diner'){
  // Ribbed enamel and a light box above the flat-roofed coffee shop.
  for(const u of [3.62,7.31]){
   board(u,1.573,u<5?tiles.menu:tiles.pie,.81,1.03)
   for(const a of [-1,1])box(cream,u+a*.531,1.562,.22,.036,1.13,.046,0,.596)
  }
  box(red,1.63,3.489,.29,5.5,.677,.24)
  for(const a of [-1,1]){
   box(cream,1.63,3.489+a*.302,.423,5.52,.042,.044,0,.825)
   for(let i=0;i<3;i++)box(red,1.63+a*(3.34-i*.167),3.669-i*.162,.296,1.272,.089,.153)
   box(iron,1.63+a*1.64,3.21,.064,.083,.502,.632)
  }
  box(snow,1.63,3.858,.304,5.56,.095,.307)
  j.print(tiles.coffee,...at(1.63,3.49,.418),4.35,.548,yaw,1.137)
 }
 if(id==='station'){
  for(const a of [-1,1]){
   box(0x435049,a*4.82,3.162,.677,3.024,.168,1.22)
   box(snow,a*4.82,3.292,.66,3.057,.097,1.251)
   for(const b of [-1,1])j.beam(0x6c492d,at(a*4.82+b*1.39,2.491,.138),at(a*4.82+b*1.39,3.13,1.14),.092)
  }
  board(-4.84,1.742,tiles.trainboard,1.102,1.381)
  board(4.84,1.998,tiles.clock,1.14,1.14)
 }
 if(id==='townhall'||id==='bank'){
  const H=id==='townhall'?6.885:4.42
  for(const u of (id==='townhall'?[-6.31,-3.473,3.473,6.31]:[-3.31,3.31]))pier(u,H,0xb5a283)
  box(0x877055,0,H,.186,7.25,.283,.389)
  box(trim,0,H+.149,.263,7.48,.119,.441)
  box(snow,0,H+.264,.262,7.538,.122,.454)
  if(id==='townhall'){
   board(0,5.242,tiles.clock,1.437,1.437)
   for(const a of [-1,1]){
    board(a*4.92,1.82,a===1?tiles.read:tiles.catalogue,.94,1.21)
    box(trim,a*4.92,3.385,.221,2.46,.147,.294)
   }
  }
 }
 if(id==='post'){
  board(-2.65,1.445,tiles.post,.78,.97)
  for(const a of [-1,1])pier(a*3.328,4.387,0xa59576)
  box(iron,2.56,1.303,.191,.917,.715,.198)
  box(cream,2.56,1.463,.294,.684,.056,.029)
  box(0x202323,2.56,1.263,.303,.698,.089,.045)
 }
 if(id==='clinic'){
  for(const a of [-1,1]){
   const u=a*4.536
   box(0xe7dfc2,u,2.023,.167,1.418,1.418,.135)
   box(0x8d3125,u,2.023,.24,1.115,.339,.054,0,.6)
   box(0x8d3125,u,2.023,.24,.339,1.115,.054,0,.6)
   box(snow,u,2.774,.181,1.437,.116,.217)
  }
 }
 if(id==='tavern'){
  for(const a of [-1,1]){
   const x=a*4.63
   awning(j,f,x,2.312,2.678,0x723825,0x924c38)
   board(x,1.563,a>0?tiles.bottles:tiles.tavern)
   lantern(j,f,x-a*.873,1.913)
  }
 }
 if(id==='fire'){
  board(-4.34,1.865,tiles.fire,1.131,1.416)
  const bay=s.faces.find(q=>q.w>2.9)
  if(bay){
   const u=(bay.x-e.x)*nz-(bay.z-e.z)*nx
   for(const a of [-1,1]){
    const x=u+a*(bay.w/2+.226)
    box(iron,x,bay.h*.5,.148,.258,bay.h,.163)
    for(let i=0;i<8;i++)box(0xeeb656,x,.126+i*.284,.235,.251,.096,.037)
    j.ball(0xbd392c,...at(x,bay.h+.268,.258),.243,.253,.241,0,.6)
   }
   box(trim,u,bay.h+.151,.189,bay.w+.45,.194,.265)
  }
 }
 if(id==='store')board(-5.312,1.516,tiles.hammer,.86,1.071)
 if(id==='garage')board(-3.653,1.654,tiles.oil,.753,.941)
}
