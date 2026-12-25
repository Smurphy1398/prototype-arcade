import {PI,E,W,N,S,G,U,brass,bronze,ink,cream,silver,teal} from './kit.js'
import {ink as palette} from './brands.js'

export const main=[
 ['aid',0,16,G,'med'],['tools',15,14,G,'apron'],['daily',30,16,G,'market'],
 ['cotton',45,14,G,'dress'],['sound',60,16,G,'echo'],['track',7,22,U,'flight'],
 ['side',31,26,U,'music'],['home',56,24,U,'living']
]
export const gallery=[
 ['junior',-64,83.5,11,3.75,2.5,'espresso'],['facet',-64,94.5,11,3.55,2.5,'jewel'],
 ['field',-64,120,20,6.8,3.2,'trailprint'],['court',64,83.5,11,3.75,2.5,'flight'],
 ['black',64,94.5,11,3.55,2.5,'music'],['amp',64,120,20,5.8,4,'echo']
]
// The facade origin is the old wall plane at finished floor. +Z faces the aisle.
// No glass, grilles, or doors are part of the batch. Sills stop below the panes.
export function shops(k){
 const {zone,here,box,pole,bulb,disk,face,horizontal,field,panel,frame,rand}=k
 function front(id,width,opening,bays,opts={}){
   const [base,text,accent]=palette(id)
   const retro=['palm','side','pixel','black','amp','cinema'].includes(id)
   const mod=['sound','tools','track','court','house','aid','amp','forever'].includes(id)
   const timber=['home','daily','palm','field','junior','reading'].includes(id)
   const metal=mod?silver:brass,shade=timber?0xcba27c:mod?0x9aafb6:0x987766
   const half=width/2,gap=opening/2,depth=opts.depth??.72,cap=opts.cap??4.42,head=opts.head??3.24
   const graphicWidth=opts.sign??Math.min(9.1,width*.72),h=cap-head
   const cladding=timber?'slats':mod?'brushed-alloy':'linen'
   // Thin shadow gaps between the fascia panels and projecting light trough.
   box(0,head+h*.5,depth*.5,width-.08,h,depth-.04,base)
   panel(cladding,0,head+h*.5,depth-.014,width-.1,h,shade,1.45,.24)
   box(0,head+.02,depth,width-.03,.13,.16,ink)
   box(0,head+.061,depth+.081,width-.035,.036,.025,metal,'brushed-alloy')
   box(0,cap-.038,depth+.006,width-.06,.072,.11,accent,'brushed-alloy')
   for(let j=0;j<Math.floor(width/1.62);j++){
     const x=(j-(Math.floor(width/1.62)-1)/2)*1.6
     box(x,head-.048,depth*.62,.62,.009,.084,j%7===2?0x524332:0xffeac1,'plain',0,.85)
   }
   const hh=Math.min(h-.15,1.06)
   frame(id,0,head+h*.5+.012,depth+.039,graphicWidth,hh,metal,.86)
   for(const d of [-1,1]){
     let ext=(width-graphicWidth)/2-.24,mid=d*(graphicWidth/2+.11+ext/2)
     if(ext>.18){
       if(retro){
        for(let i=0;i<3;i++)box(mid,head+h*.5+(i-1)*.136,depth+.018,ext,.035,.07,i===1?text:accent,'plain',0,.81)
       }else if(mod){
        for(let j=0;j<Math.floor(ext/.44);j++)
         box(mid-.5*ext+.23+j*.44,head+h*.5,depth+.023,.05,h*.71,.055,accent,'brushed-alloy',0,.19,-.38)
       }else{
        box(mid,head+h*.5,depth+.018,ext,.056,.055,metal,'brushed-alloy')
        box(mid,head+h*.5,depth+.063,.23,.23,.025,base,'plain',0,0,PI/4)
        box(mid,head+h*.5,depth+.085,.14,.14,.025,metal,'brushed-alloy',0,0,PI/4)
       }
     }
     const pilaster=(u,w)=>{
       box(d*u,head/2,.241,w,head,.146,base)
       face(cladding,d*u,head/2,.317,w*.83,head,0,shade,.11,.39)
       for(const e of [-1,1])box(d*u+e*w*.44,head/2,.332,.026,head,.034,metal,'brushed-alloy')
       box(d*u,.182,.31,w+.028,.32,.132,ink,'brushed-alloy')
       box(d*u,.356,.31,w+.033,.034,.132,metal,'brushed-alloy')
     }
     if(!opts.noPost){
      const doorPost=opts.thin?.074:Math.min(.19,(bays[0][0]-bays[0][1]/2-gap)*.75)
      if(doorPost>.025)pilaster(gap+.038+doorPost/2,doorPost)
     }
     if(half-bays.at(-1)[0]-bays.at(-1)[1]/2>.16)pilaster(half-.14,.17)
     for(let [u,w] of bays){
       const x=d*u,sill=opts.sill??.42
       box(x,sill/2,.214,w+.04,sill-.025,.119,base)
       face(timber?'oak':'glazed-brick',x,sill*.5,.279,w-.02,sill-.08,0,shade,.055,.46)
       box(x,sill-.034,.262,w+.052,.056,.158,metal,'brushed-alloy')
       box(x,.086,.27,w+.04,.13,.099,ink)
       for(let e of [-1,1])box(x+e*(w*.5+.017),(sill+3.12)/2,.201,.036,3.12-sill,.062,metal,'brushed-alloy')
       box(x,3.151,.208,w+.06,.053,.092,metal,'brushed-alloy')
     }
   }
 }
 for(const [id,x,w,y] of main){
   const side=(w-3.4)/2-.36,n=Math.ceil(side/3.3)
   const windows=Array.from({length:n},(_,i)=>[1.82+side/n*(i+.5),side/n-.12])
   zone(id+' • z12',46,()=>here(x,y,12,S,()=>{
    front(id,w,3.4,windows,{thin:true,head:3.23,cap:id==='side'?4.48:4.4,sign:Math.max(8.15,Math.min(10,w*.57))})
   }))
 }
 for(const [id,x,z,w,offset,bay,art] of gallery){
   zone(id+' • gallery',48,()=>here(x,G,z,x<0?E:W,()=>{
     front(id,w,3.6,[[offset,bay]],{head:3.23,depth:id==='field'?.88:.64,sign:w<15?6.75:8.45})
     const [base,txt,accent]=palette(id)
     for(const d of [-1,1]){
       let a=1.8,b=offset-bay/2
       if(b-a>.42){
        panel(id==='amp'?'grate':'slats',d*(a+b)/2,1.62,.25,b-a-.035,3.21,0xe7d1a4,1.5)
        if(b-a>1.5)frame(d===1?art:'1986',d*(a+b)/2,1.87,.292,1.04,1.48,accent)
       }
       const e=offset+bay/2
       if(w/2-e>.5){
        panel('linen',d*(e+w/2)/2,1.62,.239,w/2-e-.035,3.2,base)
        for(let j=e+.15;j<w/2-.09;j+=.23)box(d*j,1.7,.261,.036,2.88,.035,accent,'brushed-alloy')
       }
     }
   }))
 }
 // The live Gun & Field has an additional low board with its own hangers.
 zone('outfitter blade',34,()=>here(-64,G,120,E,()=>{
   box(0,3.03,.51,4.6,.735,.086,ink)
   face('slats',0,3.03,.56,4.52,.645,0,0xbe956b,.12)
   for(let i=-2;i<=2;i++)box(i*.66,3.03,.582,.187,.187,.028,brass,'brushed-alloy',0,.27,PI/4)
 }))
 for(const [id,x,z,w,door,mid,win,art] of [
  ['palm',-64,12,28,8.4,9.2,4.6,'swim'],['house',-39,12,22,6.4,6.4,3.8,'apron'],['pixel',-62,-12,32,7.2,10,5,'arcade']
 ]){
  zone(id+' • palm court',50,()=>here(x,G,z,z>0?S:N,()=>{
   const [b,t,a]=palette(id),head=id==='pixel'?3.19:3.4
   front(id,w,door,[[mid,win]],{depth:.64,head,cap:4.42,sign:id==='pixel'?11.9:10.5,sill:id==='pixel'?.5:.42})
   for(const d of [-1,1])for(const [l,r] of [[door/2+.25,mid-win/2-.08],[mid+win/2+.08,w/2-.26]]){
     let x=d*(l+r)/2,m=r-l
     panel(id==='palm'?'slats':id==='pixel'?'carpet':'block',x,head/2,.201,m,head-.04,id==='palm'?0xc1a075:b)
     box(x,.15,.222,m,.28,.08,ink)
     if(m>1.4)frame(d<0?(l>door/2+.26?'1986':art):l>door/2+.26?art:'dir',x,1.81,.27,1.18,1.72,a)
     else if(m>.6)box(x,1.84,.268,.18,2.45,.083,a,'brushed-alloy')
   }
  }))
 }
 // Wing Gallery. Its ground shops have stockrooms on the opposite schedule above.
 for(const [key,z,w] of [['fairway',31.85,15],['shoe',10,6.9]]){
  zone(key+' • wing',36,()=>here(-90.4,G,z,E,()=>{
    frame(key,0,3.71,.457,Math.min(w-.2,7.9),.84,brass)
    for(let d of [-1,1])box(d*(w/2-.09),1.76,.26,.12,3.52,.12,brass,'brushed-alloy')
  }))
 }
}

