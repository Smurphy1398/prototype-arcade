// The stock static chunk builder keeps each individually mapped face separate.
// Our painted shell uses world-space masonry. Share those submissions within a
// chunk and a small spatial cell, retaining every vertex, normal and triangle.
// No scene traversal on frames. Source meshes remain in place for host queries.
export function panelBatches(c){
 const T=THREE,bins=new Map(),installed=[]
 function stage(o,role){
   const m=o.material,g=o.geometry
   if(role!==3||g.type!=='BoxGeometry'||!g.index||o.children.length||g.attributes.position.count!==24||
    m.transparent||!m.visible||m.alphaMap||m.lightMap||m.normalMap||m.bumpMap||m.vertexColors||m.aoMap||o.isInstancedMesh)return
   if(g.index.count!==36||g.drawRange.start!==0||g.drawRange.count<36||o.castShadow||o.scale.x*o.scale.y*o.scale.z<=0)return
   const p=o.position
   const key=[o.parent.id,Math.floor(p.x/16),Math.floor(p.z/16),Math.floor(p.y/8),m.type,m.side,m.color.getHex(),m.shininess,
     m.specular?.getHex(),m.fog,o.receiveShadow,o.renderOrder,o.layers.mask].join('|')
   if(!bins.has(key))bins.set(key,[])
   bins.get(key).push(o)
 }
 const v=new T.Vector3(),nrm=new T.Matrix3()
 function bake(){
   let segments=0
   c.own(()=>{
     for(const [mesh,sources,skip] of installed){
       mesh.parent?.remove(mesh);mesh.geometry.dispose();skip.dispose()
       for(const [o,m] of sources)o.material=m
     }
   })
   for(const list of bins.values()){
     if(list.length<3)continue
     const xyz=[],norm=[],index=[],source=list[0],refs=[]
     for(const o of list){
       if(o.matrixAutoUpdate)o.updateMatrix()
       nrm.getNormalMatrix(o.matrix)
       const g=o.geometry,a=g.attributes,start=xyz.length/3
       for(let i=0;i<a.position.count;i++){
          v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrix)
          xyz.push(v.x,v.y,v.z)
          v.fromBufferAttribute(a.normal,i).applyMatrix3(nrm).normalize()
          norm.push(v.x,v.y,v.z)
       }
       for(let i=0;i<g.index.count;i++)index.push(g.index.getX(i)+start)
       refs.push([o,o.material])
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
     g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
     g.setIndex(index);g.computeBoundingSphere()
     const mesh=new T.Mesh(g,source.material)
     mesh.name='Meridian • fixed brickwork'
     mesh.receiveShadow=source.receiveShadow;mesh.layers.mask=source.layers.mask
     mesh.renderOrder=source.renderOrder;mesh.raycast=()=>{}
     mesh.matrixAutoUpdate=false
     const skip=new T.MeshBasicMaterial({visible:false,side:source.material.side})
     installed.push([mesh,refs,skip])
     for(const [o] of refs)o.material=skip
     source.parent.add(mesh);mesh.updateWorldMatrix(false,false)
     segments+=list.length
   }
   c.notes.push(['Masonry submissions',{segments,batches:installed.length,triangles:segments*12}])
   bins.clear()
 }
 return {stage,bake}
}

