import {cases} from './fittings.js'
import {domestic} from './domestic.js'
import {gallery} from './loft.js'
import {commerce,framed,panel} from './stock.js'
import {warm,cool} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.sm2.1-bc805b890d9e/library/light/bounce.js'
import {plate} from './signs.js'
const oak=0x9c6b46,walnut=0x5a3929,cream=0xffe9c2,brass=0xc4935e,ink=0x2e3034
const fabric=[0x5b7971,0x8f5845,0x647a89,0x7c6e54,0x936458]
const eq=(a,b)=>Math.abs(a-b)<.009
function padding(B,x,y,z,w,d,color,seed=0){
 // Crown and sewn dimples on cushions. Upper surface faces +Y.
 const at=(i,j)=>{
  const u=i/16,v=j/12
  return [x+w*(u-.5),y+.008+.041*(Math.sin(u*Math.PI)*Math.sin(v*Math.PI))**.42+.006*Math.sin(13*u+seed)*Math.cos(27*v)-.008*Math.cos(u*Math.PI*8)*Math.cos(v*Math.PI*6),z+d*(v-.5)]
 }
 for(let i=0;i<16;i++)for(let j=0;j<12;j++){
  const a=at(i,j),b=at(i,j+1),p=at(i+1,j+1),q=at(i+1,j)
  const uv=(i,j)=>[w*i/10,d*j/8]
  B.triangle('wool',color,a,b,p,[uv(i,j),uv(i,j+1),uv(i+1,j+1)])
  B.triangle('wool',color,p,q,a,[uv(i+1,j+1),uv(i+1,j),uv(i,j)])
 }
 B.box(x,y-.011,z,w,.028,d,'wool',color)
}
function bed(B,b,head,color,apt){
 const {X,Z,W,L,hi}=b
 const y=hi+(apt?.013:.067)
 const span=L*(apt?.64:.656),z=Z-head*(L-span)*.47
 padding(B,X,y,z,W-.023,span,color,Z)
 for(const s of [-1,1]){
  B.box(X+s*(W/2-.015),y-.073,z,.033,.167,span,'wool',color)
  B.box(X+s*(W/2-.015),y-.144,z,.037,.017,span,'wool',cream)
  B.box(X+s*W*.222,hi+(apt?.082:.074),Z+head*L*.318,Math.min(.597,W*.427),apt?.168:.139,L*.212,'wool',0xe8decc)
  padding(B,X+s*W*.222,hi+(apt?.18:.147),Z+head*L*.318,Math.min(.6,W*.43),L*.218,0xf8edda,s)
 }
 B.box(X,y+.051,z+head*(span/2-.056),W-.018,.052,.121,'wool',0xeee4cf)
 for(let i=0;i<3;i++)B.box(X,y+.062,z-head*(span*.28+.047*i),W-.033,.018,.028,'wool',i===1?cream:0xc79d68)
}
function cabinet(B,b,dir){
 const {X,Y,Z,W,H,L,hi}=b
 const n=W>1.32?3:2,step=(W-.077)/n
 B.box(X,hi+.017,Z,W+.036,.038,L+.03,'oak',oak)
 for(let i=0;i<n;i++){
  const x=X-W/2+.0385+step*(i+.5)
  B.box(x,Y+.027,Z+dir*(L/2+.012),step-.016,H-.118,.023,'grain',walnut,{vertical:true})
  B.box(x,Y+.02,Z+dir*(L/2+.027),step-.089,H-.218,.013,'grain',oak,{vertical:true})
  B.box(x,Y+.16*H,Z+dir*(L/2+.054),.134,.023,.035,'brass',brass)
 }
 B.box(X,hi-.052,Z+dir*(L/2+.019),W,.04,.048,'grain',oak)
}
function pendant(B,x,top,z,lights,shade=0x415746,low=.42){
 const bottom=top-low
 B.rod([x,top+.026,z],[x,top-.039,z],.169,'tin',ink,9)
 B.rod([x,top,z],[x,bottom+.095,z],.023,'tin',ink,6)
 B.rod([x,bottom+.175,z],[x,bottom,z],.101,'tin',shade,14,.406)
 B.rod([x,bottom+.012,z],[x,bottom-.012,z],.401,'brass',brass,14)
 B.rod([x,bottom-.012,z],[x,bottom-.028,z],.363,'bulb',0xffda95,14)
 B.rod([x,bottom-.029,z],[x,bottom-.078,z],.131,'bulb',0xffecbf,9,.073)
 lights.push([x,bottom-.212,z,warm,.206,4.3])
}
function bottle(B,x,y,z,col,H=.29){
 const Y=t=>[x,y+t*H,z]
 B.rod(Y(0),Y(.62),.092,'tin',col,8)
 B.rod(Y(.62),Y(.79),.092,'tin',col,8,.036)
 B.rod(Y(.79),Y(1),.034,'tin',col,8)
 B.rod(Y(.96),Y(1.03),.04,'brass',brass,8)
 B.rod(Y(.182),Y(.483),.096,'coach',0xe8c486,8)
}
function taproom(B,lib,props,lights){
 // 2.6 m bottle wall on the south side. Independent shelves above the existing solid.
 const bx=44.6,spirit=[0x455d38,0x7f4520,0x346463,0x6e2c1b]
 for(const side of [-1,1])B.box(bx+side*1.266,1.136,16.439,.104,2.253,.142,'grain',oak,{vertical:true})
 B.box(bx,1.16,16.38,2.47,1.99,.023,'grain',0x38291f)
 for(let row=0;row<4;row++){
  const y=.446+row*.448
  B.box(bx,y,16.479,2.48,.051,.204,'oak',oak)
  B.box(bx,y+.021,16.586,2.49,.016,.018,'brass',brass)
  for(let j=0;j<11;j++)if((j+5*row)%7!==0){
   bottle(B,bx-1.001+j*.196,y+.026,16.49,spirit[(j*3+row)%4],.25+((row+j)%4)*.026)
  }
  if(row>0)B.box(bx,y-.04,16.539,2.26,.013,.029,'bulb',0xe09946)
 }
 // Encapsulate the six original block bottles without changing the counter or stools.
 for(let j=0;j<6;j++)bottle(B,bx-.85+j*.34,1.13,17.52,spirit[j%4],.39)
 for(let j=0;j<5;j++)bottle(B,bx-.90+j*.42,2.2,16.25,spirit[j%4],.321)
 B.box(bx,.556,17.934,2.4,1.012,.032,'grain',walnut)
 for(let j=0;j<5;j++)B.box(bx-.944+j*.472,.572,17.965,.421,.769,.038,'oak',oak)
 B.box(bx,1.148,17.6,2.49,.044,.757,'oak',0xc28e59)
 B.rod([43.43,.237,18.051],[45.758,.237,18.051],.041,'brass',brass)
 for(let x of [43.56,44.6,45.61])B.rod([x,.23,17.946],[x,.23,18.065],.038,'brass',brass)
 // West half has a double height void above this bar. Wall anchors support both shades.
 for(const x of [43.885,45.273]){
  B.rod([x,2.817,15.15],[x,2.817,17.594],.039,'brass',0x9a7652)
  B.rod([x,3.294,15.151],[x,2.819,17.335],.022,'tin',ink)
  pendant(B,x,2.808,17.59,lights,0x507560,.495)
 }
 lights.push([44.72,1.61,16.941,warm,.225,3.72],[45.2,1.9,21.86,[3.31,.57,1.36],.132,3.25])
 for(const b of props){
  const {X,Z,W,L,H,hi}=b
  if(eq(W,L)&&W<.4&&W>.24&&H<.14){
   B.rod([X,hi-.076,Z],[X,hi+.015,Z],W*1.065,'coach',0x713d32,13)
   B.rod([X,hi+.012,Z],[X,hi+.031,Z],W*1.023,'coach',0x96533f,13)
   B.rod([X,.045,Z],[X,.088,Z],.289,'brass',0x6b5543,11)
  }
  if(eq(W,L)&&W>.74&&W<1&&H<.09){
   B.box(X,hi+.015,Z,W+.015,.032,W+.015,'oak',0xb78352)
   for(let j=0;j<2;j++)B.rod([X-.201+j*.34,hi+.032,Z+.07],[X-.201+j*.34,hi+.04,Z+.07],.133,'coach',0xcfa970,9)
   if(W>.9)bottle(B,X+.149,hi+.04,Z+.07,0x397168,.256)
  }
 }
 plate(B,lib,'tap-list',46.94,1.77,15.213,1.24,1.06,3,['TAP LIST','LAGER   /   STOUT   /   RYE','#1e332d','#f3d4aa'])
 plate(B,lib,'tap-projection',41.771,2.78,20,2.95,.471,-1,['THE FOUNDRY TAP','','#311d1a','#ffc481'],.56)
}
import {island36} from './diner36.js'
export function interior(B,lib,o,props,floors,lights,h){
 const {cx:x,cz:z,id,w,d,levels,kind}=o
 if(!levels.length||id==='3_willow'||id==='boarded_18')return {kept:true}
 const apt=kind==='apartment',home=['house','manor','cabin'].includes(kind),trade=['garage','warehouse','wing'].includes(kind)
 const result={beds:0,cases:0,seats:0,floors:0}
 const nameSeed=id.split('').reduce((a,b)=>a+b.charCodeAt(0),0)
 for(const [i,lo] of levels.entries()){
  const next=levels[i+1]??lo+(home?(i?2.5:2.9):apt?2.75:kind==='mixed'?2.6:3.29)
  const color=fabric[(i+nameSeed)%fabric.length]
  const area=props.filter(b=>b.lo>lo-.055&&b.lo<next-.16&&b.hi<next+.05)
  const slabs=floors.filter(b=>Math.abs(b.hi-lo-.045)<.023)
  for(const b of slabs){
   if(!trade&&!apt&&kind!=='mixed'&&!home)continue
   if(id==='7_willow'||id==='pond_cabin'&&b.W>w||b.W>w+.1||b.L>d+.1)continue
   const mat=trade?'course':(apt||kind==='mixed')&&!i?'enamel':'oak'
   if(kind==='mixed'&&!i)continue
   B.box(b.X,b.hi+(home&&!i?.014:0),b.Z,b.W-(home?.0001:.014),.022,b.L-(home?.0001:.014),mat,trade?0x978c7e:mat==='oak'?(home&&!i?0x9d744d:0xc79969):0xbfb59e,{only:2,step:.573,turn:!!(i%2)})
   result.floors++
  }
  lights.push([x,Math.min(lo+2.15,next-.46),z,trade?cool:warm,.147,5.36])
  if(apt){
   for(const s of [-1,1]){
    const X=x+s*w*.22
    lights.push([X,lo+2.11,z+1.47,warm,.158,4.26],[X,lo+2.02,z-2.19,cool,.142,4.22])
   }
  }
  for(const b of area){
   const {X,Y,Z,W,H,L,hi}=b
   if(id==='nite_owl'&&eq(W,5.2)&&eq(H,1.05)&&eq(L,.75))island36(B,b)
   if(home&&eq(H,.68)&&L>1.74&&L<2.04&&W>=.99){
    bed(B,b,kind==='manor'?1:Z>z?1:-1,color,false);result.beds++
   }else if(apt&&eq(W,1.7)&&eq(L,1.15)&&eq(H,.48)){
    bed(B,b,1,color,true);result.beds++
   }else if(apt&&eq(W,1.9)&&eq(H,.7)&&eq(L,.85)){
    for(const s of [-1,1]){
     padding(B,X+.445*s,hi+.024,Z,.869,.72,color,s)
     B.box(X+.438*s,hi+.119,Z-.307,.824,.295,.141,'wool',color,{rot:[-.14,0,0]})
    }
    result.seats++
   }else if((home||kind==='mixed'||trade||apt)&&W>=.95&&W<=3.19&&L>.38&&L<.8&&H>.79&&H<1.82&&!(kind==='mixed'&&!i)){
    if(id!=='commerce_flats'||Math.abs(X-55.7075)>.01||Math.abs(Z-24.44)>.01||lo<3||lo>4){cabinet(B,b,Z>z?-1:1);result.cases++}
   }else if(home&&W>=1.65&&W<=2.23&&H>.71&&H<=.88&&L>.73&&L<=1.05){
    const dir=Z>z?1:-1
    for(const s of [-1,1]){
     padding(B,X+s*W*.241,hi+.011,Z-dir*.042,W*.46,L*.692,color,s)
     B.box(X+s*W*.232,hi+.107,Z+dir*(L*.355),W*.456,.311,.146,'wool',color,{rot:[dir*.13,0,0]})
    }
    B.box(X,hi-.282,Z-dir*(L/2+.007),W,.416,.018,'wool',color)
    result.seats++
   }else if(kind==='diner'&&eq(W,2.1)&&eq(H,.45)){
    padding(B,X,hi+.012,Z,2.067,.496,0x964639,X)
    B.box(X,Y,Z,2.137,H-.12,L+.028,'enamel',0x87382c)
    result.seats++
   }else if(kind==='diner'&&eq(W,1.6)&&eq(H,.06)){
    B.box(X,hi+.012,Z,1.625,.029,.832,'enamel',0xe2d4b6)
    for(let s of [-1,1]){
     B.box(X+s*.83,hi-.012,Z,.024,.052,.83,'tin',0xd1c2a5)
     B.rod([X+.467,hi+.028,Z+s*.092],[X+.467,hi+.143,Z+s*.092],.081,'coach',s>0?0xe4d3ba:0x7b3c29)
    }
    pendant(B,X,3.063,Z,lights,0x873d31,.689)
   }else if((kind==='shop'||kind==='gas'||trade)&&H<.061&&Math.max(W,L)>2.01&&Math.min(W,L)>.28&&Math.min(W,L)<.78){
    const along=L>W
    for(const s of [-1,1]){
     B.box(X+(along?s*(W/2+.009):0),Y,Z+(along?0:s*(L/2+.009)),along?.02:W,.062,along?L:.02,'enamel',id==='rx_pharmacy'?0x548776:0xb18650)
     for(let j=-2;j<=2;j++)B.box(X+(along?s*(W/2+.023):j*.36),Y,Z+(along?j*.577:s*(L/2+.023)),along?.012:.117,.039,along?.116:.012,'coach',0xeee3c7)
    }
   }
  }
  if(trade){
   const top=lo+(id==='auto_garage'?3.39:id==='manor_bay'?2.95:id==='hillside_bay'?2.762:3.12)
   for(const s of [-1,1]){
    const X=x+s*w*.214
    B.box(X,top-.076,z,.126,.167,d-.5,'tin',0x4b5557)
    B.box(X,top-.176,z,.197,.051,1.728,'enamel',0x62695c)
    B.box(X,top-.211,z,.131,.032,1.578,'bulb',0xcce3d2)
    lights.push([X,top-.459,z,cool,.206,4.72])
   }
  }else if(home&&id!=='7_willow'){
   const top=id==='pond_cabin'?2.48:id==='31_oak_manor'?(i?5.593:2.89):next-.15
   const X=x+.174*w,Z=z+.191*d
   const supported=i||!levels[1]||floors.some(s=>s.hi>next&&s.hi<next+.13&&Math.abs(X-s.X)<s.W/2&&Math.abs(Z-s.Z)<s.L/2)
   if(supported)pendant(B,X,top,Z,lights,color,.297)
  }
 }
 if(kind==='mixed'){taproom(B,lib,props,lights);gallery(B,props,lights)}
 cases(B,props,lights,o)
 result.interior=domestic(B,o,props,floors,h,lights)
 if(trade||['shop','gas','mixed'].includes(kind))result.shop=commerce(B,lib,o,props,lights)
 return result
}
