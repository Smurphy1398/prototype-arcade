import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {main,gallery} from './shops.js'
import {ink as palette} from './brands.js'
import {details} from './details.js'
export function sales(k){
 const {here,zone,box,pole,bulb,face,frame,horizontal,disk,panel,field,rand,shadow}=k
 const {inset,way,joint,pendant,spot,down,crumbs,paper,missing,feet}=details(k)
 // All gallery floors stop at the bay mouths. The pair of long runs in
 // Center Court leave the escalator landings on their host planes.
 for(const y of [G,U]){
   const f=y===U?4.921:.161,b=y===G?4.62:10.175
   for(let [lo,hi,split] of [[-21.75,15,1],[15,36,0],[36.23,67.77,1]]){
    zone('Arcade walk '+y+' / '+lo,57,()=>{
      field(y===G?'terrazzo':'stone',lo,hi,6.01,11.99,f,0xe9e0cb,4.8,-(b-f),9,false,.17)
      joint(lo,hi,6,12,f+.004,true,teal)
      for(let x=lo+2.4;x<hi-.72;x+=4.8)inset(x,f+.007,9,.38)
      field('acoustic',lo,hi,6.05,11.94,b-.012,0xe8ddc9,3.2,0,0,true,.11)
      for(let z of [6.42,11.1])box((lo+hi)/2,b-.08,z,hi-lo,.144,.214,0x88694e,'oak')
      for(let x=lo+1.2,i=0;x<hi;x+=3.2,i++){
        for(let z of [7.2,10.48])spot(x,b-.013,z,.14,i%8!==3)
        if(i%3===0)box(x,b-.024,9,.46,.061,1.29,0xb6b6af,'grate')
      }
      if(y===G){
       // End caps and brass lip on the actual gallery slab.
       box((lo+hi)/2,4.766,5.967,hi-lo,.26,.073,teal)
       box((lo+hi)/2,4.675,5.919,hi-lo,.039,.062,brass,'brushed-alloy')
      }
      if(split)crumbs(hi-5.1,f+.013,10.56,7)
    })
   }
 }
 for(const [key,x,w,y,art] of main){
  const up=y===U,f=up?4.933:.166,ceil=up?10.156:4.324
  const [base,letter,a]=palette(key),steel=['sound','tools','aid'].includes(key)
  const l=x-w/2+.24,r=x+w/2-.24
  const swatches={
   aid:['terrazzo',0xe1ebe1],tools:['concrete',0xb6afa1],daily:['quilt',0xdedac6],
   cotton:['plank',0xf8d6c9],sound:['terrazzo',0x768893],side:['plank',0xa87f71],
   track:['paving',0xa09a83],home:['plank',0xffdfaf]
  }
  zone(key+' • trading floor',39,()=>{
   const [tex,col]=swatches[key]
   field(tex,l,r,12.19,27.77,f,col,tex==='plank'?3.3:4.2,steel?-3.8:0,18,false,.257)
   feet(x,f+.004,13.02,3.22,1.52,base)
   horizontal(key,x,f+.012,13.04,2.6,.398,cream,S,.48)
   // Margins of the front display plinths, without disturbing any stock or glass.
   for(let d of [-1,1]){
    const px=x+d*(w/2-2.1)
    box(px,y+.184,12.507,2.51,.31,.054,base,steel?'brushed-alloy':'slats')
    box(px,y+.364,12.496,2.55,.023,.072,0xeec082,'brushed-alloy')
    box(px,y+.18,13.688,2.51,.32,.04,base,'linen')
    for(let sx of [-.76,0,.76])spot(px+sx,ceil,13.1,.105,true,steel?0xe4fafa:0xffd094)
    shadow(px,f+.008,13.27,4.52,1.77)
   }
   field('acoustic',l,r,12.22,27.74,ceil,steel?0xe0eaec:0xe2d9c5,3.2,0,0,true,.13)
   const rows=up?5:3
   for(let i=0;i<rows;i++){
    let px=x+(i-(rows-1)/2)*(w-4)/Math.max(rows-1,1)
    box(px,ceil-.034,20,.068,.065,15.42,0x69655b,'brushed-alloy')
    for(let j=0;j<3;j++){
     let z=15.62+j*4.27
     if((key==='home'||key==='cotton')&&i%2===0)pendant(px,ceil,z,up?1.37:.76,.36,bronze)
     else down(px,ceil-.062,z,steel?1.58:1.18,.28,(i+j*3+x)%7!==0,steel?0xdcf8ff:0xffdfac)
    }
   }
   // Upper strips are above existing merchandise. Empty lower spaces
   // stay open at the rear personnel door and register.
   for(const d of [-1,1]){
    here(d<0?l:r,0,20,d<0?E:W,()=>{
     const h=ceil-y-2.46
     panel(steel?'brushed-alloy':key==='side'?'slats':'linen',0,ceil-h/2,0,15.44,h,base,2.6,.29,.1)
     box(0,ceil-h+.06,.036,15.43,.072,.08,a,'brushed-alloy')
     box(0,ceil-.05,.042,15.4,.093,.12,ink)
     for(let u of [-5,0,5]){
      if(up&&key==='side'){
       const hue=u===0?0xe8ad5c:0xac4b35
       // Record medallions on the acoustic wall.
       disk(u,8.62,.045,.92,ink,0,'plain',.35)
       for(let i=0;i<5;i++)disk(u,8.62,.049+i*.002,.85-i*.08,i%2?0x2e2937:0x423b48,0,'plain',.26)
       disk(u,8.62,.066,.29,hue,0,'plain',.62)
       disk(u,8.62,.071,.043,ink,0)
      }else if(up||u!==0)frame(art,u,ceil-h*.5,.05,up?1.21:.88,up?1.83:1.31,a,.61)
     }
    })
   }
   here(x,0,27.733,S,()=>{
    // Bridge above the existing shop-specific rear entry, avoiding every opening.
    box(0,ceil-.156,0,w-.48,.27,.134,base)
    for(let d of [-1,1]){
     let len=w*.5-1.99
     panel(steel?'block':key==='daily'?'glazed-brick':'linen',d*(1.75+len/2),ceil-.91,.016,len,1.31,0xd6bf9c)
     if(up)frame(art,d*(w*.29),ceil-1.31,.107,1.38,1.91,a)
     else box(d*(1.75+len/2),ceil-.84,.071,len-.09,.33,.067,base)
    }
   })
   if(up){
    const markerX=key==='side'?x-1.9:x
    way(key,markerX,ceil,20.68,PI,5.1,.75,1.39)
    for(let i of [-1,1])box(x+i*1.285,f+.005,20.43,.042,.009,11.68,a,'brushed-alloy')
   }
   crumbs(x+1.31,f+.017,14.85,4)
   if(key==='tools'||key==='daily'){
    for(let i=0;i<4;i++)shadow(x-4.45+i*2.98,f+.009,18.6,1.94,5.55)
   }
  })
 }
 // Window cards hang from the outside of the transom, independently of the
 // pane. Two metal standoffs and an exposed header remain after a break.
 zone('Window notices • court',28,()=>{
  for(let [key,x,w,y,art] of main.slice(0,4)){
   here(x+w/2-1.41,y,12,S,()=>{
    for(let d of [-1,1])pole(.22*d,2.91,.22,.01,.64,silver)
    frame(art,0,2.18,.222,.608,.862,brass,.73)
   })
  }
 })
 zone('Upper notices',29,()=>{
  for(let [key,x,w,y,art] of main.slice(5)){
   here(x-w/2+4.55,y,12,S,()=>{
    for(let d of [-1,1])pole(.248*d,2.94,.21,.011,.6,bronze)
    frame(art,0,2.18,.22,.681,.97,brass)
   })
  }
 })
 // Specific identity stock. Display pieces are rooted on existing furniture
 // or on the permanent party walls. No aisle islands or cabinet interactions.
 zone('Side B • sleeves',27,()=>{
   function sleeve(x,y,z,j){
     const bg=[0xbd7046,0x44716d,0xd7bc78,0x6a3036,0x33415c,0x1d2429,0xd8cdbe][j%7]
     box(x,y,z,.365,.368,.014,bg,'linen')
     if(j%4===0)face(j%8?'music':'echo',x,y,z+.009,.312,.348,0,0xffffff,.58)
     else{
      disk(x,y,z+.009,.128,j%2?ink:cream,0,'plain',.3)
      disk(x,y,z+.012,.05,j%2?0xdba166:0x884339,0,'plain',.49)
      box(x,y+.149,z+.011,.235,.009,.004,j%3?cream:ink)
     }
   }
   for(const d of [-1,1])here(31+d*12.76,0,20,d>0?W:E,()=>{
     for(let t of [-4.2,1.06]){
      panel('slats',t,6.79,.017,4.05,1.27,0xc9af9d)
      for(let j=0;j<2;j++){
       const y=6.23+j*.52
       box(t,y,.108,4.15,.05,.193,bronze,'brushed-alloy')
       for(let i=0;i<9;i++)if(rand()>.17)sleeve(t+(i-4)*.422,y+.21,.074,i+j*3+(d>0?0:5))
      }
     }
   })
   // Wear, paper dividers and printed covers on the two existing bin rows.
   for(const x of [24.5,37.5]){
    shadow(x,4.943,15.5,3.74,1.54)
    here(x,0,15.5,S,()=>{
     face('slats',0,5.37,.358,2.55,.8,0,0xb3a893,.11)
     for(let j=0;j<4;j++){
       let u=(j-1.5)*.58
       box(u,5.91,.28,.51,.042,.07,0xc89856)
       sleeve(u,5.41,.382,j+3)
     }
    })
   }
 })
 zone('Homestead • fabrics',32,()=>{
   field('carpet',58,63.3,17.14,20.76,4.936,0xae4b37,3)
   shadow(60.6,4.94,19.35,3.1,1.61);shadow(60.6,4.94,18.35,1.96,1.58)
   // Upholstery samples clipped to the east sales wall.
   here(67.735,0,20,W,()=>{
    for(let i=0;i<6;i++){
      let x=-4.5+i*1.65
      box(x,7.22,0,1.42,.085,.14,bronze,'brushed-alloy')
      face('carpet',x,6.62,.087,1.35,1.14,0,[0xb08361,0x8b4d3e,0x445f58,0xbda687,0x534151,0xc98348][i],.25,.32)
    }
   })
 })
 zone('Field • camp wall',29,()=>{
    here(-3.739,0,20,E,()=>{
      panel('slats',0,6.12,.01,14.8,2.31,0xe8d3b3)
      for(let i=0;i<4;i++){
        const x=-5.4+i*3.6
        frame(i%2?'ridge':'flight',x,6.55,.074,1.025,1.45)
        for(let j of [-1,1]){
          box(x+j*.92,6.37,.113,.42,.91,.167,j>0?0xb8522b:0x334e40,'linen')
          box(x+j*.92,6.77,.191,.48,.114,.045,silver,'brushed-alloy')
          box(x+j*.92,6.22,.209,.352,.23,.08,0x5f472b,'linen')
        }
      }
    })
    shadow(9.35,4.942,17.2,2.29,1.64)
    shadow(9.35,4.942,20.2,2.8,1.55)
 })
 zone('Cotton • bolts',25,()=>{
   here(51.7,0,20,W,()=>{
    for(let j=0;j<3;j++){
     box(1.5,.66+j*.53,0,3.21,.055,.246,bronze,'oak')
     for(let i=0;i<8;i++)if(i+j!==4){
       let col=[0x8f4b52,0xc38c58,0xdfd6bd,0x312f3c,0x457573][(i+j)%5]
       pole(.14+i*.38,.895+j*.53,0,.151,.404,col,'linen')
       pole(.14+i*.38,.896+j*.53,0,.157,.074,0xcfb486,'plain')
     }
    }
    paper(3.6,1.65,.012)
   })
 })
 for(const [key,x,z,w,offset,bay,art] of gallery){
  const dir=x>0?1:-1,dl=key==='amp'||key==='field',high=key==='amp'
  const [base,txt,accent]=palette(key),ceil=high?10.152:key==='field'?4.764:dir>0?4.6:3.47
  const x0=dir>0?64.24:-95.74,x1=dir>0?95.74:-64.24,z0=z-w/2+.24,z1=z+w/2-.24
  zone(key+' • showroom',42,()=>{
    const wood=key==='field'||key==='junior',y=.164
    field(wood?'plank':key==='black'?'quilt':'terrazzo',x0,x1,z0,z1,y,wood?0xf7e3bd:key==='black'?0x9b8584:0xced3cd,4.2,wood?0:-3.9,z,false,.248)
    field('acoustic',x0,x1,z0,z1,ceil,key==='black'?0x8c756c:0xe2d4bd,3.2,0,0,true,.08)
    const rx=x+dir*14
    for(let d of [-1,1]){
      let edge=z+d*(w/2-.33)
      // Recessed cornice above shop fittings.
      box(rx,ceil-.15,edge,27.56,.29,.26,base)
      box(rx,ceil-.301,edge,27.45,.026,.133,accent,'brushed-alloy')
      let ridge=z+d*(w*.23)
      for(let i=0;i<7;i++){
        const px=x+dir*(2.4+i*4.2)
        if(key==='junior')pendant(px,ceil,ridge,.61,.25,bronze)
        else if(key==='facet')spot(px,ceil,ridge,.164,i!==4)
        else down(px,ceil,ridge,2.2,.32,i!==3,wood?0xffdaa5:0xe3f4ff)
      }
      if(wood||key==='facet'){
       for(let i=0;i<3;i++){
         const px=x+dir*(7.1+i*7.7)
         here(px,0,z+d*(w/2-.295),d>0?S:N,()=>{
           frame(i===1&&wood?(key==='junior'?'menu':'ridge'):art,0,ceil-1.017,.073,1.06,1.49,accent,.69)
         })
       }
      }
    }
    if(!dl){
     field('carpet',x0+.25,x1-.25,z-.91,z+.91,y+.007,base,2.1,0,0,false,.2)
     for(let d of [-1,1])horizontal('brushed-alloy',dir*80,y+.009,z+d*.817,30.94,.039,accent)
    }else{
      joint(x0,x1,z-2.2,z+2.2,y+.005,true,base)
      way(key,x+dir*14,ceil,z,dir>0?W:E,5.4,.75,high?4.31:.83)
    }
    here(x,G,z,dir>0?W:E,()=>{
      for(let d of [-1,1]){
       const px=d*offset
       // A small printed window hanging leaves the sill and window interaction clear.
       for(let e of [-1,1])pole(px+e*.26,2.96,.24,.011,.6,bronze)
       frame(d<0?art:key==='black'?'echo':key==='field'?'ridge':key==='junior'?'menu':'1986',px,2.17,.251,.768,1.026,accent)
      }
    })
    crumbs(x+dir*4.23,y+.012,z+1.5,6,1.35)
  })
 }
 zone('Amp • stage wall',36,()=>{
   here(80,0,110.38,N,()=>{
     panel('slats',0,6.4,0,30.74,6.96,0xb59974,2.6,.17)
     for(let i=0;i<5;i++){
      const x=-11+i*5.5
      frame(i%2?'music':'echo',x,5.51,.14,2.75,3.83,brass,.62)
      for(let j=0;j<9;j++){
        const h=.38+rand()*2
        box(x-1.52+j*.38,8.62,.14,.215,h,.091,i%2?0xe69b54:0x71aea7,'plain',0,.55)
      }
     }
   })
   for(let x of [69,76,83,90])for(let z of [114.2,125.8])pendant(x,10.14,z,4.72,.5,silver)
 })
}

