import {facades} from './facades.js'
import {horizon} from './horizon.js'
import {grounds} from './grounds.js'
import {basement} from './underground.js'
import {service} from './service.js'
import {offices,dining,clinical} from './rooms.js'
import {kit} from './kit.js'
import {cells} from './housing.js'
import {bake,cool,counter,mergePanels} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.sm2.1-bc805b890d9e/library/light/bounce.js'
import {cluster} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.sm2.1-bc805b890d9e/library/placements.js'
import {createAtmosphereMaterials} from '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.sm2.1-bc805b890d9e/library/light/materials.js'
import {prepare} from './surfaces.js'
export async function install(c){
 const T=THREE,h=c.host
 const lib=createAtmosphereMaterials(T,256)
 c.own(()=>lib.dispose())
 const yaw=Math.PI/2
 // Narrow splayed wall finishes on the existing administration partition cuts.
 const faces=new T.Group();faces.name='Intake • enamel and ceramic dado'
 for(const a of h.colliders){
  if(a.kind!=='wall'||a.minY>.1||Math.abs(a.maxY-3.46)>.08||a.minZ<18||a.maxZ>42||a.maxX-a.minX>.18)continue
  const side=Math.abs(a.maxX-11.62)<.03?1:Math.abs(a.minX-14.38)<.03?-1:0
  if(!side)continue
  const w=a.maxZ-a.minZ-.05,z=(a.maxZ+a.minZ)/2,x=side>0?a.maxX:a.minX
  if(w<.4)continue
  for(const [y,height,key,tint] of [[.62,1.12,'tile',0x65908c],[1.22,.065,'iron',0xdeb463],[2.33,2.14,'render',0xbdbba3]]){
   const geo=new T.PlaneGeometry(w,height,Math.ceil(w*2),Math.ceil(height*2)),uv=geo.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/1.8,uv.getY(i)*height/1.8)
   const mesh=new T.Mesh(geo,lib.material(key,tint))
   mesh.rotation.y=side*yaw;mesh.position.set(x+side*.009,y,z);faces.add(mesh)
  }
 }
 const lights=[[12.32,2.52,32.75,counter,.308,3.95],[13.82,2.74,22.1,cool,.092,4],[75.76,2.91,-38.83,counter,.17,4]]
 mergePanels(faces);bake(faces,lights,[.109,.141,.145])
 c.local(faces,44);c.notes.push(['Intake panels',faces.children.length])
 if(h.doors.some(d=>d.id==='prison.admin.yard'&&d.z===42)&&faces.children.length){
   cluster(c,'Intake • duty notices',[{key:'notice',x:11.672,y:1.32,z:32.72,yaw,scale:.95,finish:2},{key:'clock',x:11.677,y:1.68,z:34.12,yaw},{key:'strip',x:11.69,y:2.69,z:32.75,yaw}])
 }
 if(h.doors.some(d=>d.id==='prison.laundry.entry'&&Math.abs(d.x-70.3)<.1)){
   cluster(c,'Laundry • shift change',[{key:'clock',x:75.76,y:2.1,z:-39.365},{key:'strip',x:75.76,y:2.91,z:-39.364,finish:1}])
 }
 for(const g of c.groups.slice(1))bake(g,lights,[.19,.216,.219])

 await prepare(c)
 if(c.cancelled)return
 const k=await kit(c)
 if(!k)return
 cells(c,k)
 offices(c,k)
 dining(c,k)
 clinical(c,k)
 service(c,k)
 basement(c,k)
 grounds(c,k)
 facades(k)
 horizon(k)
 k.finish()
}
