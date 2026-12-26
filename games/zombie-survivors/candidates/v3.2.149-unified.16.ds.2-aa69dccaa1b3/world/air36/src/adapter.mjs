// Optional receiving-side adapter. Call AFTER map installers and before their teardown.
// The receiver supplies its effective state in a single read per existing update.
import {horizon} from './horizon.mjs'

export function bindAtmosphere(c,{T,read,base,onError=console.warn}){
 const h=c.host
 let disposed=false,slot,sky,quality,failed=false
 function release(){
  slot?.dispose()
  sky=null;slot=null;failed=false
 }
 function dispose(){
  if(disposed)return
  disposed=true;release()
 }
 c.own(dispose)
 function tick(){
  if(disposed||c.cancelled){dispose();return}
  const state=read(h)
  const key=state?.quality
  const target=h.id==='icy-brook'?h.county?.sky:state?.sky
  if(!state||!target||!['full','reduced'].includes(key)||state.disabled){
   if(sky)release()
   return
  }
  if(sky!==target||quality!==key){
   release()
   sky=target;quality=key
   const next=horizon({T,renderer:h.renderer,id:h.id,sky,quality,base})
   if(!next){failed=true;return}
   slot=next
   next.ready.then(ok=>{
    if(next!==slot)return
    if(!ok||disposed||c.cancelled){next.dispose();failed=true}
   }).catch(error=>{
    if(slot!==next)return
    next.dispose();failed=true;onError(error)
   })
  }
  if(!slot||failed)return
  const fog=h.scene.fog
  slot.sample({seconds:state.seconds,daylight:state.daylight,weather:state.weather,
   intensity:state.intensity,wind:state.wind,eyeY:h.camera.position.y,fog:fog?.color,
   density:fog?.density??(fog?.far>0?1.6/fog.far:.015),light:state.light,points:state.points})
 }
 return {tick,dispose,get active(){return !!slot?.attached},get failed(){return failed}}
}

