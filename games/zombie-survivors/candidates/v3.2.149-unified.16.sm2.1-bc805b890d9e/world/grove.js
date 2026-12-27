import {DistrictSurface as D} from './homes/src/surfaces.js'
import {bake} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.sm2.1-bc805b890d9e/library/light/bounce.js'
import {sites} from './sites.js'
// Leaf sprays are cut out at load. Geometry is grouped by 20 m cell.
function foliage(lib,key,seed){
 const T=lib.T,r=D.rnd(seed),cv=document.createElement('canvas')
 cv.width=cv.height=512
 const a=cv.getContext('2d')
 a.translate(256,256)
 for(let j=0;j<58;j++){
  const phi=r()*6.283,q=r()**.55*193,x=q*Math.cos(phi),y=q*Math.sin(phi)
  a.strokeStyle='#745634';a.lineWidth=2.1
  a.beginPath();a.moveTo(x*.12,y*.12);a.quadraticCurveTo(x*.73+12,y*.42-19,x,y);a.stroke()
  for(let i=0;i<49;i++){
   const p=r()*6.28,R=r()**.55*44
   a.save();a.translate(x+Math.cos(p)*R,y+Math.sin(p)*R);a.rotate(p+r()*.74)
   const light=Math.floor(29+21*r()-(y/15))
   a.fillStyle='hsl('+(seed===66?28+r()*32:68+r()*38)+',35%,'+light+'%)'
   const l=6+8*r()
   a.beginPath();a.moveTo(-l,0);a.quadraticCurveTo(-.13*l,-.84*l,l,0);a.quadraticCurveTo(0,.78*l,-l,0);a.fill()
   a.fillStyle='#ffefb52b';a.fillRect(-l,-1,1.9*l,1.4);a.restore()
  }
 }
 lib.add(key,new T.CanvasTexture(cv))
 const mat=lib.get(key)
 mat.side=T.DoubleSide;mat.alphaTest=.39;mat.emissive.set(0x090d06)
 const clock={value:0},prior=mat.onBeforeCompile
 mat.onBeforeCompile=function(s,r){
  prior.call(this,s,r);s.uniforms.gust=clock
  s.vertexShader='uniform float gust;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec3 anchor=(modelMatrix*vec4(position,1.)).xyz;
    transformed.x+= .042*sin(gust*1.54+anchor.x*.81+anchor.z*.31)*uv.y;
    transformed.z+= .022*cos(gust*2.17+anchor.z*.6)*uv.y;`)
 }
 return clock
}
export function grove(c,lib,batch){
 const h=c.host,r=D.rnd(816),cells=new Map(),clocks=[foliage(lib,'willow-leaf',42),foliage(lib,'copper-leaf',66)]
 const cell=(x,z)=>{
  const k=Math.floor(x/20)+','+Math.floor(z/20)
  if(!cells.has(k))cells.set(k,D.batch(lib))
  return cells.get(k)
 }
 function spray(B,x,y,z,radius,angle,autumn,bright){
  B.box(x,y,z,radius*(1.6+r()*.46),radius*1.68,.004,autumn?'copper-leaf':'willow-leaf',bright?0xdcd3a6:0x839777,{only:3,rot:[-.54+r()*1.02,angle,-.55+r()*1.1]})
 }
 let pruned=0
 for(const t of batch.trees){
  const {x,y,z,s,nearCar,hit}=t
  if(hit){pruned++;continue}
  const B=cell(x,z),copper=r()<.19,bark=r()<.3?0x796352:0x594638
  const h=s*2,ht=Math.max(nearCar?2.32:1.33,h*1.2)
  const trunk=[x,y+ht,z]
  B.rod([x,y-.052,z],trunk,.406*s,'coach',bark,8,.163*s)
  const inside=(x,z)=>sites.some(o=>Math.abs(o.cx-x)<o.w/2+.74&&Math.abs(o.cz-z)<o.d/2+.74)
  const start=r()*6.28
  for(let i=0;i<6;i++){
   const a=start+i*2.39,L=(.38+r()*.51)*s
   let X=x+L*Math.cos(a),Z=z+L*Math.sin(a)
   if(inside(X,Z)){X=x;Z=z}
   const Y=y+ht+(.22+i*.198)*s
   B.rod([x,y+ht*(.63+i*.056),z],[X,Y,Z],s*.123,'coach',bark,5,s*.024)
   for(let j=0;j<3;j++)spray(B,X,Y+.21*s,Z,(.68+r()*.34)*s,a+1.047*j,copper,i>=3)
  }
  // Fine roots only at the trunk heel. No offset undergrowth boxes on roads or cars.
  for(let j=0;j<5;j++){
   const a=j*1.25
   B.rod([x,y+.32*s,z],[x+.32*s*Math.cos(a),y+.01,z+.32*s*Math.sin(a)],.12*s,'coach',bark,5,.051)
  }
 }
 // Retain the host park and woodland canopies. Add sprays around trunk tops where the trail is clear.
 let crowns=0
 for(const a of h.colliders){
  if(a.kind!=='tree')continue
  const x=(a.minX+a.maxX)/2,z=(a.minZ+a.maxZ)/2
  if(!((x< -43&&x> -76&&z> -9&&z<37)||(x< -22&&x> -44&&z> -15&&z<13||x>65&&x<89&&z< -73&&z> -97)))continue
  if(batch.trees.some(t=>Math.abs(t.x-x)+Math.abs(t.z-z)<.02)||a.maxY-a.minY<2.1)continue
  const B=cell(x,z),copper=r()<.22
  for(let i=0;i<13;i++){
   const ang=i*2.42,rad=.46+r()*.71
   spray(B,x+Math.cos(ang)*rad,a.maxY+.68+r()*1.05,z+Math.sin(ang)*rad,.74+r()*.5,ang,copper,i>5)
  }
  // A second lower spread breaks up the hard conical outline at eye level.
  if(a.maxY-a.minY>2.21){
   for(let j=0;j<7;j++){
    const phi=j*2.395,height=a.maxY-.42+.16*j,dx=Math.cos(phi),dz=Math.sin(phi)
    const X=x+dx*.92,Z=z+dz*.92
    if(sites.some(o=>Math.abs(o.cx-X)<o.w/2+.8&&Math.abs(o.cz-Z)<o.d/2+.8))continue
    spray(B,X,height,Z,.55+r()*.441,phi+.84,copper,false)
   }
  }
  crowns++
 }
 // Reeds are height sampled along the existing bowl. Skip the bridge, the road and the cabin.
 let reeds=0
 for(let j=0;j<97;j++){
  const a=r()*Math.PI*2,R=.918+r()*.167,x=-29.56+Math.cos(a)*3.817*R,z=17.583+Math.sin(a)*3.633*R
  if(Math.abs(x+28)<1.56&&z<12||z>21.8||x> -25)continue
  const y=Math.max(0,h.groundY(x,z))
  if(y>.126||x< -33.69||x> -25.427||z<13.76||z>21.48)continue
  const B=cell(x,z);reeds++
  for(let i=0;i<9;i++){
   const dx=r()*.5-.25,dz=r()*.46-.23,H=.38+.59*r()
   const top=[x+dx*1.32,y+H,z+dz*1.42]
   B.triangle('coach',i%2?0xa49b5a:0x65793c,[x+dx-.033,y-.04,z+dz],[x+dx+.032,y-.04,z+dz],top)
   if(i===0){
    B.rod([x+dx,y-.03,z+dz],top,.014,'coach',0x70763b,4)
    B.rod(top,[top[0],top[1]+.145,top[2]],.038,'coach',0x72492d,5)
   }
  }
 }
 // Replace the old freehand green boxes with small tufts, omitting walls, lots, roads and water.
 for(const o of batch.shrub){
  const {x,z}=o.position
  if(x< -33.61||x> -24.32||z<13.94||z>24||Math.hypot((x+29.56)/4,(z-17.583)/3.73)<1)continue
  const B=cell(x,z)
  for(let i=0;i<6;i++)spray(B,x,.11,z,.225+r()*.157,1.07*i,false,false)
 }
 for(const [k,B] of cells){
  const g=B.finish('Street trees • '+k)
  for(const m of g.children)if(m.name.endsWith('-leaf'))m.onBeforeRender=()=>{clocks[0].value=clocks[1].value=performance.now()*.001}
  bake(g,[],[.133,.155,.125]);c.local(g,94)
 }
 c.notes.push(['trees',batch.trees.length,pruned,crowns,reeds])
}

