import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function passage(k,c){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,pendant,crumbs,joint,leaflet,trim,feet,way,paper,inset,missing}=details(k)

 for(let y of [G,U]){
   const up=y===U,f=up?4.925:.153,ceil=up?10.16:4.602
   zone('North Passage • '+(up?'bridge':'court'),56,()=>{
    const a=up?-17.99:-21.73,b=up?-12.01:-8.25
    for(let [l,r,z,w] of [[-21.74,-8.24,12.16,27.98],[a,b,27.98,67.97]]){
     field('terrazzo',l,r,z,w,f,0xcdc7b8,4.81,ceil-f,-15,false,.214)
     joint(-17.92,-12.08,z,w,f+.004,false,teal)
     for(let i=z+2.4;i<w;i+=4.8)inset(-15,f+.009,i,.452)
     field('acoustic',up?-21.73:l,up?-8.26:r,z,w,ceil,0xe4ded0,3.2,0,0,true,.173)
     for(let d of [-1,1]){
       const x=-15+1.98*d
       box(x,ceil-.035,(z+w)/2,.157,.075,w-z,teal)
       for(let p=z+1.6;p<w;p+=3.17)spot(x,ceil-.081,p,.168,rand()>.15)
     }
    }
    for(let d of [-1,1])here(-15+d*6.714,0,20,d>0?W:E,()=>{
      panel('concrete',0,y+2.24,.01,15.61,4.35,0xe2d5bc,3.3,.34,.24)
      trim(0,y+.029,.036,15.62,4.39)
      for(let i=-3;i<=3;i++){
       let x=i*2.15
       if(i%2===0)box(x,y+2.18,.046,.064,4,.041,brass)
       else if(i===1)missing(x,y+2.09,.073,1.32,1.815)
       else leaflet(x,y+2.09,.061,1.25,up?i>0?'dress':i<-1?'dir2':'booksale':d>0?i>0?'reel':i===-3?'dir':'film':i===-1?'evac':'1986')
      }
    })
    if(up){
     for(let d of [-1,1]){
       // Painted metal trim along the slab. It ends before the Back Hall opening.
       const z=d<0?28.03:34.25
       box(-15+d*3.019,4.751,(z+67.88)*.5,.063,.218,67.88-z,teal)
       box(-15+d*3.054,4.842,(z+67.88)*.5,.045,.043,67.88-z,brass)
       here(-15+d*6.704,0,54,d>0?W:E,()=>{
        panel('slats',0,9.058,0,23.51,1.684,0x9d866f,3,.18,.215)
        for(let u of [-9,-3,3,9]){
          if(u===-3)frame(d<0?'wings':'park',u,9.18,.056,4.959,.738)
          else frame(d<0?u===3?'dress':'jewel':u===3?'reel':'1986',u,9.1,.059,.927,1.291)
        }
       })
     }
     way('hallway',-15,ceil,27.6,N,5.44,.84,1.1)
     way('park',-15,ceil,62.7,S,5.58,.836,1.1)
    }else{
     here(-15,0,11.728,S,()=>frame('hallway',0,3.757,.11,7.42,1.085))
     here(-15,0,66.272,N,()=>frame('park',0,3.71,.09,7.21,.947))
     way('cinema',-15,4.594,46.23,0,5.53,.81,.634)
     for(let d of [-1,1])box(-17.99,1.674,38+d*2.134,.117,3.091,.075,bronze,'brushed-alloy')
     for(let [x,z] of [[-17.6,16.74],[-13.9,30.8],[-15.46,59.3]])crumbs(x,f+.019,z,7,2)
    }
   })
 }
 zone('Pawn & Trade • glass top',26,()=>{
   field('plank',-27.74,-22.36,39.24,60.78,4.938,0xc3976f,3.44,0,0,false,.18)
   field('acoustic',-27.74,-22.36,39.24,60.78,10.16,0xd6b691,3,0,0,true,.18)
   for(let z of [41.83,45.7,49.57,53.44,57.31])pendant(-25.1,10.16,z,1.8,.37,bronze)
   here(-26,0,45.255,S,()=>{
     panel('slats',0,5.41,.01,3.33,.92,0xb49065,1.67,.2,.29)
     box(0,5.832,.041,3.391,.039,.076,brass)
     box(0,5.079,.041,3.391,.048,.069,bronze)
     paper(.79,5.517,.038)
   })
   here(-27.73,0,46,E,()=>{
    panel('grate',0,6.99,0,13.11,2.3,0x8b7567,2,.19,.3)
    for(let [i,id] of ['jewel','music','apron','echo','jewel'].entries())frame(id,(i-2)*2.528,7.18,.114,1.128,1.65)
   })
   for(let d of [-1,1])box(-25.1+d*1.34,6.551,38.867,.11,3.308,.11,brass)
   feet(-25.1,4.944,40.1,2.33,1.594,0x622d23)
 })
}

