import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function showcases(k,c){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,pendant,crumbs,joint,leaflet,trim,feet,way,paper,inset,missing}=details(k)

 // Retain the three named R1 cases. Convert the blank illuminated faces
 // into shallow paper, eyewear and homeware displays within the rail line.
 zone('West • display cases',50,()=>{
  for(let z of [86,108,122])here(-63.243,6.68,z,E,()=>{
    const blue=z===108,base=blue?0x193042:z===122?0x623b2b:0x213b36
    box(0,0,0,4.67,2.606,.094,base,'slats')
    for(let d of [-1,1]){
      box(2.316*d,0,.08,.104,2.61,.211,brass,'brushed-alloy')
      box(0,1.25*d,.079,4.67,.089,.212,bronze,'brushed-alloy')
      box(0,1.16*d,.097,4.46,.097,.149,0xffd67a,'plain',0,d>0?.863:.427)
    }
    if(z===86){
      frame('valley',0,.41,.098,3.985,1.18,brass,.8)
      for(let j=-3;j<=3;j++)frame(['1986','swim','booksale','reel','jewel','flight','film'][j+3],.572*j,-.627,.114,.403,.603,bronze,.72)
    }else if(blue){
      for(let i=-1;i<=1;i++){
       box(0,i*.666-.252,.128,4.393,.051,.247,bronze,'brushed-alloy')
       for(let j=-2;j<=2;j++){
        const x=j*.834,y=i*.666,c=(i+j)%2?0xf4c781:0xb5e1dc
        box(x,y-.157,.156,.038,.16,.043,silver)
        box(x,y,.13,.173,.023,.095,c)
        for(let d of [-1,1]){
         disk(x+.185*d,y,.164,.161,c,0,'plain',.762)
         disk(x+.185*d,y,.168,.135,0x31455c,0,'plain',.547)
         face('plain',x+.185*d-.043,y+.061,.175,.103,.017,0,0xc2efed,.83,0,.57)
        }
       }
      }
    }else{
      panel('linen',0,.023,.059,4.464,2.18,0xb6895a,2.4,.32,.25)
      frame('living',0,0,.122,1.3,1.82)
      for(let d of [-1,1]){
        for(let j=0;j<3;j++){
          let x=d*(1.067+j*.439),h=.617+(j===1?.628:0)
          box(x,-.93,.128,.372,.205,.24,bronze,'oak')
          pole(x,-.822+h/2,.13,.12,h,j%2?0x953833:0xf0d6a1,'linen')
          bulb(x,-.794+h,.13,.046,.074,.046,0xffcc78)
        }
      }
    }
    // Narrow label recess above the glazed box. Leave the original lettering intact.
    box(0,1.734,-.301,4.375,.759,.065,ink)
    for(let d of [-1,1])box(0,1.734+.34*d,-.245,4.43,.049,.062,brass)
  })
 })
}

