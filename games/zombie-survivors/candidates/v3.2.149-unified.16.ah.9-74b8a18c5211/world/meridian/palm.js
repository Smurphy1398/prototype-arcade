import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function palm(k,c){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,pendant,crumbs,joint,leaflet,trim,feet,way,paper,inset,missing}=details(k)

 const jade=0x235849,wine=0x7d2934,copper=0xb76c47
 zone('Palm Room • dining',44,()=>{
   field('plank',-77.74,-50.3,12.24,31.4,.171,0xd99d67,3.33,0,0,false,.24)
   field('carpet',-66.42,-61.58,12.23,31.45,.175,wine,3.22,0,0,false,.36)
   joint(-66.42,-61.58,12.23,31.45,.181,false,brass,.062)
   for(let z of [14.2,18.25,22.3,26.35,30.4])inset(-64,.18,z,1.17,jade)
   field('acoustic',-77.61,-50.34,12.34,35.74,8.142,0xc9a476,3.65,0,0,true,.19)
   for(let x of [-75,-70.4,-64,-59.2,-54])box(x,8.034,24,.27,.197,23.32,0x531e13,'oak')
   for(let z of [14.32,19.6,24.89,30.2,35.2])box(-64,8.014,z,27.44,.24,.28,0x683821,'oak')
   // Decorative pendant groups share a single mounting column; no point lights.
   for(let z of [14.32,24.89]){
    pole(-64,6.693,z,.045,2.47,bronze)
    pole(-64,5.51,z,.331,.196,bronze)
    for(let i=0;i<8;i++)here(-64,5.52,z,i*PI/4,()=>{
      box(0,0,.749,.035,.052,1.48,brass)
      box(-.285,0,1.376,.041,.041,.639,brass,'plain',-1.156)
      pole(0,-.137,1.47,.022,.29,brass)
      pole(0,-.29,1.47,.131,.124,copper)
      bulb(0,-.441,1.47,.145,.198,.145,0xffd796,.98)
    })
   }
   for(let [x,z0] of [[-70.4,17.4],[-59.2,18.6]]){
    for(let i=0;i<3;i++){
      let z=z0+i*4.4
      shadow(x,.179,z,3,3.27)
      pendant(x,7.92,z,4.12,.416,copper)
      horizontal('linen',x,.886,z,.39,.89,wine)
      for(let d of [-1,1]){
       if(i===1&&d===1)continue
       disk(x+d*.331,.891,z,.159,cream)
       disk(x+d*.331,.892,z,.123,brass)
       disk(x+d*.331,.893,z,.117,0xe0d9bc)
       horizontal('plain',x+d*.331,.891,z-.186,.208,.016,silver)
      }
      pole(x,.954,z,.056,.134,bronze)
      bulb(x,1.044,z,.024,.066,.024,0xffde79)
    }
   }
   for(let d of [-1,1])here(-64+d*13.66,0,23,d>0?W:E,()=>{
     panel('slats',0,4.67,0,21.18,6.87,jade,2.61,.41,.31)
     for(let y of [1.33,5.92,7.82])box(0,y,.03,21.12,.087,.114,brass,'brushed-alloy')
     for(let x=-9;x<10;x+=4.5){
       box(x,4.45,.088,2.96,4.37,.107,wine,'oak')
       frame(x===0?'menu':x<0?'swim':'1986',x,4.45,.192,2.67,4.12,brass,.63)
       box(x,6.72,.191,3.07,.132,.45,bronze)
       box(x,6.644,.252,2.88,.027,.309,0xffd993,'plain',0,.93)
     }
   })
   feet(-64,.186,13.23,6.1,1.55,jade)
   horizontal('palm',-64,.195,13.23,4.95,.663,cream,S,.68)
   crumbs(-59.87,.19,26.4)
 })
 zone('House Works • paint & tools',36,()=>{
   field('concrete',-49.73,-28.33,12.24,35.74,.164,0xd9d5c6,3.74,-3.94,20,false,.2)
   field('acoustic',-49.73,-28.33,12.24,35.74,4.31,0xdfdedb,3.32,0,0,true,.247)
   for(let x of [-47,-43,-39,-35,-31]){
    box(x,4.204,24,.19,.177,23.28,ink,'grate')
    for(let z of [14.68,19.24,23.8,28.36,32.92])down(x,4.114,z,2.58,.23,rand()>.25,0xd0f4fb)
   }
   joint(-40.86,-37.14,12.28,35.72,.168,false,0xffb044)
   for(let x of [-46.3,-31.6]){
    here(x,0,35.722,S,()=>{
      panel('block',0,2.1,0,5.43,3.9,0xa69e84)
      frame('house',0,3.28,.09,5,.7)
    })
   }
   here(-28.345,0,20,W,()=>{
     panel('grate',0,1.76,0,11.5,2.41,0x525360,2.2,.31,.24)
     for(let i=0;i<24;i++){
       let hue=new THREE.Color().setHSL(i/24,.47,.51).getHex()
       box((i-11.5)*.423,1.81,.076,.36,1.38,.065,hue,'linen',0,.41)
       for(let j=0;j<3;j++)box((i-11.5)*.423,1.34+j*.47,.117,.35,.023,.012,cream)
     }
   })
   feet(-39,.17,13.39,5.3,2.09,ink)
   horizontal('house',-39,.18,13.39,4.25,.613,cream,S,.51)
 })

 zone('Pixel Palace • star carpet',40,()=>{
   let pink=0xff51ac,cyan=0x43dce5
   field('carpet',-77.71,-46.24,-29.74,-12.25,.175,0x583b76,3.23,0,0,false,.33)
   field('acoustic',-77.71,-46.24,-29.74,-12.25,4.451,0x483557,3.14,0,0,true,.29)
   for(let i=0;i<106;i++){
     let x=-77+rand()*30.25,z=-29+rand()*16.31,r=rand()*.18+.062
     horizontal('plain',x,.177,z,r,r,i%2?pink:cyan,PI/4,.38)
   }
   for(let d of [-1,1])for(let x of [2.1,8.5,14.3]){
     let tint=d>0?pink:cyan
     box(-62+d*x,4.348,-21,.18,.22,17.36,ink)
     box(-62+d*x,4.225,-21,.071,.032,17.31,tint,'plain',0,.87)
     if(x===2.1)horizontal('plain',-62+d*x,.18,-20.46,.052,15.74,tint,0,.66)
   }
   for(let z of [-13.27,-17.25,-22.55,-27.32]){
    box(-62,4.348,z,30.82,.147,.138,ink)
    for(let x of [-73,-67,-62,-57,-51])spot(x,4.26,z,.112,z!==-22.55,x===-62?pink:cyan)
   }
   for(let d of [-1,1])here(-62+d*15.7,0,-21,d<0?E:W,()=>{
     for(let i of [-1,1]){
       frame('arcade',i*5.1,2.79,.024,1.37,2.02,pink)
       box(0,2.96+.11*i,.027,7.8,.031,.07,i===1?pink:cyan,'plain',0,.86)
     }
   })
   for(let x of [-65.73,-58.27])here(x,G,-12,N,()=>{
     box(0,1.57,.222,.13,3.1,.122,ink)
     box(0,1.57,.29,.061,3.1,.067,pink,'plain',0,.85)
   })
   here(-62,G,-12,N,()=>{
     box(0,2.816,-.23,6.67,.819,.19,ink)
     for(let i=0;i<8;i++){
       let y=2.81+.158*Math.sin(i*.84)
       box(-2.85+i*.81,y,-.118,.386,.105,.05,i%2?cyan:pink,'plain',0,.87)
     }
   })
   crumbs(-60.8,.183,-16,10)
 })
 zone('West rest • blue tile',29,()=>{
   field('quilt',-45.75,-22.26,-29.74,-12.23,.16,0x95bbc2,3.34,0,0,false,.192)
   field('acoustic',-45.75,-22.26,-29.74,-12.23,4.445,0xdde2e0,2.83,0,0,true,.18)
   for(let x of [-44,-39.4,-34.8,-30.2,-25.6])for(let z of [-14.64,-18.4,-22.16,-25.92])down(x,4.431,z,1.7,.28,rand()>.21,0xd7ebfc)
   here(-34,G,-12,N,()=>{
     for(let d of [-1,1]){
       let mid=d*6.86
       panel('glazed-brick',mid,2.08,.21,9.72,4.12,0x87b6b4,2.37,.28,.23)
       trim(mid,0,.224,9.7,4.31)
       leaflet(d*3.39,1.94,.315,1.29,d===1?'dir':'evac')
     }
     frame('rest',0,3.61,.285,6.36,.899)
   })
   here(-45.734,0,-18,E,()=>{
     panel('glazed-brick',0,2.26,.08,10.56,4.17,0xb8d8d2,2.36,.21,.19)
     trim(0,.14,.082,10.54,4.13)
     box(0,1.77,.129,10.54,.096,.038,teal)
   })
   crumbs(-32.63,.17,-14.21,6)
 })
 zone('Palm Court • planters & inlays',50,()=>{
   field('terrazzo',-77.97,-22.04,-11.95,11.94,.163,0xe0d0b6,4.8,-9.8,.2,false,.19)
   for(let z of [-9,8.4])joint(-77.9,-22.07,z-2.26,z+2.26,.166,true,teal)
   for(let x=-75;x<-23;x+=4.8)for(let z of [-9,8.4])inset(x,.17,z,.53)
   for(let [x,z] of [[-62,3.2],[-48,-3.2],[-70,-6],[-55,6],[-40,-5]]){
    shadow(x,.179,z,4.76,4.76)
    for(let d of [-1,1]){
     for(let j of [-1,1])fronds(x+.84*d,.584,z+.85*j,.52,.698,0x648442,7)
     box(x,.535,z+d*1.355,2.715,.048,.046,bronze)
     box(x+d*1.355,.535,z,.046,.048,2.715,bronze)
    }
   }
   for(let [a,b,z,w] of [[-77.92,-28.11,8,4],[-65.38,-22.06,-8.5,3.17],[-77.91,-68.62,-8.5,3.17]]){
     field('stone',a,b,z-w/2,z+w/2,4.934,0xe1d5be,4.83,0,0,false,.19)
     joint(a,b,z-w/2,z+w/2,4.939,true)
     field('acoustic',a,b,z-w/2,z+w/2,4.6,0xf3e8cd,3.2,0,0,true,.167)
     for(let x=a+1;x<b;x+=3.22)spot(x,4.598,z,.161)
   }
   crumbs(-70,.169,1,7)
 })
}

