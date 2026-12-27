// One sample of the receiving weather. No renderer, scene traversal or timer.
import {bindAtmosphere} from './src/adapter.mjs'
export function install(c){
 const h=c.host,county=h.id==='icy-brook'
 const flags=new URLSearchParams(location.search)
 if(['s43off','s30off','s43extoff'].some(k=>flags.has(k)&&flags.get(k)!=='0'))return
 const state={light:new THREE.Vector3(),seconds:0}
 let last
 const api=bindAtmosphere(c,{T:THREE,read(){
  h.sample36(state)
  const t=state.clock
  if(last!==undefined&&h.status==='playing')state.seconds+=Math.max(0,Math.min(.1,t-last))
  last=t
  if(county){
   const q=h.county?.weather?.sample
   if(!q)return
   // Preserve Long Winter's twilight, linear fog and independently animated snow.
   state.daylight=Math.min(1,Math.max(.08,(q.ambient-.21)/.34))
   state.wind=q.wind/12
   state.intensity=q.flakes/1600
   state.weather=q.flakes?'snow':'off'
   state.light.set(-.74,.19,-.62)
  }
  return state
 },onError:e=>c.errors.push('sky: '+e)})
 c.air36=api
 // The engine calls this after its clock or the winter fog and light chain.
 h.tick36=api.tick
 c.own(()=>{h.tick36=null})
 api.tick()
}
