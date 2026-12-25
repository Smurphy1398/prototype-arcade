import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function cinema(k,c){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,pendant,crumbs,joint,leaflet,trim,feet,way,paper,inset,missing}=details(k)

 const red=0x6d1c29,amber=0xffc66d
 function border(x,y,z,w,n){
   box(x,y,z,w,.124,.095,bronze,'brushed-alloy')
   for(let j=0;j<n;j++)disk(x+((j+.5)/n-.5)*w,y,z+.052,.04,(j===4||j===18)?0x975023:0xffde87,0,'plain',.98)
 }
 zone('Marquee • poster cases',45,()=>{
  here(-40,G,42,S,()=>{
   for(let d of [-1,1]){
    panel('slats',d*5.6,2.08,.239,7.92,4.14,red,2,.21,.26)
    trim(d*5.6,0,.27,7.86,4.15,bronze)
    box(1.73*d,1.62,.29,.19,3.24,.2,brass,'brushed-alloy')
    box(1.73*d,1.64,.403,.045,2.78,.014,amber,'plain',0,.79)
    for(let t of [2.07,4.21,6.35,8.49])box(d*t,1.74,.277,.059,3.23,.129,brass)
    for(let i=0;i<3;i++)leaflet((3.13+i*2.14)*d,1.77,.35,1.4,['reel','film','flight'][d>0?i:2-i])
   }
   box(0,3.719,.48,10.07,1.04,.941,red,'slats')
   frame('cinema',0,3.71,.978,7.1,.817,brass,.88)
   for(let y of [3.235,4.189])border(0,y,.98,10.19,42)
   for(let d of [-1,1])for(let i=0;i<3;i++)box(d*4.29,3.47+i*.24,1.012,1.22,.036,.02,amber,'plain',0,.83)
   for(let x of [-3.68,-2.15,0,2.15,3.68])spot(x,3.19,.58,.118)
   feet(0,.077,.76,3.07,1.46,red)
  })
  field('carpet',-42.72,-30.26,42.25,65.7,.196,0xb54353,3,0,0,false,.31)
  field('carpet',-30.26,-22.29,50.29,65.67,.196,0x893147,2.6,0,0,false,.29)
  for(let d of [-1,1]){
    horizontal('brushed-alloy',-40+d*1.33,.199,49.6,.049,14.57,brass)
    horizontal('brushed-alloy',-31.41,.2,57.88+d*1.291,18.15,.042,brass)
  }
  crumbs(-41.55,.202,44.23,9)
  crumbs(-33.35,.201,63.8,7)
  field('acoustic',-49.76,-22.23,42.22,65.72,4.322,0x7b5850,2.6,0,0,true,.14)
  // Recessed stepped coves. Accent bulbs are flat glass faces in this batch.
  for(let x of [-42.18,-37.61,-31.17,-23.15]){
   box(x,4.213,54,.29,.22,23.15,red,'oak')
   box(x,4.089,54,.15,.045,23.13,amber,'plain',0,.49)
   for(let z=44;z<66;z+=2.7)spot(x,4.069,z,.172,x<-24||z>51)
  }
  for(let z of [46,51,55.8,60.3])pendant(-35.22,4.32,z,.88,.451,brass)
  here(-42.78,G,57,E,()=>{
    box(0,3.63,.07,9.97,.87,.142,red,'slats')
    for(let d of [-1,1]){
      panel('slats',d*2.24,1.526,.026,1.08,3.02,0xba6641,2,.27,.364)
      box(d*2.24,1.86,.109,.061,2.16,.088,amber,'plain',0,.78)
    }
    frame('cin',0,3.583,.163,5.22,.739)
    border(0,3.095,.223,9.83,48)
    for(let d of [-1,1]){
     let px=d*3.45
     face('slats',px,.466,.703,1.33,.83,0,0xa46441,.24)
     box(px,1.02,.341,1.49,.106,.728,bronze,'oak')
     paper(px,.531,.72,.27)
    }
  })
  here(-33.6,0,64.18,S,()=>{
   panel('slats',0,.632,0,6.59,.972,red,1.44,.14,.24)
   for(let d of [-1,1])box(3.21*d,.643,.029,.067,.94,.063,brass)
   box(0,1.124,.007,6.65,.094,.12,brass)
   frame('snack',0,3.55,0,6.44,.861)
   for(let d of [-1,1])pole(2.84*d,4.139,0,.03,.371,brass)
   border(0,3.048,.07,6.64,30)
  })
 })

 zone('Marquee • screen walk',38,()=>{
   for(let [x,z] of [[-22.23,58],[-8.24,54]])here(x,G,z,W,()=>{
     frame('feature',0,3.64,.116,6.02,.823,brass,.9)
     for(let d of [-1,1]){
      box(1.77*d,1.56,0,.164,3.14,.23,bronze)
      box(1.77*d,1.56,.125,.047,2.93,.032,amber,'plain',0,.91)
      leaflet(d*3.14,1.72,.086,1.55,d<0?'reel':'film')
     }
   })
   here(-21.704,0,58,E,()=>{
    frame('cinema',0,3.84,.074,6.8,.914,brass,.91)
    for(let d of [-1,1]){
      box(1.78*d,1.74,0,.223,3.28,.132,bronze)
      box(1.78*d,1.74,.081,.046,3.06,.071,amber,'plain',0,.91)
      leaflet(3.375*d,1.905,.138,1.77,d>0?'reel':'film')
    }
   })
   here(-30.23,G,46,W,()=>frame('amber',0,3.61,.067,5.75,.786))
   // Auditorium fabric and low lights are clear of the seating tiers.
   field('acoustic',-7.7,9.7,42.24,65.76,4.431,0x342c38,2.92,0,0,true,.12)
   for(let d of [-1,1]){
     here(1,0,54+d*11.72,d<0?N:S,()=>{
       panel('slats',0,2.84,0,17.36,2.87,red,2.7,.42,.29)
       for(let j=0;j<7;j++){
        let x=-7.58+j*2.53
        box(x,2.91,.03,.13,2.93,.17,bronze,'brushed-alloy')
        box(x,2.82,.15,.294,.682,.174,red)
        box(x,2.829,.256,.186,.466,.084,amber,'linen',0,.76)
       }
     })
     box(1,4.4,54+d*4.3,17.33,.091,.041,0xa5593c,'plain',0,.37)
   }
 })
 zone('Amber Room • lounge',29,()=>{
   field('acoustic',10.31,24.73,36.27,47.75,4.418,0xc99764,3.3,0,0,true,.11)
   field('carpet',10.32,24.7,36.25,47.68,.179,0xbc5946,3.15,0,0,false,.23)
   for(let x=11;x<25;x+=2.6){
     box(x,4.335,42,.131,.146,11.44,bronze,'oak')
     for(let z of [37.3,46.64])spot(x,4.25,z,.163)
   }
   here(13.92,0,47.7,S,()=>{
     panel('slats',0,3.16,0,7.19,2.37,0xb56a42,2.8,.24,.26)
     frame('amber',0,3.42,.086,5.8,.87)
   })
   here(10.24,0,42,E,()=>{
    for(let i of [-1,0,1])leaflet(i*3.31,2.13,.07,1.36,i===0?'film':'reel')
   })
   crumbs(21.2,.182,37.97)
 })
}

