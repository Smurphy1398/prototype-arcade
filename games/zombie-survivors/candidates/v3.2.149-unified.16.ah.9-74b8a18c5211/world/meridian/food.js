import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function food(k,c){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,pendant,crumbs,joint,leaflet,trim,feet,way,paper,inset,missing}=details(k)

 function sandwich(x,y,z,i){
  // The placemats, food cartons and trays sit on existing table tops.
  here(x,y,z,i*.353,()=>{
   const col=[0x786f53,0x9b3b28,0x235249][i%3]
   box(0,.011,0,.476,.019,.313,col,'plain',0,.26)
   horizontal('linen',0,.023,0,.447,.281,cream,0,.37)
   if(i%3!==1){
    box(.036,.063,.029,.19,.079,.137,0xd6af6e,'linen')
    horizontal(i%2?'burger':'deli',.035,.104,.029,.177,.039,cream,0,.51)
   }
   pole(-.134,.106,-.07,.05,.163,col,'plain')
   pole(-.134,.13,-.07,.053,.039,cream,'plain')
   pole(-.134,.19,-.07,.056,.014,cream,'plain')
   box(-.133,.234,-.07,.01,.073,.01,col)
  })
 }
 zone('Food court • original three',48,()=>{
  field('terrazzo',36.22,67.7,-11.78,5.97,.173,0xe0d1b3,4.8,-9.86,-1.28,false,.233)
  joint(36.41,67.5,-7.1,1.81,.175,true,0x873e2d)
  for(let [key,x,base,bright,art] of [
    ['slice',42,0x983522,0xffb24c,'market'],
    ['noodle',51,0x13665e,0xf5ac3a,'menu'],
    ['grill',60,0x6a2d22,0xff8945,'espresso']
  ]){
   here(x,0,3,S,()=>{
    shadow(0,.183,0,8.3,2.47)
    panel(key==='grill'?'slats':'glazed-brick',0,.663,.571,6.68,.956,base,1.91,.21,.32)
    box(0,.25,.614,6.718,.134,.088,silver,'brushed-alloy')
    box(0,1.181,.581,6.763,.118,.143,silver,'brushed-alloy')
    box(0,1.096,.615,6.77,.037,.113,bright,'plain',0,.65)
    for(let d of [-1,1]){
      box(d*3.17,2.053,.19,.111,1.682,.161,bronze,'brushed-alloy')
      frame(d===1?art:'menu',2.673*d,1.951,.334,.737,.984,brass)
      box(d*2.66,2.01,.202,.948,1.361,.178,base)
      for(let j=0;j<3;j++)box(d*(2.29+j*.261),.711,.593,.132,.374,.042,bright,'brushed-alloy',0,.46,-.286)
    }
    for(let i=-2;i<=2;i++)box(i*.78,.689,.59,.208,.208,.051,bright,'plain',0,.32,PI/4)
    box(0,3.095,.019,6.724,.953,1.157,base,'slats')
    frame(key,0,3.094,.663,6.414,.866,brass,.86)
    for(let j=-3;j<=3;j++)spot(j*.922,2.612,.348,.131,j!==1||x!==51)
    for(let j=-4;j<=4;j++){
      box(j*.735,3.635,0,.697,.15,1.34,j%2?base:cream,'linen',0,.41)
    }
    box(0,3.552,.609,6.73,.052,.092,bright,'plain',0,.87)
    for(let i=0;i<4;i++){
     let px=-1.12+i*.191
     pole(px,1.33,.367,.061,.172,i%2?base:cream)
     pole(px,1.416,.367,.068,.024,silver)
    }
    crumbs(-1.17,.193,1.16,7)
   })
  }
  for(let x of [41,47,53,59])for(let z of [-4.5,-.5]){
    shadow(x,.19,z,3.65,1.86)
    for(let d of [-1,1])box(x,.827,z+.451*d,1.42,.057,.025,bronze,'brushed-alloy')
    if(x===41||x===53&&z< -1)sandwich(x,.863,z,x%4+(z< -1?1:0))
    if(x===53&&z> -1)horizontal('menu',x,.863,z,.313,.424,cream,.49,.45)
  }
  crumbs(57.8,.183,-5.07,10)
 })

 const shops=[
   [10.605,8.79,'burger',0x8a3a22],[19.75,9.5,'roast',0x6a4a28],
   [29.25,9.5,'deli',0x3a5a3a],[38.86,9.72,'soup',0x3a5a5c],
   [56.64,8.72,'bbq',0x5c2e20],[65.35,8.7,'bagel',0x7a6030],
   [74.05,8.7,'sushi',0x2c4a58],[82.75,8.7,'curry',0x8a5a1c],
   [91.445,8.69,'waffle',0x6a3a58]
 ]
 for(let j of [0,4]){
  zone('North Fork • serving windows '+j,46,()=>{
   for(let [x,w,key,color] of shops.slice(j,j===0?4:9)){
    here(x,U,178,S,()=>{
     let len=w*.5-1.856
     for(let d of [-1,1]){
       let u=d*(1.81+len/2)
       // Existing menu case on the right-hand pier. Leave the glass and
       // unshuttered kitchen opening intact.
       panel('glazed-brick',u,1.21,.156,len,2.376,0xc6c4b9,2.69,.32,.23)
       box(u,.171,.186,len,.206,.071,color)
       box(u,2.382,.199,len,.081,.067,color)
       box(d*1.87,1.29,.201,.118,2.38,.11,silver,'brushed-alloy')
       if(d>0)frame(key==='soup'||key==='deli'?'market':'menu',u,1.502,.266,1.06,1.41,brass,.68)
     }
     box(0,3.07,.157,w-.041,1.38,.024,color,'slats')
     box(0,3.63,.286,w-.08,.128,.308,brass,'brushed-alloy')
     box(0,2.741,.391,5.976,.112,.785,bronze,'oak')
     for(let i=-2;i<=2;i++)spot(i*1.19,2.688,.638,.088,rand()>.13)
     frame(key,0,3.124,.312,5.27,.671,brass,.86)
     for(let i of [-1,1])for(let j=0;j<3;j++)
      box(i*(2.97+j*.367),3.099,.234,.158,.669,.147,0xfabd6e,'plain',0,.39+j*.16,-.27)
     panel(key==='sushi'?'slats':'glazed-brick',0,.452,.156,3.55,.874,color,2,.24,.25)
     box(0,.954,.619,3.909,.108,.058,silver,'brushed-alloy')
     face('plain',0,.896,.614,3.913,.027,0,0xf9ba67,.9)
     if(x<50||x>81)sandwich(-.95,1.012,.386,0)
     if(key==='roast'||key==='sushi')paper(.32,1.427,.112,.321,'closed',.091)
     // A service strip behind the working glass, clear of pantry & prep.
     field('quilt',-w/2+.16,w/2-.16,-3.69,-.23,.046,0xe9e6dc,3.07,0,0,false,.209)
     if(key!=='burger'){
       panel('glazed-brick',0,1.695,-3.672,4.066,1.575,0xe7e4dd,2.2,.238,.26)
       box(0,1.973,-3.612,3.29,.072,.14,silver,'brushed-alloy')
     }
    })
   }
  })
 }
 zone('North Fork • central aisle',64,()=>{
  for(let [l,r,a,b] of [[9,72.56,150.72,177.76],[72.56,79.46,150.72,157.493],[72.56,79.46,168.505,177.76],[79.46,95.38,150.72,177.76]]){
    field('terrazzo',l,r,a,b,4.947,0xe4c8aa,5.4,-8.13,164,false,.253)
  }
  field('stone',44.31,51.69,150.72,177.76,4.95,0xf3d2ac,3.66,9,48,false,.27)
  joint(44.3,51.7,150.72,177.76,4.956,false,0x853d2e)
  for(let z of [153,158,163,168,173])inset(48,4.96,z,.98,0x8d3b2b)
  for(let [x,w] of shops){
    feet(x,4.96,176.69,3.91,1.14,0x693c2e)
    crumbs(x+2.72,4.956,176.356,5)
  }
  for(let [x,z] of [[22.2,166.2],[38.6,165.8],[22.2,173.6],[57.2,167.8],[67.6,173.6]]){
    shadow(x,5.08,z,3.73,3.6)
    for(let d of [-1,1])for(let e of [-1,1])fronds(x+d*.61,5.857,z+e*.61,.442,.534,0x41633b,6)
  }
  for(let x of [16,21,26,31,36,41,55,60,65,70,84,90]){
    shadow(x,4.957,158,2.926,2.87)
    if(x%3===1)sandwich(x,5.69,158,x%3)
  }
  way('fork',48,10.16,175.64,0,8.36,1.09,.85)
  frame('fork',76,8.792,150.408,6.967,.938)
  for(let [x,dir] of [[6.65,E],[95.32,W]])here(x,U,165,dir,()=>{
    for(let d of [-1,0,1])leaflet(d*7.2,3.35,.124,1.311,d===1?'espresso':d<0?'market':'1986')
  })
 })
}

