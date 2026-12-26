// Same static cell, exact shared surface, world-metre UVs. Keep collision,
// visibility cell tests and the original meshes for ray queries and teardown.
export function batchRoads(c,lib,entries,tick){
 const T=lib.T,guard=c.host.protectedMeshes,buckets=new Map()
 if(!(guard instanceof Set))return
 for(const [o,old,before] of entries){
  const m=o.material,g=o.geometry
  if(!/^District \/ (asphalt|sidewalk|grass|tile|conc|brickB?|wood|metal|roof|siding)$/.test(m.name)||
    guard.has(o)||o.children.length||o.name||o.matrixAutoUpdate||o.renderOrder||
    o.castShadow||o.isSkinnedMesh||o.layers.mask!==1||!o.frustumCulled||
    Object.keys(o.userData).length||o.matrix.determinant()<=0||
    before!==T.Object3D.prototype.onBeforeRender||o.onAfterRender!==T.Object3D.prototype.onAfterRender||
    !['PlaneGeometry','BoxGeometry'].includes(g.type)||!g.index||g.index.count>72||
    g.drawRange.start||g.drawRange.count<g.index.count||
    Object.keys(g.attributes).sort().join(',')!=='normal,position,uv'||
    m.transparent||m.vertexColors||m.opacity!==1||!m.depthWrite)continue
  const key=[o.parent.id,m.id,o.receiveShadow].join(':')
  if(!buckets.has(key))buckets.set(key,[])
  buckets.get(key).push(o)
 }

 const kits=new Map()
 if(new URLSearchParams(location.search).get('r43boards')!=='0'){
   const proto=T.Object3D.prototype
   const safe=o=>o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.visible && !o.children.length &&
     o.layers.mask===1 && !o.castShadow && !o.receiveShadow && o.frustumCulled && !o.renderOrder &&
     o.onBeforeRender===proto.onBeforeRender && o.onAfterRender===proto.onAfterRender &&
     o.material?._map36Shared && o.material.isMeshBasicMaterial && !o.material.transparent && !o.material.vertexColors &&
     !o.material.wireframe && o.material.depthTest && o.material.depthWrite && !o.material.polygonOffset &&
     o.geometry.type==='BoxGeometry' && o.geometry.index?.count===36 && !o.geometry.drawRange.start &&
     o.geometry.drawRange.count>=36 && o.geometry.attributes.position.count===24 &&
     (o.userData.map36==='pallet'||o.userData.map36==='lumber')
   c.host.root.traverse(parent=>{
     if(!parent.isGroup || parent.userData.map36!=='lumber_pile' || !parent.userData.map36Pallet ||
       parent.children.length!==19 || !parent.children.every(safe))return
     const groups=new Map()
     const src=parent.children.map(o=>{
       if(o.matrixAutoUpdate)o.updateMatrix()
       if(!groups.has(o.material))groups.set(o.material,[])
       groups.get(o.material).push(o)
       return {o,g:o.geometry,v:o.geometry.attributes.position.version,m:o.material,xf:o.matrix.clone()}
     })
     if(groups.size!==5||[...groups.values()].some(q=>q.length<2))return
     const list=[]
     kits.set(parent,{list,view(){
       const a=parent.children
       if(a.length!==src.length||list.length!==groups.size)return a
       for(let i=0;i<a.length;i++){
         const o=a[i],s=src[i]
         if(o!==s.o||o.material!==s.m||o.geometry!==s.g||!safe(o)||
            o.geometry.attributes.position.version!==s.v||!o.matrix.equals(s.xf))return a
       }
       return list
     }})
     for(const [m,q] of groups)buckets.set('map36:'+parent.id+':'+m.id,q)
   })
 }
 let merged=0,sources=0,faces=0
 for(const meshes of buckets.values()){
  if(meshes.length<2||meshes.length>1024)continue
  const first=meshes[0],parent=first.parent
  const geo=new T.BufferGeometry(),n=meshes.reduce((n,o)=>n+o.geometry.attributes.position.count,0)
  const indices=[]
  for(const k of ['position','normal','uv']){
   const width=k==='uv'?2:3
   geo.setAttribute(k,new T.BufferAttribute(new Float32Array(n*width),width))
  }
  let base=0
  for(const o of meshes){
   const part=o.geometry.clone().applyMatrix4(o.matrix)
   for(const [key,a] of Object.entries(geo.attributes))a.array.set(part.attributes[key].array,base*a.itemSize)
   for(const i of part.index.array)indices.push(base+i)
   base+=part.attributes.position.count
   part.dispose()
  }
  geo.setIndex(indices);geo.computeBoundingSphere()
  const batch=new T.Mesh(geo,first.material)
  batch.name='C26 fixed paving'
  batch.raycast=()=>{}
  batch.matrixAutoUpdate=false
  batch.receiveShadow=first.receiveShadow
  if(/asphalt|sidewalk/.test(batch.material.name))batch.onBeforeRender=tick

  const kit=kits.get(parent)
  if(kit){
    batch.name='District pallet'
    batch.matrixWorld=parent.matrixWorld
    kit.list.push(batch)
    c.own(()=>geo.dispose())
  }else{
  parent.add(batch)
  for(const o of meshes)o.visible=false
  c.own(()=>{parent.remove(batch);geo.dispose();for(const o of meshes)o.visible=true})
  }
  merged++;sources+=meshes.length;faces+=indices.length/3
 }

 for(const [parent,kit] of kits){
   parent.r43BoardList=kit.view
   c.own(()=>{if(parent.r43BoardList===kit.view)delete parent.r43BoardList})
 }
 c.notes.push(['board displays',kits.size])
 c.notes.push(['static surfaces',sources,merged,faces])
}
