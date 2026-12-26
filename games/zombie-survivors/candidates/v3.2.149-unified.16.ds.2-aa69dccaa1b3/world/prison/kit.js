import {tiles} from './tiles.js'
export const PI=Math.PI, E=PI/2, W=-E, S=0, N=PI
export function seeded(value){
 let s=value|0
 return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
}

// Flat-part and lathed-part library. Metres, Y up, front faces +Z.
// Emit in world coordinates and pack into one indexed mesh per neighbourhood.
// All additions go through the host lifecycle. No raycasts, physics or tick hooks.
export async function kit(c){
 const T=THREE
 const page=await new T.TextureLoader().loadAsync(new URL('./media/press.png',new URL('/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.ah.9-74b8a18c5211/world/prison/kit.js',import.meta.url)).href)
 c.own(()=>page.dispose())
 if(c.cancelled)return
 page.anisotropy=4;page.encoding=T.LinearEncoding
 const texture=new T.MeshLambertMaterial({map:page,vertexColors:true,alphaTest:.45,side:T.DoubleSide})
 texture.name='Meridian • printed, formed and painted'
 texture.customProgramCacheKey=()=> 'county-forms-16'
 texture.onBeforeCompile=s=>{
   s.vertexShader='attribute float warmth;varying float vWarm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWarm=warmth;')
   s.fragmentShader='varying float vWarm;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vWarm;')
 }
 c.own(()=>texture.dispose())
 const shapes={cone:new T.CylinderGeometry(.023,.5,1,7),crown:new T.SphereGeometry(.5,6,4),block:new T.BoxGeometry(),flat:new T.PlaneGeometry(),round:new T.CylinderGeometry(.5,.5,1,10),orb:new T.SphereGeometry(.5,9,6),ring:new T.TorusGeometry(.43,.07,5,16),bed:new T.BoxGeometry(1,1,1,5,1,8)}
 const buckets=new Map(),v=new T.Vector3(),k=new T.Vector3(),orient=new T.Quaternion(),angles=new T.Euler(0,0,0,'YXZ')
 const counts={}
 let area='facilities',radius=34
 function areaName(name,range=34){area=name;radius=range}
 function push(key,x,y,z,w,h,d,col,yaw=0,rx=0,rz=0,img='white',light=.21,custom=null){
  const long=radius>=60
  const cell=long?31:14
  const bin=[radius,Math.floor((x+1)/cell),Math.floor((z+2)/cell),y< -2?-1:y>7.8?2:0].join('/')
  if(!buckets.has(bin))buckets.set(bin,{radius,p:[],ix:[],uv:[],n:[],c:[],e:[]})
  const b=buckets.get(bin),g=shapes[key],a=g.attributes,off=b.p.length/3
  const [x0,y0,tw,th]=tiles[img]||(()=>{throw Error('Absent artwork '+img)})()
  orient.setFromEuler(angles.set(rx,yaw,rz,'YXZ'))
  const cr=((col>>16)&255)/255,cg=((col>>8)&255)/255,cb=(col&255)/255
  for(let i=0;i<a.position.count;i++){
    v.fromBufferAttribute(a.position,i);k.fromBufferAttribute(a.normal,i)
    if(custom)custom(v,k)
    v.set(v.x*w,v.y*h,v.z*d).applyQuaternion(orient)
    k.set(k.x/w,k.y/h,k.z/d).normalize().applyQuaternion(orient)
    b.p.push(v.x+x,v.y+y,v.z+z);b.n.push(k.x,k.y,k.z)
    const ao=.88+.115*k.y+.04*k.z+.029*k.x
    b.c.push(cr*ao,cg*ao,cb*ao)
    b.e.push(light)
    if(img==='white')b.uv.push(x0+.5*tw,y0+.5*th)
    else b.uv.push(x0+tw*a.uv.getX(i),y0+th*a.uv.getY(i))
  }
  for(let i=0;i<g.index.count;i++)b.ix.push(off+g.index.getX(i))
  counts[area]=(counts[area]||0)+1
 }
 const box=(x,y,z,w,h,d,col,yaw=0,rx=0,rz=0,l=.19)=>push('block',x,y,z,w,h,d,col,yaw,rx,rz,'white',l)
 const cyl=(x,y,z,r,h,col,rx=0,rz=0,yaw=0,l=.17)=>push('round',x,y,z,r*2,h,r*2,col,yaw,rx,rz,'white',l)
 const ring=(x,y,z,r,col,rx=0,yaw=0,l=.22)=>push('ring',x,y,z,2*r,2*r,2*r,col,yaw,rx,0,'white',l)
 const oval=(x,y,z,w,h,d,col,yaw=0,rx=0,rz=0)=>push('orb',x,y,z,w,h,d,col,yaw,rx,rz,'white',.19)
 const face=(id,x,y,z,w,h,yaw=0,l=.32,tilt=0,col=0xffffff,rx=0)=>push('flat',x,y,z,w,h,1,col,yaw,rx,tilt,id,l)
 const lay=(id,x,y,z,w,d,yaw=0,col=0xffffff,l=.17)=>face(id,x,y,z,w,d,yaw,l,0,col,-E)
 function placard(id,x,y,z,w,h,yaw=0,l=.36){
   const dx=Math.sin(yaw),dz=Math.cos(yaw)
   box(x+dx*.014,y,z+dz*.014,w+.032,h+.032,.038,0x3a4343,yaw)
   face(id,x+dx*.035,y,z+dz*.035,w,h,yaw,l)
 }
 // The sides drop over the mattress. Low tessellation, individual rolled hems and pillow silhouettes.
 function cloth(x,y,z,w,d,color,seed,yaw=0,t=.055){
   const amplitude=.132
   function fold(v,k){
    const ripple=Math.sin(v.z*17+v.x*3+seed)*.039+Math.cos(v.x*11+seed+v.z*9)*.036
    const lip=Math.max(0,Math.abs(v.x)-.31)/.19
    if(Math.abs(v.x)>.29)v.x=Math.sign(v.x)*(lip>.98?.518:.481)
    v.y+=ripple-lip*lip*amplitude/t
    if(k.y>.8){k.x+=Math.sign(v.x)*lip*1.8;k.z+=Math.cos(v.z*17+seed)*.14}
   }
   push('bed',x,y+t*.538,z,w,t,d,color,yaw,0,0,'white',.22,fold)
 }
 function foliage(x,y,z,w,h,d,col,yaw=0,conifer=false){
   push(conifer?'cone':'crown',x,y,z,w,h,d,col,yaw,0,0,'white',.092,(v)=>{
     const bend=Math.cos(31*v.z+19*v.x)*.104
     v.y+=bend;v.x+=bend*.45
   })
 }
 function arc(x,y,z,r,width,start,length,color){
   const g=new T.RingGeometry(r-width*.5,r+width*.5,48,1,start,length)
   shapes.arc=g
   push('arc',x,y,z,1,1,1,color,0,-E,0,'white',.219)
   g.dispose();delete shapes.arc
 }
 function finish(){
   let triangles=0,vertices=0
   for(const [id,b] of buckets){
    const g=new T.BufferGeometry()
    for(const [key,a,size] of [['position',b.p,3],['normal',b.n,3],['uv',b.uv,2],['color',b.c,3],['warmth',b.e,1]])g.setAttribute(key,new T.Float32BufferAttribute(a,size))
    g.setIndex(b.ix);g.computeBoundingSphere()
    if(!Number.isFinite(g.boundingSphere.radius))throw Error('Invalid part '+id)
    const mesh=new T.Mesh(g,texture)
    mesh.name='Meridian • '+id
    const parent=new T.Group();parent.name=mesh.name;parent.add(mesh)
    c.local(parent,b.radius)
    triangles+=b.ix.length/3;vertices+=b.p.length/3
   }
   c.notes.push(['Meridian details',{batches:buckets.size,triangles,vertices,counts}])
   for(const g of Object.values(shapes))g.dispose()
   buckets.clear()
 }
 return {box,cyl,ring,oval,face,lay,placard,cloth,arc,foliage,area:areaName,finish}
}

