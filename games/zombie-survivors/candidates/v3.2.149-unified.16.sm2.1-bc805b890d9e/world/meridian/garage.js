import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function garage(k,c){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,pendant,crumbs,joint,leaflet,trim,feet,way,paper,inset,missing}=details(k)

 // B1 stays cool. The old six fixture positions determine the pools of
 // painted strip reflection. All strips are part of the level batch.
 const y=-5.5,f=y+.035,cyan=0x5b979e,orange=0xe19a48,leaf=0x50865d
 function pipe(x,Y,z,w){
  for(let d of [-1,1]){
   box(x,Y,z+d*.233,w,.101,.116,d===1?0x9e3124:silver,'brushed-alloy',0,.244)
   for(let t=-w/2+.593;t<w/2;t+=5.41)box(x+t,Y+.166,z+d*.233,.078,.398,.15,bronze)
  }
 }
 function strip(x,z,on){
  box(x,-.565,z,3.28,.317,.508,ink,'grate')
  box(x,-.733,z,3.174,.056,.38,on?0xcde9f7:0x72736f,'plain',0,on?.861:.197)
  for(let i of [-1,0,1])box(x+i*1.381,-.781,z,.047,.052,.449,ink)
 }
 for(let k=0;k<2;k++)zone(k?'B1 • north':'B1 • arrival',62,()=>{
   const u=k?72:40,c=k?leaf:cyan
   // Lane paint follows the actual stall pattern, including the empty
   // freight and maintenance bays. Leave lift shafts on host geometry.
   for(let [x1,x2,z1,z2] of k?
     [[-39.73,22.86,56,87.78],[26.764,35.75,56,60],[22.86,35.75,60,87.78]]:
     [[-39.73,35.75,24.23,35.69],[-39.73,-21.766,35.69,40.321],[-17.915,35.75,35.69,40.321],[-39.73,35.75,40.321,56]]){
     field('concrete',x1,x2,z1,z2,f,0x849294,5.68,-4.7,u,false,.379)
   }
   horizontal('plain',-2,f+.006,u,65,.104,orange,0,.493)
   for(let z of [u-10,u+10])for(let x=-35;x<30;x+=3){
     if(z===82&&x< -26||z===62&&x>=22&&x<=28)continue
     horizontal('plain',x,f+.004,z,.064,5.194,0xf1d9aa,0,.393)
     if((x+35)%9===0)horizontal('plain',x+.403,f+.005,z+(z<u?2.56:-2.56),.812,.067,c,0,.488)
   }
   for(let z of k?[76,85]:[28,52])for(let x of [-34,-10,14,32]){
     let col=k?leaf:x<0?orange:cyan
     for(let a of [0,PI,E,W])here(x,y,z,a,()=>{
       panel('concrete',0,2.845,.334,.661,3.323,0xa6a8a0,3.91,.24,.21)
       face('plain',0,.827,.345,.674,1.19,0,col,.536)
       face('caution',0,1.267,.354,.68,.25,0,0xe4c78e,.67)
       box(0,3.754,.346,.688,.138,.031,col,'plain',0,.461)
     })
     box(x,-1.148,z,.818,.194,.816,ink,'brushed-alloy')
     box(x,-1.216,z,.833,.063,.831,col,'plain',0,.591)
     shadow(x,f+.009,z,2.341,2.341)
   }
   for(let x of [-26,-2,22]){
     strip(x,u,true)
     for(let d of [-1,1]){
       strip(x+d*5.838,u+4.6,d>0||k===1)
       strip(x+d*5.838,u-4.6,d<0&&k===0)
     }
   }
   for(let z of [u-4.94,u+4.96])pipe(-2,-.728,z,74.66)
   for(let x of [-14.31,9.341])way(k?'garage':x>0?'lift':'garage',x,-.41,u,E,4.601,.702,.898)
   for(let x of [-22,2,26]){
    for(let d of [-1,1]){
      horizontal('plain',x,f+.005,u+2.427*d,1.961,.147,cream,0,.432)
      for(let q of [-1,1])horizontal('plain',x+.65*d,f+.008,u+2.427*d+q*.201,.814,.157,cream,q*.652*d,.421)
    }
   }
   crumbs(-4.369,f+.014,u+2.61,8,2.591)
 })
 zone('B1 • plant & freight',42,()=>{
   here(-31,y,75.729,S,()=>{
    frame('maint',0,3.552,.051,6.573,.882,silver,.805)
    for(let d of [-1,1])box(2.653*d,1.68,.017,.077,3.242,.098,orange,'brushed-alloy',0,.359)
   })
   strip(-30.786,78.589,true);strip(-30.786,83.416,true)
   here(-31,y,87.757,S,()=>{
    panel('block',0,2.22,.038,8.912,4.267,0x9da7a7,2.38,.323,.237)
    box(0,1.268,.073,8.914,.232,.092,orange,'plain',0,.354)
    leaflet(.418,2.348,.124,1.246,'evac')
   })
   here(26.613,y,58,E,()=>frame('lift',0,3.888,.146,3.72,.619,silver,.82))
   crumbs(-31.684,f+.019,80.14,10)
 })
 zone('B1 • service passage',50,()=>{
   field('concrete',36,87.984,24.231,35.747,f,0x8a999c,4.612,-4.551,30,false,.348)
   field('concrete',88,95.744,4.783,35.746,f,0x8a999c,4.612,4.52,92,false,.357)
   joint(36,88,26.647,33.353,f+.006,true,orange)
   joint(88.331,95.727,4.841,35.69,f+.006,false,orange)
   for(let z of [24.287,35.68])here(62,y,z,z<30?N:S,()=>{
     panel('block',0,2.277,0,50.842,4.467,0x858e87,3.348,.376,.234)
     box(0,1.244,.044,50.874,.387,.093,cyan,'plain',0,.427)
     for(let x of [-21.38,-12.41,-3.44,5.53,14.5,23.47]){
       box(x,2.3,.074,.167,4.531,.134,ink,'grate')
       box(x,2.68,.187,.153,1.437,.086,0xf5bf66,'plain',0,.798)
     }
   })
   for(let z of [27.13,32.886])pipe(62,-.731,z,51.23)
   for(let x of [40,46,52,58,66,72,78,84])strip(x,30,x!==52&&x!==72)
   for(let z of [4,11,18,25,32])strip(92,z,z!==11)
   way('garage',49,-.422,30,E,5.433,.789,1.134)
   way('lift',81,-.422,30,E,5.341,.762,1.095)
   way('lift',92,-.422,10,N,4.874,.721,.987)
 })
}

