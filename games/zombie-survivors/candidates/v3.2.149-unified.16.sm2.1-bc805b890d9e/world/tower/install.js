import {assemble} from './meridian/assemble.js'
import {bake} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.sm2.1-bc805b890d9e/library/light/bounce.js'
import {createRooms} from './rooms.js'
import {studies} from './views.js'
export async function install(c){
 const tower=c.host.tower, kit=createRooms()
 c.own(kit.dispose)
 for(const [k,[i,name]] of studies.entries()){
  const f=tower.lib.Tower.floors[i],parent=tower.rooms[i],room=f.s91Program.rooms.find(r=>r.name===name)
  if(!room||!parent){c.notes.push('unmatched '+name);continue}
  const detail=kit.refine(f,room,k)
  // Geometry is authored in complete tower coordinates. Respect the game's existing detached floor groups.
  parent.updateMatrixWorld(true)
  detail.position.y-=parent.position.y
  detail.updateMatrix()
  detail.userData.storey=i
  bake(detail,detail.userData.spill||[],[.036,.03,.026])
  c.local(detail,Math.max(29,Math.hypot(room.x1-room.x0,room.z1-room.z0)*.85),parent)
  c.notes.push([i,name,detail.children.length,parent.position.y])
 }
 await assemble(c)
}
