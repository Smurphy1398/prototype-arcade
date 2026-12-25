import {E,PI,ink,silver,brass,cream,teal} from './kit.js'
// Small fixtures have their origin on the supporting surface.
export function details(k){
 const {here,pole,box,face,horizontal,bulb,disk,ring,rand,frame,panel,field}=k
 function down(x,y,z,w=1.25,d=.32,on=true,c=0xffe3ac){
   box(x,y-.035,z,w+.095,.079,d+.09,0x332f2a,'brushed-alloy')
   box(x,y-.078,z,w,.018,d,on?c:0x51493d,'plain',0,on?.9:.1)
   if(d>.23)box(x,y-.09,z,w,.01,.016,0x776d5a)
 }
 function spot(x,y,z,r=.17,on=true,c=0xffe5b6){
   pole(x,y-.027,z,r,.063,ink)
   disk(x,y-.061,z,r*.75,on?c:0x544c42,E,'plain',on?.91:0)
 }
 function pendant(x,y,z,drop=1.28,r=.39,color=brass){
   pole(x,y-.05,z,.14,.1,ink)
   pole(x,y-drop/2,z,.015,drop,ink,'plain')
   pole(x,y-drop+.07,z,.084,.21,color)
   pole(x,y-drop-.085,z,r,.17,color)
   pole(x,y-drop-.182,z,r*.97,.034,ink)
   disk(x,y-drop-.2,z,r*.86,0xffd69b,E,'plain',.97)
   bulb(x,y-drop-.192,z,.10,.064,.10,0xffe2ad)
 }
 function way(k,x,y,z,yaw,w=4.35,h=.65,drop=.46){
  here(x,y,z,yaw,()=>{
   const t=-drop-h*.5
   for(const d of [-1,1])pole(d*w*.37,-drop*.5,0,.025,drop,ink)
   box(0,t,0,w+.1,h+.08,.112,ink)
   box(0,t-h/2-.028,0,w+.1,.03,.14,brass,'brushed-alloy')
   face(k,0,t,.061,w,h,0)
   face(k,0,t,-.061,w,h,PI)
  })
 }
 function crumbs(x,y,z,count=6,r=1.6){
   // Uncollected flyers and clipped paper. Kept at the surface, never pickup-like.
   for(let i=0;i<count;i++){
    let px=x+(rand()-.5)*r,pz=z+(rand()-.5)*r,sz=.062+rand()*.108
    const mat=['linen','linen','closed','music','linen','1986','market'][i%7]
    horizontal(mat,px,y+i*.00035,pz,sz,sz*(i%3?1.45:2.05),i%2?0xd7c9ae:0xe1ddcb,rand()*PI)
   }
 }
 function missing(x,y,z,w,h){
  // Sun-faded square left by a removed placard with torn tape.
  face('linen',x,y,z,w,h,0,0xc9bca5,.06)
  for(const i of [-1,1])for(const j of [-1,1])
   face('plain',x+i*(w*.5-.06),y+j*(h*.5-.06),z+.004,.15,.046,0,0x9f8a65,.1,0,rand()-.5)
 }
 function paper(x,y,z,w=.31,key='closed',roll=-.08){
   face(key,x,y,z,w,w*1.34,0,0xefe6d8,.45,0,roll)
   for(const d of [-1,1])face('plain',x+w*d*.37,y+w*(.63+d*.4*roll),z+.006,w*.32,w*.098,0,0xe0c798,.3,0,d*.41)
 }
 function trim(x,y,z,w,h,base=teal,rim=brass){
   box(x,y+.14,z,w,.28,.071,base,'brushed-alloy')
   box(x,y+.29,z+.025,w,.023,.048,rim,'brushed-alloy')
   box(x,y+h-.115,z,w,.205,.126,base,'brushed-alloy')
   box(x,y+h-.225,z+.045,w,.033,.071,rim,'brushed-alloy')
 }
 function joint(x0,x1,z0,z1,y,alongX,col=teal,w=.116){
   let x=(x0+x1)/2,z=(z0+z1)/2,l=alongX?x1-x0:z1-z0
   for(let d of [-1,1]){
    const a=alongX?x:x+d*((x1-x0)/2-.39),b=alongX?z+d*((z1-z0)/2-.39):z
    horizontal('plain',a,y,b,alongX?l:w,alongX?w:l,col)
    horizontal('brushed-alloy',a+(alongX?0:d*.123),y,b+(alongX?d*.123:0),alongX?l:.033,alongX?.033:l,brass)
   }
 }
 function inset(x,y,z,w=.52,col=teal){
   horizontal('plain',x,y,z,w,w,col,PI/4)
   horizontal('brushed-alloy',x,y+.001,z,w*.7,w*.7,brass,PI/4)
   horizontal('stone',x,y+.002,z,w*.48,w*.48,cream,PI/4)
 }
 function leaflet(x,y,z,w=1.1,art='dir'){
   box(x,y,z,w+.23,w*1.36+.24,.134,0x203c40)
   frame(art,x,y,z+.086,w,w*1.36,brass,.84)
   box(x,y+w*.68+.13,z+.031,w+.28,.053,.245,brass,'brushed-alloy')
   box(x,y+w*.68+.10,z+.126,w,.018,.063,0xffdeaa,'plain',0,.88)
 }
 function feet(x,y,z,w,d,c,cloth='carpet'){
   horizontal('plain',x,y,z,w,d,0x292422)
   horizontal(cloth,x,y+.002,z,w-.1,d-.1,c)
   for(let i of [-1,1])horizontal('plain',x,y+.004,z+i*(d/2-.12),w-.15,.018,0xb89a68)
 }
 function fronds(x,y,z,r=.65,h=.86,color=0x496840,count=11){
  for(let i=0;i<count;i++){
    const a=i*2.399,dy=h*(.25+rand()*.73),dx=r*(.48+.51*rand())
    const len=Math.hypot(dx,dy),c=new THREE.Color(color).multiplyScalar(.66+rand()*.7).getHex()
    here(x,y,z,a,()=>{
     box(0,dy*.5,dx*.5,.024,len,.018,0x625339,'plain',0,0,0,Math.atan2(dx,dy))
     bulb(0,dy,dx,.09*r,.07*r,.16*r,c,.04)
     box(0,dy*.84,dx*.86,r*.21,len*.53,.021,c,'plain',0,.05,0,Math.atan2(dx,dy)+.4)
    })
  }
 }
 return {down,spot,pendant,way,crumbs,missing,paper,trim,joint,inset,leaflet,feet,fronds}
}

