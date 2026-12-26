// Explicit review starts only. Normal new games never import this module.
// All starting points go through the host's gated support and solid checks.
export const starts={
 district:[-66,0,-45.74,Math.PI,-.025,'Willow Street'],
 mall:[60.18,4.9,82.42,-1.88,.06,'East Gallery'],
 'icy-brook':[-35.8,5.16,38.88,0,.025,'Hemlock Lodge'],
 highrise:[-14.85,60,-10.95,0,-.18,'Apartment 12B'],
 prison:[13.15,.05,34.24,.79,.035,'Administration']
}
export function urlFor(map){
 if(!Object.hasOwn(starts,map))throw Error('Unknown map')
 return '/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.mat.7-92d93f818881/match.html?'+new URLSearchParams({map,difficulty:'normal',waves:'standard',harness:'1',r1visit:map})
}
export function prepare(c){
 const h=c.host,query=new URLSearchParams(location.search)
 if(!Object.hasOwn(starts,h.id)||query.get('harness')!=='1'||query.get('r1visit')!==h.id)return
 let busy=false,timer,attempts=0
 const [x,y,z,yaw,pitch,name]=starts[h.id]
 const badge=document.createElement('div')
 badge.id='r1-review'
 badge.style.cssText='position:fixed;z-index:9000;bottom:18px;left:50%;transform:translateX(-50%);font:600 12px/1.5 Consolas,monospace;background:#102424ed;color:#efbe71;padding:6px 12px;border-radius:4px;pointer-events:none;text-align:center;max-width:40vw'
 badge.hidden=true;document.body.append(badge)
 // Keep the diagnostic badge visible. The development console can still be expanded using F8.
 const sheet=document.createElement('style')
 sheet.textContent='html.r1-review #harnessPanel,html.r1-review #harnessControlsStrip,html.r1-review #harn20Controls{display:none!important}'
 document.head.append(sheet)
 const key=e=>{if(e.code==='F8')document.documentElement.classList.remove('r1-review')}
 window.addEventListener('keydown',key,true)
 c.own(()=>{clearInterval(timer);badge.remove();sheet.remove();document.documentElement.classList.remove('r1-review');window.removeEventListener('keydown',key,true)})
 const wait=async()=>{
  if(c.cancelled||busy)return
  if(h.status!=='playing'||!document.querySelector('#astra-entry')?.hidden)return
  if(!window.__devTeleport?.gateOpen()&&++attempts<24)return
  busy=true;clearInterval(timer)
  document.documentElement.classList.add('r1-review')
  try{
   c.visit=await window.__devTeleport.toXYZ({x,y,z,yaw,pitch,mode:'ground'})
  }catch(e){c.visit={ok:false,reason:String(e)}}
  if(c.cancelled)return
  badge.textContent='REVIEW START    /    '+(c.visit.ok?name:'Host declined placement · '+c.visit.reason)
  badge.hidden=false
  timer=setInterval(()=>{badge.hidden=h.status!=='playing'},350)
 }
 timer=setInterval(wait,140)
}

