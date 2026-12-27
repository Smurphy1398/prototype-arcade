import {scopedCoats} from './winter/borrow.mjs'
import {winter} from './winter/index.mjs'
import {library,coatCounty} from './src/materials.mjs'
import {details} from './src/details.mjs'
export async function install(c){
 const h=c.host,T=THREE
 const tex=await library(T)
 c.own(()=>Object.values(tex).forEach(t=>t.dispose()))
 for(let n=0;n<600&&!c.cancelled&&!h.county;n++)await new Promise(r=>setTimeout(r,50))
 if(c.cancelled)return
 if(!h.county)throw Error('County mount timeout')
 const land=h.countyModule('land'),place=h.countyModule('place')
 const plans=place.architecture.filter(p=>['lodge','cabin'].includes(p.h.id))
 if(plans.length!==2||!h.county.kit)throw Error('County plan mismatch')
 if(h.renderer.capabilities.maxTextures>=16){
   scopedCoats(c)
   const coat=coatCounty(T,h.county,tex,land,plans)
   c.coat=coat;c.own(coat.dispose);c.notes.push(['coats',coat.count])
 }
 const group=new T.Group();group.name='Hemlock & Sawyer'
 details(T,group,plans,place,land,tex)
 // Bound both estates independently. The distant one should never submit its small trim.
 const meshes=[]
 group.updateMatrixWorld(true)
 group.traverse(m=>{if(m.isMesh)meshes.push(m)})
 for(const {h:site} of plans){
  const lod=new T.LOD(),parts=new T.Group()
  lod.position.set(site.x,site.y,site.z);parts.position.copy(lod.position).negate()
  for(const m of meshes){
   if(m.userData.assigned)continue
   const b=new T.Box3().setFromObject(m).getCenter(new T.Vector3())
   if((site.id==='lodge')!==(b.z>0))continue
   m.userData.assigned=true;parts.add(m)
  }
  lod.addLevel(parts,0);lod.addLevel(new T.Group(),site.id==='lodge'?57:44)
  group.add(lod)
 }
 c.add(group,h.scene,()=>{
  const items=new Set()
  group.traverse(o=>{if(o.isMesh||o.isSprite){if(o.isMesh)items.add(o.geometry);items.add(o.material);if(o.material.map)items.add(o.material.map)}})
  items.forEach(i=>i.dispose())
 })
 c.notes.push(plans.map(x=>x.h.name))
 winter(c,land,place,tex)
}


