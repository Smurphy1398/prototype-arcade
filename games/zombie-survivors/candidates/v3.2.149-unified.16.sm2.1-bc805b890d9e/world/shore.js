import {DistrictSurface as D} from './homes/src/surfaces.js'
import {bake} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.sm2.1-bc805b890d9e/library/light/bounce.js'
// A shallow, scalloped lip. Matching the y rotation of the CircleGeometry
// projection keeps the mud connected to the edge of the animated surface.
export function pondRim(a){
 return .968+.039*Math.sin(a*5)+.025*Math.cos(a*11)+.016*Math.sin(a*19)
}
const tau=2*Math.PI
function band(B,point,N,n,key,color){
 function face(a,b,c,shade){
  const uv=p=>[p[0]*.41,p[2]*.41]
  B.triangle(key,shade,a,b,c,[uv(a),uv(b),uv(c)])
 }
 for(let i=0;i<N;i++){
  const p=k=>point(i*tau/N,k),q=k=>point(((i+1)%N)*tau/N,k)
  for(let k=0;k<n;k++){
   const a=p(k),b=q(k),c=p(k+1),d=q(k+1)
   face(a,b,d,color[k]);face(a,d,c,color[k])
  }
 }
}
export function shoreline(c,lib){
 const h=c.host,B=D.batch(lib),r=D.rnd(981),S=Math.sin,C=Math.cos
 const wet=[0x55452f,0x776147,0x64734b,0x495339]
 const land=(angle,k)=>{
  const re=pondRim(angle)+[-.029,.01,.052,.104,.144][k]
  const x=-29.56+C(angle)*3.817*re,z=17.583-S(angle)*3.633*re
  return [Math.max(-33.904,x),[.019,.06,.106,.073,-.027][k]+.018*S(angle*19+k*.31),Math.max(13.863,z)]
 }
 band(B,land,82,4,'earth',wet)
 function stone(x,y,z,w,shade){
  const q=r()*tau,height=w*(.56+r()*.59),scale=.5+.6*r()
  band(B,(a,k)=>{
   const R=w*[.09,.66,.99,1][k]*(.92+.147*S(a*3+q)),X=C(a)*R,Z=-S(a)*R*scale
   return [x+X*C(q)-Z*S(q),y+height*[.92,.795+.091*C(a*3),.361,-.37][k],z+X*S(q)+Z*C(q)]
  },7,3,'course',[shade,shade,0x454330])
 }
 function rush(x,y,z,scale){
  for(let i=0;i<11;i++){
   const a=r()*tau,H=scale*(.4+.61*r()),dx=.157*C(a),dz=.145*S(a)
   const l=[x+.21*dx+.022,y-.038,z+.26*dz-.013],p=[x+.26*dx-.018,y-.036,z+.26*dz+.012]
   const tip=[x+dx,y+H,z+dz]
   B.triangle('coach',i%2?0x657936:0x94974d,p,l,tip)
  }
 }
 for(let i=0;i<98;i++){
  const [x,y,z]=land(i*tau/98,1+(i%3))
  if(z<14.08||x< -33.97)continue
  if(i%7<3)stone(x,y-.03,z,.062+.169*r(),i%2?0x90806c:0x6a6558)
  if(i%2)rush(x,y,z,.185+.2*r())
 }
 let count=0
 for(const a of h.colliders){
  if(a.kind!=='tree')continue
  const x=(a.minX+a.maxX)/2,z=(a.minZ+a.maxZ)/2
  if(Math.hypot((x+29.56)/3.817,(z-17.583)/3.633)>1.023||z<13.992)continue
  // Tree centres are randomized per map build. Give each existing bole a
  // visible root knoll instead of pretending the solid trunk is elsewhere.
  const radius=(a.maxX-a.minX)*.87+.339
  count++
  band(B,(u,k)=>{
   const R=radius*[.014,.553,.854,1.171,1.366][k]*(.89+.102*C(5*u)+.08*C(8*u))
   return [x+R*C(u),[.179,.147,.087,.044,.004][k],z-R*S(u)]
  },21,4,'earth',[0x616038,0x616b39,0x50592b,0x3e3f30])
  for(let i=0;i<8;i++){
   const u=tau*i/8,X=x+C(u)*radius*.787,Z=z+S(u)*radius*.787
   stone(X,.029,Z,.112+.08*r(),0x6d6559);rush(X,.081,Z,.16+.276*r())
  }
 }
 // Weathered decking and nosings over the legacy walk, without new solids.
 for(let i=0;i<29;i++){
  const z=5.25+(i+.5)*5.5/29
  B.box(-28,.041,z,2.299,.043,.183,'grain',[0x977657,0x806046,0x977559,0x81634e][i%4])
  for(const s of [-1,1])B.box(-28+s*.994,.066,z,.021,.011,.022,'tin',0x42392c)
 }
 for(const n of [-1,1]){
  const x=-28+n*1.2
  for(let s of [-1,1]){
   for(let j=0;j<4;j++)B.box(x+s*.064,.175+j*.176,8,.024,.171,5.502,'grain',0x755437,{only:s,step:.72})
  }
  for(let j=0;j<=5;j++){
   const z=5.31+j*1.076
   B.box(x,.425,z,.186,.879,.163,'grain',0x43352e,{vertical:true})
   B.box(x,.866,z,.206,.047,.191,'tin',0x4d504a)
  }
  B.box(x,.824,8,.169,.063,5.595,'oak',0x9b7451)
 }
 // Shoreline vegetation at the outer marsh, following the terrain sampler.
 for(let i=0;i<72;i++){
  const angle=r()*tau,R=3.14+.82*r(),x=76+C(angle)*R,z=-86+S(angle)*R
  const y=h.groundY(x,z)
  if(!Number.isFinite(y)||y<-.975||y>.59)continue
  if(i%6===0)stone(x,y-.045,z,.248+r()*.19,0x746c5f)
  rush(x,y,z,.38+r()*.63)
 }
 const g=B.finish('Garden • footbridge and wetland')
 bake(g,[],[.129,.148,.13]);c.add(g)
 c.notes.push(['wetland roots',count])
}

