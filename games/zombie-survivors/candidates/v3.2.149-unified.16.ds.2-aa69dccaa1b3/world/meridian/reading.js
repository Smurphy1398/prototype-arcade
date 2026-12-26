import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function reading(k,c){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,pendant,crumbs,joint,leaflet,trim,feet,way,paper,inset,missing}=details(k)

 const walnut=0x613724, green=0x214943
 zone('Reading Room • coffered entry',46,()=>{
   here(-50,U,-12.08,N,()=>{
     // Brass framed sign obscures the old floating print across the opening.
     box(0,2.79,.11,8.39,1.23,.24,walnut,'oak')
     frame('reading',0,2.79,.247,8.27,1.11,brass,.85)
     for(const d of [-1,1]){
       for(const u of [4.42,11.97,18.94,25.61]){
         box(d*u,2.06,.03,.52,4.12,.29,walnut,'slats')
         for(let v of [.26,3.88])box(d*u,v,.047,.71,.21,.32,brass,'brushed-alloy')
       }
       box(d*16,3.72,0,22.86,.8,.22,walnut,'oak')
       for(let y of [3.32,3.92])box(d*16,y,.133,22.96,.052,.073,brass,'brushed-alloy')
       for(let u of [8.6,15.5,22.4]){
         box(d*u,.435,.045,6.39,.85,.126,green,'slats')
         box(d*u,.875,.111,5.2,.08,.184,brass,'brushed-alloy')
         for(let i of [-1,1])box(d*u+i*2.23,2.07,.083,.155,2.37,.164,walnut,'oak')
       }
       leaflet(d*5.51,1.94,.139,1.11,d===1?'booksale':'1986')
     }
   })
   feet(-50,4.954,-13.47,8.35,2.23,green)
   horizontal('reading',-50,4.961,-13.45,5.31,.71,cream,N,.31)
   way('checkout',-54,9.04,-16.4,0,3.65,.54,1.31)
   crumbs(-51.91,4.965,-14.92,6)
 })
 zone('Reading Room • green glass',46,()=>{
  field('carpet',-77.47,-22.52,-29.46,-12.35,4.948,0xaf8759,3.32,0,0,false,.21)
  field('plank',-77.38,-22.63,-20.23,-17.59,4.952,0xecbb82,3.24,0,0,false,.16)
  joint(-77.38,-22.63,-20.5,-17.35,4.957,true,green)
  field('acoustic',-77.44,-22.52,-29.5,-12.35,9.041,0xf5ead6,3.7,0,0,true,.1)
  for(let x=-77.26;x<=-22.5;x+=4.56){
    box(x,8.959,-20.96,.18,.192,17.25,walnut,'oak')
    for(let z of [-15,-19,-26.13])spot(x,8.863,z,.16,z!==-19||x<-41)
  }
  for(let z of [-12.55,-17.5,-23.5,-29.2])box(-50,8.95,z,54.96,.172,.204,walnut,'oak')
  for(let x of [-71.8,-53.5,-27.7]){
    shadow(x,4.964,-21.73,5.17,4.1)
    for(let d of [-1,1]){
      let px=x+d*.74
      pole(px,5.714,-21.7,.117,.037,bronze)
      pole(px,5.866,-21.7,.019,.318,brass)
      pole(px,6.075,-21.7,.105,.381,0x1c6650,'plain',E)
      bulb(px,6.01,-21.7,.187,.046,.087,0xfcd291)
      for(let v of [-1,1])pole(px+v*.196,6.075,-21.7,.099,.022,brass,'plain',E)
    }
    horizontal('booksale',x+1.35,5.702,-21.74,.264,.382,cream,.21)
  }
  for(let x of [-65,-59,-41,-35]){
    shadow(x,4.964,-24.42,4.68,1.99)
    box(x,6.654,-24.42,3.55,.094,.926,walnut,'oak')
    for(let d of [-1,1])here(x,0,-24.42+d*.445,d<0?S:N,()=>{
      for(let i of [-1,1]){
       panel('books',i*.88,5.79,.019,1.591,1.547,cream,1.59,.12,.19)
       box(i*.88,5.07,.027,1.69,.051,.037,bronze)
      }
    })
  }
  for(const x of [-74.5,-71.6,-68.7,-63,-59,-41,-37,-33.4,-29.6,-26.5]){
    panel('books',x,5.8,-28.56,1.64,1.55,cream,1.64,.16,.23)
    box(x,6.656,-28.8,1.78,.074,.493,walnut,'oak')
  }
  for(let d of [-1,1])here(-50+d*27.42,0,-21,d>0?W:E,()=>{
     trim(0,U,.07,16.97,4.11,walnut)
     panel('oak',0,5.59,.019,16.96,1.3,walnut)
     box(0,6.264,.047,16.92,.08,.116,brass)
     if(d<0)for(let i=-2;i<=2;i++)frame(['1986','flight','booksale','ridge','1986'][i+2],i*3.4,7.51,.142,1.44,2)
  })
  for(let x of [-70.5,-54,-36])shadow(x,4.956,-16.4,3.04,1.85)
 })
}

