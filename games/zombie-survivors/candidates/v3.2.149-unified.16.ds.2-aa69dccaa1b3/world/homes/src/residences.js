import {DistrictSurface} from './surfaces.js'
import {districtWeather} from './weather.js'
/* Static architectural pass. All offsets are house-local, +Z is District north.
   The reference boxes are immutable input. No gameplay state or global scene required. */
export const DistrictFinish=(()=>{
 const homes={
  '3 Willow':{brick:false,trim:0xede5d3,dark:0x38534a,door:0x873c2a,paint:0xe0f0d8,number:'3',shutters:true},
  '7 Willow':{brick:true,trim:0xe5dbc2,dark:0x34444d,door:0x346268,paint:0xa6bcc6,number:'7'},
  'Boarded 18':{brick:true,trim:0xbbb098,dark:0x473d32,door:0x625640,paint:0xd2c4b2,number:'18'}
 }
 function stock(T,h,tex){
  const root=new T.Group();root.name=h.name+' • world.js'
  const mats={}
  for(const [x,y,z,w,H,d,key,col,rx=0,ry=0,rz=0] of h.boxes){
   const map=tex[key==='leaf'?'wood':key]
   const mat=key==='glass'?tex.glass:(mats[key+col]??=new T.MeshLambertMaterial({map:map||null,color:col}))
   const m=new T.Mesh(new T.BoxGeometry(w,H,d),mat)
   m.castShadow=key!=='glass';m.receiveShadow=true
   m.position.set(x,y,z);m.rotation.set(rx,ry,rz);root.add(m)
  }
  return root
 }
 function mark(lib,key,text,sub){
  if(lib.maps[key])return
  const cv=document.createElement('canvas');cv.width=512;cv.height=320
  const ctx=cv.getContext('2d')
  ctx.fillStyle='#202e30';ctx.fillRect(0,0,512,320);ctx.strokeStyle='#dac5a1';ctx.lineWidth=10;ctx.strokeRect(16,16,480,288)
  ctx.textAlign='center';ctx.fillStyle='#ffe6bd';ctx.font='bold 208px Georgia';ctx.fillText(text,256,213)
  ctx.font='bold 44px Georgia';ctx.fillText(sub,256,273)
  for(let x of [47,465])for(let y of [47,273]){ctx.beginPath();ctx.arc(x,y,9,0,7);ctx.fill()}
  lib.add(key,new lib.T.CanvasTexture(cv))
 }
 function create(lib,h,options={}){
  const {T}=lib,B=DistrictSurface.batch(lib),{box,rod,triangle}=B,parts=[]
  const W=h.w/2,D=h.d/2,H=h.twoStory?5.4:2.9,P=homes[h.name],first=h.name==='3 Willow',sealed=h.name==='Boarded 18'
  if(!P)throw Error('Supply a finish schedule for '+h.name)
  const R=DistrictSurface.rnd(604+Number(P.number))
  const exterior=P.brick?'kiln':'lap',contact=DistrictSurface.ambient(h)
  function inside(x,z,axis,sign){
   const X=x+(axis===0?sign*.16:0),Z=z+(axis===2?sign*.16:0)
   if(!first)return {key:'lime',c:sealed?0xbdafa3:0xd9e5de}
   if(X<-.99)return Z<-.35?{key:'briar',c:0xfff6e5}:{key:'lime',c:0xaad1d0}
   if(X>.99)return Z<.3?{key:'lime',c:0xffe6b5}:{key:'enamel',c:0xabcac1}
   return {key:'lime',c:0xf7e3be}
  }
  function finish(b){
   const [x,y,z,w,a,d,k,c,...rot]=b
   const o=rot.length?{rot}:{}
   let mat=k,tint=c
   const shell=k===h.cladding,partition=c===0xd2c9b4||c===0xcfc3ac
   const field=shell||partition||k==='roof'||Math.max(w,d)>2.4&&Math.min(w,d)>.8
   if(field&&options.contact!==false){o.step=k==="roof"?.53:k==="wood"?.33:.29;o.ao=contact(b)}
   if(shell){
    mat=exterior;tint=P.paint
    o.face=(ax,s)=>{
     if(ax===1)return null
     const along=ax===0?x:z,edge=ax===0?W:D
     if(Math.abs(along)>edge-.08&&s*along<0)return inside(x,z,ax,s)
     if(Math.abs(x)<W-.08&&Math.abs(z)<D-.08&&s*along<0)return inside(x,z,ax,s)
    }
   }else if(partition){
    mat='lime';tint=0xe2d9be
    o.face=(ax,s)=>inside(x,z,ax,s)
   }else if(k==='glass'||k==='leaf'||k==='handle')return // intact panels emitted at original openings below
   else if(k==='roof'){
    const ridge=a>.55
    mat=ridge?'course':'felt';tint=ridge?0xa09d8e:0xecebe3
    if(!ridge)o.face=(ax,s)=>ax===1&&s<0?{key:'lime',c:0xdedccc}:null
   }else if(k==='conc'){mat='course';tint=y<0?0x928d80:0xc2bcae}
   else if(k==='wood'){
    mat='grain';o.vertical=a>Math.max(w,d)
    if(c===0x2b2622||c===0x4a3020&&a>=2)tint=P.trim
    if(y<.05&&w>6){mat='oak';tint=0xe8d5bb;o.turn=first}
    if((y===2.7||y===5.2||y===2.72)&&a===.12){mat='lime';tint=0xfff6e3}
    if(y===2.85&&a===.2){mat='oak';tint=0xded6bf;o.face=(ax,s)=>ax===1&&s<0?{key:'lime',c:0xe0dcca}:null}
    if(c===0x8a6a44){mat='oak';tint=0xb6ad9a}
    if(sealed&&(Math.abs(z)>D||Math.abs(x)>W))tint=c===0x6b4a28?0x998061:0xa68868
    if(first&&c===0x5a3c30||first&&c===0x6a4a3c){mat='wool';tint=0x7e6651}
    if(c===0xcfcabd)mat='wool'
   }else if(k==='metal')mat='tin'
   else if(k==='tile'){mat='enamel'}
   else {mat='plain';if([0x7d5a48,0x7a8a98,0xeeeae0].includes(c))mat='wool'}
   // Thin skins only on the two broad faces, never across a cut or a reveal.
   if(shell||partition){
    const ax=w>d?2:0
    for(const s of [-1,1])box(x,y,z,w,a,d,mat,tint,{...o,only:s*(ax+1),skin:.005})
   }else if((k==='wood'&&((y<.05&&w>6)||(y===2.85&&a===.2)))||k==='roof'&&a<=.55){
    box(x,y,z,w,a,d,mat,tint,{...o,only:2,skin:.004})
   }
  }
  for(const b of h.boxes)finish(b)
  // Each face has an outward normal and a right vector as seen from outside.
  function face(f,Batch=B){
   const alongX=f==='s'||f==='n',sign=f==='n'||f==='e'?1:-1,L=alongX?W:D,E=alongX?D:W
   const right=alongX?sign:-sign,normal=sign*(alongX?3:1)
   const point=(u,y,n)=>alongX?[right*u,y,sign*(E+n)]:[sign*(E+n),y,right*u]
   const put=(u,y,n,w,a,d,k,c,opt)=>{
     // Flat stains must have a physical backing. Skip any stamp overlapping an actual aperture.
     if(d<=.002&&['damp','runoff','fissure','ivy','flake','spall'].includes(k)
        && h.openings.some(o=>o.face===f&&Math.abs(u-right*(alongX?o.x:o.z))<(o.w+w)/2+.006&&Math.abs(y-o.y)<(a+o.h)/2+.006))return
     Batch.box(...point(u,y,n),alongX?w:d,a,alongX?d:w,k,c,opt)
    }
   const line=(a,b,r,k,c,s=8,t=r)=>Batch.rod(point(...a),point(...b),r,k,c,s,t)
   const stamp=(u,y,n,w,a,k,c=0xffffff,inward=false)=>put(u,y,n,w,a,.001,k,c,{only:inward?-normal:normal,fit:true})
   return {put,line,point,stamp,right,normal,L,alongX}
  }
  for(const f of ['n','s','e','w']){
   const {put,line,stamp,L}=face(f),along=f==='s'||f==='n'
   // Existing cut walls sit on the footprint line. Return the finish around recessed corner posts.
   for(let s of [-1,1]){
    put(s*(L-.15),H/2,.074,.34,H,.182,exterior,P.paint,{step:.24,ao:p=>p[1]<.22?.79:1})
    put(s*(L-.026),H/2,.173,.194,H-.08,.061,'grain',P.trim,{vertical:true})
    put(s*(L-.12),H/2,.184,.029,H-.08,.041,'grain',0x988873,{vertical:true})
   }
   // Plinth, drip cap and interior skirting break at each ground-level threshold.
   let start=-L+.08
   const doors=h.openings.filter(o=>o.face===f&&o.type==='door'&&o.y<2)
   const cuts=doors.map(o=>[(along?o.x:o.z)-o.w/2,(along?o.x:o.z)+o.w/2]).concat([[L-.08]])
   for(const [end,next] of cuts){
    const span=end-start,center=(start+end)*.5*face(f).right
    put(center,.135,.18,span,.27,.067,'course',0xb3b1a7)
    put(center,.286,.186,span,.046,.097,'grain',P.trim)
    put(center,.317,.184,span,.016,.109,'tin',0x635b4b)
    const low=Math.max(start,-L+.16),hi=Math.min(end,L-.16)
    put((low+hi)*.5*face(f).right,.121,-.18,hi-low,.14,.041,'grain',0xb29d80)
    put((low+hi)*.5*face(f).right,.197,-.187,hi-low,.03,.049,'grain',0xe0caa2)
    start=next
   }
   put(0,H-.148,.174,2*L+.26,.18,.105,'grain',P.dark)
   put(0,H-.052,.22,2*L+.44,.083,.082,'grain',P.trim)
   put(0,H+.056,.178,2*L+.38,.135,.088,'grain',P.trim)
   put(0,H+.14,.13,2*L+.47,.048,.226,'tin',0x464844)
   if(h.twoStory){
    put(0,2.89,.172,2*L-.22,.12,.065,'course',0xe5ddc8)
    put(0,2.975,.18,2*L-.21,.041,.083,'course',0xffefcd)
   }
   // A rear edge scupper and narrow rain leader with offset shoe and collars.
   if(along){
    const side=f==='s'?1:-1,u=side*(L-.36)
    line([-L-.15,H-.043,.285],[L+.15,H-.043,.285],.126,'tin',0x60665d,10)
    for(let t=-L+.18;t<L;t+=.94)put(t,H-.04,.278,.037,.154,.139,'tin',0x444639)
    line([u,H-.02,.283],[u,H-.32,.234],.102,'tin',0x696856)
    line([u,H-.32,.234],[u,.31,.234],.095,'tin',0x79796b)
    line([u,.31,.234],[u,.145,.419],.105,'tin',0x6b6654)
    for(let y=.43;y<H-.18;y+=1.05)put(u,y,.224,.133,.042,.143,'tin',0x423e34)
    stamp(u,H-.73,.168,.39,1.05,'runoff')
   }
   // Fascia weather and water migrating onto the masonry. Keep all stamps on opaque wall.
   for(let i=0;i<3;i++){
    const u=(i-1)*(L-.88)+R()*.31-.15
    stamp(u,H-.47,.163,.64+R()*.6,.48,'runoff',0xb69f88)
   }
   stamp(-L+.72,1.17,.164,.61,1.43,'fissure')
   if(sealed)stamp(L-.87,1.35,.163,.78,1.76,'fissure')
  }
  // Existing raised roof bar becomes a capped louvred vent without adding roof mass.
  for(const [x,y,z,w,a,d,k] of h.boxes)if(k==='roof'&&a>.55){
   box(x,y+a/2+.023,z,w+.09,.052,d+.11,'tin',0x454941)
   for(let s of [-1,1]){
    box(x,y+.03,z+s*(d/2+.01),w-.21,a-.24,.028,'plain',0x292c28)
    for(let j=0;j<6;j++)box(x,y-.135+j*.071,z+s*(d/2+.03),w-.18,.032,.054,'tin',0x62665b,{rot:[s*.36,0,0]})
    for(let j=-1;j<=1;j++)box(x+j*w/4,y+.015,z+s*(d/2+.05),.048,a-.13,.045,'tin',0x4e5049)
   }
  }
  for(const o of h.openings){
   const {put,stamp,line,point,right,normal,alongX}=face(o.face)
   const u=right*(alongX?o.x:o.z),y=o.y,w=o.w,a=o.h,top=y+a/2,low=y-a/2
   const moving={put(){},line(){},stamp(){}} // leave native inserts alone
   const key=o.face+' '+o.type+' '+u+' '+y
   if(o.type==='window'){
    if(options.wear!==false&&((o.face==='s'&&u>1&&y<2)||(o.face==='w'&&u<0))){
     for(let s of [-1,1])moving.stamp(u-.296,y+.188,s*.034,.746,.766,'crazing',0xf9f4eb,s<0)
    }
    // Sash and glazing are an intact insert. Remove as a unit on shatter.
    moving.put(u,y,0,w,a,.06,'glass',0xbdd1ce)
    for(const s of [-1,1]){
     const trim=s>0?P.trim:0xcdbb9f
     for(let edge of [-1,1]){
      put(u+edge*(w/2+.082),y,s*.189,.039,a+.13,.034,'grain',trim,{vertical:true})
      moving.put(u+edge*(w/2-.022),y,s*.045,.047,a,.06,'grain',trim,{vertical:true})
      moving.put(u,y+edge*(a/2-.023),s*.05,w,.049,.054,'grain',trim)
     }
     moving.put(u,y-.031,s*.069,w,.06,.056,'grain',trim)
     moving.put(u,y,s*.051,.033,a,.04,'grain',trim,{vertical:true})
     if(first)for(let edge of [-1,1])moving.put(u,y+edge*.285,s*.042,w,.018,.027,'grain',trim)
     put(u,low-.084,s*.185,w+.3,.088,.205,P.brick?'course':'grain',trim)
     put(u,low-.149,s*.188,w+.11,.061,.067,'grain',s>0?P.dark:0xac9179)
     put(u,top+.076,s*.184,w+.28,.104,.116,'grain',trim)
     put(u,top+.145,s*.212,w+.35,.042,.148,'grain',s>0?P.dark:trim)
    }
    if(P.brick){
     for(let j=-7;j<=7;j++)put(u+j*.11,top+.253,.17,.102,.144,.072,'kiln',j%3===0?0xccb1a1:0xe2d1be,{vertical:true})
    }
    if(P.shutters){
     for(let side of [-1,1]){
      const b=u+side*(w/2+.304)
      // Narrow front pair keep clear of the door architrave.
      if((o.face==='s'||o.face==='n')&&Math.abs(b)<1.39)continue
      put(b,y,.197,.351,a+.092,.069,'grain',P.dark,{vertical:true})
      put(b,y,.233,.27,a-.03,.014,'plain',0x21312d)
      for(let i=-6;i<=6;i++)put(b,y+i*.091,.249,.274,.061,.038,'grain',i%5===0?0x415849:0x4a6355,{rot:alongX?[Math.sign(o.z)*.35,0,0]:[0,0,-Math.sign(o.x)*.35]})
      for(let s of [-1,1])put(b,y+.519*s,.277,.343,.041,.018,'tin',0x202922)
     }
    }
    for(let side of [-1,1])stamp(u+side*(w*.46),low-.374,.165,.254,.52,'runoff')
    // Drapery sits flush to the inside casing, with pleat depth in geometry.
    if((o.face!=='e'||!first)&&!(first&&o.face==='n'&&o.x>0)&&!(h.twoStory&&o.face==='w')){
     const fabric=first?0xceab84:0x839081
     line([u-w/2-.16,top+.19,-.275],[u+w/2+.16,top+.19,-.275],.026,'brass',0x856443)
     for(const s of [-1,1]){
      const tail=a+.26+R()*.23
      for(let j=0;j<6;j++){
       const b=u+s*(w/2+.091-j*.047)
       put(b,top+.165-tail/2,-.268+(j%2)*.036,.056,tail+R()*.026,.05,'wool',j%2?0xab9377:fabric)
       put(b,top+.18,-.268,.027,.052,.022,'brass',0xb99d69)
      }
     }
    }
   }else{
    if(options.wear!==false)for(let s of [-1,1]){
     moving.stamp(u-.32,low+.344,s*.082,.459,.436,'flake',0x9e815b,s<0)
     moving.stamp(u+.23,low+1.459,s*.082,.264,.67,'flake',0x967956,s<0)
    }
    const leafW=w-.08,leafH=a-.1,cy=low+leafH*.5
    moving.put(u,cy,0,leafW,leafH,.08,'grain',P.door,{vertical:true})
    for(let side of [-1,1]){
     const tint=side===1?P.trim:0xdac5a7
     put(u,top+.029,side*.216,w+.31,.155,.113,'grain',tint)
     put(u,top+.126,side*.225,w+.387,.046,.163,'grain',tint)
     for(let s of [-1,1]){
      put(u+s*(w/2+.062),y,side*.211,.144,a,.081,'grain',tint,{vertical:true})
      put(u+s*(w/2+.11),y,side*.253,.027,a,.038,'grain',0xb1a68f,{vertical:true})
      put(u+s*(w/2+.063),low+.136,side*.248,.167,.272,.058,'grain',0xb6aa93)
     }
     for(let row of [0,1,2])for(let col of [-1,1]){
      const v=u+col*leafW*.234,t=low+leafH*[.253,.67,.884][row],pw=leafW*.36,ph=leafH*[.353,.232,.126][row]
      moving.put(v,t,side*.042,pw,ph,.012,'plain',0x291f18)
      moving.put(v,t,side*.051,pw-.047,ph-.047,.014,'grain',P.door,{vertical:true})
      for(let s of [-1,1]){
       moving.put(v+s*(pw*.5-.005),t,side*.061,.031,ph,.029,'grain',P.door,{vertical:true})
       moving.put(v,t+s*(ph*.5-.004),side*.061,pw,.032,.029,'grain',P.door)
      }
     }
     const latch=u+right*leafW*.22
     moving.put(latch,low+leafH*.48,side*.062,.084,.19,.033,'brass',0x9e7541)
     moving.line([latch,low+leafH*.49,side*.074],[latch,low+leafH*.49,side*.139],.039,'brass',0xe0ac5b,10,.073)
     moving.put(u,low+.115,side*.045,leafW-.08,.13,.012,'brass',0x867154)
     moving.stamp(u+.31,low+.29,side*.081,.31,.497,'fissure',0x795b37,side<0)
    }
    for(let s of [-1,1])put(u+s*(w/2-.028),y,0,.059,a,.135,'grain',P.dark,{vertical:true})
    put(u,top-.053,0,w,.1,.137,'grain',P.dark)
    if(o.face==='s'){
     moving.put(u,1.045,.067,.34,.093,.024,'brass',0xb58a56)
     moving.put(u,1.042,.082,.287,.047,.016,'plain',0x473827)
     moving.put(u,1.067,.095,.304,.04,.02,'brass',0xca9a59)
     const k='no'+P.number
     mark(lib,k,P.number,sealed?'O A K':'W I L L O W')
     put(u,top+.229,.194,.341,.21,.044,'tin',0x322c25)
     stamp(u,top+.229,.219,.326,.2,k)
     if(!sealed){
      // Shallow rain hood and scroll braces on the existing door frame.
      put(u,top+.45,.391,2.11,.066,.55,'tin',P.dark,{rot:[-.17,0,0]})
      put(u,top+.39,.659,2.165,.096,.066,'grain',P.trim)
      for(let s of [-1,1]){
       put(u+s*.824,top+.245,.376,.069,.064,.46,'grain',P.trim)
       line([u+s*.824,top-.07,.255],[u+s*.824,top+.23,.56],.052,'tin',P.dark)
      }
     }
     const lamp=u-(sealed?.99:1.045),v=1.82
     put(lamp,v,.21,.137,.29,.094,'tin',0x38352b)
     put(lamp,v,.314,.136,.201,.123,'bulb',sealed?0xb9a278:0xffcf87)
     for(let s of [-1,1]){
      put(lamp,v+s*.11,.31,.19,.038,.192,'tin',0x3f3932)
      put(lamp+s*.063,v,.376,.016,.197,.022,'tin',0x3f3932)
     }
     line([lamp,v+.13,.31],[lamp,v+.204,.31],.24,'tin',0x49453a,4,.06)
    }
   }
  }
  // Floor overlays stay within existing room limits or the authored rug footprint.
  function rug(x,z,w,d,c=0xffffff){
   box(x,.064,z,w,.007,d,'heirloom',c,{only:2,fit:true})
  }
  for(const [x,y,z,w,a,d,k,c] of h.boxes){
   if(y<.07&&k==='flat'&&w>.6&&d>.6)rug(x,z,w,d)
  }
  if(first){
   const trim=0xf0d4ad
   // Hall frames and planted mouldings are dimensioned from S82's wall ends.
   for(const x of [-1,1]){
    for(const z of [-1.65,2]){
     for(const s of [-1,1]){
      const vx=x+s*.078
      for(let t of [-1,1]){
       box(vx,1.107,z+t*.688,.058,2.105,.089,'grain',trim,{vertical:true})
       box(vx+s*.026,1.107,z+t*.719,.023,2.105,.022,'grain',0x9c825f,{vertical:true})
       box(vx,.175,z+t*.695,.09,.235,.115,'grain',0xb19878)
      }
      box(vx,2.191,z,.087,.114,1.53,'grain',trim)
      box(vx,2.264,z,.108,.047,1.571,'grain',0xbc9c71)
     }
    }
   }
   for(const [x,y,z,w,a,d,k,c] of h.boxes){
    if(c!==0xd2c9b4||a<2.5)continue
    const vertical=w<d
    for(let s of [-1,1]){
     const X=x+(vertical?s*.079:0),Z=z+(vertical?0:s*.079)
     const slab=(Y,A,thick,col)=>box(X,Y,Z,vertical?thick:w,A,vertical?d:thick,'grain',col)
     slab(.127,.135,.042,0xb19573);slab(.2,.026,.051,trim)
     slab(2.58,.081,.064,trim);slab(2.522,.028,.052,0xc5ac81)
     if(vertical&&s===-x){
      slab(.538,.67,.038,0x6f8177)
      slab(.901,.068,.065,0x4b564d);slab(.95,.045,.085,0xc6ac80)
      for(let p=-d/2+.061;p<d/2;p+=.265)box(X+s*.026,.533,z+p,.027,.679,.033,'grain',0x98a194,{vertical:true})
     }
    }
   }
   // Cork-backed rose carpet, linoleum in kitchen, two-tone hex-era ceramic bath.
   box(-2.62,.063,1.695,3.12,.006,3.97,'wool',0xb18d76)
   box(2.62,.063,-1.72,3.12,.006,3.92,'enamel',0xbac5b7)
   box(2.62,.063,2.02,3.12,.006,3.32,'enamel',0x82a399)
   for(let z of [-1.65,2])for(let x of [-1,1])box(x,.068,z,.14,.014,1.3,'brass',0xb19860)
   rug(-2.66,-2.03,2.37,1.64,0xf0e9dc)
   // Portrait rails and glazed landscape prints on existing partitions.
   function picture(x,y,z,w,a,ax,s,k){
    const m=(p,q,r,b,e,d,mat,c,side)=>box(x+(ax?p:s*r),y+q,z+(ax?s*r:p),ax?b:d,e,ax?d:b,mat,c,side?{only:s*(ax?3:1)}:{})
    m(0,0,.023,w,a,.046,'grain',0x58402b)
    m(0,0,.051,w-.064,a-.064,.015,'brass',0xad874c)
    m(0,0,.061,w-.091,a-.091,.011,'plain',0xe4d8bc)
    m(0,0,.069,w-.156,a-.16,.012,'print'+k,0xffffff,true)
    for(let t of [-1,1]){
     m(t*(w/2-.017),0,.053,.038,a,.053,'grain',0x624126)
     m(0,t*(a/2-.017),.053,w,.038,.053,'grain',0x624126)
    }
   }
   picture(-2.49,1.706,-.41,1.34,.854,true,-1,0)
   picture(.94,1.57,.13,.77,.59,false,-1,1)
   picture(-2.55,1.77,-.29,.95,.67,true,1,1)
   box(-.934,1.65,2.99,.002,1.24,.51,'fissure',0xffffff,{only:1})
   box(-1.065,1.87,.81,.002,1.24,.46,'spall',0xbeb7a3,{only:-1})
   box(-3.52,1.99,-.416,.596,1.18,.001,'spall',0xffffff,{only:-3})
   box(-1.59,1.712,-.414,.628,1.603,.001,'fissure',0xffffff,{only:-3})
   box(2.75,1.17,.229,2.64,.57,.021,'enamel',0x879b8a)
   box(2.75,1.44,.211,2.65,.046,.032,'grain',0x6f6045)
   for(const [x,width] of [[2.1,1.2],[3.1,.8],[3.8,.6]]){
    for(const s of [-1,1]){
     const center=x+s*width/4
     for(let upper of [true,false]){
      if(!upper&&x===3.1)continue
      let z=upper?-.096:-.373,y=upper?1.7:.461,a=upper?.567:.75
      box(center,y,z,width/2-.018,a,.033,'grain',0xbda07b,{vertical:true})
      box(center,y,z-.02,width/2-.092,a-.118,.019,'grain',0x917452,{vertical:true})
      box(center,y,z-.032,width/2-.127,a-.148,.012,'grain',0xb49770,{vertical:true})
      box(center-s*(width/4-.05),y+(upper?-.147:.185),z-.059,.024,.111,.037,'brass',0xd8ae66)
     }
    }
   }
   box(3.1,.439,-.381,.73,.603,.052,'tin',0x494947)
   box(3.1,.422,-.415,.58,.351,.021,'plain',0x272a27)
   box(3.1,.68,-.44,.58,.034,.062,'tin',0xb3ae98)
   for(let x of [2.84,3.01,3.18,3.35])rod([x,.798,-.365],[x,.798,-.41],.059,'tin',0x32312c)
   rod([2.1,.9,.162],[2.1,1.15,.162],.038,'tin',0xc7beaa)
   rod([2.1,1.14,.162],[2.1,1.14,-.047],.037,'tin',0xc7beaa)
   // Shade seams, vintage switches and rosettes.
   for(const [x,z] of [[0,0],[-2.6,-1.9],[-2.6,1.8],[2.7,-1.7],[2.4,1.9]]){
    rod([x,2.615,z],[x,2.65,z],.27,'grain',trim,16)
    rod([x,2.392,z],[x,2.62,z],.027,'tin',0x574232)
    rod([x,2.348,z],[x,2.437,z],.366,'tin',0x545049,16,.1)
    rod([x,2.294,z],[x,2.35,z],.19,'bulb',0xffe8b8,12,.276)
   }
   for(let x of [-.923,.923])for(let z of [-2.492,1.172]){
    box(x,1.301,z,.041,.136,.092,'plain',0xe2dcc3)
    box(x-Math.sign(x)*.019,1.31,z,.039,.044,.022,'tin',0x504831)
   }
  }
  // Local repair skins follow the source boardedPlanks spans. The original centres are
  // 90 mm out from the wall centre, leaving most of the 100 mm board embedded.
  if(sealed)for(const f of ['s','n','w','e']){
   const {put,stamp,line,right,alongX}=face(f)
   const side=alongX?D:W
   const boards=h.boxes.filter(([x,y,z,w,a,d,k])=>k==='wood'&&Math.abs((alongX?z:x)-(f==='s'||f==='w'?-side:side))<.15&&Math.max(w,d)>1&&a<.21)
   let mid=f==='w'?.4:0
   put(mid,1.25,.165,1.421,1.45,.018,'grain',0x372f25,{vertical:true})
   for(let s of [-1,1]){
    put(mid+s*.718,1.25,.194,.077,1.55,.074,'grain',0xa99577,{vertical:true})
    put(mid,1.25+s*.722,.193,1.444,.106,.058,'grain',0x938468)
   }
   let j=0
   for(const [x,y,z,w,a,d,k,c,...rot] of boards){
    const u=right*(alongX?x:z),span=Math.max(w,d)
    const n=rot.length?.344+.061*(j++%2):.267
    put(u,y,n,span,a,.064,'grain',[0x9c7b56,0xb7946d,0x867558,0x7c5531][Math.floor(R()*4)],{rot:rot.length?rot:undefined,phase:R()})
    if(!rot.length)for(let s of [-1,1]){
     let t=u+s*(span/2-.105)
     line([t,y,n+.031],[t,y,n+.043],.033,'tin',0x3b3124,6)
     stamp(t,y-.043,n+.034,.025,.087,'runoff')
    }
   }
   stamp(mid,.37,.169,1.46,.31,'runoff')
  }
  // Mature creepers stop at masonry piers. They never cross a clear opening.
  for(const f of ['s','w','e','n']){
   const {put,normal,L}=face(f)
   const tall=h.twoStory?3.84:sealed?2.56:2.14
   const side=f==='e'||(sealed&&f==='s')?1:-1
   const w=f==='s'?(sealed?1.59:h.twoStory?1.76:1.18):1.21
   put(side*(L-w*.5-(sealed&&f==='s'?.45:.147)),tall*.5,.214,w,tall,.001,'ivy',0xd7ceba,{only:normal})
   if(f==='s'&&h.twoStory)put(3.64,.63,.202,.91,1.26,.001,'ivy',0xddb884,{only:normal})
   // Wall-head staining below the cornice and a subtle tide mark.
   for(let j=0;j<5;j++){
    let w=(L-.15)*2/5
    put((j-2)*w,H-.307,.165,w,.281,.001,'runoff',0xbaa684,{only:normal})
    put((j-2)*w,.422,.165,w,.22,.001,'runoff',0x7d844a,{only:normal,rot:[0,0,Math.abs(normal)===3?Math.PI:0]})
   }
  }
  if(first){
   // The original bookcase has a solid carcass. Add shallow recessed-looking shelf fronts.
   for(let i=0;i<3;i++){
    let bottom=.079+.465*i
    box(-3.818,bottom+.191,-.725,.022,.421,.55,'plain',0x30251c)
    box(-3.777,bottom-.007,-.725,.132,.046,.641,'grain',0x906f50)
    for(let j=0;j<7;j++){
     if(R()<.2)continue
     const ht=.19+.14*R(),z=-.963+j*.078
     box(-3.769,bottom+ht/2,z,.104,ht,.063,'wool',[0x9e5241,0x566d6b,0x88764f,0x824a38][Math.floor(R()*4)])
     box(-3.714,bottom+ht*.73,z,.004,.013,.061,'grain',0xe1cea7)
    }
   }
   for(let s of [-1,1])box(-3.765,.876,-.725+s*.298,.124,1.63,.052,'grain',0x755641,{vertical:true})
   // Piped cushion faces applied within the sofa's existing footprint.
   for(let j=0;j<3;j++){
    const x=-2.885+j*.485
    box(x,.708,-.664,.474,.391,.152,'wool',j===0?0x8e7458:0x95785c,{rot:[.121,0,0]})
    box(x,.563,-.959,.474,.059,.461,'wool',0x9e7e5d)
    box(x,.574,-1.191,.467,.012,.016,'wool',0xc7a57c)
    for(let s of [-1,1])rod([x+s*.1,.739,-.737],[x+s*.1,.739,-.754],.026,'grain',0x67462f,6)
   }
   for(let s of [-1,1])box(-2.4+s*.844,.661,-.876,.203,.038,.556,'wool',0x9c805f)
   // A frayed throw and a face-down book.
   box(-3.049,.717,-.935,.301,.042,.287,'wool',0x8b6143,{rot:[.117,-.12,.62]})
   box(-2.79,.451,-1.92,.271,.046,.173,'grain',0xd3ba93,{rot:[0,-.29,0]})
   box(-2.79,.48,-1.92,.284,.012,.183,'wool',0x475e52,{rot:[0,-.29,0]})

   
   
   // Miter the last exposed wall returns with matching mouldings.
   for(let s of [-1,1]){
    box(4.308*s,2.583,0,.078,.101,7.67,'grain',0xe3c69f)
    box(0,2.583,3.804*s,8.62,.101,.078,'grain',0xe3c69f)
    box(4.305*s,.138,0,.078,.15,7.68,'grain',0xc5a47b)
    
   }
   // Three short repeated field motifs keep the hall runner at the scale of a woven textile.
   for(let j=-1;j<2;j++)box(0,.071,2.3*j,.899,.002,2.298,'heirloom',0xc2ab95,{only:2,fit:true})
  }
  if(h.twoStory){
   // Match the stock rug's top and fill out the sparse upper-storey surface palette.
   box(2.8,.075,2.65,2.9,.002,2.4,'heirloom',0xe6c092,{only:2})
   box(2.501,2.956,-2.78,1.54,.011,2.48,'heirloom',0xb9c5b3,{only:2})
   for(let s of [-1,1]){
    box(4.812*s,3.013,0,.053,.141,8.64,'grain',0xb5a284)
    box(0,5.059,s*4.306,9.63,.1,.073,'grain',0xbaa27e)
    box(s*4.8,5.059,0,.075,.1,8.68,'grain',0xbaa27e)
    box(s*2.8,3.013,4.304,3.93,.14,.07,'grain',0xbaa27e)
   }
   box(0,3.013,-4.305,9.64,.14,.07,'grain',0xbaa27e)
   box(3.6,4.347,-4.337,1.57,.983,.012,'grain',0x604b38)
   box(3.6,4.347,-4.323,1.38,.81,.018,'print1',0xffffff,{only:3})
   box(2.18,4.29,-4.32,.7,1.52,.002,'fissure',0xffffff,{only:3})
  }
  // A single floor contact mask per house. The upright silhouettes are projected onto
  // the finished floor. Blur is in metres so table legs and baseboards keep their weight.
  function floorAO(){
   const id='floorAO'+P.number
   if(!lib.maps[id]){
    const cv=document.createElement('canvas');cv.width=cv.height=512
    const g=cv.getContext('2d',{willReadFrequently:true}),dx=512/(h.w-.32),dz=512/(h.d-.32)
    for(const [blur,opacity] of [[.14,.42],[.043,.62]]){
     const layer=document.createElement('canvas');layer.width=layer.height=512
     const l=layer.getContext('2d');l.fillStyle='#180f08'
     for(const [x,y,z,w,a,d] of h.boxes){
      if(y-a/2>.13||y+a/2<.14||a<.11||Math.abs(x)>W+.01||Math.abs(z)>D+.01)continue
      l.fillRect(256-(x+w/2+.024)*dx,256-(z+d/2+.024)*dz,(w+.048)*dx,(d+.048)*dz)
     }
     g.filter='blur('+blur*dx+'px)';g.globalAlpha=opacity;g.drawImage(layer,0,0)
    }
    lib.add(id,new T.CanvasTexture(cv))
   }
   box(0,.079,0,h.w-.32,.001,h.d-.32,id,0xffffff,{only:2,fit:true})
  }
  floorAO()
  // Seal the visual joint behind the corner posts with slim interior angle beads.
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const x=sx*(W-.31),z=sz*(D-.31)
   box(x,1.362,z,.061,2.614,.062,'grain',0xc5b699,{vertical:true})
   if(h.twoStory)box(x,4.03,z,.062,2.134,.062,'grain',0xc9b699,{vertical:true})
  }
  if(first){
   // Interior plaster return where the west pier spans two differently papered rooms.
   box(-4.338,1.325,-.702,.002,2.51,.586,'briar',0xfff6e5,{only:1})
   // A former fixture and moisture damage at the top of the kitchen party wall.
   box(3.771,2.234,.236,.605,.714,.001,'runoff',0xab8256,{only:-3})
   box(1.525,2.1,.233,.575,.869,.001,'fissure',0xb39464,{only:-3})
   box(2.02,.421,-.429,.639,.416,.001,'fissure',0xd6aa84,{only:-3})
   // Return trim around the small exposed reveals beyond the wall paper.
   for(let s of [-1,1]){
    box(4.278*s,2.612,0,.087,.056,7.62,'grain',0xc4a477)
    box(0,2.612,3.782*s,8.54,.056,.088,'grain',0xc4a477)
   }
   // Quilted worn foot blanket and bedside drawer fronts.
   box(-2.833,.561,.26,.96,.054,.939,'wool',0x657785)
   for(let x of [-3.228,-3.196,-2.466])box(x,.59,.26,.013,.009,.934,'wool',0xd7ccb2)
   for(let s of [-1,1]){
    box(-2.836,.458,.26+s*.473,.962,.242,.032,'wool',0x697984)
    box(-2.836,.352,.26+s*.493,.962,.023,.007,'wool',0xb0a78b)
   }
   box(-3.808,.63,.264,.367,.081,.69,'wool',0xfdf2d7,{rot:[.035,.047,-.065]})
   for(let j of [0,1]){
    box(-1.9,.18+j*.191,.17,.398,.161,.037,'grain',0x8c6a47)
    rod([-1.9,.18+j*.191,.185],[-1.9,.18+j*.191,.235],.026,'brass',0xcd9a55,7,.051)
    box(-1.633,.96,.519+j*.439,.031,1.738,.422,'grain',0x816041,{vertical:true})
    box(-1.656,.96,.519+j*.439,.022,1.601,.341,'grain',0x694930,{vertical:true})
    rod([-1.675,.848,.661+j*.139],[-1.675,1.021,.661+j*.139],.023,'brass',0xc6a765)
   }
   // Water blister over the bed, ivory wall plate and fingermarks beside the nightstand.
   box(-3.87,2.07,-.282,.481,.957,.002,'runoff',0xbba56f,{only:3})
   box(-2.096,.921,-.282,.095,.141,.023,'plain',0xd9c7ad)
   box(-2.096,.921,-.268,.039,.053,.012,'tin',0x584b37)
   // Console veneer and ochre drawers facing the existing hall.
   for(let j=0;j<3;j++){
    box(-.605,.222+j*.213,0,.042,.184,.922,'grain',0x785338)
    for(let z of [-.235,.235])rod([-.577,.222+j*.213,z-.063],[-.577,.222+j*.213,z+.063],.021,'brass',0xd1a05a)
   }
  }
  if(!sealed){
   const {put,stamp,line}=face('s')
   const roof=h.twoStory?5.54:3.03
   // Storm mat and patched deck ends on the existing porch.
   box(0,.196,-D-.603,1.208,.011,.636,'wool',0x624832)
   for(let s of [-1,1]){
    box(s*.572,.203,-D-.603,.029,.003,.608,'plain',0x3d3024)
    box(0,.203,-D-.603+s*.282,1.146,.003,.029,'plain',0x3d3024)
    box(s*1.576,.098,-D-.99,.053,.178,1.826,'grain',0x836c51)
    if(s>0)box(0,.105,-D-1.91,3.219,.159,.049,'grain',0x876944)
   }
   // Small zinc roof patches, vent flashing, edge stains and visible nail heads.
   for(const s of [-1,1]){
    box(0,roof+.023,s*.192,4.211,.041,.122,'tin',0x625e4e)
    box(2.061*s,roof+.023,0,.116,.041,.514,'tin',0x514f46)
   }
   for(let j of [0,1,2]){
    const x=[-2.977,1.94,2.228][j],z=[-1.777,2.64,2.981][j]
    box(x,roof+.007,z,.47+j*.13,.011,.454,'felt',0xa9a592,{rot:[0,.04-j*.065,0]})
   }
   stamp(.989,1.35,.169,.169,1.882,'runoff')
   // A painted utility cabinet and conduit on a solid side pier.
   const side=face('e')
   side.put(0,1.535,.237,.382,.55,.144,'tin',0x77766a)
   side.put(0,1.511,.319,.328,.467,.033,'tin',0x999686)
   side.line([0,1.595,.339],[0,1.595,.411],.203,'tin',0x423d35,12)
   side.line([0,1.595,.412],[0,1.595,.425],.166,'plain',0xc7c4a9,12)
   side.put(0,1.604,.431,.101,.042,.008,'plain',0x282a25)
   for(let s of [-1,1]){
    side.line([s*.107,.14,.238],[s*.107,1.326,.238],.036,'tin',0x5c5851)
    side.line([s*.107,1.77,.233],[s*.107,H-.194,.233],.036,'tin',0x71695b)
   }
  }
  if(sealed){
   // Boarded 18: an ochre papered parlor, dado rail, framed print and smoke deposits.
   box(0,1.488,D-.166,2*(W-.32),2.626,.004,'briar',0xcebba3,{only:-3})
   box(W-.166,1.488,0,.004,2.627,2*(D-.32),'lime',0xaf9d76,{only:-1})
   for(const y of [.22,1.225,2.678]){
    box(0,y,D-.197,2*(W-.30),.081,.061,'grain',0x987858)
    box(W-.196,y,0,.061,.081,2*(D-.302),'grain',0x987858)
   }
   box(1.58,1.893,D-.229,1.528,.932,.062,'grain',0x583823)
   box(1.58,1.893,D-.263,1.403,.813,.012,'print0',0xe0c29e,{only:-3})
   box(.37,1.86,D-.176,.832,1.46,.001,'spall',0xbfad88,{only:-3})
   box(W-.176,2.108,1.73,.001,1.173,1.055,'fissure',0xffffff,{only:-1})
   box(1.591,.07,1.308,2.63,.01,2.078,'heirloom',0xc7b699,{only:2})
   box(1.6,.475,2.569,1.627,.836,.058,'wool',0x55636c)
   for(let j=-1;j<=1;j++){
    box(1.6+j*.539,1.012,2.967,.533,.062,.73,'wool',0x5f6c71)
    box(1.6+j*.539,1.139,3.341,.534,.312,.172,'wool',0x525f6a,{rot:[.135,0,0]})
   }
   rod([3.49,1.48,3.19],[3.49,1.761,3.19],.456,'bulb',0xeabd89,12,.29)
  }
  if(!first){
   const x=sealed?.9:1.15,z=sealed?-.4:0,y=sealed?2.742:5.125
   rod([x,y-.198,z],[x,y,z],.029,'tin',0x3b382f)
   rod([x,y-.248,z],[x,y-.169,z],.416,'tin',0x5b5448,16,.104)
   rod([x,y-.321,z],[x,y-.246,z],.199,'bulb',0xffd49c,12,.321)
  }
  if(options.wear!==false)districtWeather({B,h,face,W,D,H,first,sealed,P,R})
  const root=B.finish(h.name+' • refined')
  return root
 }
 return {create,stock,homes}
})()

