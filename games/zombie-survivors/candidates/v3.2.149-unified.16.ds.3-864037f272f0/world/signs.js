// Sign painter. Each facade can retain its own lettering and colour way.
const copy={
 rx_pharmacy:['RX PHARMACY','DISPENSARY     •     HEALTH     •     SUNDRIES','#163934','#9edabb'],
 gas_mart:['GAS MART','MOTOR OIL    •    GROCERIES    •    ICE','#702f27','#f7cc88'],
 main_w_shop:['MAIN WEST','DRY GOODS    /    1927','#3d332c','#e1be81'],
 main_n_shop:['MAIN NORTH','FAMILY PROVISIONS','#3c2935','#f0d1b1'],
 corner_mart:['CORNER MART','BREAD   •   PRODUCE   •   DAIRY','#315249','#f5c66c'],
 east_market:['EAST MARKET','FRESH   •   LOCAL   •   DAILY','#584433','#e7c88e'],
 foundry_plant:['FOUNDRY','MOULDING    /    FINISHING','#482c24','#e7a469'],
 west_warehouse:['WEST WAREHOUSE','FREIGHT     •     RECEIVING','#27343c','#c0d4d6'],
 mill_yard_wh:['MILL YARD','STORES    /    NO. 1','#2c353c','#bcd3c6'],
 mill_east_wh:['MILL EAST','STORES    /    NO. 2','#3a392c','#e8c785'],
 mixed_use:['THE FOUNDRY TAP','DRAUGHT    •    ARCADE    •    LIVE MUSIC','#30201e','#ffad73'],
 auto_garage:['AUTO SERVICE','TYRES      /      BRAKES      /      INSPECTION','#203237','#edc879'],
 nite_owl:['NITE  OWL','D I N E R      •      O P E N   A L L   N I G H T','#371e22','#ff9870'],
 commerce_flats:['COMMERCE FLATS','RESIDENTS','#2c3638','#ffd18d'],
 eastview_apts:['EASTVIEW','APARTMENTS','#23342d','#f8d49d']
}
/* S102 s3: one template for every business read as "the same store sign". Each gets its own trade look.
 * window.__s102Signs=false restores the single template. */
const s102On=()=>globalThis.__s102Signs!==false
const own={
 rx_pharmacy:{style:'lightbox',bg:'#eef3ea',ink:'#146c43',sub:'#34423a',mark:'cross',font:'bold {s}px Arial'},
 gas_mart:{style:'band',bg:'#f1e6c8',ink:'#a8231c',sub:'#2b2420',font:'italic 900 {s}px Arial',text:'FOOD  MART',line:'COFFEE    \u2022    ICE    \u2022    SNACKS'}, // the canopy and pylon carry the brand
 corner_mart:{style:'lightbox',bg:'#f4c233',ink:'#9c1b14',sub:'#23201a',font:'900 {s}px Arial'},
 main_w_shop:{style:'planks',bg:'#6e5236',ink:'#f3e2b8',sub:'#f3e2b8',font:'bold {s}px Georgia'},
 main_n_shop:{style:'neon',bg:'#1d1127',ink:'#d9a8ff',sub:'#7ff0df',font:'italic bold {s}px Georgia',text:'SMOKE  SHOP',line:'MAIN NORTH    \u2022    PIPES  \u00b7  PAPERS  \u00b7  SNACKS'},
 east_market:{style:'awning',bg:'#27563a',ink:'#fff3cf',sub:'#fff3cf',font:'bold {s}px Georgia'},
 mixed_use:{style:'neon',bg:'#140f10',ink:'#ff9d4d',sub:'#ffe3b0',font:'bold {s}px Georgia'},
 nite_owl:{style:'neon',bg:'#2a0f14',ink:'#ff5f6d',sub:'#8fe7ff',font:'italic bold {s}px Georgia',mark:'owl'},
 auto_garage:{style:'enamel',bg:'#e8ecec',ink:'#17427a',sub:'#b3261b',font:'900 {s}px Impact'},
 commerce_flats:{style:'stone',bg:'#bdb4a2',ink:'#2e2a24',sub:'#4a443a',font:'{s}px Georgia'},
 eastview_apts:{style:'stone',bg:'#2f4a3c',ink:'#efe4c2',sub:'#efe4c2',font:'{s}px Georgia'},
 west_warehouse:{style:'stencil',ink:'#e9eef0',font:'{s}px Impact'},
 mill_yard_wh:{style:'stencil',ink:'#ecd9a4',font:'{s}px Impact'},
 mill_east_wh:{style:'stencil',ink:'#cfe3cf',font:'{s}px Impact'},
 foundry_plant:{style:'stencil',ink:'#f2dcc0',font:'bold {s}px Georgia',text:'FOUNDRY  &  FORGE  Co.'}
}
const lamped=new Set(['planks','awning','enamel','band'])
function paintOwn(lib,key,o,data,aspect,emission){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=Math.round(1024/aspect)
 const g=cv.getContext('2d'),W=cv.width,H=cv.height
 const text=o.text||data[0],line=o.line||data[1]||''
 let seed=911;const r=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 if(o.style!=='stencil'){g.fillStyle=o.bg;g.fillRect(0,0,W,H)}
 g.textAlign='center';g.textBaseline='middle'
 const say=(t,x,y,size,ink,max,font)=>{g.fillStyle=ink;g.font=(font||o.font).replace('{s}',Math.round(size));g.fillText(t,x,y,max)}
 if(o.style==='planks'){g.fillStyle='#00000040';for(let y=0;y<H;y+=H/4)g.fillRect(0,y,W,3)}
 if(o.style==='band'){g.fillStyle=o.ink;g.fillRect(0,H*.74,W,H*.26)}
 if(o.style==='awning'){for(let x=0;x<W;x+=64){g.fillStyle=(x/64)%2?'#f0e6c4':o.bg;g.fillRect(x,H*.8,64,H*.2)}}
 if(o.style==='enamel'){g.strokeStyle=o.ink;g.lineWidth=16;g.strokeRect(8,8,W-16,H-16)}
 if(o.style==='neon'){g.strokeStyle=o.sub;g.lineWidth=5;g.strokeRect(12,10,W-24,H-20);g.shadowColor=o.ink;g.shadowBlur=18}
 if(o.style==='stencil'){
  say(text,W/2,H*.52,H*.86,o.ink,W-24)
  g.globalCompositeOperation='destination-out' /* flaked paint: the wall shows through */
  for(let i=0;i<1300;i++)g.fillRect(r()*W,r()*H,r()*7+1,r()*3+1)
 }else{
  const sub=line&&o.style!=='enamel'&&o.style!=='awning'
  say(text,W*.5,H*(sub?.4:o.style==='awning'?.42:.5),H*(sub?.56:.64),o.ink,W*(o.mark?.7:.88))
  g.shadowBlur=0
  if(sub)say(line,W*.5,o.style==='band'?H*.875:H*.8,H*(o.style==='band'?.17:.16),o.style==='band'?o.bg:o.sub,W*.82,'bold {s}px Arial')
 }
 if(o.mark==='cross')for(const x of [H*.55,W-H*.55]){g.fillStyle='#1f9d5b';g.fillRect(x-H*.1,H*.2,H*.2,H*.6);g.fillRect(x-H*.3,H*.4,H*.6,H*.2)}
 if(o.mark==='owl')for(const x of [H*.6,W-H*.6]){g.strokeStyle='#ffd45a';g.lineWidth=6;for(const k of [-1,1]){g.beginPath();g.arc(x+k*H*.14,H*.45,H*.13,0,7);g.stroke()}g.beginPath();g.moveTo(x-H*.05,H*.62);g.lineTo(x,H*.74);g.lineTo(x+H*.05,H*.62);g.stroke()}
 const tex=new THREE.CanvasTexture(cv)
 lib.add(key,tex)
 const m=lib.get(key);m.emissiveMap=tex
 m.emissive.setScalar(o.style==='lightbox'?.75:o.style==='neon'?.85:o.style==='stencil'?.3:emission*.7)
 if(o.style==='stencil'){m.alphaTest=.45;m.needsUpdate=true}
 return key
}
export function painted(lib,key,data,aspect,emission=.16){
 const [text,subtitle,bg='#1b3035',ink='#ffd7a0']=data
 const cv=document.createElement('canvas');cv.width=1024;cv.height=Math.round(1024/aspect)
 const g=cv.getContext('2d'),W=cv.width,H=cv.height
 g.fillStyle=bg;g.fillRect(0,0,W,H)
 const wash=g.createLinearGradient(0,0,0,H);wash.addColorStop(0,'#090907aa');wash.addColorStop(.42,'#fffbea15');wash.addColorStop(1,'#00000065')
 g.fillStyle=wash;g.fillRect(0,0,W,H)
 g.strokeStyle=ink;g.lineWidth=3;g.strokeRect(9,8,W-18,H-16);g.lineWidth=1;g.strokeRect(15,14,W-30,H-28)
 g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink
 g.shadowColor=ink;g.shadowBlur=5
 const size=Math.min((subtitle? .524:.64)*H,1390/text.length)
 const industrial=/mill|garage|service|warehouse|foundry|gas/.test(key)
 g.font=(industrial?'900 ':'bold ')+size+'px '+(industrial?'Arial':'Georgia')
 g.fillText(text,W*.5,H*(subtitle? .425:.51),W*.81)
 if(subtitle){
  g.shadowBlur=0;g.font='bold '+Math.min(H*.154,1240/subtitle.length)+'px Arial';g.fillStyle='#f4e5c2';g.fillText(subtitle,W*.5,H*.754,W*.75)
 }
 for(const x of [44,W-44]){
  g.beginPath();g.moveTo(x-11,H/2);g.lineTo(x,H/2-11);g.lineTo(x+11,H/2);g.lineTo(x,H/2+11);g.fill()
 }
 let seed=173
 for(let i=0;i<9000;i++){
  const r=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
  g.fillStyle=r()<.52?'#00000020':'#edcda311';g.fillRect(r()*W,r()*H,r()*2+1,r()*2+1)
 }
 const tex=new THREE.CanvasTexture(cv)
 lib.add(key,tex)
 const m=lib.get(key);m.emissiveMap=tex;m.emissive.setScalar(emission)
 return key
}
export function plate(B,lib,id,x,y,z,w,h,face,data,lit=.24){
 const o=s102On()&&!data?own[id]:null
 const key=o?paintOwn(lib,'lettering-'+id,o,copy[id],w/h,lit):painted(lib,'lettering-'+id,data||copy[id],w/h,lit)
 const front=Math.abs(face)===3,n=Math.sign(face)
 const put=(u,v,f,W,H,D,k,col,opt={})=>front?B.box(x+u,y+v,z+n*f,W,H,D,k,col,opt):B.box(x+n*f,y+v,z+u,D,H,W,k,col,opt)
 if(o?.style==='stencil'){put(0,0,.05,w,h,.01,key,0xffffff,{fit:true,only:face});return}
 put(0,0,0,w+.092,h+.086,.08,'tin',0x372b25)
 put(0,0,.05,w,h,.024,key,0xffffff,{fit:true,only:face})
 if(!o||o.style==='planks')for(let s of [-1,1]){
  put(0,s*(h/2+.014),.047,w+.092,.027,.043,'brass',0xac8659)
  put(s*(w/2+.012),0,.047,.027,h,.043,'brass',0xac8659)
 }
}
export function fascia(B,lib,o,lights,warm){
 const {id,cx:x,cz:z,w,d,doorFace,kind}=o
 if(!copy[id])return
 const n=doorFace==='n'?1:-1,face=n*3,plane=z+n*d/2
 let X=x,Z=plane+n*.294,W=Math.min(w*.53,5.15),H=.586,Y=2.86
 if(kind==='shop'||kind==='warehouse'){Y=3.288+o.levels[0];H=.495;W=Math.min(w*.576,5.18)}
 if(kind==='mixed'){Y=2.91;H=.685;W=4.17;Z=plane-.341}
 if(kind==='garage'){Y=3.293;W=8.08;H=.55;X=x-1;Z=plane+.355}
 if(kind==='diner'){Y=3.96;W=7.26;H=.848;Z=plane-.352}
 if(kind==='gas'){Y=2.859;W=5.19;H=.603;Z=plane+.358}
 if(kind==='apartment'){W=2.424;H=.401;Y=2.62}
 if(id==='rx_pharmacy'){Y=3.405;Z=plane-.24;W=3.26;H=.456}
 if(id==='main_w_shop'){W=2.8;H=.47;Y=2.86}
 plate(B,lib,id,X,Y,Z,W,H,face,null,.51)
 if(!s102On()||lamped.has(own[id]?.style))for(let i=-1;i<=1;i+=2){
  const pos=X+i*W*.385
  B.rod([pos,Y+H*.42,Z],[pos,Y+H*.78,Z+n*.24],.034,'tin',0x31302e,7)
  B.rod([pos,Y+H*.78,Z+n*.24],[pos,Y+H*.57,Z+n*.29],.056,'tin',0x918065,9,.193)
  B.rod([pos,Y+H*.58,Z+n*.29],[pos,Y+H*.535,Z+n*.29],.149,'bulb',0xffdaa0,9)
  lights.push([pos,Y+.13,Z+n*.465,warm,.136,3.52])
 }
}

