import {DistrictSurface as D} from './homes/src/surfaces.js'
import {bake,warm,cool} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.sm2.1-bc805b890d9e/library/light/bounce.js'
import {plate,fascia} from './signs.js'
import {sites} from './sites.js'
import {framed,panel} from './stock.js'
import {interior} from './rooms.js'
const palette={
 mixed_use:[0x9a624a,0xe5c18b,0x234746],nite_owl:[0xe6cfb6,0xeddfc5,0x84332a],
 rx_pharmacy:[0xcf9c83,0xf2ead6,0x2a5a51],main_n_shop:[0xb48677,0xedddbb,0x594757],
 main_w_shop:[0x938475,0xe6cfad,0x63473a],gas_mart:[0xccad83,0xf5e8c8,0x743e32],
 eastview_apts:[0xbc7864,0xe1d1aa,0x3b534c],commerce_flats:[0x9e9488,0xe0ceb6,0x393947],
 '9_creek':[0x82aaa1,0xf2ebd4,0x435754],'22_oak':[0xd8ae75,0xf5e7c6,0x5b483f],
 '31_oak_manor':[0xb47a66,0xe9dabd,0x394746],pond_cabin:[0xa28159,0xe4c592,0x3f5039],
 corner_mart:[0xd1b398,0xe9dfbf,0x365349],east_market:[0xbc9367,0xe9d7be,0x782d27]
}
const wings=[
 {id:'manor_bay',name:'Oak carriage house',cx:11.15,cz:46.8,w:8.6,d:6.4,levels:[0],kind:'wing',doorFace:'s'},
 {id:'hillside_bay',name:'Hillside workshop',cx:-17.3,cz:45,w:5.4,d:5,levels:[0],kind:'wing',doorFace:'w'}
]
const near=(a,b)=>Math.abs(a-b)<.002
// S102 o7: these are rebuilt in the engine with their own facades and rooms, so the shared kiln skin, trim and sign stay off them.
const rebuilt=()=>window.__s102Buildings===false?new Set():new Set(['eastview_apts','commerce_flats','5_willow','7_willow','14_hillside','hillside_bay','15_hillside','west_warehouse','mill_yard_wh','mill_east_wh','gas_mart','foundry_plant'])
// S102 o7: every other shell wore the same kiln brick, quoins and cornice. Each now has its own wall finish and edge detail; brick stays on the
// bar, the foundry, the manor and two rim blocks. [surface, wall tint, light trim, dark trim, edge: 'quoin' | 'board' | 'plain']
const coats={
 rx_pharmacy:['lime',0xc4d2c4,0xf0efe2,0x2a5a51,'plain'],main_w_shop:['lap',0x7a6048,0xe0cda2,0x3e2f24,'board'],
 main_n_shop:['lime',0x7d6a86,0xe6d6bd,0x3f2f49,'plain'],corner_mart:['kiln',0xe2d4b4,0xf1e6c6,0x8c2a20,'plain'],
 east_market:['lap',0x86a083,0xf0e8cc,0x27563a,'board'],nite_owl:['enamel',0xd9d6c8,0xc3c9cc,0x9a2f2a,'plain'],
 auto_garage:['course',0xd5d8d4,0xe6e8e4,0x2b4f7c,'plain'],foundry_plant:['kiln',0x6f5a50,0xb3a288,0x3a3733,'quoin'],
 '9_creek':['lap',0x7f9ea6,0xf2ebd4,0x37505a,'board'],'22_oak':['lap',0xd8b878,0xf5e7c6,0x5b483f,'board'],
 '31_oak_manor':['kiln',0x96584a,0xe9dabd,0x2f3d3b,'quoin'],pond_cabin:['grain',0x8a6440,0xc9a878,0x3f5039,'board'],
 rim33:['kiln',0x8a6a5c,0xcbbba0,0x3a4146,'quoin'],rim34:['lap',0x9c4c38,0xe3d8c0,0x45302a,'board'],rim35:['lime',0xb9ab90,0xe5dcc4,0x4a5a48,'plain'],
 rim36:['course',0xa5aaa4,0xd5d6cc,0x46545a,'plain'],rim37:['lime',0x9fb0b0,0xe8e4d4,0x3d5560,'plain'],rim38:['kiln',0xc6b193,0xefe4c8,0x6b3a34,'quoin'],
 rim39:['course',0x8f8a7a,0xd2cab4,0x54483a,'plain'],main_n_pier:['lime',0xc9b48c,0xf0e4c4,0x23443c,'plain'],diner_east_seal:['enamel',0xcfccbe,0xc3c9cc,0x9a2f2a,'plain'],
 bwy_e_pier:['course',0xb0a894,0xe2dac4,0x4a4540,'plain'],park_edge_shed:['lap',0x6f8a66,0xe6e2cc,0x36482f,'board'],mill_apron_shed:['lap',0x8a5a44,0xdccdb0,0x3c2e26,'board'],
 mill_svc_seal:['course',0x9aa6a8,0xd8dcd6,0x3a5058,'plain'],yard_e_seal:['lime',0xa8a08c,0xdcd6c0,0x4c443a,'plain'],manor_bay:['kiln',0x96584a,0xe9dabd,0x2f3d3b,'quoin']
}
function axisBox(B,face,plane){
 const z=Math.abs(face)===3,n=Math.sign(face)
 return (a,y,offset,w,h,d,k,tint,opt)=>z?B.box(a,y,plane+n*offset,w,h,d,k,tint,opt):B.box(plane+n*offset,y,a,d,h,w,k,tint,opt)
}
export function architecture(c,lib){
 const h=c.host,inventory=[],detailed=new Set(h.catalogColliders),own=rebuilt()
 for(const site of [...sites,...wings]){
  const o={...site}, {cx:x,cz:z,w,d,id,kind}=o
  if(own.has(id)){inventory.push([id,'engine built']);continue}
  const hero=['3_willow','7_willow','boarded_18'].includes(id),neighbor=['5_willow','14_hillside','15_hillside'].includes(id)
  const sealed=kind==='sealed',apt=kind==='apartment',home=['house','manor','cabin'].includes(kind)
  const trade=['warehouse','garage','wing'].includes(kind)
  const coat=window.__s102Buildings===false?null:coats[id]
  const old=palette[id]||(trade?[0x9f917b,0xdacdb0,0x39505a]:[0xb8977f,0xe5d3b5,0x415154]),[brick,cream,trim]=coat?coat.slice(1,4):old,[,inCream,inTrim]=old
  const B=D.batch(lib),lights=[]
  const inside=(X,Z)=>Math.abs(X-x)<w/2+.024&&Math.abs(Z-z)<d/2+.024
  const props=[],walls=[],floors=[]
  for(const a of h.colliders){
   const W=a.maxX-a.minX,H=a.maxY-a.minY,L=a.maxZ-a.minZ
   const X=a.minX+W/2,Z=a.minZ+L/2,Y=a.minY+H/2
   if(!inside(X,Z)||a.maxY<0||a.minY<-.28)continue
   const b={X,Y,Z,W,H,L,lo:a.minY,hi:a.maxY}
   if(a.kind==='prop'&&!detailed.has(a))props.push(b)
   if(a.stand&&H<.26&&((W>.48&&L>.48)||(home&&a.kind==='generic'&&near(H,.05)&&Math.min(W,L)>.035&&Math.max(W,L)>.48))&&a.maxY>.002&&a.kind!=='prop'&&a.kind!=='stairTop')floors.push(b)
   if(!a.solid||a.kind!=='generic'||H<.105)continue
   const side=near(Math.abs(X-x),w/2)&&W>=.295&&W<=.345
   const front=near(Math.abs(Z-z),d/2)&&L>=.295&&L<=.345
   if(!front&&!side)continue
   if(side&&near(X,-17)&&(id==='rx_pharmacy'||id==='main_w_shop'))continue
   walls.push({...b,face:front?3*Math.sign(Z-z):Math.sign(X-x)})
  }
  if(id==='diag_out_n'){
   const anchors=h.colliders.filter(a=>a.kind==='wall'&&a.minX>26&&a.maxX<34&&a.minZ>72&&a.maxZ<80&&near(a.maxY-a.minY,3))
   if(anchors.length===5){
    const y=anchors[0].minY,q=D.batch(lib)
    for(const n of [-1,1]){
     q.box(0,y+1.5,n*2,6,3,.021,'lap',0x7e9084,{only:n*3,step:.73})
     q.box(n*3,y+1.5,0,.021,3,4,'lap',0x7e9084,{only:n,step:.73})
     q.box(0,y+2.91,n*2,6.25,.163,.195,'grain',0xd7ccae)
     q.box(n*3,y+2.91,0,.194,.163,4.12,'grain',0xd7ccae)
     for(const t of [-1,1])q.box(n*2.964,y+1.5,t*1.986,.172,3,.172,'grain',0x403931)
     for(let j=0;j<8;j++)q.box(n*3.045,y+1.68+j*.082,0,.105,.066,1.38,'tin',0x465457)
    }
    const g=q.finish('North outbuilding');g.position.set(x,0,z);g.rotation.y=Math.PI/4
    bake(g,[],[.113,.122,.124]);c.local(g,58)
    inventory.push([id,anchors.length,{rotated:true}]);continue
   }
  }
  if(!walls.length){inventory.push([id,'no matching shell']);continue}
  const bottom=Math.min(...walls.map(b=>b.lo)),height=Math.max(...walls.map(b=>b.hi))
  o.levels=o.levels.map(y=>bottom+(id==='31_oak_manor'&&y?3.05:y))
  const apertures=[...h.glasses,...h.doors].filter(a=>inside(a.x,a.z))
  const outside=coat?coat[0]:kind==='cabin'||id==='22_oak'||id==='9_creek'||id==='rim34'||id==='rim36'?'lap':trade?'course':'kiln'
  if(!hero&&!neighbor){
   for(const {X,Y,Z,W,H,L,face,lo,hi} of walls){
    const front=Math.abs(face)===3,n=Math.sign(face),plane=front?Z:X,mid=front?X:Z,W0=front?W:L,T=front?L:W
    const put=axisBox(B,face,plane)
    const outline=H>.9&&lo<.12
    // Match the host's separate sill, lintel and pier boxes. The wall is never projected over a hole.
    const ao=(p)=>.72+.28*Math.min(1,Math.max(0,p[1]-bottom)*1.7)
    put(mid,Y,0,W0,H,T,outside,brick,{only:face,skin:.006,step:.63,ao})
    if(!sealed){
     const lining=kind==='mixed'&&Y<3.1?'kiln':kind==='cabin'?'grain':trade?'course':apt&&Y>3.3&&face===3?'briar':'lime'
     const tint=kind==='mixed'&&Y<3.1?0xb68261:kind==='cabin'?0xdbac79:apt&&Y>5.95?0xc9d8d0:inCream
     put(mid,Y,0,W0,H,T,lining,tint,{only:-face,skin:.006,step:.63})
     if(H>.51&&o.levels.some(y=>near(y,lo))){
      put(mid,lo+.137,-T/2-.021,W0,.168,.029,'grain',inTrim)
      put(mid,lo+.22,-T/2-.022,W0,.026,.043,'grain',inCream)
      if(!(kind==='mixed'&&lo>2)&&!home&&H>.94){
       const cap=trade?.68:.886
       put(mid,lo+cap/2+.1,-T/2-.011,W0,cap-.2,.009,trade?'enamel':'grain',inTrim,{only:-face,step:.56,vertical:true})
       put(mid,lo+cap,-T/2-.029,W0,.056,.045,'grain',trade?0xbe8e4c:inCream)
       for(let j=1;j<Math.floor(W0/.54);j++)put(mid-W0/2+.54*j,lo+cap/2+.11,-T/2-.022,.033,cap-.22,.022,'grain',inTrim)
      }
     }
    }
    if(outline){
     put(mid,bottom+.2,T/2+.019,W0,.293,.027,'course',trade?0x716954:0x857a6b,{only:face,step:.81})
     put(mid,bottom+.369,T/2+.029,W0,.049,.049,'grain',trim)
    }
    if(H>1.27&&W0>1.21&&lo<.12&&kind!=='diner'){
     put(mid-.083,lo+H*.67,T/2+.017,W0*.66,H*.62,.002,'runoff',0x928369,{only:face,fit:true})
    }
   }
   for(const face of [-3,3,-1,1]){
    const front=Math.abs(face)===3,plane=(front?z:x)+Math.sign(face)*(front?d:w)*.5,mid=front?x:z,len=front?w:d
    const match=walls.filter(a=>a.face===face)
    if((kind==='mixed'&&face===1)||(id==='hillside_bay'&&face===-1))continue
    if(!match.length)continue
    const t=(front?match[0].L:match[0].W)/2,put=axisBox(B,face,plane)
    const top=Math.max(...match.map(a=>a.hi))
    for(const s of [-1,1]){
     const axis=mid+s*(len/2-.164)
     if(apertures.some(a=>a.axis===(front?'z':'x')&&near(front?a.z:a.x,plane)&&Math.abs((front?a.x:a.z)-axis)<a.w/2+.185))continue
     if(!coat||coat[4]==='quoin')put(axis,(bottom+top)/2,t*.39,.321,top-bottom,.247,'course',trim)
     if(coat&&coat[4]==='plain')continue
     put(axis,(bottom+top)/2,t+.035,.171,top-bottom-.042,.06,'grain',trade?0x67594e:cream,{vertical:true})
     if(!coat||coat[4]==='quoin')for(let y=bottom+.32;y<top-.2;y+=.56)put(axis,y,t+.073,.192,.042,.027,'grain',trim)
    }
    for(const [y,H,D,col] of [[top-.104,.128,.124,trim],[top-.02,.063,.197,cream],[top-.199,.038,.082,cream]]){
     put(mid,y,t+.01,len+.287,H,D,'grain',col,{step:1.16})
    }
    for(const y of o.levels.slice(1)){
     put(mid,y-.058,t+.014,len-.041,.107,.072,'course',cream)
     put(mid,y+.026,t+.023,len-.04,.034,.047,'grain',trim)
    }
    for(const a of apertures){
     if(a.axis!==(front?'z':'x')||!near(front?a.z:a.x,plane))continue
     const along=front?a.x:a.z,door=!!a.id,lo=door?a.y:a.y-a.h*.5,hi=lo+a.h
     if(lo<bottom-.08||hi>top+.05)continue
     for(const sign of [-1,1]){
      const jamb=along+sign*(a.w/2+.064)
      put(jamb,lo+a.h/2,t+.044,.089,a.h+.09,.079,'grain',trim,{vertical:true})
      put(jamb,lo+a.h/2,-t-.034,.092,a.h+.064,.054,'grain',cream,{vertical:true})
     }
     put(along,hi+.071,t+.058,a.w+.27,.103,.113,'grain',cream)
     put(along,hi+.14,t+.061,a.w+.355,.04,.139,'grain',trim)
     if(!door){
      put(along,lo-.076,t+.072,a.w+.275,.085,.177,'course',cream)
      put(along,lo-.068,-t-.035,a.w+.165,.072,.086,'grain',trim)
     }else{
      const lamp=along-a.w*.5-.24
      if(!match.some(u=>Math.abs((front?u.X:u.Z)-lamp)<(front?u.W:u.L)/2-.081&&u.lo<lo+.25&&u.hi>lo+2.04))continue
      put(lamp,lo+1.819,t+.044,.172,.34,.085,'tin',trim)
      put(lamp,lo+1.82,t+.15,.12,.198,.129,'bulb',0xffcf86)
      for(let s of [-1,1])put(lamp,lo+1.82+s*.124,t+.15,.21,.044,.186,'brass',0x786042)
      const v=plane+Math.sign(face)*(t+.43)
      lights.push([front?lamp:v,lo+1.77,front?v:lamp,warm,.184,3.66])
      if(home&&lo<.1){
       const sign=front?plane+Math.sign(face)*(t+.06):lamp
       plate(B,lib,id+'-number'+face,front?lamp:plane+Math.sign(face)*(t+.06),lo+1.403,sign,.331,.211,face,[id==='pond_cabin'?'PINE':o.name.split(' ')[0],'','#173028','#ffe0a4'])
      }
     }
    }
   }
   if(sealed)closed(B,lib,o,bottom,height,lights)
   else fascia(B,lib,o,lights,warm)
  }
  // Keep glazing, wall skins, sign boards and their cornices visible at the
  // full facade range. Switch off the small fittings beyond the street.
  const R=D.batch(lib)
  const detail=interior(R,lib,o,props,floors,lights,h)
  const furniture=R.finish('Furniture • '+o.name)
  if(furniture.children.length){
   bake(furniture,lights,[.139,.143,.15])
   c.local(furniture,Math.min(38,16+Math.hypot(w,d)*.57))
  }
  const group=B.finish('District • '+o.name)
  if(group.children.length){
   bake(group,lights,[.139,.143,.15]);c.local(group,sealed?51:52)
  }
  inventory.push([id,walls.length,detail,group.children.length+furniture.children.length,lights.length])
 }
 c.notes.push(['sites',inventory])
}
function closed(B,lib,o,base,top,lights){
 const {cx:x,cz:z,w,d,id,doorFace}=o
 const face=({s:-3,n:3,e:1,w:-1})[doorFace]||-3,front=Math.abs(face)===3
 const mid=front?x:z,len=front?w:d,plane=(front?z:x)+Math.sign(face)*(front?d:w)*.5
 const put=axisBox(B,face,plane)
 const narrow=len<2.5,W=Math.min(len-.56,3.83),H=Math.min(top-base-.79,2.14)
 const civic=['rim35','rim38','main_n_pier','mill_svc_seal','rim36','park_edge_shed'].includes(id)
 if(civic){
  const size=Math.min(W,id==='main_n_pier'?1.38:2.263)
  const park=id==='park_edge_shed',y=base+1.187
  put(mid,y,.215,size+.143,2.043,.067,'grain',0x4a4237)
  put(mid,y,.257,size,1.891,.049,'grain',0x365053,{vertical:true})
  if(id==='mill_svc_seal'||id==='rim36'){
   for(let j=-7;j<=7;j++)put(mid,y+j*.104,.302,size-.135,.058,.083,'tin',0x86928b)
   for(const s of [-1,1])put(mid+s*size*.244,y,.343,.037,1.76,.027,'tin',0x343e3b)
  }else{
   const sheet=id==='main_n_pier'?13:id==='rim38'?15:id==='park_edge_shed'?10:12
   put(mid,y,.302,size-.114,1.792,.035,'oak',0x5a432d)
   put(mid,y,.331,size-.171,1.752,.022,'grain',0x302c24)
   panel(B,front?mid:plane+Math.sign(face)*.352,y+(park?.314:0),front?plane+Math.sign(face)*.352:mid,size-.244,park?.93:1.68,face,sheet)
   put(mid,y+1.047,.327,size+.212,.09,.241,'tin',0x485e56)
   put(mid,y+.984,.398,size*.76,.028,.054,'bulb',0xe2bf83)
   const a=plane+Math.sign(face)*.662
   lights.push([front?mid:a,y+.628,front?a:mid,warm,.19,2.83])
  }
  if(len>4.5){
   for(const s of [-1,1]){
    const u=mid+s*(len*.332)
    put(u,y,.201,len*.149,1.38,.049,'grain',0x352f2a)
    for(let j=-5;j<=5;j++)put(u,y+j*.111,.257,len*.133,.052,.081,'tin',0x465353)
   }
  }
 }else if(W>.7){
  put(mid,base+H/2+.079,.204,W,H,.048,'grain',0x353e3b,{vertical:true})
  for(let j=0;j<12;j++)put(mid,base+.098+(H-.09)*j/12,.236,W-.11,.039,.042,'tin',0x5a635f)
  for(const s of [-1,1])put(mid+s*W/2,base+H/2+.072,.243,.073,H+.064,.081,'tin',0x756353)
 }
 if(top>3.55){
  for(let i=-1;i<=1;i++){
   put(mid+i*len*.26,top-.99,.21,len*.21,.85,.06,'grain',0x282c2e)
   for(let j=-1;j<=1;j++)put(mid+i*len*.26+j*len*.059,top-.99,.244,len*.049,.72,.016,'enamel',0x576361)
  }
 }
 const label=({main_n_pier:'POST',park_edge_shed:'PARK STORE',mill_apron_shed:'GROUNDS',mill_svc_seal:'PUMP 04',yard_e_seal:'SERVICE',bwy_e_pier:'BROADWAY',diner_east_seal:'12',rim33:'FREIGHT',rim34:'LIVERY',rim35:'TRAILS',rim36:'POWER',rim38:'HOTEL',rim39:'RECEIVING'})[id]||'DEPOT '+id.slice(-2)
 if(['main_n_pier','bwy_e_pier'].includes(id)){
  const s=id==='main_n_pier'?1:-1
  const X=x+s*(w/2+.217)
  const putSide=axisBox(B,s,x+s*w/2)
  for(const n of [-1,1]){
   putSide(z+n*d*.41,base+1.546,.199,.201,2.911,.118,'course',0x837466)
   putSide(z+n*d*.41,base+.42,.223,.351,.445,.144,'course',0xb49970)
  }
  if(id==='main_n_pier'){
   plate(B,lib,'post-side',X,base+1.941,z,3.758,.684,s,['DISTRICT POST','PARCEL OFFICE    •    MAIN STREET','#15423b','#dec8a1'])
   for(let j=-1;j<=1;j++)framed(B,X,base+1.033,z+j*1.26,1.101,.643,s,13)
  }else framed(B,X,base+1.42,z,1.087,1.172,s,11)
 }
 const off=plane+Math.sign(face)*.289
 const hanging=id==='rim33'?-2.385:id==='rim38'?-2.179:0
 if(hanging){
  plate(B,lib,id,mid+hanging,base+2.573,off,2.41,.449,face,[label,'','#26312e','#e3bc80'],.22)
  return
 }
 plate(B,lib,id,front?mid:off,base+2.573,front?off:mid,Math.min(len-.12,Math.max(1.21,len*.47,id==='park_edge_shed'?3.05:0),3.5),.49,face,[label,'','#26312e','#e3bc80'],.22)
}
