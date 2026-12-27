// Lab 33 • Three r128. Add to the last material hook, release in reverse order.
// Values are in the host's shader space, ahead of encoding; no render or clock ownership.
export const profiles = Object.freeze({
 district:    [0.96,1.02,1.09, .13, .33],
 mall:        [1.12,1.02, .96, .38, .24],
 'icy-brook': [ .93,1.02,1.09, .57, .56],
 highrise:    [ .85,1.04,1.12, .76, .24],
 prison:      [1.01,1.05, .93, .92, .42]
})
const installed=new WeakMap(), owners=new WeakSet()
const unit=(n,d=0)=>Number.isFinite(n)?Math.max(0,Math.min(1,n)):d
const vertex='varying vec3 a33Ray;\n'
const fragment=`
varying vec3 a33Ray;
uniform sampler2D a33Rim, a33Front;
uniform vec3 a33Tint, a33Fog, a33Light;
uniform vec4 a33State; // daylight, storm, snow, advection
uniform vec4 a33Place; // offset, fair cloud cover, vertical angle shift, haze
vec3 a33Air(vec3 old){
 vec3 d=normalize(a33Ray);
 float y=d.y;
 float day=a33State.x, storm=a33State.y, snow=a33State.z;
 float sun=smoothstep(.48,1.,day), night=1.-smoothstep(.02,.34,day);
 float gold=max(0.,1.-sun-night);
 float clear=1.-storm;
 // Let the cloud sheet scatter a little artificial light in populated valleys.
 float urban=1.-smoothstep(.43,.55,a33Place.x)+smoothstep(.67,.74,a33Place.x)*(1.-smoothstep(.8,.88,a33Place.x));
 float arc=dot(d.xz,vec2(.82,.57));
 float cityGlow=night*urban*(.45+.55*arc*arc)*(.72+.28*storm);
 float illum=max(0.,dot(d,a33Light));
 float facing=illum*illum; facing*=facing; facing*=facing;
 float low=1.-smoothstep(-.05,.52,y);
 vec3 zen=night*vec3(.028,.049,.102)+gold*vec3(.16,.22,.398)+sun*vec3(.18,.445,.72);
 vec3 belt=night*vec3(.202,.264,.355)+gold*vec3(.965,.585,.361)+sun*vec3(.8,.863,.92);
 belt*=a33Tint;
 belt=mix(belt,vec3(dot(belt,vec3(.24,.64,.12)))*vec3(.89,.99,1.065),storm*.66);
 belt+=cityGlow*vec3(.142,.055,.022);
 vec3 sky=mix(zen,belt,low*low);
 vec3 pearl=vec3(.29,.195,.085)*(gold+.47*sun)+vec3(.065,.096,.14)*night;
 sky+=pearl*facing*clear;
 // Flat cloud layers intersect a virtual plane. Their coordinates remain continuous at the pole.
 vec2 plane=d.xz/(.215+max(0.,y));
 vec2 drift=a33State.w*vec2(1.,.28);
 vec3 front=texture2D(a33Front,plane*.128+vec2(a33Place.x,.11)-drift).rgb;
 vec3 veil=texture2D(a33Front,plane*.313+vec2(.42,a33Place.x)-drift*.68).rgb;
 float vapour=front.r*.76+veil.r*.24+(front.b-.5)*.18+(veil.b-.5)*.081;
 float fill=mix(a33Place.y,.93,storm);
 float alpha=smoothstep(.69-fill*.52,.86-fill*.52,vapour);
 float volume=clamp(.49+(front.g-.5)*.63+(veil.g-.5)*.33+(front.b-.5)*.23-(vapour-.5)*.83,0.,1.);
 vec3 shade=night*vec3(.026,.039,.067)+gold*vec3(.205,.204,.286)+sun*vec3(.274,.35,.44);
 vec3 lit=night*vec3(.157,.191,.25)+gold*vec3(.98,.671,.476)+sun*vec3(1.,.993,.958);
 vec3 cloud=mix(shade,lit,volume*(.97-.42*storm)+.1*snow);
 cloud+=cityGlow*vec3(.127,.059,.024)*low*low;
 cloud+=vec3(.026,.036,.046)*night*volume;
 cloud=mix(cloud,belt,.42*storm*(1.-smoothstep(.04,.23,y)));
 cloud+=pearl*(.31+facing)*clear*(1.-alpha)*1.47;
 sky=mix(sky,cloud,alpha);
 sky=mix(sky,vec3(dot(sky,vec3(.22,.61,.17)))*vec3(.9,.985,1.04),storm*(.21+.27*snow));
 // Feather the upper dome back to the authored field, including D12 and Long Winter.
 float reveal=smoothstep(.19,.78,y)*(.46-.26*storm);
 sky=mix(sky,old,reveal+.08*smoothstep(.04,.21,y));
 float fog=clamp(a33Place.w+.085*storm+.09*snow,0.,.70);
 sky=mix(sky,a33Fog,fog*(.26+.74*low*low));
 // A fixed angular strip. Explicit gradients avoid selecting the coarsest mip across atan's branch.
 float angle=atan(d.z,d.x)*.159154943+.5;
 vec2 v=vec2(angle, (56.+(y+a33Place.z)*601.)/256.);
 #if __VERSION__ >= 300
  vec2 tangent=vec2(-d.z,d.x)*.159154943/max(.001,dot(d.xz,d.xz));
  vec3 rim=textureGrad(a33Rim,v,vec2(dot(tangent,dFdx(d.xz)),dFdx(v.y)),vec2(dot(tangent,dFdy(d.xz)),dFdy(v.y))).rgb;
 #else
  vec3 rim=texture2D(a33Rim,v).rgb;
 #endif
 vec3 nearTone=night*vec3(.018,.029,.05)+gold*vec3(.098,.098,.146)+sun*vec3(.14,.215,.253);
 vec3 distant=mix(belt,a33Fog,.13+.45*fog);
 vec3 land=nearTone*rim.b+(distant-nearTone)*rim.r;
 land+=snow*sun*max(rim.r-.66*rim.b,0.)*vec3(.41,.39,.38);
 land=mix(land,a33Fog*rim.b,clamp(.08+fog*.65,0.,.84));
 land+=vec3(1.,.629,.29)*rim.g*(1.1*night+.52*gold+.065*sun)*(1.-fog*.73);
 vec3 combined=sky*(1.-rim.b)+land;
 // Never reveal the painted underside of the source sphere below elevated sight lines.
 combined=mix(a33Fog,combined,smoothstep(-.012-a33Place.z,.047-a33Place.z,y));
 return combined;
}`

// Only handle plain P15 particles. Existing D12 streaks and county billboards keep their own masks.
function drops(m,mode,Material){
 if(!m?.isPointsMaterial||m.onBeforeCompile!==Material.prototype.onBeforeCompile||m.map||m.alphaMap)return null
 const snow=mode==='snow'
 return hook(m,snow?'snow':'rain',s=>{
  const cut='#include <logdepthbuf_vertex>'
  const alpha='#include <alphatest_fragment>'
  if(!s.vertexShader.includes(cut)||!s.fragmentShader.includes(alpha))return
  s.vertexShader=s.vertexShader.replace(cut,(snow?
    'gl_PointSize=clamp(gl_PointSize,1.35,5.25);':
    'gl_PointSize=clamp(gl_PointSize*3.9,3.,12.);')+'\n'+cut)
  const mask=snow?
    'diffuseColor.a*=1.-smoothstep(.31,1.,length(p33));':
    'diffuseColor.a*=(1.-smoothstep(.025,.24,abs(p33.x-p33.y*.12)))*(1.-smoothstep(.3,1.,abs(p33.y)));'
  s.fragmentShader=s.fragmentShader.replace(alpha,'vec2 p33=gl_PointCoord*2.-1.;'+mask+'\n'+alpha)
 })
}
function hook(m,key,edit){
 if(installed.has(m))throw Error('Duplicate A33 material')
 const base=m.onBeforeCompile,cache=m.customProgramCacheKey,name=cache.call(m)
 const ownBase=Object.hasOwn(m,'onBeforeCompile'), ownCache=Object.hasOwn(m,'customProgramCacheKey')
 let active=true
 function compile(s,r){base.call(this,s,r);if(active)edit(s)}
 function variant(){return active?name+'-A33-'+key:name}
 m.onBeforeCompile=compile
 m.customProgramCacheKey=variant
 installed.set(m,compile)
 m.needsUpdate=true
 return ()=>{
  if(!active)return
  active=false
  installed.delete(m)
  if(m.onBeforeCompile===compile){
   if(ownBase)m.onBeforeCompile=base
   else delete m.onBeforeCompile
  }
  if(m.customProgramCacheKey===variant){
   if(ownCache)m.customProgramCacheKey=cache
   else delete m.customProgramCacheKey
  }
  m.needsUpdate=true
 }
}
export function horizon({T,renderer,id,sky,quality='full',base=new URL('../assets/',new URL('/prototype-arcade/games/zombie-survivors/candidates/v3.2.149-unified.16.ah.9-74b8a18c5211/world/air36/src/horizon.mjs',import.meta.url)),initial={}}){
 const m=sky?.material, county=id==='icy-brook'
 const supported=county?m?.isShaderMaterial&&m.vertexShader.includes('skyPos=position;')&&m.fragmentShader.includes('#include <encodings_fragment>'):m?.isMeshBasicMaterial
 const caps=renderer.capabilities
 if(!Object.hasOwn(profiles,id)||!supported||!['full','reduced'].includes(quality)||caps.maxTextures<8||caps.maxTextureSize<2048||installed.has(m)||owners.has(sky))return null
 owners.add(sky)
 const [r,g,b,offset,cover]=profiles[id]
 const u={
  a33Tint:{value:new T.Vector3(r,g,b)},a33State:{value:new T.Vector4()},
  a33Place:{value:new T.Vector4(offset,cover,0,0)},a33Fog:{value:new T.Color()},
  a33Light:{value:new T.Vector3()},a33Rim:{value:null},a33Front:{value:null}
 }
 let proxy,lastMap,unhook
 let lastTime,phase=0,gone=false,release,precip,prior,attached=false,enabled=true
 const half=quality==='reduced'||caps.maxTextureSize<4096
 const loader=new T.TextureLoader()
 function read(name,cloud){
  return new Promise((resolve,reject)=>{
   loader.load(new URL(name+(half?'-half':'')+'.png',base).href,t=>{
    if(gone){t.dispose();resolve(null);return}
    t.wrapS=T.RepeatWrapping
    if(cloud)t.wrapT=T.RepeatWrapping
    else if(!caps.isWebGL2){t.generateMipmaps=false;t.minFilter=T.LinearFilter}
    t.name='A33 '+name
    resolve(t)
   },undefined,()=>reject(Error('Unavailable skyline asset '+name)))
  })
 }
 function sample({seconds=0,daylight=0,weather='off',intensity,wind=.35,eyeY=1.62,fog,density=.015,light,points}){
  if(gone)return
  syncMap()
  const d=unit(daylight), wet=weather==='rain'||weather==='snow'?unit(intensity,1):0
  if(fog?.isColor)u.a33Fog.value.copy(fog)
  else u.a33Fog.value.setHex(0x263146)
  const now=Number.isFinite(seconds)?seconds:0
  const dt=now-lastTime
  // Integrate gusts without jumping when the host changes wind. Reset on seeks.
  if(lastTime==null||dt<0||dt>2)phase=now*.0016
  else phase+=dt*(.00065+unit(wind)*.0021)
  lastTime=now
  u.a33State.value.set(d,wet,weather==='snow'?wet:0,phase)
  u.a33Place.value.set(offset,cover+unit(wind)*.085,Math.max(-.016,Math.min(.042,(eyeY-1.62)/2100)),.095+unit(density*13)*.40)
  if(light&&light.lengthSq()>0)u.a33Light.value.copy(light).normalize()
  else u.a33Light.value.set(-.74,.19,-.62).normalize()
  if(prior!==points?.material){
   precip?.();precip=null
   prior=points?.material
   if(enabled&&attached&&!county&&points?.userData?.atmoWeather)precip=drops(prior,points.userData.mode,T.Material)
  }
 }
 // r128 stores a uniform table per material, not per program (WebGLRenderer.getProgram).
 // Give the sky variant a separate table. Keep the receiver's map and live uniforms.
 function syncMap(){
  if(!proxy||county)return
  if(sky.material===proxy){
   if(proxy.map!==lastMap)m.map=proxy.map
   else if(m.map!==lastMap)proxy.map=m.map
  }
  lastMap=m.map
 }
 function attach(){
  if(gone||!enabled||release||!u.a33Rim.value||m!==sky.material)return
  if(!proxy){
   proxy=m.clone()
   if(county)proxy.uniforms={...m.uniforms}
   else proxy.color=m.color
   proxy.onBeforeCompile=m.onBeforeCompile
   proxy.customProgramCacheKey=m.customProgramCacheKey
   unhook=hook(proxy,county?'winter':'sky',s=>{
   const v=county?'skyPos=position;':'#include <begin_vertex>'
   const f=county?'#include <encodings_fragment>':'#include <color_fragment>'
   if(!s.vertexShader.includes(v)||!s.fragmentShader.includes(f))return
   Object.assign(s.uniforms,u)
   s.vertexShader=vertex+s.vertexShader.replace(v,v+'\n a33Ray=mat3(modelMatrix)*position;\n')
   s.fragmentShader=fragment+s.fragmentShader.replace(f,county?
    'gl_FragColor.rgb=a33Air(gl_FragColor.rgb);\n'+f:
    f+'\n diffuseColor.rgb=a33Air(diffuseColor.rgb);\n')
  })
  }
  if(!county)lastMap=proxy.map=m.map
  sky.material=proxy
  release=()=>{
   if(sky.material===proxy){syncMap();sky.material=m}
  }
  attached=true
  prior=undefined
 }
 function detach(){precip?.();release?.();release=null;precip=null;prior=undefined;attached=false}
 function dispose(){
  if(gone)return
  gone=true;detach();owners.delete(sky)
  unhook?.();proxy?.dispose();proxy=null
  for(const slot of [u.a33Rim,u.a33Front]){slot.value?.dispose();slot.value=null}
 }
 sample(initial)
 const ready=Promise.allSettled([read(id,false),read('front',true)]).then(results=>{
  if(gone||results.some(r=>r.status==='rejected')||m!==sky.material||installed.has(m)){
   for(const r of results)r.value?.dispose()
   dispose()
   const error=results.find(r=>r.status==='rejected')
   if(error)throw error.reason
   return false
  }
  u.a33Rim.value=results[0].value;u.a33Front.value=results[1].value
  attach()
  return true
 })
 return {ready,sample,dispose,half,get attached(){return attached},show(on){enabled=!!on;if(enabled)attach();else detach()}}
}

