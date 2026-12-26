// Execute between District's last road cut and the static chunk freezer.
// Hold the old render surfaces apart from merged batches. The actual car,
// trunk query and navigation volumes stay where the map builder put them.
;(()=>{
 const registry=new WeakMap()
 AstraR1.districtBatch=root=>registry.get(root)
 AstraR1.districtVisuals=(root,cols,tex)=>{
  if(registry.has(root))return
  const cars=cols.filter(c=>c.kind==='vehicle'&&c.hl===2.1)
  const records={fleet:[],trees:[],pruned:[],shrub:[],fascias:[],highway:[],rubber:[],bench:[]}
  registry.set(root,records)
  const near=(a,b)=>Math.abs(a-b)<.002
  const overlap=(x,z,v,margin)=>Math.abs((x-v.cx)*Math.cos(v.yaw)-(z-v.cz)*Math.sin(v.yaw))<v.hl+margin&&Math.abs((x-v.cx)*Math.sin(v.yaw)+(z-v.cz)*Math.cos(v.yaw))<v.hw+margin
  const hold=o=>{o.parent.remove(o)}
    const src=root.children.slice()
  records.diag=[src.length,src.filter(o=>o.userData.map15Details).length,src.filter(o=>o.geometry?.parameters?.widthSegments===5).length,src.filter(o=>o.searchCollider?.kind==='tree').length]
  for(const o of src){
   if(o.material?.color?.getHex()===0x152818&&near(o.geometry?.parameters?.width,1.2)&&near(o.geometry.parameters.height,.3)){
    records.shrub.push(o);hold(o);continue
   }
   const p=o.geometry?.parameters
   // After moving the stack, retain the original footlocker under the worktop.
   if(p&&near(p.width,1.05)&&near(p.height,.72)&&near(p.depth,.62)&&near(o.position.x,-14.2)&&near(o.position.z,-32.8)&&o.material?.color?.getHex()===0x5a3e28){
    continue
   }
   if(p&&near(p.height,.34)&&near(p.width,p.depth)&&p.width>.76&&p.width<.96&&o.material?.color?.getHex()===0x1a1a1a){
    const {x,y,z}=o.position
    if([[-17.15,46.1],[9.3,48.6],[-12.97,-31.3]].some(([u,v])=>Math.abs(x-u)<.041&&Math.abs(z-v)<.041)){
     records.rubber.push({x,y,z,o,w:p.width});hold(o);continue
    }
   }
   if(p&&o.position.y>.038&&o.position.y<.13&&p.height<.096&&Math.abs(o.rotation.y)<.001){
    const color=o.material?.color?.getHex(),{x,z}=o.position,w=p.width*Math.abs(o.scale.x),d=p.depth*Math.abs(o.scale.z)
    const short=Math.min(w,d),long=Math.max(w,d)
    const kind=color===0xc6cac8&&short<=.43&&long>.31?'kerb':
     (color===0xe8e4d8||color===0xeef0f0)&&near(short,.42)&&long>1.11?'stripe':
     color===0xd4d8dc&&near(short,.16)?'dash':
     color===0xd4d8dc&&near(short,.45)?'stop':null
    if(kind){records.highway.push({x,z,w,d,kind,o});hold(o);continue}
   }
   // Retire the old fascia bars only where a replacement is installed.
   if(p&&near(p.width,3.2)&&near(p.depth,.1)&&near(p.height,.38)&&near(o.position.y,2.6)&&
    ((near(o.position.x,-58)&&near(o.position.z,52.94))||(near(o.position.x,68)&&near(o.position.z,53.04)))){
     records.fascias.push(o);hold(o);continue
   }
   if(p&&near(p.depth,.1)&&near(p.height,.45)&&o.material?.map&&
     [[57,46.57],[85,-5.32],[-22,-73.82],[28,-74.32],[-34,-30.82],[14,-30.82],[-38.5,14.82],[-19.5,14.82],[18,-7.82]].some(([x,z])=>near(o.position.x,x)&&near(o.position.z,z))){
    records.fascias.push(o);hold(o);continue
   }
   if(!o.userData.map15Details)continue
   const v=cars.find(c=>near(c.cx,o.position.x)&&near(c.cz,o.position.z))
   if(!v||!o.userData.s87Veh)continue
   const kind36=o.userData.s87Veh,pickup36=kind36.startsWith('pickup'),long36=kind36.startsWith('wagon')
   v.coach36={rear:long36?-1.71:pickup36?-.51:-1.28,rTop:long36?-1.54:pickup36?-.465:-.815,deck:pickup36?1.01:.94,open:!!o.userData.d12Spec?.wreck}
   records.fleet.push({v,o,kind:kind36,...o.userData.d12Spec})
   // Keep the receiving car's load-bearing core under the new skin. The host
   // recognizes this piece as the container cover in its post-merge survey.
   const core=o.children.find(m=>near(m.geometry?.parameters?.width,4)&&near(m.geometry?.parameters?.height,.55))
   if(core){
    const insert=new THREE.Group()
    insert.position.copy(o.position);insert.quaternion.copy(o.quaternion)
    core.scale.set(.91,.94,.804);core.position.y=.53;
    if(v.cx===-8.5&&v.cz===13.9){core.position.z=-.494;core.scale.z=.332}
    core.updateMatrix()
    insert.add(core);root.add(insert)
   }
   hold(o)
  }
  // Old low-poly street trees are a trunk, three blobs and a box.
  // Target only complete, position-matched sets. Leave authored forests alone.
  const trees=cols.filter(c=>c.kind==='tree')
  for(let i=0;i<src.length-4;i++){
   const o=src[i],p=o.position,k=o.geometry?.parameters
   if(o.userData.wn14T3!=='trunk')continue
   const t=trees.find(t=>near((t.minX+t.maxX)/2,p.x)&&near((t.minZ+t.maxZ)/2,p.z))
   if(!t||Math.abs(p.x)>99||p.z<-84||p.z>58)continue
   const parts=src.slice(i,i+5)
   if(!parts.slice(1,4).every(m=>['hidden-lobe','crown'].includes(m.userData.wn14T3))||!near(parts[4].position.x,p.x+.6))continue
   const hit=cars.find(c=>overlap(p.x,p.z,c,(t.maxX-t.minX)/2))
   const nearCar=cars.find(c=>overlap(p.x,p.z,c,1.2))
   records.trees.push({x:p.x,z:p.z,y:t.minY,s:(t.maxY-t.minY)*.5,hit,nearCar,parts})
   parts.forEach(hold)
   if(hit)records.pruned.push([p.x,p.z,t.maxY,hit.cx,hit.cz])
  }
 }
})()




