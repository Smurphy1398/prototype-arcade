import {G,U,E,W,S,N,PI,brass,bronze,silver,teal,ink,cream} from './kit.js'
import {details} from './details.js'
export function north(k,c){
 const {zone,here,box,pole,disk,bulb,face,frame,field,horizontal,ring,panel,shadow,rand}=k
 const {fronds,spot,down,pendant,crumbs,joint,leaflet,trim,feet,way,paper,inset,missing}=details(k)

 // The bridges are continuous only at the very ends and two crossings.
 // Both the oculus and the paired stairs retain their full opening.
 for(let a of [-96,-32,32]){
  const b=a+64
  zone('North foyer • '+a,61,()=>{
   field('stone',a,b,130.17,149.74,.159,0xe3d3b6,4.46,-9,138,false,.219)
   for(let z of [132,146]){
     joint(a,b,z-1.8,z+1.8,.166,true,teal)
     for(let x=a+2;x<b;x+=4)inset(x,.174,z,.652)
   }
   for(let [z,Z] of [[130.25,133.986],[142.017,149.75]]){
    field('stone',a,b,z,Z,4.941,0xe3d3b6,4.47,-5.16,(z+Z)/2,false,.199)
    field('acoustic',a,b,z,Z,4.597,0xe7dacc,3.2,0,0,true,.175)
    field('acoustic',a,b,z,Z,10.157,0xe7dacc,3.22,0,0,true,.175)
    for(let x=a+1.6;x<b;x+=3.2){
     for(let v=z+1.698;v<Z;v+=3.35){
      spot(x,4.591,v,.151,rand()>.146)
      spot(x,10.14,v,.166,rand()>.161)
     }
    }
    joint(a,b,z,Z,4.945,true,teal)
    const edge=z>140?142:134
    box(a+32,4.763,edge,64,.241,.126,teal)
    box(a+32,4.671,edge,64,.038,.169,brass,'brushed-alloy')
   }
   for(let x=a+4;x<b;x+=16)crumbs(x,.184,144.17,6)
  })
 }
 zone('North foyer • balconies',84,()=>{
   for(let x of [-93,-54,54,93]){
     let h=Math.abs(x)===93?2.799:3.983
     field('stone',x-h,x+h,134.01,141.99,4.937,0xe7d2b3,4.48,8.32,x,false,.21)
     joint(x-h,x+h,134.02,141.98,4.946,false)
     for(let d of [-1,1])box(x+d*h,4.713,138,.093,.126,7.89,brass,'brushed-alloy')
   }
   for(let x of [-68,-21,23,67]){
     way(x<0?'summit':'fork',x,10.128,145.81,E,4.896,.783,1.282)
     way(x<0?'westgal':'eastgal',x,4.581,145.81,E,4.81,.671,.61)
   }
   here(0,.12,150,S,()=>{
     frame('north',0,4.045,.416,7.62,.841,brass)
     frame('jubilee',0,7.171,.37,10.32,1.913)
     for(let d of [-1,1]){
      box(d*4.38,1.815,.278,.275,3.575,.229,bronze)
      leaflet(d*5.17,1.755,.32,.967,d<0?'dir':'dir2')
     }
   })
 })

 // Anchor pier layout follows the through doors, kickwall display glass
 // and main portal on the host wall, including the secondary mezzanine doors.
 for(const d of [-1,1]){
   const sport=d<0,brand=sport?'summit':'club',center=sport?-40:48,base=sport?0x1b402e:0x1f3946,acc=sport?brass:0xc1e264
   const slots=sport?[[-84,3.4,1],[-78,4],[-66,3.4],[-56,3.4,1],[-40,8],[-28,3.4,1],[-18,4]]:[[18,6,1],[34,6,1],[48,8],[64,6,1],[88,4,1]]
   const lo=sport?-95.88:6.21,hi=sport?-6.21:95.88
   zone('Anchor • '+brand,62,()=>{
    let cursor=lo
    for(let [x,w,glass] of [...slots,[hi,0]]){
      let right=x-w/2,m=(cursor+right)/2,L=right-cursor-.061
      if(L>.09)here(m,G,150,S,()=>{
        panel(sport?'slats':'concrete',0,1.84,.268,L,3.59,sport?0xc18e62:0x80919a,2.41,.23,.238)
        box(0,.222,.274,L,.433,.13,base)
        box(0,.461,.334,L,.058,.056,acc,'brushed-alloy')
        if(L>4){
          // Wrap local irrelevancies (food-hall banner on the club etc.)
          // with posters, without extending into a walk opening.
          box(0,3.07,.371,L-.02,.91,.068,base,'brushed-alloy')
          for(let i of [-1,1]){
            box(i*(L/2-.175),1.873,.33,.171,3.42,.162,base)
            box(i*(L/2-.175),1.878,.419,.052,3.33,.026,acc,'brushed-alloy')
          }
          const key=sport?m<-60?'flight':'ridge':m>73?'swim':'move'
          if(![-49,-10.5,10.5,56.5].some(z=>Math.abs(z-m)<1.9)){
            leaflet(0,1.483,.48,1.228,key)
          }
        }
      })
      cursor=x+w/2
      if(!w)continue
      here(x,G,150,S,()=>{
       if(glass){
        box(0,.216,.258,w,.403,.173,base,'slats')
        box(0,.428,.29,w,.064,.192,acc,'brushed-alloy')
        box(0,3.351,.262,w,.441,.146,base)
        for(let i of [-1,1])box(i*w/2,1.76,.316,.081,2.74,.106,bronze)
       }else if(x!==center){
        box(0,3.469,.303,w,.462,.192,base)
        feet(0,.049,.973,w-.1,1.477,base)
       }
      })
    }
    here((lo+hi)/2,G,150,S,()=>{
     box(0,4.018,.361,hi-lo,.861,.322,base,'brushed-alloy')
     box(0,3.606,.534,hi-lo,.044,.068,acc,'brushed-alloy')
     for(let i=-42;i<44;i+=2.62)box(i,4.021,.541,.03,.731,.027,bronze,'brushed-alloy')
    })
    here(center,G,150,S,()=>{
     box(0,4.004,.785,17.43,.879,.642,base)
     frame(brand,0,4.001,1.121,9.224,.87,acc,.889)
     for(let i of [-1,1]){
       box(i*4.22,1.806,.417,.321,3.607,.403,base,'brushed-alloy')
       box(i*4.22,1.806,.632,.071,3.51,.052,acc,'brushed-alloy',0,.373)
       for(let j=0;j<6;j++)box(i*(5.18+j*.546),4.03,1.136,.261,.57,.085,acc,'plain',0,.48,-.33)
     }
     for(let x=-8;x<=8;x+=1.6)spot(x,3.553,.769,.139)
    })
    for(let [x,w] of sport?[[-54,6],[-40,8]]:[[48,10],[76,3.6]]){
     here(x,U,150,S,()=>{
       let head=x===48?4.406:x===76?3.606:3.403
       for(let d of [-1,1]){
         box(d*(w/2+.164),head/2,.252,.271,head,.282,base,'slats')
         box(d*(w/2+.164),head/2,.406,.047,head,.041,acc,'brushed-alloy')
       }
       box(0,head+.3,.359,w+.64,.586,.34,base)
       if(x===-54)box(0,head+.31,.544,w+.62,.05,.054,brass)
       else frame(sport?'summit':'fork',0,head+.339,.56,Math.min(6.71,w+.46),head>4?.639:.772,acc)
     })
    }
   })
 }
}

