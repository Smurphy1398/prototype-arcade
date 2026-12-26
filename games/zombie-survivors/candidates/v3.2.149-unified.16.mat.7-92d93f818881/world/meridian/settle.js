// mallFlushBoxes bakes world positions into the instances. Thin panels then
// inherit a minimum-thickness adjustment around the *object* origin. Undo only
// measured vertical scaling of these specific static, unparented-in-world runs.
const runs={
  '8d9390':[.1],'fff6ea':[.05],'ffe6c0':[.05],'ffe6c2':[.08,.05],
  'ffe4b9':[.05],'fff1d6':[.1],'8a8f94':[.045],'f3ead2':[.05],
  'e4d0d6':[.05],'d4eef4':[.05],'6a5e52':[.04],'fff1d4':[.06],
  '3a3832':[.06],'ffe0b0':[.16],'e7e4dc':[.01],'e3dfd0':[.01],
  'b9b4a6':[.01],'55534b':[.01],'c9c4b4':[.01],'d9bd5a':[.01],
  'c9c3b2':[.01],'fff2d8':[.04],'e9d3ae':[.08]
}
export function settle(c){
 const T=THREE,source=c.restoreLights,results=[],eq=(a,b)=>Math.abs(a-b)<.0002
 const identity=new T.Matrix4(),local=new T.Matrix4(),pos=new T.Vector3()
 const matches=(m,keys=[])=>m.elements.every((n,i)=>keys.includes(i)||eq(n,identity.elements[i]))
 const summary={runs:0,instances:0,largestError:0,lamps:0,paint:0}
 c.host.scene.traverse(o=>{
   const dim=o.userData?.s72MallStaticBoxes
   if(!dim||!o.isInstancedMesh||o.matrixAutoUpdate||!o.count||o.children.length||o.searchCollider)return
   const color=o.material?.color?.getHexString()
   if(!runs[color]?.some(h=>eq(h,dim.h))||!matches(o.matrix,[5,13]))return
   o.updateWorldMatrix(true,false)
   if(!matches(o.parent.matrixWorld))return
   const sy=o.matrix.elements[5],dy=o.matrix.elements[13]
   if(sy<1.1||sy>6.01||!eq(dy,(sy-1)*dim.h/2))return
   let err=0
   for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,local);pos.setFromMatrixPosition(local)
    if(pos.y<0||pos.y>10.2||Math.abs(pos.x)>150||pos.z>201||pos.z< -66)return
    err=Math.max(err,Math.abs(pos.y*(sy-1)+dy))
   }
   if(err<.02)return
   summary.runs++;summary.instances+=o.count
   summary.largestError=Math.max(summary.largestError,+err.toFixed(3))
   if(color.startsWith('ff')||color==='e9d3ae')summary.lamps+=o.count
   if(dim.h===.01)summary.paint+=o.count
   results.push([o,o.matrix.clone(),o.position.y,o.scale.y])
 })
 // At grazing angles the old slope bias could pull these decals through
 // the new floor. Retain their constant bias at distance. Restrict the
 // adjustment by measured bounds AND exclusive material ownership.
 const inlays=[
   [-7.6,13,7.6,27.4],[8.4,13,21.6,27.4],[52.7,12.6,67.3,24.2],
   [64.4,78.3,95.4,88.7],[64.6,78.6,85.8,88.4],[64.4,89.3,95.4,99.7],
   [64.4,110.3,95.4,129.7]
 ]
 const offsets=new Map(),skip=new Set()
 c.host.scene.traverse(o=>{
   const m=o.material
   if(!o.isMesh||!m?.polygonOffset||m.polygonOffsetFactor>=0)return
   o.updateWorldMatrix(true,false)
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
   const {min,max}=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)
   if(min.y>=.119&&max.y<=.16&&inlays.some(([x,z,u,v])=>eq(min.x,x)&&eq(min.z,z)&&eq(max.x,u)&&eq(max.z,v)))offsets.set(m,m.polygonOffsetFactor)
   else skip.add(m)
 })
 for(const m of skip)offsets.delete(m)
 summary.inlays=offsets.size
 const apply=on=>{
  for(const [m,f] of offsets)m.polygonOffsetFactor=on?0:f
  for(const [o,m,y,sy] of results){
   o.matrix.copy(on?identity:m)
   o.position.y=on?0:y;o.scale.y=on?1:sy
   o.matrixWorldNeedsUpdate=true;o.updateMatrixWorld(true)
  }
 }
 apply(true)
 c.restoreLights=on=>{source?.(on);apply(on)}
 c.own(()=>{apply(false);c.restoreLights=source})
 c.notes.push({staticPlacement:summary})
}
