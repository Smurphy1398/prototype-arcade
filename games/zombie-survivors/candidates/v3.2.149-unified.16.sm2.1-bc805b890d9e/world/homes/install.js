import {neighbors} from './neighbors.js'
import {evolve} from '../evolution.js'
import {bake,warm,cool} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.sm2.1-bc805b890d9e/library/light/bounce.js'
import {DistrictSurface} from './src/surfaces.js'
import {DistrictFinish} from './src/residences.js'
import {DISTRICT_HOUSES} from './reference/houses.js'
export async function install(c){
 const lib=await DistrictSurface.library(THREE,f=>'/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.ah.9-74b8a18c5211/world/homes/textures/'+f,2)
 c.own(()=>lib.dispose())
 if(c.cancelled)return
 for(const h of DISTRICT_HOUSES){
  const match=h.openings.filter(o=>o.type==='door').every(o=>c.host.doors.some(d=>Math.hypot(d.x-h.x-o.x,d.z-h.z-o.z)<.08))
  if(!match){c.notes.push('unmatched '+h.name);continue}
  const g=DistrictFinish.create(lib,h)
  g.position.set(h.x,0,h.z)
  const door=h.openings.find(o=>o.face==='s'&&o.type==='door')
  const lamps=[[h.x,h.twoStory?4.85:2.27,h.z,warm,.102,4.6]]
  if(door)lamps.push([h.x+door.x-(h.name==='Boarded 18'?.99:1.045),1.82,h.z+door.z-.52,warm,.168,3.7])
  if(h.name==='3 Willow')for(const [x,z] of [[-2.6,-1.9],[-2.6,1.8],[2.7,-1.7],[2.4,1.9]])lamps.push([h.x+x,2.25,h.z+z,warm,.085,3.1])
  bake(g,lamps,[.097,.103,.119])
  c.local(g,48);c.notes.push([h.name,g.children.length])
 }
 neighbors(c,lib)
 await evolve(c,lib)
}


