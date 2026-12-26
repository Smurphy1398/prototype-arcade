import {seed} from './sites.mjs'
import {frame} from './exterior.mjs'
const steel=0x455357,bark=0x714c35,rust=0xa0623d,cream=0xe1ce98,snow=0xdfebe7
export function crossings(work,land,place){
 const rng=seed(7029)
 for(const b of land.crossings){
  const {id,z,span}=b,x=land.creekX(z),y=land.ground(x,z)
  const j=work.units('Crossing / '+id,64)
  const metal=id==='county',covered=id==='covered',trestle=id==='trestle'
  if(!span)continue // Leave the native marked route unobstructed.
  const edge=b.half-.21
  for(const a of [-1,1]){
   const Z=z+a*edge
   const f=frame(j,x,y,Z,0,a)
   for(let n=-3;n<=3;n++){
    const xx=n*span/6
    f.box(metal?steel:bark,xx,.19,0,.217,.355,.24)
    f.box(metal?0x99a1a1:steel,xx,.978,0,.222,.12,.25)
    f.box(metal?0xe2b34c:cream,xx,.863,-.114,.097,.068,.027,0,.27)
    j.ball(metal?0x353c3c:0x292d26,...f.at(xx,1.104,-.105),.069,.07,.054)
    if(metal||trestle){
     f.box(steel,xx,-.285,0,.178,.422,.29)
     f.box(rust,xx,-.301,.158,.06,.235,.028)
    }
   }
   if(metal){
    f.box(0x545a5e,0,-.084,0,span+.12,.13,.368)
    f.box(0x414849,0,-.486,0,span+.04,.095,.315)
    for(let k=0;k<12;k++){
     const u=span*(k/12-.5)
     j.beam(k%3?steel:rust,f.at(u,-.44,.138),f.at(u+span/12,-.098,.138),.089)
    }
   }else{
    for(let k=0;k<6;k++){
     const u=span*(k/6-.5)
     j.beam(0x5b402f,f.at(u,.172,.052),f.at(u+span/6,.64,.052),.091)
     if(trestle)j.beam(0x634732,f.at(u,-.97,.063),f.at(u+span/6,-.27,.063),.136)
    }
    if(covered){
     for(const u of [-.46,-.24,0,.24,.46])for(const sign of [-1,1]){
      if(Math.abs(u)>.44&&Math.sign(u)===sign)continue
      j.beam(bark,f.at(u*span,1.668,-.12),f.at(u*span+.72*sign,2.68,-.12),.189)
     }
     f.box(0xac997a,0,2.73,.238,span+.46,.15,.22)
     for(const dx of [-.46,-.24,0,.24,.46]){
      f.box(steel,dx*span,1.34,0,.245,.168,.247)
      f.box(steel,dx*span,2.45,0,.245,.124,.247)
     }
    }
   }
   // Small uneven crests and runnels. Cuts do not span the deck.
   for(let k=0;k<32;k++){
    const dx=(k-15.5)*span/32
    j.chip(snow,x+dx,y+1.23,Z,.47+rng()*.31,.069+rng()*.082,.236)
    if(rng()<.29){
     const len=.12+rng()*.274
     j.taper(0xc4d9d9,x+dx,y+1.21-len*.5,Z+.106*a,.047,len,.045)
    }
   }
   if(!metal)for(let n=0;n<Math.floor(span/.43);n++){
    const dx=-span*.5+n*.43
    for(const q of [.24,.62]){
     const len=.056+rng()*.19
     j.round(0x3a3731,x+dx,y+.017,Z-a*q,.043,.017,.043)
     if(rng()<.7)j.box(0x7e7463,x+dx+.087,y+.014,Z-a*(q+.32),.009,.006,len)
    }
   }
  }
  if(covered){
   for(let n=-2;n<=2;n++){
    const X=x+n*span*.23
    j.box(bark,X,y+2.631,z,.18,.185,edge*2+.15)
    for(const a of [-1,1])j.beam(bark,[X,y+1.83,z+a*edge],[X,y+2.58,z+a*(edge-.68)],.139)
    if(n%2===0){
     j.round(steel,X,y+2.483,z,.1,.173,.1)
     j.shade(steel,X,y+2.372,z,.346,.117,.346)
     j.ball(n===0?0xfabd61:0xb4a484,X,y+2.31,z,.17,.127,.17,0,n===0?.87:0)
    }
   }
  }
  j.finish()
 }
 for(const p of place.props){
  if(p.building||!['pump','bench','bus-shelter','hunting-stand'].includes(p.type))continue
  const j=work.units('Roadside / '+p.id,35)
  const {x,z,w,d}=p,y=p.floorY??land.ground(x,z)+(p.onGrade?0:.09)
  if(p.type==='pump'){
   for(const a of [-1,1]){
    j.box(rust,x+a*.488,y+.48,z,.075,.9,.743)
    j.box(steel,x+a*.461,y+1.344,z+.4,.04,.65,.049)
    for(let i=0;i<5;i++)j.box(0x37382f,x+a*.528,y+.19+i*.058,z,.025,.023,.472)
   }
   j.box(steel,x,y+.091,z,1.11,.172,.773)
   j.box(snow,x,y+1.76,z,1.14,.101,.832)
   j.box(0x432f25,x,y+.75,z+.375,.771,.212,.037)
   for(const a of [-1,1])j.box(cream,x,y+.75+.065*a,z+.4,.65,.017,.02)
   j.round(steel,x,y+1.856,z,.18,.13,.18)
   j.ball(0xf0bb65,x,y+2.05,z,.463,.463,.26,0,.522)
   j.box(rust,x,y+2.05,z+.128,.34,.059,.017)
  }else if(p.type==='bench'){
   j.box(bark,x,y+.341,z,w-.31,.123,.135)
   for(const a of [-1,1]){
    j.box(0x574c40,x+a*(w/2-.13),y+.25,z,.111,.114,d-.126)
    for(const side of [-1,1]){
     const X=x+a*(w/2-.13),Z=z+side*(d/2-.1),base=land.ground(X,Z)-.153
     if(y+.175>base)j.box(0x63543f,X,(base+y+.175)*.5,Z,.132,y+.175-base,.151)
    }
   }
   for(let i=-3;i<=3;i++)j.chip(snow,x+i*.287,y+1.067,z,.52,.092+rng()*.08,.637)
  }else{
   const bus=p.type==='bus-shelter'
   const f=frame(j,x,y,z,0,1)
   f.box(steel,0,2.37,1.032,w+.522,.097,.103)
   for(const a of [-1,1]){
    f.box(bus?0xc7a454:0x855e39,a*w/2,1.91,.65,.208,.137,.213)
    f.box(steel,a*w/2,.349,.65,.207,.409,.207)
    j.beam(bus?steel:bark,f.at(a*w/2,1.755,.722),f.at(a*(w/2-.51),2.335,.722),.078)
   }
   if(bus){
    f.box(steel,-.52,1.47,-.636,.648,.78,.09)
    j.print(work.atlas.tiles.bus,...f.at(-.52,1.47,-.584),.596,.724)
    for(let n=-2;n<=2;n++)j.box(0xc29a70,x+n*.356,y+.581,z-.432,.321,.029,.442)
   }else{
    f.box(bark,0,.785,-.641,1.12,.794,.094)
    j.print(work.atlas.tiles.map,...f.at(0,.785,-.587),1.064,.717)
   }
  }
  j.finish()
 }
}
