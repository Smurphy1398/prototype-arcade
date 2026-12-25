import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function galleries(k,c){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,pendant,crumbs,joint,leaflet,trim,feet,way,paper,inset,missing}=details(k)

 // West Gallery tells the opening-year story. Its long blank plaster
 // is the backing, clear of the two high bays at the north end.
 zone('West Gallery • opening year',53,()=>{
  here(-63.731,U,96,E,()=>{
    panel('slats',0,2.554,0,35.4,5.066,0x956844,3,.27,.25)
    for(let y of [.23,.56,4.72,4.91]){
     box(0,y,.092,35.54,.101,.141,bronze,'brushed-alloy')
     box(0,y+.046,.172,35.5,.019,.019,brass,'brushed-alloy',0,.31)
    }
    for(let [x,w] of [[-11.38,10.44],[0,10.44],[11.38,10.44]]){
      panel('linen',x,2.63,.056,w,3.977,x===0?0x1f3f3d:0x432f2b,3,.27,.36)
      if(x!==0){
       frame('valley',x,2.66,.16,9.88,3.116,brass,.72)
       for(let j=-4;j<=4;j++)box(x+j*1.099,2.66,.218,.011,3.118,.021,0x574232)
      }else{
       frame('jubilee',x,2.59,.144,9.61,1.883,bronze,.83)
       for(let d of [-1,1])for(let j=-5;j<=5;j++)
        box(j*.799,2.563+d*1.499,.154,.24,.24,.046,j===0?brass:bronze,'brushed-alloy',0,.27,PI/4)
      }
      for(let d of [-1,1]){
       box(x+d*5.41,2.681,.144,.168,3.876,.173,teal)
       box(x+d*5.41,2.638,.247,.058,3.577,.074,brass,'brushed-alloy')
      }
      for(let j of [-1,0,1]){
       box(x+j*3.226,4.547,.339,2.802,.117,.58,bronze,'brushed-alloy')
       box(x+j*3.226,4.466,.492,2.71,.044,.228,0xffd992,'plain',0,.87)
      }
    }
  })
  here(-63.722,U,121.691,E,()=>{
    panel('slats',0,2.55,0,15.766,5.07,0x986742,3.21,.24,.28)
    for(let y of [.26,4.83])box(0,y,.037,15.723,.107,.147,brass,'brushed-alloy')
    for(let d of [-1,1])leaflet(d*5.313,2.501,.097,1.867,d<0?'living':'1986')
  })
  for(let x of [-61,-47]){
    field('stone',x-2.993,x+2.993,78.24,129.74,4.934,0xe6dac2,4.5,5.15,x,false,.198)
    joint(x-2.994,x+2.994,78.24,129.74,4.939,false,teal)
    field('acoustic',x-2.99,x+2.99,78.24,129.73,10.153,0xd8ccb4,3.2,0,0,true,.171)
    for(let i=0;i<16;i++){
     let z=79.88+3.2*i
     for(let d of [-1,1])spot(x+d*1.707,10.151,z,.163,i%9!==2)
     if(i%2===0)inset(x,4.945,z,.47)
     if(i%3===0)box(x,10.115,z,1.6,.083,.566,0xb4ae96,'grate')
    }
  }
  for(let [z0,z1] of [[78.25,85.98],[126.02,129.71]]){
   field('stone',-58,-50,z0,z1,4.932,0xe6dac2,4.5,0,0,false,.195)
  }
  for(let x of [-58,-50]){
   box(x,4.735,106,.132,.235,39.92,teal)
   box(x,4.848,106,.172,.04,39.95,brass,'brushed-alloy')
  }
  way('westgal',-61,10.133,116.66,N,4.34,.676,1.261)
  crumbs(-61.18,4.956,107.56,10,2.28)
 })
 for(let d of [-1,1]){
   const name=d<0?'westgal':'eastgal',x=d*54
   zone('Arcade • '+name,57,()=>{
     for(const u of [-6.96,6.96]){
       let c=x+u
       field('terrazzo',c-2.97,c+2.97,78.11,129.88,.173,0xe2d7ba,4.6,4.46,c,false,.22)
       joint(c-2.966,c+2.966,78.11,129.88,.18,false,teal)
       field('acoustic',c-2.98,c+2.98,78.11,129.88,4.598,0xc9bda4,3.24,0,0,true,.193)
       for(let i=0;i<16;i++){
         let z=79.81+3.205*i
         for(let sign of [-1,1])spot(c+sign*1.619,4.592,z,.153,(i+sign)%9!==1)
         if(i%3===0)inset(c,.182,z,.683)
       }
       // No low signs above the moving stair or either landing.
       if(d*u>0)way(name,c,4.59,106.04,N,4.54,.659,.69)
     }
     for(let [l,r] of [[78.11,85.77],[97.26,129.86]]){
       field('stone',x-3.995,x+3.995,l,r,.165,0xe2d7ba,4.6,9.81,x,false,.199)
     }
     for(let z of [101,108,116,124]){
       for(let i of [-2,-1,0,1,2])inset(x+i*1.315,.173,z,.637)
     }
     way(name,x,4.581,81.65,0,5.88,.871,.582)
     crumbs(x+d*6.29,.191,97.5,9);crumbs(x+1.09,.182,114.12,6)
   })
 }

 // Palm to Wing Gallery and the east service walk. No planes over the
 // west stair flight, the waiting area over the lift, or open crossovers.
 for(const up of [false,true]){
  let f=up?4.946:.169,b=up?10.074:4.596
  zone('Wing Gallery • '+(up?'stock level':'shops'),51,()=>{
   for(let [l,r,z,Z] of [[-90.19,-78.32,-5.8,67.79],[-95.73,-90.19,-5.8,6],[-95.73,-90.19,47,51.74],[-95.73,-90.19,61.28,67.72]]){
    field('terrazzo',l,r,z,Z,f,0xe2d2b5,4.8,b-f,-84.63,false,.2)
   }
   for(let [z,Z] of [[-5.79,51.64],[61.59,67.72]]){
     field('acoustic',-95.8,-78.32,z,Z,b,0xdcd0bc,3.2,0,0,true,.183)
     for(let x of [-88.71,-80.25]){
      box(x,b-.066,(z+Z)*.5,.184,.131,Z-z,teal)
      for(let v=z+1.44;v<Z;v+=3.2)spot(x,b-.134,v,.155,rand()>.18)
     }
   }
   joint(-87.58,-81.51,-5.74,67.71,f+.004,false,0x632c28)
   for(let z=-3;z<67;z+=5.24)inset(-84.578,f+.007,z,.642,0x632c28)
   for(let z of [0,26.53]){
    way(z===0?'wings':z>40?'westgal':up?'forever':'fairway',-84.54,b-.026,z,0,5.038,.722,up?1.2:.68)
   }
   if(up){
    // Clerestories on the exterior wall, each framed only at the pier.
    for(let z of [6.61,14,22,30,38,46,54,62]){
     box(-95.676,7.412,z,.146,4.94,.193,bronze)
     box(-95.59,7.516,z,.059,4.623,.062,brass)
    }
   }else{
    for(let x of [-89,-80])crumbs(x,f+.012,36,7)
   }
  })
  zone('Walk • east '+f,49,()=>{
    let start=up?5.28:16.29
    field(up?'stone':'concrete',88.27,95.74,start,67.71,f,up?0xb8c2be:0xb4b9b7,4.27,up?5:0,92,false,.23)
    joint(88.32,95.66,start,67.69,f+.008,false,up?teal:0xd4964e)
    for(let z of [18.9,39,61.7])way(up?'spine':z>40?'eastgal':'lift',92,b-.031,z,0,4.35,.628,up?1.19:.65)
    for(let z=start+.73;z<66;z+=4.76){
     down(92,b-.017,z,2.43,.28,rand()>.2,up?0xffe6ba:0xe0f9ff)
     if(up)inset(92,f+.017,z,.395)
    }
    for(let [x,z] of [[92,33.7],[93.6,63.2]])crumbs(x,f+.016,z,7,1.7)
  })
 }
 // Inlaid paths across the south concourse. Panel groups stop at x=-22,
 // -8 and 88, leaving the entrances and upper view through the windows.
 for(let a of [-96,-32,32]){
  let b=a+64
  zone('Cross court • '+a,61,()=>{
   for(const y of [G,U]){
    let f=y===G?.157:4.936
    field('terrazzo',a,b,68.207,77.75,f,0xdacdb6,4.8,y===G?-4.5:-8.4,73,false,.206)
    joint(a,b,68.233,77.708,f+.004,true,teal)
    for(let x=a+2;x<b;x+=4)inset(x,f+.009,73,.544)
    const sign=a===-96?'westgal':a===32?'eastgal':'park'
    for(let x of [a+14,a+50])if(y===G||Math.abs(x)>42)
     way(sign,x,y===G?4.59:10.146,73,E,5.41,.776,y===G?.682:1.37)
   }
   for(let x=a+3;x<b;x+=6.4){
     for(let z of [69.61,76.42]){
      spot(x,4.599,z,.177)
      if(Math.abs(x)>41)spot(x,10.148,z,.18)
     }
   }
   field('acoustic',a,b,68.25,77.76,4.602,0xdbd2bf,3.2,0,0,true,.154)
   for(let x=a+5;x<b;x+=9.07){
    if(x<-77.5||x>83.8||x>-26.5&&x<-3.45)continue
    here(x,0,68.27,N,()=>{
      for(let f of [.17,4.937]){
       panel('concrete',0,f+2.18,0,8.97,4.21,0xe1d1b7,3.1,.27,.187)
       trim(0,f,.041,8.98,4.34)
       for(let d of [-1,1])box(d*4.467,f+2.219,.067,.13,4.212,.136,bronze)
       let idx=Math.floor(Math.abs(x)*.203)
       if(f>4&&idx%3===0)frame('valley',0,7.17,.121,7.74,2.479)
       else if(idx%4===3)missing(0,f+2.03,.014,1.72,2.31)
       else leaflet(0,f+2.071,.074,1.638,['dir','1986','espresso','reel','swim','move','booksale','trailprint','dress','dir2'][idx%10])
      }
    })
   }
  })
 }
}

