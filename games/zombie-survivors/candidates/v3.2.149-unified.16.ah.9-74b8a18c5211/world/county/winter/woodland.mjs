import {seed} from './sites.mjs'

// Evaluate the triangles of the visible snow blanket. Native ground() is
// authoritative for the player but also returns bridge decks and ice heights.
function surface(mesh){
 const p=mesh.geometry.attributes.position,indices=mesh.geometry.index?.array
 const tiles=new Map(),tile=(i,j)=>i+256*j
 for(let i=0;i<(indices?.length??p.count);i+=3){
  const a=indices?indices[i]:i,b=indices?indices[i+1]:i+1,c=indices?indices[i+2]:i+2
  const x=p.getX(a),z=p.getZ(a),bx=p.getX(b),bz=p.getZ(b),cx=p.getX(c),cz=p.getZ(c)
  const det=(bx-x)*(cz-z)-(cx-x)*(bz-z)
  if(Math.abs(det)<.00001)continue
  const tri=[x,z,bx-x,bz-z,cx-x,cz-z,p.getY(a),p.getY(b),p.getY(c),1/det]
  for(let r=Math.floor(Math.min(z,bz,cz)/4);r<=Math.floor(Math.max(z,bz,cz)/4);r++)
   for(let u=Math.floor(Math.min(x,bx,cx)/4);u<=Math.floor(Math.max(x,bx,cx)/4);u++){
    const k=tile(u,r)
    if(!tiles.has(k))tiles.set(k,[])
    tiles.get(k).push(tri)
   }
 }
 return (x,z)=>{
  const bucket=tiles.get(tile(Math.floor(x/4),Math.floor(z/4)))
  if(!bucket)return
  for(const [ax,az,bx,bz,cx,cz,y,by,cy,inv] of bucket){
   const u=((x-ax)*cz-(z-az)*cx)*inv
   const v=(bx*(z-az)-bz*(x-ax))*inv
   if(u>=-1e-5&&v>=-1e-5&&u+v<=1.00001)return y+(by-y)*u+(cy-y)*v
  }
 }
}

export function winterField(c,work,land,place){
 const ground=c.host.county.root.children.find(o=>!o.isInstancedMesh&&o.material?.userData.shadowAtlas)
 if(!ground)return
 const getY=surface(ground),rng=seed(5291119),bins=new Map()
 const bounds=land.structures.map(h=>[h.x,h.z,h.w/2+2,h.d/2+2])
 for(const p of place.props){
  if(p.building)continue
  bounds.push([p.x,p.z,p.tree?.48:(p.w||.92)/2+.48,p.tree?.48:(p.d||.92)/2+.48])
 }
 const clear=(x,z,buffer)=>{
  for(let i=0;i<bounds.length;i++){
   const b=bounds[i]
   if(Math.abs(x-b[0])<b[2]&&Math.abs(z-b[1])<b[3])return false
  }
  for(const road of land.roads){
   for(let i=1;i<road.path.length;i++){
    const [ax,az]=road.path[i-1],[bx,bz]=road.path[i],r=road.width*.54+buffer
    if(x<Math.min(ax,bx)-r||z<Math.min(az,bz)-r||x>Math.max(ax,bx)+r||z>Math.max(az,bz)+r)continue
    const dx=bx-ax,dz=bz-az,t=Math.min(1,Math.max(0,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)))
    if((x-ax-t*dx)**2+(z-az-t*dz)**2<r*r)return false
   }
  }
  return true
 }
 function group(x,z){
  const key=Math.floor((x+24)/48)+' '+Math.floor((z+24)/48)
  if(!bins.has(key))bins.set(key,work.units('Willows / '+key,42))
  return bins.get(key)
 }
 let tufts=0,stones=0
 function tuft(x,z,bank=false){
  if(!clear(x,z,.42))return
  const y=getY(x,z)
  if(y==null||y<land.iceTop-.09||Math.abs(x-land.creekX(z))<land.riverWidth(z)+.04)return
  const j=group(x,z),red=rng()<(bank?.26:.072),k=bank?.41:.21
  const height=.11+k*rng()+(red?.206:0)
  const n=red?11:Math.floor(6+rng()*7),tones=red?[0x7b3e32,0xb85f44,0x714534]:[0xb7975c,0x938057,0xd7c396,0x88824d]
  for(let b=0;b<n;b++){
   const q=rng()*6.2832,dx=Math.sin(q),dz=Math.cos(q)
   const radius=rng()*.168,X=x+dx*radius,Z=z+dz*radius,Y=getY(X,Z)
   if(Y==null||Math.abs(Y-y)>.28)continue
   const h=height*(.62+rng()*.48)
   j.blade(tones[Math.floor(rng()*tones.length)],X,Y-.046,Z,.014+rng()*.017,h+.046,q,.035+.44*h*rng(),red?.44:.116)
  }
  tufts++
 }
 for(const tree of place.trees){
  if(rng()<.48)continue
  const a=rng()*6.283,r=.9+rng()*1.78
  const x=tree.x+r*Math.cos(a),z=tree.z+r*Math.sin(a)
  for(let i=0;i<3;i++)tuft(x+rng()-.5,z+rng()-.5)
 }
 // Shaded bank clusters. Keep sightlines free on crossing approaches.
 for(let z=-158;z<159;z+=.53+rng()*.78){
  if(land.crossings.some(b=>Math.abs(z-b.z)<b.half+1.84))continue
  for(const a of [-1,1]){
   if(rng()<.19)continue
   const x=land.creekX(z)+a*(land.riverWidth(z)+rng()**2*1.173-.077),y=getY(x,z)
   if(y!=null&&y>land.iceTop-.13&&clear(x,z,.66)&&rng()>.18+.28*Math.cos(z*.91)){
    const j=group(x,z),h=.108+rng()*.275,w=.34+rng()*.575,d=.54+rng()*1.05,q=rng()*.854
    j.chip(rng()<.55?0x635f54:0x485354,x,y,z,w,h,d,q)
    j.chip(0xb4c5c7,x,y+h*.183,z,w*.854,h*.738,d*.81,q)
    stones++
   }
   if(rng()>.47){
    const shoulder=.31+rng()*1.78
    for(let i=0;i<4;i++)tuft(x+a*(shoulder+rng()*.72),z+rng()*1.24-.62,true)
   }
  }
 }
 for(const {kind,path,width} of land.roads){
  if(kind!=='street')continue
  for(let i=1;i<path.length;i++){
   const [ax,az]=path[i-1],[bx,bz]=path[i]
   const u=bx-ax,v=bz-az,len=Math.hypot(u,v)
   for(let dist=rng()*5;dist<len;dist+=3+rng()*6){
    const f=dist/len,m=(rng()>.5?1:-1)*(width*.56+.84+rng()*1.02)/len
    const x=ax+u*f+v*m,z=az+v*f-u*m
    for(let b=0;b<4;b++)tuft(x+rng()*1.3-.65,z+rng()*1.3-.65)
   }
  }
 }
 for(const j of bins.values())j.finish()
 c.notes.push(['Dormant grass / bank stones',tufts,stones])
}
