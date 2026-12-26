import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function athletics(k,c){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,pendant,crumbs,joint,leaflet,trim,feet,way,paper,inset,missing}=details(k)

 const pine=0x193a31,lime=0xc7e458,steel=0x25414e,rust=0xa64629
 zone('Summit • cedar arcade',55,()=>{
  // Slab finishes stop before the viewing platform and the twin stair bank.
  for(let [l,r] of [[-95.6,-56.4],[-49,-8.85]]){
   field('acoustic',l,r,150.43,159.93,4.586,0xccb896,3.2,0,0,true,.246)
   for(let z of [151.31,155.01,158.66]){
    box((l+r)/2,4.516,z,r-l,.141,.144,0x6a4934,'oak')
    for(let x=l+1.44;x<r;x+=3.33)spot(x,4.442,z,.178,rand()>.13)
   }
  }
  // Main wood walk and two existing tills.
  field('plank',-67.92,-17.14,152.67,159.72,.197,0xdeb38b,3.49,0,0,false,.27)
  joint(-67.92,-17.14,152.69,159.71,.202,true,pine)
  for(let x of [-78,-66,-40,-18]){
    let w=x===-40?7.66:3.26
    feet(x,.206,151.882,w,2.67,pine)
    horizontal('summit',x,.214,151.882,w*.797,w*.123,cream,S,.573)
  }
  for(let x of [-70.2,-36.4]){
    shadow(x,.213,154.7,5.69,2.43)
    way('fairway',x,4.562,154.7,S,3.52,.63,.685)
    crumbs(x+.893,.211,153.488,7)
  }
  for(let [x,w] of [[-83,4.82],[-72,7.88],[-60,5.84],[-29.4,6.52],[-12.14,5.81]]){
    here(x,0,161.663,S,()=>{
     panel('slats',0,2.35,.023,w,4.23,0xb39270,2.6,.225,.256)
     trim(0,.18,.073,w,4.26,pine)
     frame(x<-80?'fairway':x<-65?'fairway':x<-50?'hike':x<-20?'clubs':'fairway',0,3.37,.18,w*.788,.618)
     if(x!==-60)leaflet(0,1.821,.156,1.36,x<-79?'move':x<-50?'flight':x<-20?'ridge':'trailprint')
    })
  }
  here(-40.7,0,161.692,S,()=>{
    panel('oak',0,8.442,.008,14.821,2.131,0x945c38,2.9,.13,.26)
    frame('summit',0,8.492,.157,11.935,1.601,brass,.873)
    for(let i=-6;i<=6;i++)spot(i,7.362,.122,.155)
  })
 })
 zone('Summit • trail and camping',49,()=>{
  for(let [l,r,z,Z] of [[-94,-63.55,162.5,191.15],[-41.14,-9.25,162.5,183.69]]){
   // Do not panel across the central vaulted ceiling.
   for(let x=l+2.5;x<r;x+=5.1){
    box(x,4.518,(z+Z)*.5,.158,.139,Z-z,0x705039,'oak')
    for(let v=z+1.88;v<Z;v+=4.8)down(x,4.449,v,2.238,.236,rand()>.119)
   }
  }
  for(let [x,z,key] of [[-88,178.62,'fairway'],[-76,176.42,'hike'],[-76,186.8,'hike'],[-35,173.63,'clubs']]){
    way(key,x,4.563,z,0,5.491,.72,.741)
  }
  for(let d of [-1,1]){
   const x=d===1?-6.294:-95.617
   here(x,0,173.2,d>0?W:E,()=>{
    panel('slats',0,3.303,0,20.4,2.059,0xab794c,2.5,.23,.194)
    for(let i of [-8,-4,0,4,8])frame(i===0?'1986':i<0?'flight':'ridge',i,3.215,.086,1.118,1.541)
   })
  }
  // Trim on the inner edge of the high retail balconies, out of the ramp.
  for(let x of [-63.16,-41.4]){
   box(x,4.763,177.58,.14,.217,30.43,pine)
   box(x,4.828,177.58,.156,.036,30.42,brass,'brushed-alloy')
  }
  crumbs(-81.44,.194,177.42,12)
 })
 zone('Summit • upper shop and pro aisle',56,()=>{
  for(let [x,z,w,d] of [[-73.2,177.62,2.6,27.07],[-24.7,177.72,2.74,26.94]]){
    field('plank',x-w/2,x+w/2,z-d/2,z+d/2,4.959,0xf0c693,3.36,0,0,false,.25)
    joint(x-w/2,x+w/2,z-d/2,z+d/2,4.962,false,pine)
  }
  for(let x of [-91.52,-85.93,-80.34,-74.75,-69.16,-38.11,-32.02,-25.93,-19.84,-13.75]){
    box(x,10.063,176.91,.263,.216,27.55,0x774631,'oak')
    for(let z of [164.471,169.3,174.129,178.958,183.79,188.619])spot(x,9.951,z,.195,rand()>.218)
  }
  for(let x of [-73.29,-24.7]){
   way(x<-40?'summit':'clubs',x,10.142,174.8,0,5.541,.821,1.56)
   way(x<-40?'hike':'fairway',x,10.142,188.7,0,5.104,.774,1.56)
  }
  here(-6.290,0,172.7,W,()=>{
   panel('oak',0,7.501,0,21.16,4.858,0xcc9e68,2.7,.34,.29)
   frame('valley',0,8.019,.07,10.7,3.432)
   for(let x of [-8,8])frame('clubs',x,8.426,.107,4.45,.767)
  })
 })
 zone('Athletic Club • sprint lane',55,()=>{
   // Rubber sports zones stay in their original divisions.
   for(let d of [-1,1]){
    const x=48+d*3.824
    for(let i=0;i<3;i++)horizontal('plain',x-d*.135*i,.178,167.15,.058,32.964,i===1?lime:steel)
    for(let i=0;i<20;i++)horizontal('plain',x-d*.649,.182,151.6+i*1.54,i%5?.369:.637,.049,steel)
    for(let i=1;i<=6;i++)horizontal('bay'+i,x-d*1.282,.182,151+i*4.536,.507,.677,cream,S,.5)
   }
   feet(48,.184,152.08,6.617,2.53,steel)
   horizontal('club',48,.189,152.08,5.488,.787,cream,S,.757)
   way('checkin',40.1,4.52,153.716,S,4.816,.64,.702)
   way('menu',55.5,4.52,153.716,S,1.005,1.357,.388)
   here(48,0,183.703,S,()=>{
    panel('slats',0,2.27,0,11.66,4.183,steel,2.75,.38,.25)
    frame('club',0,2.379,.161,8.898,1.372,silver,.882)
    for(let y of [.647,3.937])box(0,y,.189,11.83,.051,.07,lime,'plain',0,.744)
   })
   crumbs(41.261,.185,153.063,8)
   // Reuse the lane atlas for the front and rear of both counters.
   for(const x of [40.1,55.5]){
    shadow(x,.18,153.9,5.1,1.73)
    for(const side of [-1,1])here(x,G,153.9+side*.6,side>0?N:S,()=>{
     box(0,.59,.028,4.184,.794,.038,steel,'slats',0,.17)
     box(0,.225,.054,4.16,.035,.015,lime,'plain',0,.34)
     for(let i=-2;i<=2;i++)box(i*.943,.61,.054,.026,.732,.025,silver,'brushed-alloy')
     face(x===40.1?'checkin':'club',.471,.619,.068,.844,.153,N,cream,.81)
    })
   }
   // The original blue cart box is the canvas body, with the lid at GF+.70.
   here(53.94,G,164.5,N,()=>{
    shadow(0,.062,0,1.05,.92)
    for(const s of [-1,1]){
     for(const t of [-1,1]){
      pole(s*.337,.408,t*.296,.021,.617,silver)
      pole(s*.34,.126,t*.214,.068,.056,ink,'plain',E)
     }
     box(0,.666,s*.301,.719,.035,.028,silver,'brushed-alloy')
     box(0,.174,s*.301,.719,.053,.029,steel)
     box(s*.34,.667,0,.032,.039,.593,silver,'brushed-alloy')
     face('club',0,.428,s*.302,.512,.09,s>0?N:S,cream,.7)
     for(let i=0;i<(s<0?3:2);i++){
      const u=.157*s+.007*i,v=.727+.054*i
      box(u,v,-.018,.272,.054,.411,i===1?0x86a3a8:0xe7dcc3,'plain',.021*s,.23)
      box(u,v,.192,.271,.013,.017,steel,'plain',0,.23)
     }
    }
   })
 })
 for(let [lo,hi] of [[10.38,41.55],[53.68,95.64]]){
  zone('Athletic Club • '+lo,41,()=>{
   here((lo+hi)/2,0,150.376,N,()=>{
    box(0,3.972,0,hi-lo,.813,.084,steel,'brushed-alloy')
    box(0,3.541,.022,hi-lo,.044,.067,lime,'plain',0,.82)
   })
   for(let x=lo+2;x<hi;x+=6.34){
    if(x>=70&&x<=82)continue
    box(x,4.478,167.11,.113,.112,32.8,0xa68765,'brushed-alloy')
   }
   const at=lo>50?95.652:6.377
   here(at,0,lo>50?167:157,lo>50?W:E,()=>{
    let w=lo>50?32:12
    panel('block',0,2.194,0,w,3.968,0x7b8c8c,3,.22,.22)
    trim(0,.164,.123,w,4.27,steel,lime)
    for(let x=-w/2+3,i=0;x<w/2;x+=5.434,i++){
      frame(i%2?'flight':'move',x,2.505,.147,1.926,2.632,steel,.669)
      for(let j=0;j<4;j++)box(x+1.367+j*.497,2.315,.159,.197,3.43,.063,j%2?lime:steel,'plain',0,.31,-.161)
    }
   })
   if(lo>50)for(const start of [54,82]){
    for(const y of [.31,.73]){
     box(start+5.25,G+y,183.119,10.5,.047,.026,silver,'brushed-alloy',0,.29)
     for(let j=0;j<14;j++)box(start+.375+j*.75,G+y,183.1,.17,.042,.016,j%3===0?lime:cream,'plain',0,.39)
    }
    for(let j=0;j<=7;j++)box(start+j*1.5,G+.366,183.154,.054,.717,.099,steel,'brushed-alloy',0,.16)
   }
   if(lo>50)here(74.6,0,183.662,S,()=>{
     box(0,3.272,.037,40.82,1.75,.066,steel,'slats')
     for(let i=-3;i<=3;i++){
      if(i%3===0)frame('club',i*5.677,3.223,.136,4.959,.769,silver)
      else frame('move',i*5.677,3.223,.136,.918,1.294,lime)
     }
   })
  })
 }
}

