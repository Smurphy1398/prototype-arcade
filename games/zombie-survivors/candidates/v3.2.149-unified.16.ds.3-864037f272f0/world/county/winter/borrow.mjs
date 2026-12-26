// r128 keeps its last uniforms on a material even if onBeforeCompile is
// restored. Give the county coats their own material instances for the
// lifetime of the mount. Keep the stock maps, shadow atlas and callbacks.
export function scopedCoats(c){
 const h=c.host,county=h.county,kit=county.kit
 const clones=new Map(),undo=[]
 function use(o){
  const orig=o.material
  if(!clones.has(orig)){
   const m=orig.clone()
   m.userData=orig.userData
   m.onBeforeCompile=orig.onBeforeCompile
   const key=orig.customProgramCacheKey()
   m.customProgramCacheKey=()=>key
   clones.set(orig,m)
  }
  o.material=clones.get(orig)
  undo.push(()=>{if(o.material===clones.get(orig))o.material=orig})
 }
 c.own(()=>{
  for(const restore of undo)restore()
  for(const m of clones.values())m.dispose()
 })
 for(const b of kit.batches)if((b.mesh.geometry===kit.geos.box||b.mode==='interior:solid'||b.mode==='interior:wood')&&b.mesh.material.isMeshLambertMaterial)use(b.mesh)
 for(const o of county.root.children){
  if(o.isInstancedMesh||!o.material)continue
  if(o.material.userData.shadowAtlas||o.material.isMeshPhongMaterial||o.name==='Icy Brook flurries')use(o)
 }
}
