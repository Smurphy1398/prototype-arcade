
/* District surface kit • Three r128. No map, input, collision or gameplay hooks.
   Source box format [cx,cy,cz,width,height,depth,mapName,hex,rx?,ry?,rz?] in metres.
   Colours and textures follow the original renderer's linear output convention. */
export const DistrictSurface=(()=>{
 const metres={kiln:[2.08,1.92],lap:[2.88,2.72],oak:[2.56,2.24],grain:[1.5,.8],felt:[3.8,3.8],course:[3.2,1.6],
   enamel:[1.28,1.28],lime:[2.62,2.62],briar:[1.15,1.15],wool:[.69,.69],earth:[5.6,5.6]}
 const normals={kiln:.84,lap:.76,oak:.58,grain:.53,felt:.65,course:.8,lime:.6,enamel:.7}
 const decals=['runoff','spall','fissure']
 const files=[...Object.keys(metres),'heirloom','pane','print0','print1',...Object.keys(normals).map(a=>a+'-n')].map(a=>a+'.jpg').concat(decals.map(a=>a+'.png'),['elm.webp','ash.webp','grass.webp','ivy.webp','damp.webp','tide.webp','flake.webp','crazing.webp'])
 const rnd=seed=>()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 async function library(T,resolve=f=>'textures/'+f,aniso=4){
  const maps={},materials={},loader=new T.TextureLoader()
  await Promise.all(files.filter(f=>!["elm.webp","ash.webp","grass.webp","pane.jpg","earth.jpg"].includes(f)).map(async file=>{
   const key=file.split('.')[0],t=await (window.__districtAssets53?.take(resolve(file))??loader.loadAsync(resolve(file)))
   if(metres[key.replace('-n','')])t.wrapS=t.wrapT=T.RepeatWrapping
   t.anisotropy=aniso;t.name=key;maps[key]=t
  }))
  function add(key,map){maps[key]=map;map.anisotropy=aniso}
  function get(key){
   if(materials[key])return materials[key]
   let mat
   const args={vertexColors:true}
   if(maps[key])args.map=maps[key]
   if(['ash','elm','grass','ivy'].includes(key)){
    const cut={...args,alphaTest:.39,side:T.DoubleSide}
    mat=key==='ivy'?new T.MeshLambertMaterial(cut):new T.MeshBasicMaterial(cut)
   }else if(normals[key]){
    args.normalMap=maps[key+'-n']
    args.normalScale=new T.Vector2(normals[key],normals[key])
    const polished=key==='oak'||key==='enamel'
    mat=new T.MeshPhongMaterial({...args,specular:polished?0x1a1610:0x050505,shininess:polished?34:9})
   }else if(key==='glass'){
    mat=new T.MeshPhongMaterial({...args,transparent:true,alphaMap:maps.pane,opacity:.68,depthWrite:false,shininess:62,specular:0xefe5cc,emissive:0x182128})
   }else if(key==='brass'||key==='tin'){
    mat=new T.MeshPhongMaterial({...args,specular:key==='brass'?0x80603c:0x39393a,shininess:29})
   }else if(decals.includes(key)||['damp','tide','flake','crazing'].includes(key)||key==='shade'||key.startsWith('floorAO')){
    mat=new T.MeshLambertMaterial({...args,transparent:true,depthWrite:false,opacity:({runoff:.7,damp:.82,tide:.81,flake:.65,crazing:.96})[key]??1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
   }else if(key==='bulb')mat=new T.MeshBasicMaterial(args)
   else mat=new T.MeshLambertMaterial(args)
   mat.name='District / '+key
   return materials[key]=mat
  }
  function dispose(){for(const a of [...Object.values(materials),...Object.values(maps)])a.dispose();this?.ivyDepth?.dispose()}
  return {T,get,add,maps,dispose(){this.ivyDepth?.dispose();dispose()}}
 }
 // Build indexed opaque batches per material, retaining separate groups for moving pieces.
 function batch(lib){
  const {T}=lib,cache=new Map()
  const put=(key)=>{
   if(!cache.has(key))cache.set(key,{p:[],n:[],c:[],t:[],i:[]})
   return cache.get(key)
  }
  function vert(g,p,n,c,u,v,ao=1){
   g.p.push(p[0],p[1],p[2]);g.n.push(n[0],n[1],n[2]);g.c.push(((c>>16)&255)*ao/255,((c>>8)&255)*ao/255,(c&255)*ao/255);g.t.push(u,v)
  }
  const tri53=new T.Triangle(),normal53=new T.Vector3()
  function triangle(key,c,a,b,d,uv=[[0,0],[1,0],[.5,1]]){
   const g=put(key),i=g.p.length/3
   tri53.a.fromArray(a);tri53.b.fromArray(b);tri53.c.fromArray(d)
   const n=tri53.getNormal(normal53).toArray()
   vert(g,a,n,c,uv[0][0],uv[0][1]);vert(g,b,n,c,uv[1][0],uv[1][1]);vert(g,d,n,c,uv[2][0],uv[2][1]);g.i.push(i,i+1,i+2)
  }
  function box(x,y,z,w,h,d,key,c=0xffffff,opt={}){
   const center=[x,y,z],span=[w,h,d]
   const q=opt.rot&&new T.Quaternion().setFromEuler(new T.Euler(...opt.rot))
   const rot=a=>q?new T.Vector3(...a).applyQuaternion(q).toArray():a
   for(let ax=0;ax<3;ax++)for(let sign of [-1,1]){
    if(opt.only!=null&&opt.only!==(ax+1)*sign)continue
    const u=ax===0?2:0,v=ax===1?2:1,dir=ax===2?sign:-sign
    const n=[0,0,0];n[ax]=sign
    const f=opt.face?.(ax,sign)||{}
    const k=f.key||key, tint=f.c??c, size=metres[k],g=put(k)
    const step=opt.step||Infinity,nu=Math.max(1,Math.ceil(span[u]/step)),nv=Math.max(1,Math.ceil(span[v]/step))
    const start=g.p.length/3,norm=rot(n)
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
     const a=i/nu,b=j/nv,local=[0,0,0]
     local[ax]=sign*(span[ax]/2+(opt.skin||0));local[u]=(a-.5)*span[u]*dir;local[v]=(b-.5)*span[v]
     const r53=rot(local),p=[r53[0]+x,r53[1]+y,r53[2]+z]
     let s=a,t=b
     if(size&&!opt.fit){
      s=(local[u]+center[u])*dir;t=local[v]+center[v]
      if(opt.vertical&&ax!==1)[s,t]=[t,-s]
      if(opt.turn&&ax===1)[s,t]=[t,-s]
      s=s/size[0]+(opt.phase||0);t=t/size[1]
     }
     vert(g,p,norm,tint,s,t,opt.ao?opt.ao(p,norm):1)
     if(i&&j){
      const m=start+j*(nu+1)+i
      g.i.push(m-nu-2,m-nu-1,m,m-nu-2,m,m-1)
     }
    }
   }
  }
  function rod(a,b,diameter,key,c,sides=8,top=diameter){
   const A=new T.Vector3(...a),B=new T.Vector3(...b),N=B.clone().sub(A).normalize()
   const U=new T.Vector3(Math.abs(N.x)>.9?0:1,Math.abs(N.x)>.9?1:0,0).cross(N).normalize(),V=N.clone().cross(U)
   function at(center,j,d){
    const t=j*Math.PI*2/sides
    return center.clone().addScaledVector(U,Math.cos(t)*d*.5).addScaledVector(V,Math.sin(t)*d*.5).toArray()
   }
   let l=at(A,0,diameter),s=at(B,0,top)
   for(let i=0;i<sides;i++){
    const r=at(A,i+1,diameter),t=at(B,i+1,top)
    triangle(key,c,l,r,t);triangle(key,c,l,t,s);triangle(key,c,b,s,t);triangle(key,c,a,r,l);l=r;s=t
   }
  }
  function finish(name='Surfaces'){
   const group=new T.Group();group.name=name
   for(const [k,g] of cache){
    let geo=new T.BufferGeometry()
    for(let [key,arr,n] of [['position',g.p,3],['normal',g.n,3],['color',g.c,3],['uv',g.t,2]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,n))
    geo.setIndex(g.i);geo.computeBoundingSphere()
    const mesh=new T.Mesh(geo,lib.get(k));mesh.name=k
    mesh.castShadow=!mesh.material.transparent&&k!=='grass'&&k!=='ash'&&k!=='elm'
    if(k==='ivy'){
     if(!lib.ivyDepth)lib.ivyDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:lib.maps.ivy,alphaTest:.42,side:T.DoubleSide})
     mesh.customDepthMaterial=lib.ivyDepth
    }
    mesh.receiveShadow=true
    if(k==='glass')mesh.renderOrder=2
    group.add(mesh)
   }
   cache.clear()
   return group
  }
  return {box,rod,triangle,finish}
 }
 // Approximate diffuse contact at construction time, from nearby source boxes.
 // Exclude transparent glazing and coplanar neighbours at seams.
 function ambient(h){
  const bounds=h.boxes.filter(b=>b[6]!=='glass'&&b[6]!=='handle'&&b[3]*b[4]*b[5]>.007).map(b=>b.slice(0,6).map((v,i)=>b[i%3]+(i<3?-.5:.5)*b[3+i%3]))
  return function forBox(b){
   const list=bounds.filter(q=>[0,1,2].every(i=>q[i+3]>=b[i]-b[i+3]/2-.65&&q[i]<=b[i]+b[3+i]/2+.65))
   return function ao(p,n){
    let a=1
    const axis=n[0]?0:n[1]?1:2,sign=n[axis]
    for(const q of list){
     if(sign*(q[axis+(sign>0?3:0)]-p[axis])<.012)continue
     const dx=Math.max(0,q[0]-p[0],p[0]-q[3]),dy=Math.max(0,q[1]-p[1],p[1]-q[4]),dz=Math.max(0,q[2]-p[2],p[2]-q[5])
     let d=dx*dx+dy*dy+dz*dz
     if(d<.36)a=Math.min(a,.61+.39*d/(d+.022))
    }
    return a*(p[1]<.25?.77+.92*Math.max(0,p[1]):1)
   }
  }
 }
 return {library,batch,ambient,rnd,metres,files}
})()

