import {framed,panel} from './stock.js'
import {warm} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/library/light/bounce.js'
const brass=0x976d43,oak=0x785039
function wallTools(B,face,plane,mid){
 const front=Math.abs(face)===3,n=Math.sign(face)
 const point=(u,y,dist)=>front?[mid+u,y,plane+n*dist]:[plane+n*dist,y,mid+u]
 return {point,put:(u,y,t,w,h,d,k,col,opt)=>B.box(...point(u,y,t),front?w:d,h,front?d:w,k,col,opt)}
}
function drapes(B,a,face,tint,hem){
 const front=Math.abs(face)===3
 const {point,put}=wallTools(B,face,front?a.z:a.x,front?a.x:a.z)
 const len=a.w/2,top=a.y+a.h/2+.168,bottom=a.y-a.h/2-.228,h=top-bottom
 B.rod(point(-len-.365,top,.259),point(len+.365,top,.259),.032,'brass',brass,7)
 for(const s of [-1,1]){
  const u=s*(len+.271)
  B.rod(point(u,top,.16),point(u,top,.269),.033,'brass',brass,6)
  B.rod(point(u,top,.273),point(u,top,.322),.078,'brass',brass,7)
  for(let j=0;j<5;j++){
   const axis=s*(len+.064+j*.057),fold=.25+(j%2)*.025
   put(axis,top-h*.5-.017,fold,.065,h-.022,.04,'wool',j%2?tint:hem,{vertical:true})
   put(axis,bottom+.082,fold+.022,.065,.024,.012,'wool',hem)
   put(axis,top-.025,.26,.024,.068,.043,'brass',brass)
  }
 }
}
export function domestic(B,o,props,floors,h,lights){
 const {cx:x,cz:z,id,levels,w,d,kind}=o
 const manor=kind==='manor',apt=kind==='apartment',neighbor=['5_willow','14_hillside','15_hillside'].includes(id)
 const tones=[0xe0d1b5,0xe2c6a9,0xbcd2cc,0xd1c1b9],stain=[0x535547,0x6a443c,0x46545b,0x463939]
 let walls=0,frames=0,hangings=0
 if(!apt&&!neighbor&&!manor&&id!=='9_creek'&&id!=='22_oak'&&id!=='pond_cabin')return
 const seed=(id==='commerce_flats'?2:id==='15_hillside'?3:id==='14_hillside'?1:0)
 // Use the true wall fragments. Even the lintel over each interior doorway
 // stays on its own fragment, with no projection through the opening.
 for(const a of h.colliders){
  if(!a.solid||a.kind!=='generic'||a.minY<-.055)continue
  const W=a.maxX-a.minX,H=a.maxY-a.minY,L=a.maxZ-a.minZ,X=a.minX+W/2,Z=a.minZ+L/2
  if(Math.abs(X-x)>w/2-.26||Math.abs(Z-z)>d/2-.26||H<.32||Math.max(W,L)<.36)continue
  const front=L<W,span=Math.max(W,L),T=Math.min(W,L)
  if(Math.abs(T-.14)>.002&&Math.abs(T-.18)>.002)continue
  const ix=levels.findLastIndex(lo=>lo<a.minY+.19)
  if(ix<0)continue
  const k=(seed+ix)%4,base=a.minY,lo=levels[ix],top=a.maxY
  walls++
  for(let s of [-1,1]){
   const face=front?s*3:s
   const {point,put}=wallTools(B,face,front?Z:X,front?X:Z)
   const col=tones[(k+(s>0?1:0))%4]
   put(0,base+H*.5,T*.5+.004,span,H,.004,k===1&&s===-1?'briar':'lime',col,{only:face,step:.48})
   if(H<1.85||base>lo+.24)continue
   put(0,base+.095,T/2+.013,span,.154,.024,'grain',stain[k])
   put(0,base+.178,T/2+.016,span,.022,.035,'grain',0xd9c99b)
   put(0,top-.058,T/2+.016,span,.096,.034,'grain',0xe5d5b8)
   if(apt&&span>1.3){
    put(0,top-.144,T/2+.014,span,.031,.022,'grain',stain[k])
   }
   if(span<2.35||frames>=levels.length*2||!apt&&span<3.1)continue
   const height=lo+1.587
   const [px,py,pz]=point(0,height,T/2+.062)
   if(h.colliders.some(u=>u.kind==='prop'&&u.maxY>py-.585&&u.minY<py+.585&&u.minX<px+.53&&u.maxX>px-.53&&u.minZ<pz+.53&&u.maxZ>pz-.53))continue
   if((ix+seed+Math.round(span*99)+(s===1?1:0))%4===0){
    framed(B,...point(0,height,T/2+.029),.807,.716,face,10+(ix+frames+seed)%3)
    frames++
   }
  }
 }
 if(!apt){
  const low=levels[levels.length-1],tone=(seed+(manor?2:0))%4
  const panes=h.glasses.filter(a=>a.y>low+.86&&a.y<low+1.82&&Math.abs(a.x-x)<w/2+.025&&Math.abs(a.z-z)<d/2+.025)
  for(const a of panes){
   const face=a.axis==='x'?(a.x>x?-1:1):(a.z>z?-3:3)
   if(!neighbor&&!manor&&face<0)continue
   if(Math.abs(a.axis==='x'?Math.abs(a.x-x)-w/2:Math.abs(a.z-z)-d/2)>.015)continue
   if(a.w>2.06||a.w<.64||a.h>1.65)continue
   drapes(B,a,face,stain[tone],tones[tone]);hangings++
  }
  if(neighbor){
   const X=x+w/2-1.07,Z=z-d/2+1.42,y=low+1.511
   // The writing print is on the solid pier beside the bed, away from the pane.
   framed(B,X-.696,y,z-d/2+.195,1.014,.748,3,10+(seed%3))
   frames++
   for(const face of [-3,3,-1,1]){
    const F=Math.abs(face)===3,l=F?w:d,{put}=wallTools(B,face,(F?z:x)-Math.sign(face)*(F?d:w)/2,F?x:z)
    const len=l-.31,door=id==='15_hillside'&&face===-3
    for(const [u,L] of door?[[-len/4-.42,len/2-.84],[len/4+.42,len/2-.84]]:[[0,len]]){
     put(u,low+.153,.179,L,.159,.029,'grain',stain[tone])
     put(u,low+.238,.183,L,.022,.04,'grain',tones[tone])
    }
   }
   lights.push([X-.8,y+.275,Z+.34,warm,.212,3.65])
  }
  // Only place a woven runner when one unbroken receiver slab supports it.
  if(neighbor||manor)for(const b of props){
   if(Math.abs(b.H-.68)>.006||b.lo<low-.05||b.L<1.8)continue
   const X=b.X-(b.X>x?1:-1)*(b.W/2+.718),Z=b.Z+.208
   const slab=floors.find(q=>q.hi>low-.012&&q.hi<low+.092&&Math.abs(X-q.X)+.66<q.W/2&&Math.abs(Z-q.Z)+1.031<q.L/2)
   if(slab)B.box(X,slab.hi+.022,Z,1.231,.011,2.026,'heirloom',tones[tone],{only:2,fit:true,turn:true,step:.37})
  }
 }
 return {walls,frames,hangings}
}

