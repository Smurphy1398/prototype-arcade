// R1 lifecycle, one owner per live build. No extra render loop.
window.AstraR1=(()=>{
 const adapters={district:'homes',mall:'gallery','icy-brook':'county',highrise:'tower',prison:'prison'}
 let current=null,revision=0
 const history=[]
 const prepared53=new Map()
 const selected53=window.__zssLoad53?.map
 function prepare53(path){
   prepared53.set(path,import(path).catch(()=>null))
 }
 if(Object.hasOwn(adapters,selected53)){
   if(selected53!=='highrise')prepare53('/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/world/'+adapters[selected53]+'/install.js')
   prepare53('/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/world/air36/field.mjs')
   if(selected53==='prison'||selected53==='icy-brook')prepare53('/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/world/stores36.js')
 }
 async function module53(path){
   const early=prepared53.get(path)
   if(early){
     prepared53.delete(path)
     const mod=await early
     if(mod)return mod
   }
   return import(path)
 }
 function release(){
   if(!current)return
   const c=current
   current=null
   c.cancelled=true
   for(const fn of c.cleanups.reverse())try{fn()}catch(e){c.errors.push(String(e))}
   const remaining=c.groups.filter(g=>g.parent).length
   history.push({id:c.host.id,revision:c.revision,groups:c.groups.length,remaining,errors:c.errors})
   if(history.length>12)history.shift()
 }
 async function mount(h){
   release()
   const c=current={revision:++revision,host:h,groups:[],cleanups:[],errors:[],notes:[],ready:false,cancelled:false,
    own(fn){if(this.cancelled)fn();else this.cleanups.push(fn)},
    add(g,parent=h.scene,dispose=null){
     g.traverse(o=>{if(o.isMesh){o.raycast=()=>{};o.castShadow=false;o.receiveShadow=false}})
     if(!this.cancelled){parent.add(g);this.groups.push(g)}
     this.own(()=>{g.parent?.remove(g);if(dispose)dispose();else g.traverse(o=>o.geometry?.dispose())})
    },
    local(g,radius,parent=h.scene,dispose=null){
      // S95.5 retains its base meshes at any range. Cull the fine surface layer as one spatial unit.
      const lod=new THREE.LOD(),b=new THREE.Box3().setFromObject(g)
      b.getCenter(lod.position)
      lod.name=g.name;lod.userData.zone=radius
      g.position.sub(lod.position);g.updateMatrix()
      lod.addLevel(g,0);lod.addLevel(new THREE.Group(),radius)
      this.add(lod,parent,dispose)
    },
    display(on){
      for(const g of this.groups)g.visible=on
      if(this.coat)this.coat.enabled.value=+on
      this.restoreLights?.(on)
    }}
   try{
    const life53=window.__zssLoad53
    const clock53=life53?(life53.adapter={id:h.id,start:performance.now()}):null
    const target=adapters[h.id]
    if(!target)throw Error('Unsupported map '+h.id)
    const mod=await module53('/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/world/'+target+'/install.js')
    if(clock53)clock53.module=performance.now()
    if(c.cancelled)return
    if(clock53){
     await (globalThis.scheduler?.yield?.() ?? new Promise(done=>setTimeout(done,0)))
     if(c.cancelled)return
     clock53.installStart=performance.now()
    }
    await mod.install(c)
    if(clock53)clock53.installed=performance.now()
    if(c.cancelled)return
    // Lab 24 owns the document-lifetime objective observer.
    if(h.id==='icy-brook'||h.id==='prison')try{
     const kit=await module53('/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/world/stores36.js')
     if(c.cancelled)return
     kit.dress(c)
    if(clock53)clock53.stock=performance.now()
    }catch(e){c.errors.push('stock: '+e)}
    try{
     const air=await module53('/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/world/air36/field.mjs')
     if(c.cancelled)return
     air.install(c)
    if(clock53)clock53.sky=performance.now()
    }catch(e){c.errors.push('sky: '+e)}
    c.ready=true
    if(clock53)clock53.ready=performance.now()
    if(new URLSearchParams(location.search).has('r1visit')){
      const visits=await import('/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/world/visits.js')
      if(!c.cancelled)visits.prepare(c)
    }
    console.log('R1 mounted',h.id,JSON.stringify(c.notes))
   }catch(err){c.errors.push(String(err));console.error('R1 adapter',err.stack);if(current===c)release()}
 }
 addEventListener('pagehide',ev=>{if(!ev.persisted)release()})
 return {serial:0,mount,release,history,get current(){return current},get host(){return current?.host}}
})()

