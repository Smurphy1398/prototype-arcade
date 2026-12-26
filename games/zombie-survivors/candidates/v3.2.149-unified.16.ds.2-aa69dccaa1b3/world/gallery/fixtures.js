// S95.5 mallFlushBoxes stores world coordinates in the instance, not in the
// origin of the containing mesh. A later flattening pass also moves that
// origin's instance down to ~6.28 m. Correct only this measured mismatch.
export function fixtures(c){
 const T=THREE,h=c.host,S=h.gallery.shell,repairs=[]
 const mid=(S.x0+S.x1)/2,ceiling=S.ceilY-.12
 const eq=(x,y)=>Math.abs(x-y)<.002
 const apply=on=>{
  for(const r of repairs){
   const m=r.obj
   m.matrix.copy(on?r.corrected:r.original)
   m.position.y=on?r.nextY:r.y
   m.matrixWorldNeedsUpdate=true
   m.updateMatrixWorld(true)
  }
 }
 const collect=()=>{
  if(c.cancelled)return
  h.scene.traverse(o=>{
   if(!o.isInstancedMesh||o.count!==1||o.material?.color?.getHex()!==0xfff2d8||!o.userData.s72MallStaticBoxes)return
   if(repairs.some(r=>r.obj===o))return
   const dims=o.userData.s72MallStaticBoxes
   if(!eq(dims.w,5)||!eq(dims.h,.04))return
   const instance=new T.Matrix4()
   o.getMatrixAt(0,instance)
   const pos=new T.Vector3().setFromMatrixPosition(instance)
   if(!eq(pos.x,mid)||!eq(pos.y,ceiling))return
   const bay=S.bays.find(b=>eq(pos.z,(b.z0+b.z1)/2)&&eq(dims.d,(b.z1-b.z0-.6)*.55))
   if(!bay)return
   o.updateWorldMatrix(true,false)
   const actual=pos.clone().applyMatrix4(o.matrixWorld)
   if(!eq(actual.x,mid)||!eq(actual.z,pos.z)||Math.abs(actual.y-(ceiling*.75-.005))>.015)return
   const desired=actual.clone();desired.y=ceiling
   const delta=o.parent.worldToLocal(desired).sub(o.parent.worldToLocal(actual.clone()))
   const original=o.matrix.clone(),corrected=original.clone()
   corrected.elements[13]+=delta.y
   repairs.push({obj:o,original,corrected,y:o.position.y,nextY:o.position.y+delta.y})
   c.notes.push(['Restored luminaire',bay.id,+actual.y.toFixed(3),ceiling])
  })
  apply(true)
 }
 c.restoreLights=apply
 c.own(()=>apply(false))
 collect()
 if(repairs.length<3){
  // Some shells finish material preparation during the entry screen.
  let frame=0,attempts=0
  const check=()=>{
   if(c.cancelled)return
   if(h.status==='playing'||++attempts>400){collect();return}
   frame=requestAnimationFrame(check)
  }
  frame=requestAnimationFrame(check)
  c.own(()=>cancelAnimationFrame(frame))
 }
}

