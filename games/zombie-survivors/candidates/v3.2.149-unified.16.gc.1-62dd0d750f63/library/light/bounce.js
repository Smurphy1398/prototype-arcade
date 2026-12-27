// Transfer the Lab 04 fixture response to vertex data on R1-only geometry.
// RGB inputs are relative weights. No new world light or extra shadow pass.
const warm=[5.726,2.371,.636], cool=[.621,1.515,2.492],counter=[1.977,3.89,2.68]
export {warm,cool,counter}
export function bake(group,sources,base=[.016,.017,.021]){
 const T=THREE,p=new T.Vector3(),n=new T.Vector3(),d=new T.Vector3(),nm=new T.Matrix3()
 const installed=new Set()
 const list53=sources.map(([x,y,z,col,intensity,reach])=>({x,y,z,col,intensity,range:reach*reach}))
 group.updateMatrixWorld(true)
 group.traverse(o=>{
  if(!o.isMesh||o.material.isMeshBasicMaterial||o.material.transparent)return
  const a=o.geometry.attributes,values=new Float32Array(a.position.count*3)
  nm.getNormalMatrix(o.matrixWorld)
  for(let i=0;i<a.position.count;i++){
   const k=i*3
   values[k]=base[0];values[k+1]=base[1];values[k+2]=base[2]
   if(!list53.length)continue
   p.fromBufferAttribute(a.position,i).applyMatrix4(o.matrixWorld)
   let needNormal53=true
   for(let j53=0;j53<list53.length;j53++){
    const {x,y,z,col,intensity,range}=list53[j53]
    d.set(x,y,z).sub(p)
    const d2=d.lengthSq()
    if(d2>=range)continue
    if(needNormal53){
     n.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize()
     needNormal53=false
    }
    const nd=Math.max(0,n.dot(d.normalize()))
    const w=intensity*(.14+.86*nd)*(1-d2/range)**2/(.49+.84*d2)
    for(let j=0;j<3;j++)values[i*3+j]+=w*col[j]
   }
  }
  o.geometry.setAttribute('aR1Bounce',new T.BufferAttribute(values,3))
  const m=o.material
  if(installed.has(m)||m.userData.r1Baked)return
  installed.add(m);m.userData.r1Baked=true
  const old=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+'-r1-bounce'
  m.onBeforeCompile=function(sh,r){
   old.call(this,sh,r)
   sh.vertexShader='attribute vec3 aR1Bounce;varying vec3 vR1Bounce;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vR1Bounce=aR1Bounce;')
   sh.fragmentShader='varying vec3 vR1Bounce;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*min(vR1Bounce,vec3(.58));')
  }
  m.needsUpdate=true
 })
}
// Merge planar panels by shared material. All positions already include the final transform.
export function mergePanels(group){
 const T=THREE,buckets=new Map()
 for(const m of group.children.slice()){
  if(!buckets.has(m.material))buckets.set(m.material,{p:[],n:[],t:[],ix:[]})
  const g=buckets.get(m.material);m.updateMatrix();const geo=m.geometry.applyMatrix4(m.matrix)
  for(const i of geo.index.array)g.ix.push(i+g.p.length/3)
  g.p.push(...geo.attributes.position.array);g.n.push(...geo.attributes.normal.array);g.t.push(...geo.attributes.uv.array)
  group.remove(m);geo.dispose()
 }
 for(const [mat,b] of buckets){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.t,2));g.setIndex(b.ix)
  group.add(new T.Mesh(g,mat))
 }
}
