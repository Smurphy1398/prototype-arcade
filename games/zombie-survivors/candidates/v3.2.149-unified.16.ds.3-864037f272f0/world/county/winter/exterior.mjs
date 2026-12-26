import {signShift,seed} from './sites.mjs'

const bronze=0x634430, iron=0x282e2a, copper=0xae7141, snow=0xd6e2dc
export function frame(j,x,y,z,nx,nz){
 const yaw=Math.atan2(nx,nz)
 const at=(u,v,q)=>[x+nz*u+nx*q,y+v,z-nx*u+nz*q]
 function box(col,u,v,q,w,h,d,pitch=0,glow=0){j.box(col,...at(u,v,q),w,h,d,[pitch,yaw,0],glow)}
 return {at,yaw,box}
}
function edge(j,f,width,y,depth,rng,scale=1){
 // Continuous underlip carries irregular clumps. Icicles taper downwards.
 const {box,at,yaw}=f
 box(snow,0,y+.027,depth,width,.07,.18)
 let n=Math.floor(width/.58)
 for(let i=0;i<n;i++){
  const u=((i+.5)/n-.5)*width
  j.chip(rng()<.5?0xe6eae4:0xc9d9d8,...at(u,y+.041,depth+.03),.62+rng()*.55,.096+rng()*.138,.29,[0,yaw,rng()*.07-.035])
  if(rng()>.46)continue
  const length=(.095+rng()**3*.44)*scale
  for(let k=0;k<3;k++){
   const h=length*(k===0?1:rng()*.84)
   if(h>.036)j.taper(k?0xa7c0c1:0xd6e5df,...at(u+k*.069,y-h*.5+.024,depth+.055),.037+h*.099,h,.052,yaw,.18)
  }
 }
}
export function lantern(j,f,x,y,offset=.36,lit=true){
 const {box,at,yaw}=f
 box(iron,x,y+.08,.17,.151,.33,.125)
 box(bronze,x,y+.216,(offset+.16)/2,.058,.055,offset-.07)
 j.round(iron,...at(x,y+.16,offset),.074,.12,.074)
 j.shade(iron,...at(x,y+.112,offset),.245,.077,.245)
 j.round(lit?0xffbc65:0xab947b,...at(x,y-.005,offset),.156,.171,.156,yaw,lit?.97:0)
 j.round(iron,...at(x,y-.11,offset),.205,.053,.205)
 for(const a of [-.069,.069])box(iron,x+a,y,offset+.054,.012,.192,.015)
}
function windowTrim(j,s,w,rng){
 if(!w.exterior||w.fixed)return
 const {h,trim,dado}=s,across=w.axis==='z',nx=across?0:Math.sign(w.x-h.x),nz=across?Math.sign(w.z-h.z):0
 const f=frame(j,w.x,w.y,w.z,nx,nz),{box,at,yaw}=f,width=w.w,height=w.h
 // Keep every new solid outside the clear aperture, even on a broken pane.
 box(trim,0,-.077,.205,width+.247,.117,.212)
 box(iron,0,height+.128,.194,width+.259,.053,.167)
 box(trim,0,height+.078,.162,width+.18,.113,.091)
 box(0xd0b994,0,-.064,-.177,width+.18,.10,.142)
 if(!s.legacy){
  for(let k=-2;k<=2;k++)j.chip(snow,...at(k*width*.19,-.022,.261),width*(.22+.14*rng()),.036,.138,yaw)
 }
 const free=Math.min(across?h.w/2-Math.abs(w.x-h.x):h.d/2-Math.abs(w.z-h.z),...
  [...s.faces,...s.windows].filter(o=>o!==w&&o.axis===w.axis&&Math.abs(across?o.z-w.z:o.x-w.x)<.12&&o.y+o.h>w.y&&o.y<w.y+w.h)
   .map(o=>.5*(Math.abs(across?o.x-w.x:o.z-w.z)+(w.w-o.w)/2)))-width/2
 const curtains=!s.legacy&&!['shed','gas-station','hardware','fire-hall','station','sugarhouse'].includes(h.architecture)
 if(curtains&&free>.27){
  box(bronze,0,height+.15,-.219,width+.49,.034,.04)
  for(const a of [-1,1]){
   const drape=s.i%3===1?0xc9b28b:s.i%3===2?0x8e4838:dado
   for(let b=0;b<4;b++)box(b%2?drape:trim,a*(width*.5+.039+.046*b),height*.48,-.195-(b%2)*.022,.048,height+.195,.055,0,.08)
   box(copper,a*(width*.5+.105),height*.4,-.247,.176,.05,.026)
  }
 }
 if(!s.legacy&&!s.title&&free>.49&&(s.i%3!==0||s.skin==='lap')){
  for(const a of [-1,1]){
   const u=a*(width/2+.286)
   box(dado,u,height*.5,.167,.306,height+.13,.087)
   for(const dy of [.16,.82])box(iron,u,dy*height,.22,.33,.05,.039)
   for(let b=0;b<9;b++)box(s.paint,u,.045+height*b/9,.218,.245,.067,.048,-.27)
  }
 }
}
function eaves(j,s,rng){
 const {h,plan,top,trim}=s,{x,y,z,w,d}=h
 const flat=plan?.boxes.find(b=>b.kind==='ceiling'&&b.minY>h.y+top-.1)
 const front=frame(j,x,y,z,s.nx,s.nz)
 const broad=s.nx?d:w
 if(flat){
  const fw=flat.maxX-flat.minX,fd=flat.maxZ-flat.minZ
  j.box(snow,x,flat.maxY+.048,z,fw+.02,.11,fd+.03)
  // Raised flue and galvanized rain cap sit directly on the flat roof.
  const q=x+w*.27,r=z-d*.19
  j.box(0x544f45,q,flat.maxY+.145,r,.85,.27,.82)
  j.round(0x72746c,q,flat.maxY+.68,r,.36,1.12,.36)
  j.round(iron,q,flat.maxY+1.09,r,.43,.23,.43)
  j.shade(0x90948e,q,flat.maxY+1.28,r,.645,.17,.645)
  j.ball(snow,q,flat.maxY+1.35,r,.5,.136,.5)
  for(const a of [-1,1]){
   const f=frame(j,x,y,z,s.nx*a,s.nz*a),depth=(s.nx?fw:fd)/2,len=(s.nx?fd:fw)
   f.box(s.dado,0,top+.083,depth,len+.08,.254,.133)
   f.box(trim,0,top-.025,depth+.029,len+.118,.053,.145)
   edge(j,f,len,flat.maxY-y+.035,depth+.02,rng,.64)
  }
  if(['bank','townhall','market','fire'].includes(h.id)){
   const f=front,dep=(s.nx?w:d)*.5
   f.box(s.paint,0,top+.397,dep,broad+.24,.492,.308)
   f.box(trim,0,top+.67,dep,broad+.36,.088,.45)
   f.box(snow,0,top+.75,dep,broad+.4,.102,.46)
   for(let dx=-broad*.46;dx<broad*.47;dx+=.52)f.box(trim,dx,top+.384,dep+.154,.16,.234,.112)
  }
 }else{
  const depth=(s.nx?w:d)*.5+(s.legacy?.58:.35)
  for(const a of [-1,1]){
   const f=frame(j,x,y,z,s.nx*a,s.nz*a)
   f.box(trim,0,top-.044,depth-.055,broad+.57,.189,.116)
   f.box(iron,0,top-.129,depth-.04,broad+.54,.042,.128)
   edge(j,f,broad+.58,top+.139,depth,rng)
  }
  const yaw=-(h.turn||0)*Math.PI/2
  for(const r of plan?.roofs||[]){
   if(r.roll)continue
   for(const a of [-1,1]){
    const side=a*r.w*.5
    j.box(trim,r.x+Math.cos(yaw)*side,r.y,r.z-Math.sin(yaw)*side,.116,.205,r.length+.042,[r.angle,yaw,0])
   }
   if(!['home','cabin','farm'].includes(h.type)&&h.id!=='sugar'){
    j.box(snow,r.x,r.y+.141,r.z,r.w+.032,.087,r.length+.034,[r.angle,yaw,0])
   }
  }
 }
 for(const a of [-1,1])for(const b of [-1,1]){
  const X=x+w*.5*a,Z=z+d*.5*b
  j.box(s.skin==='brick'?s.dado:trim,X,y+top*.5,Z,.26,top,.26)
  j.box(iron,X,y+.185,Z,.299,.349,.297)
  if(s.skin==='stone'||s.skin==='brick'){
   for(let k=.54;k<top-.19;k+=.42)j.box(trim,X,y+k,Z,.35,.194,.35)
  }
  if(top>5)j.box(s.dado,X,y+3.369,Z,.324,.146,.324)
 }
 if(!s.legacy){
  for(const b of plan.boxes.filter(o=>o.kind==='canopy')){
   const cx=(b.minX+b.maxX)/2,cz=(b.minZ+b.maxZ)/2
   const f=frame(j,cx,b.maxY,cz,s.nx,s.nz),width=s.nx?b.maxZ-b.minZ:b.maxX-b.minX,deep=s.nx?b.maxX-b.minX:b.maxZ-b.minZ
   f.box(trim,0,-.09,deep/2,width+.028,.134,.088)
   edge(j,f,width,.031,deep/2,rng,.55)
  }
 }
}
function storefront(j,s,tiles,rng){
 const {h,entry:e,nx,nz,top,trim,dado}=s
 const {box,at,yaw}=frame(j,e.x,e.y,e.z,nx,nz)
 const span=(nx?h.d:h.w)
 const festive=['diner','store'].includes(h.id)
 const civic=['townhall','bank','chapel','post'].includes(h.id)
 const depot=['station','garage','market','fire'].includes(h.id)
 const width=Math.min(span-.76,6.17)
 const height=festive?.39:top>4?.76:.532
 const mid=2.34+height/2
 const offset=signShift(h.id)
 const bg=depot?0x343f39:civic?0x544536:0x382820
 box(bg,offset,mid,.236,width+.044,height+.074,.19)
 j.print(tiles['sign-'+h.id],...at(offset,mid,.336),width,height,yaw,.91)
 for(const a of [-1,1]){
  box(trim,offset,mid+a*(height/2+.018),.291,width+.132,.052,.147)
  box(dado,a*(e.w/2+.129),1.14,.16,.20,2.28,.113)
  box(trim,a*(e.w/2+.131),2.231,.207,.242,.094,.113)
  if(civic){
   const u=a*(e.w/2+.32)
   box(0x736957,u,.29,.207,.38,.58,.25)
   box(trim,u,1.443,.167,.245,1.78,.26)
   for(const dx of [-.062,0,.062])box(0xa89672,u+dx,1.42,.304,.022,1.70,.021)
  }
 }
 if(top>4){
  const ht=mid+height/2+.12
  box(dado,offset,ht,.31,width+.43,.144,.68)
  box(iron,offset,ht-.043,.645,width+.47,.094,.064)
  edge(j,frame(j,e.x+nz*offset,e.y,e.z-nx*offset,nx,nz),width+.38,ht+.078,.598,rng,.58)
  if(depot)for(const u of [-width*.40,width*.40])j.beam(iron,at(u,ht+.04,.61),at(u,ht+.64,.14),.045)
 }
 if(h.id==='diner'){
  const f=frame(j,h.x,h.y,h.z+ h.d/2,0,1)
  // Enamel banding stops at the door jambs.
  for(const side of [-1,1]){
   const bound=h.x+side*(h.w/2-.14),start=e.x+side*(e.w/2+.2)
   for(const [v,col] of [[.536,0x812522],[.653,trim],[.722,0x812522]])f.box(col,(bound+start)*.5-h.x,v,.15,Math.abs(bound-start),.055,.068)
  }
  for(const w of s.windows.filter(w=>w.z>h.z&&w.axis==='z')){
   const f=frame(j,w.x,w.y+w.h,w.z,0,1)
   for(let i=-5;i<=5;i++){
    const col=i%2?0x9e3932:0xe9d3a2
    f.box(col,i*.194,.166,.39,.195,.062,.645,.18)
    f.box(col,i*.194,.043,.69,.195,.11,.044)
   }
   f.box(snow,0,.205,.39,2.14,.046,.653,.18)
  }
 }
 if(h.id==='chapel'){
  // A snow-capped belfry seated at the ridge, visible down Station Road.
  const ridge=h.y+top+1.64
  const x=h.x,z=h.z
  j.box(0x584b3f,x,ridge+.19,z,2.14,.48,2.14)
  j.box(trim,x,ridge+.48,z,2.37,.16,2.37)
  for(const a of [-1,1])for(const b of [-1,1])j.box(trim,x+a*.85,ridge+1.36,z+b*.85,.18,1.68,.18)
  j.box(iron,x,ridge+2.2,z,2.28,.194,2.28)
  j.shade(0x8e6b31,x,ridge+1.5,z,.89,.655,.89)
  j.round(bronze,x,ridge+1.928,z,.104,.38,.104)
  j.round(copper,x,ridge+1.181,z,.983,.115,.983)
  j.ball(0x755121,x,ridge+1.082,z,.19,.24,.19)
  j.cone(0x3c524f,x,ridge+3.47,z,3.35,2.49,3.35)
  j.cone(snow,x,ridge+3.7,z,2.948,2.292,2.948)
  j.box(iron,x,ridge+5.17,z,.113,1.26,.113)
  j.box(iron,x,ridge+5.33,z,.718,.114,.114)
 }
}
export function exterior(j,s,tiles){
 const {h,entry:e,nx,nz,windows}=s,rng=seed(19009+s.i*267)
 if(!s.skinId)return
 eaves(j,s,rng)
 for(const w of windows)windowTrim(j,s,w,rng)
 if(s.title)storefront(j,s,tiles,rng)
 const f=frame(j,e.x,e.y,e.z,nx,nz)
 if(s.legacy){
  if(h.id==='refuge')lantern(j,f,1.365,2.04,.346)
  else lantern(j,f,-1.34,2.07)
 }else{
  const u=e.w*.5+(s.title?.62:.37)
  for(const a of [-1,1]){
   if(a===-1&&!s.title&&s.i%2===0)continue
   const clear=windows.every(w=>Math.abs(w.y-e.y)>2.3||Math.hypot(w.x-e.x-nz*u*a,w.z-e.z+nx*u*a)>w.w*.5+.195)
   if(clear)lantern(j,f,u*a,1.975,.381,a>0||s.i%4!==1)
  }
 }
}

