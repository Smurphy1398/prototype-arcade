import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function fashion(k,c){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,pendant,crumbs,joint,leaflet,trim,feet,way,paper,inset,missing}=details(k)

 // Keep both open entrances and the three tall display panes clear.
 zone('Forever 21 • Palm Court facade',47,()=>{
   here(-39,U,12,S,()=>{
     for(let i of [-10.84,-7.91,-3.21,3.21,7.91,10.84]){
      box(i,2.56,.119,.197,5.16,.203,ink,'brushed-alloy')
      box(i,2.54,.228,.036,4.68,.024,brass,'brushed-alloy')
     }
     box(0,4.74,.234,21.97,.95,.547,ink)
     box(0,4.259,.426,21.98,.049,.246,brass)
     for(let x of [-5.5,5.5]){
       for(let d of [-1,0,1])spot(x+d*1.412,4.23,.331,.099)
       feet(x,.045,.97,4.09,1.88,ink)
       horizontal('forever',x,.053,.91,3.27,.461,cream,S,.47)
     }
     // Cable-hung window sign stays below the high glazed band.
     for(let d of [-1,1])pole(d*2,3.67,.238,.019,1.25,bronze)
     frame('forever',0,2.62,.246,5.68,.889,brass,.86)
   })
   here(-78,U,50,W,()=>{
     for(let d of [-1,1])box(d*1.98,2.57,.192,.23,5.11,.226,brass)
     box(0,3.46,.253,4.06,1.86,.38,ink)
     frame('forever',0,3.27,.463,3.92,.741)
     box(0,2.54,.359,4.15,.056,.256,brass)
   })
 })
 for(let [lo,hi,a,b] of [[-49.75,-28.25,12.26,36],[-77.73,-28.25,36,65.77]]){
   zone(a===36?'Forever 21 • north arm':'Forever 21 • sales',46,()=>{
    field('stone',lo,hi,a,b,4.941,0xe7dcd6,4.6,5.1,-39,false,.247)
    field('acoustic',lo,hi,a,b,10.15,0xe2d9d3,3.9,0,0,true,.191)
    for(let i=lo+2.15;i<hi;i+=4.34){
      box(i,10.069,(a+b)/2,.111,.146,b-a,ink)
      for(let z=a+1.3;z<b;z+=3.45)spot(i,9.994,z,.133,rand()>.21)
    }
    if(a!==36){
     field('plank',-42.34,-35.66,12.29,36,4.947,0xeaac86,3.8,0,0,false,.23)
     for(let d of [-1,1])here(-39+d*10.692,0,24,d>0?W:E,()=>{
      panel('linen',0,8.56,0,23.16,3.11,0x422f38,3,.22,.18)
      for(let x of [-8.97,-3.03,2.97,8.97]){
       frame(x<0?'dress':'jewel',x,8.53,.097,1.71,2.34,brass,.74)
       for(let j of [-1,1])box(x+j*1.12,8.51,.091,.036,2.4,.052,brass)
      }
     })
     shadow(-39,4.956,25.3,3.32,2.33)
     crumbs(-44.35,4.955,16.75)
    }else{
     field('plank',-77.71,-28.28,48.35,51.65,4.947,0xe0ab88,3.8,0,0,false,.22)
     joint(-77.67,-28.29,48.25,51.75,4.953,true,ink)
     here(-53,0,65.66,S,()=>{
       panel('slats',0,8.74,0,48.89,2.64,0xa58569,3.5,.25,.21)
       for(let i=-3;i<=3;i++)frame(i===0?'forever':i%2?'dress':'jewel',i*6.91,8.65,.118,i?1.54:9,i?2.18:1.34)
     })
     for(let x of [-68,-59,-40])pendant(x,10.14,50,1.73,.64,bronze)
     crumbs(-54.5,4.95,54.4,7,2)
     shadow(-53,4.955,54,3.54,1.91)
    }
   })
 }
}

